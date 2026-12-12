import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { getPartById } from '../../../data/machineRegistry';
import { createStudioMaterial } from '../../../scene/materials';
import { getProceduralTextures } from '../../../scene/proceduralTextures';
import { PartWrapper } from '../PartWrapper';

const SEGMENTS = 24;

interface DcCommutatorProps {
  workingSpinRef: React.MutableRefObject<number>;
}

export const DcCommutator: React.FC<DcCommutatorProps> = ({ workingSpinRef }) => {
  const part = getPartById('dc-commutator')!;
  const barsRef = useRef<THREE.InstancedMesh>(null);
  const risersRef = useRef<THREE.InstancedMesh>(null);

  const materials = useMemo(() => {
    const tex = getProceduralTextures();
    return {
      copperBar: createStudioMaterial({
        color: '#e08951',
        metalness: 0.96,
        roughness: 0.18,
        map: tex.brushedSteelMap,
        cutawayAffected: false,
      }),
      micaCore: createStudioMaterial({
        color: '#1e1918',
        metalness: 0.1,
        roughness: 0.78,
        cutawayAffected: false,
      }),
      clampSteel: createStudioMaterial({
        color: '#94a3b8',
        metalness: 0.92,
        roughness: 0.28,
        cutawayAffected: false,
      }),
    };
  }, []);

  // Trapezoidal copper commutator bar leaving dark mica gap between adjacent bars
  const barGeo = useMemo(() => {
    const halfAng = (Math.PI * 2) / SEGMENTS * 0.41;
    const rIn = 0.34;
    const rOut = 0.44;
    const shape = new THREE.Shape();
    shape.moveTo(Math.sin(-halfAng) * rIn, Math.cos(-halfAng) * rIn);
    shape.lineTo(Math.sin(-halfAng) * rOut, Math.cos(-halfAng) * rOut);
    shape.lineTo(Math.sin(halfAng) * rOut, Math.cos(halfAng) * rOut);
    shape.lineTo(Math.sin(halfAng) * rIn, Math.cos(halfAng) * rIn);
    shape.closePath();

    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.36,
      bevelEnabled: true,
      bevelSize: 0.004,
      bevelThickness: 0.004,
      bevelSegments: 1,
    });
    geo.translate(0, 0, -0.18);
    geo.computeVertexNormals();
    return geo;
  }, []);

  const riserGeo = useMemo(() => new THREE.BoxGeometry(0.032, 0.13, 0.04), []);

  const coreGeo = useMemo(() => {
    const pts = [
      new THREE.Vector2(0.24, -0.2),
      new THREE.Vector2(0.34, -0.2),
      new THREE.Vector2(0.34, 0.2),
      new THREE.Vector2(0.24, 0.2),
      new THREE.Vector2(0.24, -0.2),
    ];
    const geo = new THREE.LatheGeometry(pts, 40);
    geo.rotateX(Math.PI / 2);
    return geo;
  }, []);

  useEffect(() => {
    const dummy = new THREE.Object3D();
    if (barsRef.current) {
      for (let i = 0; i < SEGMENTS; i++) {
        const a = (i / SEGMENTS) * Math.PI * 2;
        dummy.position.set(0, 0, 0);
        dummy.rotation.set(0, 0, a);
        dummy.updateMatrix();
        barsRef.current.setMatrixAt(i, dummy.matrix);
      }
      barsRef.current.instanceMatrix.needsUpdate = true;
    }

    if (risersRef.current) {
      for (let i = 0; i < SEGMENTS; i++) {
        const a = (i / SEGMENTS) * Math.PI * 2;
        const r = 0.485;
        dummy.position.set(Math.sin(a) * r, Math.cos(a) * r, 0.175);
        dummy.rotation.set(0, 0, -a);
        dummy.updateMatrix();
        risersRef.current.setMatrixAt(i, dummy.matrix);
      }
      risersRef.current.instanceMatrix.needsUpdate = true;
    }
  }, []);

  useEffect(() => {
    return () => {
      barGeo.dispose();
      riserGeo.dispose();
      coreGeo.dispose();
      Object.values(materials).forEach((m) => m.dispose());
    };
  }, [barGeo, riserGeo, coreGeo, materials]);

  return (
    <PartWrapper part={part} workingSpinRef={workingSpinRef}>
      <mesh geometry={coreGeo} material={materials.micaCore} castShadow />

      <instancedMesh
        ref={barsRef}
        args={[barGeo, materials.copperBar, SEGMENTS]}
        castShadow
        receiveShadow
      />

      {/* Copper coil riser lugs on armature side */}
      <instancedMesh
        ref={risersRef}
        args={[riserGeo, materials.copperBar, SEGMENTS]}
        castShadow
      />

      {/* Rear clamping V-ring */}
      <mesh position={[0, 0, -0.195]} material={materials.clampSteel}>
        <torusGeometry args={[0.31, 0.025, 10, 36]} />
      </mesh>
    </PartWrapper>
  );
};
