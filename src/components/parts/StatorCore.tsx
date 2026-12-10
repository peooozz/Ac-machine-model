import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { PARTS_BY_ID } from '../../data/parts';
import { createStudioMaterial } from '../../scene/materials';
import { getProceduralTextures } from '../../scene/proceduralTextures';
import { PartWrapper } from './PartWrapper';

const LAMINATION_COUNT = 52;
const STATOR_SLOTS = 36;

export const StatorCore: React.FC = () => {
  const part = PARTS_BY_ID['stator-core'];
  const meshRef = useRef<THREE.InstancedMesh>(null);

  const material = useMemo(() => {
    const tex = getProceduralTextures();
    return createStudioMaterial({
      color: '#6e7b8e',
      metalness: 0.94,
      roughness: 0.34,
      map: tex.brushedSteelMap,
      cutawayAffected: true,
    });
  }, []);

  // Single electrical-steel lamination with 36 inner stator teeth & slots
  const laminationGeo = useMemo(() => {
    const rOuter = 1.255;
    const rTooth = 0.85;
    const rSlot = 1.075;

    const shape = new THREE.Shape();
    shape.absarc(0, 0, rOuter, 0, Math.PI * 2, false);

    // Inner hole path wound clockwise (opposite outer CCW)
    const hole = new THREE.Path();
    const step = (Math.PI * 2) / STATOR_SLOTS;

    for (let i = STATOR_SLOTS - 1; i >= 0; i--) {
      const a0 = i * step;
      const aToothEnd = a0 + step * 0.44;
      const aSlotStart = a0 + step * 0.47;
      const aSlotEnd = a0 + step * 0.97;
      const aToothResume = a0 + step * 1.0;

      // Trace clockwise symmetrically across each slot pitch
      if (i === STATOR_SLOTS - 1) {
        hole.moveTo(Math.cos(aToothResume) * rTooth, Math.sin(aToothResume) * rTooth);
      }
      hole.lineTo(Math.cos(aSlotEnd) * rTooth, Math.sin(aSlotEnd) * rTooth);
      hole.lineTo(Math.cos(aSlotEnd - step * 0.03) * rSlot, Math.sin(aSlotEnd - step * 0.03) * rSlot);
      hole.lineTo(Math.cos(aSlotStart) * rSlot, Math.sin(aSlotStart) * rSlot);
      hole.lineTo(Math.cos(aToothEnd) * rTooth, Math.sin(aToothEnd) * rTooth);
      hole.lineTo(Math.cos(a0) * rTooth, Math.sin(a0) * rTooth);
    }
    hole.closePath();
    shape.holes.push(hole);

    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.032,
      bevelEnabled: false,
      curveSegments: 48,
      steps: 1,
    });
    geo.translate(0, 0, -0.016);
    geo.computeVertexNormals();
    return geo;
  }, []);

  useEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    const span = 1.92;
    for (let i = 0; i < LAMINATION_COUNT; i++) {
      const z = -span / 2 + (i / (LAMINATION_COUNT - 1)) * span;
      dummy.position.set(0, 0, z);
      dummy.rotation.set(0, 0, 0);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  }, []);

  useEffect(() => {
    return () => {
      laminationGeo.dispose();
      material.dispose();
    };
  }, [laminationGeo, material]);

  return (
    <PartWrapper part={part}>
      <instancedMesh
        ref={meshRef}
        args={[laminationGeo, material, LAMINATION_COUNT]}
        castShadow
        receiveShadow
      />
    </PartWrapper>
  );
};
