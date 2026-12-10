import React, { useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { useMotorStore } from '../store/useMotorStore';
import { STATOR_CUTAWAY_PLANE } from './materials';

/**
 * Smoothly slides the shared stator clipping plane to match `cutaway` and `cutawayDepth`.
 * Depth 0 -> closed (+1.60), Depth 0.5 -> half centerline (0.0), Depth 1.0 -> deep (-0.95).
 */
export const CutawayController: React.FC = () => {
  const cutaway = useMotorStore((s) => s.cutaway);
  const cutawayDepth = useMotorStore((s) => s.cutawayDepth);
  const { invalidate } = useThree();
  const constantRef = useRef(12);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const activeConstant = THREE.MathUtils.lerp(1.55, -1.05, cutawayDepth);
    const target = cutaway ? activeConstant : 12;

    if (Math.abs(target - constantRef.current) > 0.004) {
      constantRef.current = THREE.MathUtils.damp(
        constantRef.current,
        target,
        9,
        dt
      );
      STATOR_CUTAWAY_PLANE.constant = constantRef.current;
      invalidate();
    } else if (STATOR_CUTAWAY_PLANE.constant !== target) {
      STATOR_CUTAWAY_PLANE.constant = target;
    }
  });

  return null;
};
