import React, { useEffect, useRef } from 'react';
import type { HandLandmarker, NormalizedLandmark } from '@mediapipe/tasks-vision';
import { UI_TEXT } from '../../data/i18n';
import { handPointerState } from '../../hooks/handTrackingState';
import { HandGestureType, useMotorStore } from '../../store/useMotorStore';

const HAND_CONNECTIONS: [number, number][] = [
  [0, 1], [1, 2], [2, 3], [3, 4],       // Thumb
  [0, 5], [5, 6], [6, 7], [7, 8],       // Index
  [0, 9], [9, 10], [10, 11], [11, 12],  // Middle
  [0, 13], [13, 14], [14, 15], [15, 16],// Ring
  [0, 17], [17, 18], [18, 19], [19, 20],// Pinky
  [5, 9], [9, 13], [13, 17],            // Palm arch
];

function dist2D(a: NormalizedLandmark, b: NormalizedLandmark): number {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  return Math.hypot(dx, dy);
}

function classifyHandGesture(lm: NormalizedLandmark[]): {
  gesture: HandGestureType;
  pinching: boolean;
} {
  const wrist = lm[0];
  const palmBase = lm[9];
  const palmSize = Math.max(0.05, dist2D(wrist, palmBase));

  const indexOpen = dist2D(wrist, lm[8]) > dist2D(wrist, lm[6]) * 1.12;
  const middleOpen = dist2D(wrist, lm[12]) > dist2D(wrist, lm[10]) * 1.12;
  const ringOpen = dist2D(wrist, lm[16]) > dist2D(wrist, lm[14]) * 1.12;
  const pinkyOpen = dist2D(wrist, lm[20]) > dist2D(wrist, lm[18]) * 1.12;

  const pinchDist = dist2D(lm[4], lm[8]) / palmSize;
  const pinching = pinchDist < 0.36;

  // Open palm (all 4 fingers spread) -> Explode
  if (indexOpen && middleOpen && ringOpen && pinkyOpen && !pinching) {
    return { gesture: 'OPEN_PALM', pinching: false };
  }

  // Closed fist (all 4 fingers curled) -> Assemble
  if (!indexOpen && !middleOpen && !ringOpen && !pinkyOpen && !pinching) {
    return { gesture: 'CLOSED_FIST', pinching: false };
  }

  // Index finger pointing (or thumb-index pinch while middle/ring/pinky stay curled)
  if ((indexOpen || pinching) && !middleOpen && !ringOpen) {
    return { gesture: 'POINT_INDEX', pinching };
  }

  // Default fallback to pointer if index & middle up without full palm
  if (indexOpen && !ringOpen && !pinkyOpen) {
    return { gesture: 'POINT_INDEX', pinching };
  }

  return { gesture: 'NONE', pinching: false };
}

/**
 * Privacy-safe webcam hand tracker:
 * - Processes hidden offscreen <video> strictly locally via MediaPipe HandLandmarker
 * - Never renders user's face, body, or camera feed
 * - Draws ONLY a clean translucent hand wireframe + glowing index-finger pointer cursor
 */
