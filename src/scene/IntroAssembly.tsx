import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { useMotorStore } from '../store/useMotorStore';

const PARTICLE_COUNT = 240;

/**
 * Plays the dramatic intro convergence sequence once loading completes:
 * glowing cyan particles swirl smoothly inward toward the motor core while
 * parts glide seamlessly from initial spread into assembled position.
 */
export const IntroAssembly: React.FC = () => {
  const introComplete = useMotorStore((s) => s.introComplete);
  const setIntroComplete = useMotorStore((s) => s.setIntroComplete);
  const loadingProgress = useMotorStore((s) => s.loadingProgress);

  const pointsRef = useRef<THREE.Points>(null);
  const startedRef = useRef(false);
  const elapsedRef = useRef(0);
  const { invalidate } = useThree();

  const { initialPositions, targetPositions, basePositions } = useMemo(() => {
    const init = new Float32Array(PARTICLE_COUNT * 3);
    const tgt = new Float32Array(PARTICLE_COUNT * 3);
    const base = new Float32Array(PARTICLE_COUNT * 3);

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const a = (i / PARTICLE_COUNT) * Math.PI * 2 * 5;
      const rStart = 4.0 + (i % 7) * 0.65;
      const zStart = ((i % 19) / 18 - 0.5) * 10.5;
      const yStart = ((i % 11) / 10 - 0.4) * 4.5;

      init[i * 3] = Math.cos(a) * rStart;
      init[i * 3 + 1] = yStart;
      init[i * 3 + 2] = zStart;
      base[i * 3] = init[i * 3];
      base[i * 3 + 1] = init[i * 3 + 1];
      base[i * 3 + 2] = init[i * 3 + 2];

      const rEnd = 0.65 + (i % 5) * 0.15;
      tgt[i * 3] = Math.cos(a + 1.4) * rEnd;
      tgt[i * 3 + 1] = Math.sin(a + 1.4) * rEnd;
      tgt[i * 3 + 2] = ((i % 13) / 12 - 0.5) * 2.8;
    }

    return {
      initialPositions: init,
      targetPositions: tgt,
      basePositions: base,
    };
  }, []);

  const mat = useMemo(
    () =>
      new THREE.PointsMaterial({
        size: 0.045,
        color: new THREE.Color('#e2b887').multiplyScalar(1.5),
        transparent: true,
        opacity: 0.65,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        toneMapped: false,
      }),
    []
  );

  useEffect(() => {
    return () => mat.dispose();
  }, [mat]);

  useEffect(() => {
    if (loadingProgress >= 100 && !startedRef.current) {
      startedRef.current = true;
      elapsedRef.current = 0;
    }
  }, [loadingProgress]);

  useFrame((_, delta) => {
    if (!startedRef.current || introComplete) return;
    const dt = Math.min(delta, 0.05);
    elapsedRef.current += dt;
    const duration = 1.45;
    const p = Math.min(1, elapsedRef.current / duration);
    const eased = 1 - Math.pow(1 - p, 3);

    const pts = pointsRef.current;
    if (pts) {
      const attr = pts.geometry.getAttribute('position') as THREE.BufferAttribute;
      const arr = attr.array as Float32Array;
      for (let i = 0; i < PARTICLE_COUNT * 3; i++) {
        arr[i] = THREE.MathUtils.lerp(
          initialPositions[i],
          targetPositions[i],
          eased
        );
      }
      attr.needsUpdate = true;
      mat.opacity = p < 0.68 ? 0.85 : ((1 - p) / 0.32) * 0.85;
    }

    invalidate();

    if (p >= 1) {
      setIntroComplete(true);
    }
  });

  if (introComplete) return null;

  return (
    <points ref={pointsRef} material={mat}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={PARTICLE_COUNT}
          array={basePositions}
          itemSize={3}
        />
      </bufferGeometry>
    </points>
  );
};
