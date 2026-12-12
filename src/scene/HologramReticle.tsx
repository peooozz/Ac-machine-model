import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { getPartById } from '../data/machineRegistry';
import { useMotorStore } from '../store/useMotorStore';

/**
 * Subtle architectural CAD hairline ring that quietly frames only the
 * actively clicked/inspected component (zero clutter when idle).
 */
export const HologramReticle: React.FC = () => {
  const rootRef = useRef<THREE.Group>(null);
  const ringRef = useRef<THREE.Group>(null);
  const currentPosRef = useRef(new THREE.Vector3(0, 0, 0));
  const currentScaleRef = useRef(0.001);

  const selectedPartId = useMotorStore((s) => s.selectedPartId);
  const introComplete = useMotorStore((s) => s.introComplete);

  const activePart = getPartById(selectedPartId);

  const material = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: new THREE.Color('#d9ab73'),
        transparent: true,
        opacity: 0.42,
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
    []
  );

  useEffect(() => {
    return () => material.dispose();
  }, [material]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const explodeAmount = useMotorStore.getState().explodeAmount;

    const targetScale =
      introComplete && activePart
        ? activePart.id.includes('terminal-box')
          ? 0.68
          : activePart.id.includes('shaft')
            ? 0.85
            : activePart.id === 'dc-commutator'
              ? 0.72
              : 1.65
        : 0.001;

    currentScaleRef.current = THREE.MathUtils.damp(
      currentScaleRef.current,
      targetScale,
      8,
      dt
    );

    if (activePart) {
      const tx = THREE.MathUtils.lerp(
        activePart.assembledPos[0],
        activePart.explodedPos[0],
        explodeAmount
      );
      const ty = THREE.MathUtils.lerp(
        activePart.assembledPos[1],
        activePart.explodedPos[1],
        explodeAmount
      );
      const tz = THREE.MathUtils.lerp(
        activePart.assembledPos[2],
        activePart.explodedPos[2],
        explodeAmount
      );
      currentPosRef.current.x = THREE.MathUtils.damp(currentPosRef.current.x, tx, 9, dt);
      currentPosRef.current.y = THREE.MathUtils.damp(currentPosRef.current.y, ty, 9, dt);
      currentPosRef.current.z = THREE.MathUtils.damp(currentPosRef.current.z, tz, 9, dt);
      material.color.set(activePart.highlightColor);
    }

    if (rootRef.current) {
      rootRef.current.position.copy(currentPosRef.current);
      rootRef.current.scale.setScalar(currentScaleRef.current);
      rootRef.current.visible = currentScaleRef.current > 0.02;
    }

    if (ringRef.current) {
      ringRef.current.rotation.z += dt * 0.22;
    }
  });

  return (
    <group ref={rootRef}>
      <group ref={ringRef}>
        {[0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2].map((angle, i) => (
          <mesh key={i} rotation={[0, 0, angle]} material={material}>
            <ringGeometry args={[1.03, 1.038, 32, 1, 0, Math.PI * 0.36]} />
          </mesh>
        ))}
      </group>
    </group>
  );
};