export const HandTrackingOverlay: React.FC = () => {
  const enabled = useMotorStore((s) => s.handTrackingEnabled);
  const cameraFacing = useMotorStore((s) => s.cameraFacing);
  const theme = useMotorStore((s) => s.theme);
  const language = useMotorStore((s) => s.language);
  const handGesture = useMotorStore((s) => s.handGesture);
  const handStatusMessage = useMotorStore((s) => s.handStatusMessage);
  const setHandGesture = useMotorStore((s) => s.setHandGesture);
  const setHandStatusMessage = useMotorStore((s) => s.setHandStatusMessage);

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const t = UI_TEXT[language];
  const isLight = theme === 'light';

  useEffect(() => {
    if (!enabled) {
      handPointerState.detected = false;
      handPointerState.gesture = 'NONE';
      handPointerState.dwellProgress = 0;
      handPointerState.hoveredPartName = null;
      setHandGesture('NONE');
      setHandStatusMessage(null);
      return;
    }

    let cancelled = false;
    let stream: MediaStream | null = null;
    let landmarker: HandLandmarker | null = null;
    let rafId = 0;
    let lastVideoTime = -1;

    // Smoothing & stability debounce
    let smoothX = 0.5;
    let smoothY = 0.5;
    let candidateGesture: HandGestureType = 'NONE';
    let candidateFrames = 0;
    let committedGesture: HandGestureType = 'NONE';
    let wasPinching = false;

    const startTracking = async () => {
      try {
        setHandStatusMessage(UI_TEXT[useMotorStore.getState().language].handStatusLoading);

        if (!navigator.mediaDevices?.getUserMedia) {
          throw new Error('Camera API unavailable in this browser.');
        }

        const [vision, mediaStream] = await Promise.all([
          import('@mediapipe/tasks-vision'),
          navigator.mediaDevices.getUserMedia({
            video: {
              facingMode: cameraFacing,
              width: { ideal: 640 },
              height: { ideal: 480 },
            },
            audio: false,
          }),
        ]);

        if (cancelled) {
          mediaStream.getTracks().forEach((tr) => tr.stop());
          return;
        }

        stream = mediaStream;
        const video = videoRef.current;
        if (!video) return;
        video.srcObject = mediaStream;
        await video.play();

        const wasmFiles = await vision.FilesetResolver.forVisionTasks(
          'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.4.0/wasm'
        );

        const modelUrl =
          'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task';

        try {
          landmarker = await vision.HandLandmarker.createFromOptions(wasmFiles, {
            baseOptions: { modelAssetPath: modelUrl, delegate: 'GPU' },
            runningMode: 'VIDEO',
            numHands: 1,
            minHandDetectionConfidence: 0.55,
            minHandPresenceConfidence: 0.55,
            minTrackingConfidence: 0.55,
          });
        } catch {
          landmarker = await vision.HandLandmarker.createFromOptions(wasmFiles, {
            baseOptions: { modelAssetPath: modelUrl, delegate: 'CPU' },
            runningMode: 'VIDEO',
            numHands: 1,
          });
        }

        if (cancelled) return;
        setHandStatusMessage(UI_TEXT[useMotorStore.getState().language].handStatusReady);

        const loop = () => {
          if (cancelled) return;
          const v = videoRef.current;
          const cvs = canvasRef.current;
          if (v && cvs && landmarker && v.readyState >= 2) {
            if (cvs.width !== window.innerWidth || cvs.height !== window.innerHeight) {
              cvs.width = window.innerWidth;
              cvs.height = window.innerHeight;
            }
            const ctx = cvs.getContext('2d');

            if (v.currentTime !== lastVideoTime) {
              lastVideoTime = v.currentTime;
              const result = landmarker.detectForVideo(v, performance.now());
              const lm = result.landmarks?.[0];

              if (ctx) ctx.clearRect(0, 0, cvs.width, cvs.height);

              if (lm && lm.length >= 21) {
                handPointerState.detected = true;
                const mirror = cameraFacing === 'user';

                const rawX = mirror ? 1 - lm[8].x : lm[8].x;
                const rawY = lm[8].y;
                // Map active camera inner box (0.1..0.9) smoothly onto full 0..1 screen so corners are easy to reach
                const mappedX = Math.max(0.02, Math.min(0.98, (rawX - 0.1) / 0.8));
                const mappedY = Math.max(0.02, Math.min(0.98, (rawY - 0.1) / 0.8));
                smoothX = smoothX + (mappedX - smoothX) * 0.34;
                smoothY = smoothY + (mappedY - smoothY) * 0.34;

                handPointerState.pointerX = smoothX;
                handPointerState.pointerY = smoothY;

                const { gesture: rawGesture, pinching } = classifyHandGesture(lm);

                if (rawGesture === candidateGesture) {
                  candidateFrames++;
                } else {
                  candidateGesture = rawGesture;
                  candidateFrames = 1;
                }

                if (candidateFrames >= 5 && candidateGesture !== committedGesture) {
                  committedGesture = candidateGesture;
                  handPointerState.gesture = committedGesture;
                  setHandGesture(committedGesture);

                  const store = useMotorStore.getState();
                  if (committedGesture === 'OPEN_PALM') {
                    store.setMode('EXPLODED');
                    setHandStatusMessage(UI_TEXT[store.language].handStatusExplode);
                  } else if (committedGesture === 'CLOSED_FIST') {
                    store.setMode('ASSEMBLED');
                    setHandStatusMessage(UI_TEXT[store.language].handStatusAssemble);
                  } else if (committedGesture === 'POINT_INDEX') {
                    setHandStatusMessage(UI_TEXT[store.language].handStatusPoint);
                  } else {
                    setHandStatusMessage(UI_TEXT[store.language].handStatusReady);
                  }
                }

                if (committedGesture === 'POINT_INDEX') {
                  if (pinching && !wasPinching) {
                    handPointerState.pinchEdge = true;
                  }
                  wasPinching = pinching;
                } else {
                  wasPinching = false;
                }

                // Draw ONLY minimal translucent hand skeleton + glowing index pointer (ZERO camera/face/body)
                if (ctx) {
                  const w = cvs.width;
                  const h = cvs.height;
                  const accent = useMotorStore.getState().theme === 'light'
                    ? '#92581d'
                    : '#e5be8e';
                  const skelStroke = useMotorStore.getState().theme === 'light'
                    ? 'rgba(15, 23, 42, 0.25)'
                    : 'rgba(229, 190, 142, 0.32)';

                  ctx.lineCap = 'round';
                  ctx.lineJoin = 'round';
                  ctx.strokeStyle = skelStroke;
                  ctx.lineWidth = 2;

                  for (const [a, b] of HAND_CONNECTIONS) {
                    const pa = lm[a];
                    const pb = lm[b];
                    const ax = ((mirror ? 1 - pa.x : pa.x) - 0.1) / 0.8 * w;
                    const ay = ((pa.y - 0.1) / 0.8) * h;
                    const bx = ((mirror ? 1 - pb.x : pb.x) - 0.1) / 0.8 * w;
                    const by = ((pb.y - 0.1) / 0.8) * h;
                    ctx.beginPath();
                    ctx.moveTo(ax, ay);
                    ctx.lineTo(bx, by);
                    ctx.stroke();
                  }

                  // Subtle joints
                  ctx.fillStyle = skelStroke;
                  for (let j = 0; j < lm.length; j++) {
                    if (j === 8) continue;
                    const lx = ((mirror ? 1 - lm[j].x : lm[j].x) - 0.1) / 0.8 * w;
                    const ly = ((lm[j].y - 0.1) / 0.8) * h;
                    ctx.beginPath();
                    ctx.arc(lx, ly, 3, 0, Math.PI * 2);
                    ctx.fill();
                  }

                  // Index fingertip pointer cursor + touch dwell progress arc
                  const px = smoothX * w;
                  const py = smoothY * h;
                  const isPointing = committedGesture === 'POINT_INDEX';
                  const r = isPointing ? 18 : 11;

                  ctx.beginPath();
                  ctx.arc(px, py, r, 0, Math.PI * 2);
                  ctx.strokeStyle = accent;
                  ctx.lineWidth = isPointing ? 2 : 1.5;
                  ctx.stroke();

                  ctx.beginPath();
                  ctx.arc(px, py, 4.5, 0, Math.PI * 2);
                  ctx.fillStyle = accent;
                  ctx.fill();

                  if (isPointing && handPointerState.dwellProgress > 0.02) {
                    ctx.beginPath();
                    ctx.arc(
                      px,
                      py,
                      r + 5,
                      -Math.PI / 2,
                      -Math.PI / 2 + handPointerState.dwellProgress * Math.PI * 2
                    );
                    ctx.strokeStyle = accent;
                    ctx.lineWidth = 3;
                    ctx.stroke();
                  }

                  if (isPointing && handPointerState.hoveredPartName) {
                    ctx.font = '600 12px Inter, sans-serif';
                    const text = handPointerState.hoveredPartName;
                    const tw = ctx.measureText(text).width + 18;
                    const tx = Math.min(w - tw - 12, px + 24);
                    const ty = Math.max(24, py - 10);
                    ctx.fillStyle =
                      useMotorStore.getState().theme === 'light'
                        ? 'rgba(255,255,255,0.85)'
                        : 'rgba(14,16,22,0.85)';
                    ctx.beginPath();
                    ctx.roundRect(tx, ty - 14, tw, 24, 12);
                    ctx.fill();
                    ctx.fillStyle =
                      useMotorStore.getState().theme === 'light' ? '#0f172a' : '#f4d7b0';
                    ctx.fillText(text, tx + 9, ty + 2);
                  }
                }
              } else {
                handPointerState.detected = false;
                handPointerState.dwellProgress = 0;
                handPointerState.hoveredPartName = null;
                candidateFrames = 0;
                if (committedGesture !== 'NONE') {
                  committedGesture = 'NONE';
                  handPointerState.gesture = 'NONE';
                  setHandGesture('NONE');
                  setHandStatusMessage(UI_TEXT[useMotorStore.getState().language].handStatusReady);
                }
              }
            }
          }
          rafId = requestAnimationFrame(loop);
        };

        rafId = requestAnimationFrame(loop);
      } catch (err) {
        if (!cancelled) {
          setHandStatusMessage(
            err instanceof Error ? err.message : 'Unable to start camera.'
          );
        }
      }
    };

    startTracking();

    return () => {
      cancelled = true;
      if (rafId) cancelAnimationFrame(rafId);
      if (stream) {
        stream.getTracks().forEach((tr) => tr.stop());
      }
      if (landmarker) {
        landmarker.close();
      }
      handPointerState.detected = false;
      handPointerState.gesture = 'NONE';
      handPointerState.dwellProgress = 0;
    };
  }, [enabled, cameraFacing, setHandGesture, setHandStatusMessage]);

  if (!enabled) return null;

  return (
    <>
      {/* Hidden video element strictly for local landmark extraction (never shown on screen) */}
      <video ref={videoRef} playsInline muted className="hidden" />

      {/* Hand-only skeletal cursor & fingertip overlay */}
      <canvas
        ref={canvasRef}
        className="pointer-events-none fixed inset-0 z-30"
      />

      {/* Minimal gesture feedback pill */}
      <div className="pointer-events-none fixed left-1/2 top-[104px] z-20 -translate-x-1/2 sm:top-24">
        <div
          className={`glass-panel flex items-center gap-2 rounded-full px-3.5 py-1 text-[11px] font-medium ${
            isLight ? 'text-slate-800' : 'text-zinc-200'
          }`}
        >
          <span
            className={`h-2 w-2 rounded-full ${
              handGesture !== 'NONE'
                ? 'bg-emerald-500 animate-pulse'
                : 'bg-[#d9ab73]'
            }`}
          />
          <span>{handStatusMessage ?? t.handStatusReady}</span>
        </div>
      </div>
    </>
  );
};
