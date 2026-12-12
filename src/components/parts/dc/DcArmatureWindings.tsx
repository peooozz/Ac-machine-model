import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { getPartById } from '../../../data/machineRegistry';
import { createStudioMaterial } from '../../../scene/materials';
import { PartWrapper } from '../PartWrapper';

const SLOTS = 24;

interface DcArmatureWindingsProps {
  workingSpinRef: React.MutableRefObject<number>;
}

function slotAngle(slot: number): number {
  return ((slot + 0.72) / SLOTS) * Math.PI * 2;
}

function buildArmatureLapCoil(slotA: number): THREE.TubeGeometry {
  const slotB = (slotA + 6) % SLOTS; // 90° pole pitch for 4-pole lap winding
  const rSlot = 0.735;
  const rEndFront = 0.72;
  const rCommLead = 0.54;
  const zFront = 0.74;
  const zRear = -0.74;

  const a1 = slotAngle(slotA);
  let a2 = slotAngle(slotB);
  let delta = a2 - a1;
  while (delta > Math.PI) delta -= Math.PI * 2;
  while (delta < -Math.PI) delta += Math.PI * 2;
  a2 = a1 + delta;
  const aMid = a1 + delta * 0.5;

  const p = (r: number, a: number, z: number) =>
    new THREE.Vector3(Math.cos(a) * r, Math.sin(a) * r, z);

  const pts: THREE.Vector3[] = [
    p(rSlot, a1, zRear),
    p(rSlot, a1, 0),
    p(rSlot, a1, zFront),
    p(rEndFront, a1 + delta * 0.15, zFront + 0.14),
    p(rEndFront - 0.02, aMid, zFront + 0.18),
    p(rEndFront, a2 - delta * 0.15, zFront + 0.14),
    p(rSlot, a2, zFront),
    p(rSlot, a2, 0),
    p(rSlot, a2, zRear),
    p(rCommLead, a2 - delta * 0.25, zRear - 0.12),
    p(rCommLead - 0.03, aMid, zRear - 0.16),
    p(rCommLead, a1 + delta * 0.25, zRear - 0.12),
  ];

  const curve = new THREE.CatmullRomCurve3(pts, true, 'centripetal', 0.45);
  return new THREE.TubeGeometry(curve, 48, 0.024, 8, true);
}

export const DcArmatureWindings: React.FC<DcArmatureWindingsProps> = ({
  workingSpinRef,
}) => {
  const part = getPartById('dc-armature-windings')!;
  const linersRef = useRef<THREE.InstancedMesh>(null);

  const materials = useMemo(
    () => ({
      copper: createStudioMaterial({
        color: '#d9783e',
        metalness: 0.9,
        roughness: 0.2,
        clearcoat: 0.6,
        clearcoatRoughness: 0.12,
        cutawayAffected: false,
      }),
      nomex: createStudioMaterial({
        color: '#e7dec8',
        metalness: 0.05,
        roughness: 0.78,
        cutawayAffected: false,
      }),
      band: createStudioMaterial({
        color: '#f1f5f9',
        metalness: 0.1,
        roughness: 0.6,
        cutawayAffected: false,
      }),
    }),
    []
  );

  // Build 12 overlapping full-pitch drum coil pairs filling all 24 slots
  const coilGeometries = useMemo(() => {
    const geos: THREE.TubeGeometry[] = [];
    for (let s = 0; s < SLOTS; s += 2) {
      geos.push(buildArmatureLapCoil(s));
    }
    return geos;
  }, []);

  const linerGeo = useMemo(() => new THREE.BoxGeometry(0.068, 0.085, 0.04), []);

  useEffect(() => {
    const mesh = linersRef.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    let idx = 0;
    for (const zSide of [-0.73, 0.73]) {
      for (let s = 0; s < SLOTS; s++) {
        const a = slotAngle(s);
        dummy.position.set(Math.cos(a) * 0.735, Math.sin(a) * 0.735, zSide);
        dummy.rotation.set(0, 0, a - Math.PI / 2);
        dummy.updateMatrix();
        mesh.setMatrixAt(idx++, dummy.matrix);
      }
    }
    mesh.instanceMatrix.needsUpdate = true;
  }, []);

  useEffect(() => {
    return () => {
      coilGeometries.forEach((g) => g.dispose());
      linerGeo.dispose();
      Object.values(materials).forEach((m) => m.dispose());
    };
  }, [coilGeometries, linerGeo, materials]);

  return (
    <PartWrapper part={part} workingSpinRef={workingSpinRef}>
      {coilGeometries.map((geo, i) => (
        <mesh
          key={i}
          geometry={geo}
          material={materials.copper}
          castShadow
          receiveShadow
        />
      ))}

      <instancedMesh
        ref={linersRef}
        args={[linerGeo, materials.nomex, SLOTS * 2]}
      />

      {/* End-winding binding cord rings */}
      {[-0.81, 0.81].map((z) => (
        <mesh key={z} position={[0, 0, z]} material={materials.band}>
          <torusGeometry args={[0.745, 0.011, 8, 48]} />
        </mesh>
      ))}
    </PartWrapper>
  );
};
