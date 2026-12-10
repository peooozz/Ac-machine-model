import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { PARTS_BY_ID } from '../../data/parts';
import { createStudioMaterial } from '../../scene/materials';
import { getProceduralTextures } from '../../scene/proceduralTextures';
import { PartWrapper } from './PartWrapper';

const BLADE_COUNT = 9;

interface CoolingFanProps {
  workingSpinRef: React.MutableRefObject<number>;
}

export const CoolingFan: React.FC<CoolingFanProps> = ({ workingSpinRef }) => {
  const part = PARTS_BY_ID['cooling-fan'];
  const bladesRef = useRef<THREE.InstancedMesh>(null);

  const materials = useMemo(() => {
    const tex = getProceduralTextures();
    return {
      fanBody: createStudioMaterial({
        color: '#2d3b50',
        metalness: 0.45,
        roughness: 0.36,
        clearcoat: 0.32,
        cutawayAffected: false,
      }),
      hubCollar: createStudioMaterial({
        color: '#cbd5e1',
        metalness: 0.95,
        roughness: 0.24,
        map: tex.brushedSteelMap,
        cutawayAffected: false,
      }),
    };
  }, []);

  const hubGeo = useMemo(() => {
    const geo = new THREE.CylinderGeometry(0.24, 0.29, 0.24, 32);
    geo.rotateX(Math.PI / 2);
    return geo;
  }, []);

  const backplateGeo = useMemo(() => {
    const pts = [
      new THREE.Vector2(0.142, -0.04),
      new THREE.Vector2(0.96, -0.075),
      new THREE.Vector2(0.96, -0.025),
      new THREE.Vector2(0.142, 0.02),
      new THREE.Vector2(0.142, -0.04),
    ];
    const geo = new THREE.LatheGeometry(pts, 48);
    geo.rotateX(Math.PI / 2);
    geo.computeVertexNormals();
    return geo;
  }, []);

  // Tapered curved impeller blade profile extruded axially
  const bladeGeo = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(-0.015, 0.26);
    shape.quadraticCurveTo(0.055, 0.58, 0.015, 0.94);
    shape.lineTo(-0.02, 0.94);
    shape.quadraticCurveTo(0.015, 0.58, -0.038, 0.26);
    shape.closePath();

    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.22,
      bevelEnabled: true,
      bevelSize: 0.006,
      bevelThickness: 0.006,
      bevelSegments: 2,
    });
    geo.translate(0, 0, -0.24);
    geo.computeVertexNormals();
    return geo;
  }, []);

  useEffect(() => {
    const mesh = bladesRef.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    for (let i = 0; i < BLADE_COUNT; i++) {
      const a = (i / BLADE_COUNT) * Math.PI * 2;
      dummy.position.set(0, 0, 0);
      dummy.rotation.set(0, 0, a);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  }, []);

  useEffect(() => {
    return () => {
      hubGeo.dispose();
      backplateGeo.dispose();
      bladeGeo.dispose();
      Object.values(materials).forEach((m) => m.dispose());
    };
  }, [hubGeo, backplateGeo, bladeGeo, materials]);

  return (
    <PartWrapper part={part} workingSpinRef={workingSpinRef}>
      <mesh
        position={[0, 0, -0.02]}
        geometry={hubGeo}
        material={materials.hubCollar}
        castShadow
      />
      <mesh
        position={[0, 0, 0.02]}
        geometry={backplateGeo}
        material={materials.fanBody}
        castShadow
        receiveShadow
      />
      <instancedMesh
        ref={bladesRef}
        args={[bladeGeo, materials.fanBody, BLADE_COUNT]}
        castShadow
        receiveShadow
      />
    </PartWrapper>
  );
};
