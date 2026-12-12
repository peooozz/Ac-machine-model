import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import gsap from 'gsap';
import { OrbitControls } from '@react-three/drei';
import { useThree } from '@react-three/fiber';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { getPartById } from '../data/machineRegistry';
import { useMotorStore } from '../store/useMotorStore';

const ASSEMBLED_CAM: [number, number, number] = [4.35, 1.75, 4.35];
const ASSEMBLED_TARGET: [number, number, number] = [0, 0.05, 0];

const EXPLODED_CAM: [number, number, number] = [11.4, 3.85, 8.6];
const EXPLODED_TARGET: [number, number, number] = [0, 0.15, 0.2];

export const CameraRig: React.FC = () => {
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const activeTweenRef = useRef<gsap.core.Tween | null>(null);
  const idleTimerRef = useRef<number | null>(null);
  const introSweptRef = useRef(false);
  const [idleRotate, setIdleRotate] = React.useState(false);

  const selectedPartId = useMotorStore((s) => s.selectedPartId);
  const machineType = useMotorStore((s) => s.machineType);
  const mode = useMotorStore((s) => s.mode);
  const loadingProgress = useMotorStore((s) => s.loadingProgress);
  const introComplete = useMotorStore((s) => s.introComplete);
  const cameraResetNonce = useMotorStore((s) => s.cameraResetNonce);

  const { camera, size, invalidate } = useThree();

  const killTween = () => {
    if (activeTweenRef.current) {
      activeTweenRef.current.kill();
      activeTweenRef.current = null;
    }
  };

  const flyCamera = (
    destPos: [number, number, number],
    destTarget: [number, number, number],
    duration = 1.2,
    ease = 'power3.inOut'
  ) => {
    const controls = controlsRef.current;
    if (!controls) return;

    killTween();
    setIdleRotate(false);

    const animState = {
      px: camera.position.x,
      py: camera.position.y,
      pz: camera.position.z,
      tx: controls.target.x,
      ty: controls.target.y,
      tz: controls.target.z,
    };

    activeTweenRef.current = gsap.to(animState, {
      px: destPos[0],
      py: Math.max(-0.85, destPos[1]),
      pz: destPos[2],
      tx: destTarget[0],
      ty: destTarget[1],
      tz: destTarget[2],
      duration,
      ease,
      onUpdate: () => {
        camera.position.set(animState.px, animState.py, animState.pz);
        controls.target.set(animState.tx, animState.ty, animState.tz);
        controls.update();
        invalidate();
      },
      onComplete: () => {
        activeTweenRef.current = null;
        invalidate();
      },
    });
  };

  useEffect(() => {
    if (loadingProgress >= 100 && !introSweptRef.current) {
      introSweptRef.current = true;
      camera.position.set(7.2, 2.9, 6.8);
      flyCamera(ASSEMBLED_CAM, ASSEMBLED_TARGET, 1.45, 'power3.out');
    } else if (loadingProgress < 50) {
      introSweptRef.current = false;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loadingProgress, machineType]);

  // Frame clicked component comfortably (never over-zoomed, full part + context visible)
  useEffect(() => {
    if (!introComplete) return;
    if (!selectedPartId) return;
    const part = getPartById(selectedPartId);
    if (!part) return;

    const explodeAmount = useMotorStore.getState().explodeAmount;
    const partPos: [number, number, number] = [
      THREE.MathUtils.lerp(part.assembledPos[0], part.explodedPos[0], explodeAmount),
      THREE.MathUtils.lerp(part.assembledPos[1], part.explodedPos[1], explodeAmount),
      THREE.MathUtils.lerp(part.assembledPos[2], part.explodedPos[2], explodeAmount),
    ];

    const offsetVec = new THREE.Vector3(
      part.cameraPos[0] - part.cameraTarget[0],
      part.cameraPos[1] - part.cameraTarget[1],
      part.cameraPos[2] - part.cameraTarget[2]
    );
    // Keep camera a comfortable studio distance (4.8 - 5.4 units) so clicked parts aren't zoomed too close
    const minStudyDist = part.id === 'terminal-box' ? 4.2 : 5.0;
    if (offsetVec.length() < minStudyDist) {
      offsetVec.normalize().multiplyScalar(minStudyDist);
    }

    const aspect = size.width / Math.max(1, size.height);
    if (aspect < 1.15) {
      offsetVec.multiplyScalar(1.22);
    }

    const camPos: [number, number, number] = [
      partPos[0] + offsetVec.x,
      Math.max(-0.45, partPos[1] + offsetVec.y),
      partPos[2] + offsetVec.z,
    ];

    flyCamera(camPos, partPos, 1.15, 'power3.inOut');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedPartId, introComplete]);

  // Overview camera on mode change or Reset View (scales back cleanly on narrow screens)
  useEffect(() => {
    if (!introComplete) return;
    if (useMotorStore.getState().selectedPartId) return;

    const aspect = size.width / Math.max(1, size.height);
    const narrowScale = aspect < 1.3 ? Math.min(1.85, 1.32 / Math.max(0.55, aspect)) : 1;

    if (mode === 'EXPLODED') {
      flyCamera(
        [
          EXPLODED_CAM[0] * narrowScale,
          EXPLODED_CAM[1] * (1 + (narrowScale - 1) * 0.55),
          EXPLODED_CAM[2] * narrowScale,
        ],
        EXPLODED_TARGET,
        1.25,
        'power3.inOut'
      );
    } else {
      flyCamera(
        [
          ASSEMBLED_CAM[0] * (1 + (narrowScale - 1) * 0.6),
          ASSEMBLED_CAM[1],
          ASSEMBLED_CAM[2] * (1 + (narrowScale - 1) * 0.6),
        ],
        ASSEMBLED_TARGET,
        1.15,
        'power3.inOut'
      );
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, cameraResetNonce, introComplete]);

  useEffect(() => {
    if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
    setIdleRotate(false);

    if (introComplete && mode === 'ASSEMBLED' && !selectedPartId) {
      idleTimerRef.current = window.setTimeout(() => {
        setIdleRotate(true);
      }, 4200);
    }
    return () => {
      if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
    };
  }, [introComplete, mode, selectedPartId, cameraResetNonce]);

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping
      dampingFactor={0.065}
      minDistance={2.6}
      maxDistance={32}
      minPolarAngle={0.18}
      maxPolarAngle={Math.PI * 0.495}
      autoRotate={idleRotate}
      autoRotateSpeed={0.42}
      onStart={() => {
        killTween();
        setIdleRotate(false);
        if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
      }}
      onChange={() => invalidate()}
    />
  );
};
