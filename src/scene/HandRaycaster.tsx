import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { getPartById } from '../data/machineRegistry';
import { getLocalizedPart } from '../data/parts';
import { handPointerState } from '../hooks/handTrackingState';
import { useMotorStore } from '../store/useMotorStore';

function findMotorPartId(obj: THREE.Object3D | null): string | null {
  let curr: THREE.Object3D | null = obj;
  while (curr) {
    if (curr.userData && typeof curr.userData.motorPartId === 'string') {
      return curr.userData.motorPartId;
    }
    curr = curr.parent;
  }
  return null;
}

/**
 * Projects the MediaPipe index-finger pointer into Three.js 3D space:
 * - Highlights hovered motor components in real time
 * - Selects & displays component info via either thumb-index pinch OR 0.65s finger dwell touch
 */
export const HandRaycaster: React.FC = () => {
  const handTrackingEnabled = useMotorStore((s) => s.handTrackingEnabled);
  const { camera, scene, invalidate } = useThree();

  const raycaster = useMemo(() => new THREE.Raycaster(), []);
  const ndc = useMemo(() => new THREE.Vector2(), []);

  const lastHitIdRef = useRef<string | null>(null);
  const dwellSecondsRef = useRef(0);
  const cooldownRef = useRef(0);

  useFrame((_, delta) => {
    if (!handTrackingEnabled) return;

    const dt = Math.min(delta, 0.05);
    if (cooldownRef.current > 0) {
      cooldownRef.current = Math.max(0, cooldownRef.current - dt);
    }

    if (
      !handPointerState.detected ||
      handPointerState.gesture !== 'POINT_INDEX'
    ) {
      dwellSecondsRef.current = 0;
      handPointerState.dwellProgress = 0;
      handPointerState.hoveredPartName = null;
      handPointerState.pinchEdge = false;
      return;
    }

    ndc.set(
      handPointerState.pointerX * 2 - 1,
      -(handPointerState.pointerY * 2 - 1)
    );
    raycaster.setFromCamera(ndc, camera);

    const hits = raycaster.intersectObjects(scene.children, true);
    let hitPartId: string | null = null;
    for (const h of hits) {
      if (!h.object.visible) continue;
      const found = findMotorPartId(h.object);
      if (found) {
        hitPartId = found;
        break;
      }
    }

    const store = useMotorStore.getState();
    if (store.hoveredPartId !== hitPartId) {
      store.setHoveredPart(hitPartId);
      invalidate();
    }

    if (hitPartId) {
      const part = getPartById(hitPartId);
      handPointerState.hoveredPartName = part
        ? getLocalizedPart(part, store.language).name
        : null;

      if (hitPartId === lastHitIdRef.current) {
        if (cooldownRef.current <= 0 && store.selectedPartId !== hitPartId) {
          dwellSecondsRef.current += dt;
          handPointerState.dwellProgress = Math.min(
            1,
            dwellSecondsRef.current / 0.68
          );
        } else {
          handPointerState.dwellProgress = 0;
        }
      } else {
        lastHitIdRef.current = hitPartId;
        dwellSecondsRef.current = 0;
        handPointerState.dwellProgress = 0;
      }

      if (
        (handPointerState.pinchEdge || dwellSecondsRef.current >= 0.68) &&
        cooldownRef.current <= 0
      ) {
        store.selectPart(hitPartId);
        dwellSecondsRef.current = 0;
        handPointerState.dwellProgress = 0;
        cooldownRef.current = 1.1;
        invalidate();
      }
    } else {
      lastHitIdRef.current = null;
      dwellSecondsRef.current = 0;
      handPointerState.dwellProgress = 0;
      handPointerState.hoveredPartName = null;
    }

    handPointerState.pinchEdge = false;
  });

  return null;
};
