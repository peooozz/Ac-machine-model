import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { PARTS_BY_ID } from '../../data/parts';
import { createStudioMaterial } from '../../scene/materials';
import { PartWrapper } from './PartWrapper';

const BAR_COUNT = 28;
const SKEW_ANGLE = (Math.PI * 2) / BAR_COUNT;
const END_RING_FINS = 14;

interface SquirrelCageProps {
  workingSpinRef: React.MutableRefObject<number>;
}

export const SquirrelCage: React.FC<SquirrelCageProps> = ({ workingSpinRef }) => {
  const part = PARTS_BY_ID['squirrel-cage'];
  const barsRef = useRef<THREE.InstancedMesh>(null);
  const ringFinsRef = useRef<THREE.InstancedMesh>(null);

  const aluminiumMat = useMemo(
    () =>
      createStudioMaterial({
        color: '#cbd5e1',
        metalness: 0.9,
        roughness: 0.28,
        cutawayAffected: false,
      }),
    []
  );

  // Skewed rotor conductor bar aligned with the skewed RotorCore slots
  const barGeometry = useMemo(() => {
    const start = new THREE.Vector3(0, 0, -0.97);
    const end = new THREE.Vector3(0, 0, 0.97);
    const len = start.distanceTo(end);
    return new THREE.CylinderGeometry(0.036, 0.036, len, 10);
  }, []);

  const endRingGeometry = useMemo(() => {
    const pts = [
      new THREE.Vector2(0.62, -0.055),
      new THREE.Vector2(0.805, -0.055),
      new THREE.Vector2(0.805, 0.055),
      new THREE.Vector2(0.62, 0.055),
      new THREE.Vector2(0.62, -0.055),
    ];
    const geo = new THREE.LatheGeometry(pts, 48);
    geo.rotateX(Math.PI / 2);
    geo.computeVertexNormals();
    return geo;
  }, []);

  const ringFinGeometry = useMemo(() => new THREE.BoxGeometry(0.024, 0.11, 0.075), []);

  useEffect(() => {
    const mesh = barsRef.current;
    if (!mesh) return;

    const rBar = 0.742;
    const zHalf = 0.96;
    const step = (Math.PI * 2) / BAR_COUNT;
    const up = new THREE.Vector3(0, 1, 0);
    const p1 = new THREE.Vector3();
    const p2 = new THREE.Vector3();
    const mid = new THREE.Vector3();
    const dir = new THREE.Vector3();
    const quat = new THREE.Quaternion();
    const scale = new THREE.Vector3(1, 1, 1);
    const mat = new THREE.Matrix4();

    for (let i = 0; i < BAR_COUNT; i++) {
      // Align with slot center at mid-plane (step * 0.72)
      const baseAngle = i * step + step * 0.72;
      const aStart = baseAngle - SKEW_ANGLE * 0.5;
      const aEnd = baseAngle + SKEW_ANGLE * 0.5;

      p1.set(Math.cos(aStart) * rBar, Math.sin(aStart) * rBar, -zHalf);
      p2.set(Math.cos(aEnd) * rBar, Math.sin(aEnd) * rBar, zHalf);

      mid.addVectors(p1, p2).multiplyScalar(0.5);
      dir.subVectors(p2, p1).normalize();
      quat.setFromUnitVectors(up, dir);

      mat.compose(mid, quat, scale);
      mesh.setMatrixAt(i, mat);
    }
    mesh.instanceMatrix.needsUpdate = true;
  }, []);

  useEffect(() => {
    const mesh = ringFinsRef.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    let idx = 0;
    for (const zSide of [-1.05, 1.05]) {
      for (let i = 0; i < END_RING_FINS; i++) {
        const a = (i / END_RING_FINS) * Math.PI * 2;
        const r = 0.715;
        dummy.position.set(Math.cos(a) * r, Math.sin(a) * r, zSide);
        dummy.rotation.set(0, 0, a - Math.PI / 2);
        dummy.updateMatrix();
        mesh.setMatrixAt(idx++, dummy.matrix);
      }
    }
    mesh.instanceMatrix.needsUpdate = true;
  }, []);

  useEffect(() => {
    return () => {
      barGeometry.dispose();
      endRingGeometry.dispose();
      ringFinGeometry.dispose();
      aluminiumMat.dispose();
    };
  }, [barGeometry, endRingGeometry, ringFinGeometry, aluminiumMat]);

  return (
    <PartWrapper part={part} workingSpinRef={workingSpinRef}>
      <instancedMesh
        ref={barsRef}
        args={[barGeometry, aluminiumMat, BAR_COUNT]}
        castShadow
        receiveShadow
      />
      <mesh
        position={[0, 0, -0.97]}
        geometry={endRingGeometry}
        material={aluminiumMat}
        castShadow
        receiveShadow
      />
      <mesh
        position={[0, 0, 0.97]}
        geometry={endRingGeometry}
        material={aluminiumMat}
        castShadow
        receiveShadow
      />
      <instancedMesh
        ref={ringFinsRef}
        args={[ringFinGeometry, aluminiumMat, END_RING_FINS * 2]}
        castShadow
      />
    </PartWrapper>
  );
};
