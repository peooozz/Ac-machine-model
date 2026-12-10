import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { PARTS_BY_ID } from '../../data/parts';
import { createStudioMaterial } from '../../scene/materials';
import { getProceduralTextures } from '../../scene/proceduralTextures';
import { PartWrapper } from './PartWrapper';

const ROTOR_LAMINATIONS = 44;
const ROTOR_SLOTS = 28;
const SKEW_ANGLE = (Math.PI * 2) / ROTOR_SLOTS; // 1 full slot pitch skew

interface RotorCoreProps {
  workingSpinRef: React.MutableRefObject<number>;
}

export const RotorCore: React.FC<RotorCoreProps> = ({ workingSpinRef }) => {
  const part = PARTS_BY_ID['rotor-core'];
  const meshRef = useRef<THREE.InstancedMesh>(null);

  const material = useMemo(() => {
    const tex = getProceduralTextures();
    return createStudioMaterial({
      color: '#7a8799',
      metalness: 0.96,
      roughness: 0.3,
      map: tex.brushedSteelMap,
      cutawayAffected: false,
    });
  }, []);

  // Laminated rotor disc with 28 outer skewed slots and central shaft bore
  const laminationGeo = useMemo(() => {
    const rOuter = 0.812;
    const rSlotBottom = 0.69;
    const rShaftBore = 0.24;

    const shape = new THREE.Shape();
    const step = (Math.PI * 2) / ROTOR_SLOTS;

    for (let i = 0; i < ROTOR_SLOTS; i++) {
      const a0 = i * step;
      const aToothEnd = a0 + step * 0.45;
      const aSlotMid = a0 + step * 0.72;
      const aSlotEnd = a0 + step * 0.98;

      if (i === 0) {
        shape.moveTo(Math.cos(a0) * rOuter, Math.sin(a0) * rOuter);
      } else {
        shape.lineTo(Math.cos(a0) * rOuter, Math.sin(a0) * rOuter);
      }
      shape.lineTo(Math.cos(aToothEnd) * rOuter, Math.sin(aToothEnd) * rOuter);
      shape.lineTo(
        Math.cos(aToothEnd + step * 0.03) * rSlotBottom,
        Math.sin(aToothEnd + step * 0.03) * rSlotBottom
      );
      shape.lineTo(
        Math.cos(aSlotMid) * (rSlotBottom - 0.008),
        Math.sin(aSlotMid) * (rSlotBottom - 0.008)
      );
      shape.lineTo(
        Math.cos(aSlotEnd - step * 0.03) * rSlotBottom,
        Math.sin(aSlotEnd - step * 0.03) * rSlotBottom
      );
      shape.lineTo(Math.cos(aSlotEnd) * rOuter, Math.sin(aSlotEnd) * rOuter);
    }
    shape.closePath();

    const shaftHole = new THREE.Path();
    shaftHole.absarc(0, 0, rShaftBore, 0, Math.PI * 2, true);
    shape.holes.push(shaftHole);

    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.036,
      bevelEnabled: false,
      curveSegments: 32,
      steps: 1,
    });
    geo.translate(0, 0, -0.018);
    geo.computeVertexNormals();
    return geo;
  }, []);

  useEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    const span = 1.84;
    for (let i = 0; i < ROTOR_LAMINATIONS; i++) {
      const frac = i / (ROTOR_LAMINATIONS - 1);
      const z = -span / 2 + frac * span;
      dummy.position.set(0, 0, z);
      dummy.rotation.set(0, 0, (frac - 0.5) * SKEW_ANGLE);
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
    <PartWrapper part={part} workingSpinRef={workingSpinRef}>
      <instancedMesh
        ref={meshRef}
        args={[laminationGeo, material, ROTOR_LAMINATIONS]}
        castShadow
        receiveShadow
      />
    </PartWrapper>
  );
};
