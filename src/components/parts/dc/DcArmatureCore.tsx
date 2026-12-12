import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { getPartById } from '../../../data/machineRegistry';
import { createStudioMaterial } from '../../../scene/materials';
import { getProceduralTextures } from '../../../scene/proceduralTextures';
import { PartWrapper } from '../PartWrapper';

const ARMATURE_LAMINATIONS = 46;
const ARMATURE_SLOTS = 24;

interface DcArmatureCoreProps {
  workingSpinRef: React.MutableRefObject<number>;
}

export const DcArmatureCore: React.FC<DcArmatureCoreProps> = ({
  workingSpinRef,
}) => {
  const part = getPartById('dc-armature-core')!;
  const meshRef = useRef<THREE.InstancedMesh>(null);

  const material = useMemo(() => {
    const tex = getProceduralTextures();
    return createStudioMaterial({
      color: '#788496',
      metalness: 0.95,
      roughness: 0.3,
      map: tex.brushedSteelMap,
      cutawayAffected: false,
    });
  }, []);

  // Laminated silicon-steel armature drum with 24 straight slots + 6 axial ventilation ducts
  const laminationGeo = useMemo(() => {
    const rOuter = 0.805;
    const rSlotBottom = 0.665;
    const rShaftBore = 0.24;

    const shape = new THREE.Shape();
    const step = (Math.PI * 2) / ARMATURE_SLOTS;

    for (let i = 0; i < ARMATURE_SLOTS; i++) {
      const a0 = i * step;
      const aToothEnd = a0 + step * 0.44;
      const aSlotStart = a0 + step * 0.47;
      const aSlotEnd = a0 + step * 0.97;

      if (i === 0) {
        shape.moveTo(Math.cos(a0) * rOuter, Math.sin(a0) * rOuter);
      } else {
        shape.lineTo(Math.cos(a0) * rOuter, Math.sin(a0) * rOuter);
      }
      shape.lineTo(Math.cos(aToothEnd) * rOuter, Math.sin(aToothEnd) * rOuter);
      shape.lineTo(Math.cos(aSlotStart) * rSlotBottom, Math.sin(aSlotStart) * rSlotBottom);
      shape.lineTo(Math.cos(aSlotEnd - step * 0.03) * rSlotBottom, Math.sin(aSlotEnd - step * 0.03) * rSlotBottom);
      shape.lineTo(Math.cos(aSlotEnd) * rOuter, Math.sin(aSlotEnd) * rOuter);
    }
    shape.closePath();

    const shaftHole = new THREE.Path();
    shaftHole.absarc(0, 0, rShaftBore, 0, Math.PI * 2, true);
    shape.holes.push(shaftHole);

    // 6 internal axial cooling ducts
    for (let d = 0; d < 6; d++) {
      const a = (d / 6) * Math.PI * 2;
      const duct = new THREE.Path();
      duct.absarc(Math.cos(a) * 0.44, Math.sin(a) * 0.44, 0.065, 0, Math.PI * 2, true);
      shape.holes.push(duct);
    }

    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.026,
      bevelEnabled: false,
      curveSegments: 24,
      steps: 1,
    });
    geo.translate(0, 0, -0.013);
    geo.computeVertexNormals();
    return geo;
  }, []);

  useEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    const span = 1.42;
    for (let i = 0; i < ARMATURE_LAMINATIONS; i++) {
      const z = -span / 2 + (i / (ARMATURE_LAMINATIONS - 1)) * span;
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
    <PartWrapper part={part} workingSpinRef={workingSpinRef}>
      <instancedMesh
        ref={meshRef}
        args={[laminationGeo, material, ARMATURE_LAMINATIONS]}
        castShadow
        receiveShadow
      />
    </PartWrapper>
  );
};
