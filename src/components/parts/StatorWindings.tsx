import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { PARTS_BY_ID } from '../../data/parts';
import { createStudioMaterial } from '../../scene/materials';
import { useMotorStore } from '../../store/useMotorStore';
import { PartWrapper } from './PartWrapper';

const TOTAL_SLOTS = 36;

interface PhaseSpec {
  key: 'U' | 'V' | 'W';
  color: string;
  phaseShiftRad: number;
  endRadius: number;
  coilPairs: [number, number][];
}

// 4-pole, 36-slot 3-phase full-pitch winding layout (3 slots/pole/phase)
const PHASE_SPECS: PhaseSpec[] = [
  {
    key: 'U',
    color: '#c85038', // Copper-Crimson sleeve
    phaseShiftRad: 0,
    endRadius: 0.955,
    coilPairs: [
      [0, 9],
      [1, 10],
      [2, 11],
      [18, 27],
      [19, 28],
      [20, 29],
    ],
  },
  {
    key: 'V',
    color: '#d49b35', // Amber-Gold copper enamel
    phaseShiftRad: (2 * Math.PI) / 3,
    endRadius: 1.03,
    coilPairs: [
      [6, 15],
      [7, 16],
      [8, 17],
      [24, 33],
      [25, 34],
      [26, 35],
    ],
  },
  {
    key: 'W',
    color: '#4673b8', // Slate-Cobalt industrial sleeve
    phaseShiftRad: (4 * Math.PI) / 3,
    endRadius: 1.105,
    coilPairs: [
      [12, 21],
      [13, 22],
      [14, 23],
      [30, 3],
      [31, 4],
      [32, 5],
    ],
  },
];

function slotCenterAngle(slotIndex: number): number {
  return ((slotIndex + 0.72) / TOTAL_SLOTS) * Math.PI * 2;
}

function buildCoilLoopGeometry(
  slotA: number,
  slotB: number,
  endRadius: number
): THREE.TubeGeometry {
  const rSlot = 0.965;
  const zCore = 0.99;
  const zEnd = 1.19 + (endRadius - 0.955) * 0.9;

  const a1 = slotCenterAngle(slotA);
  let a2 = slotCenterAngle(slotB);
  let delta = a2 - a1;
  while (delta > Math.PI) delta -= Math.PI * 2;
  while (delta < -Math.PI) delta += Math.PI * 2;
  a2 = a1 + delta;
  const aMid = a1 + delta * 0.5;

  const p = (r: number, a: number, z: number) =>
    new THREE.Vector3(Math.cos(a) * r, Math.sin(a) * r, z);

  const pts: THREE.Vector3[] = [
    p(rSlot, a1, -zCore),
    p(rSlot, a1, 0),
    p(rSlot, a1, zCore),
    p(endRadius, a1 + delta * 0.14, zEnd * 0.93),
    p(endRadius + 0.025, aMid, zEnd),
    p(endRadius, a2 - delta * 0.14, zEnd * 0.93),
    p(rSlot, a2, zCore),
    p(rSlot, a2, 0),
    p(rSlot, a2, -zCore),
    p(endRadius, a2 - delta * 0.14, -zEnd * 0.93),
    p(endRadius + 0.025, aMid, -zEnd),
    p(endRadius, a1 + delta * 0.14, -zEnd * 0.93),
  ];

  const curve = new THREE.CatmullRomCurve3(pts, true, 'centripetal', 0.45);
  return new THREE.TubeGeometry(curve, 64, 0.032, 10, true);
}

export const StatorWindings: React.FC = () => {
  const part = PARTS_BY_ID['stator-windings'];
  const linersRef = useRef<THREE.InstancedMesh>(null);

  const phaseAssets = useMemo(() => {
    return PHASE_SPECS.map((spec) => {
      const mat = createStudioMaterial({
        color: spec.color,
        metalness: 0.88,
        roughness: 0.2,
        emissive: spec.color,
        emissiveIntensity: 0.08,
        clearcoat: 0.65,
        clearcoatRoughness: 0.12,
        cutawayAffected: true,
      });
      const geometries = spec.coilPairs.map(([a, b]) =>
        buildCoilLoopGeometry(a, b, spec.endRadius)
      );
      return { spec, mat, geometries };
    });
  }, []);

  const nomexMat = useMemo(
    () =>
      createStudioMaterial({
        color: '#e7dec8',
        metalness: 0.05,
        roughness: 0.78,
        cutawayAffected: true,
      }),
    []
  );

  const lacingMat = useMemo(
    () =>
      createStudioMaterial({
        color: '#f8fafc',
        metalness: 0.08,
        roughness: 0.65,
        cutawayAffected: true,
      }),
    []
  );

  const linerGeo = useMemo(() => new THREE.BoxGeometry(0.085, 0.09, 0.045), []);

  useEffect(() => {
    const mesh = linersRef.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    let idx = 0;
    for (const zSide of [-0.99, 0.99]) {
      for (let s = 0; s < TOTAL_SLOTS; s++) {
        const a = slotCenterAngle(s);
        const r = 0.965;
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
      linerGeo.dispose();
      nomexMat.dispose();
      lacingMat.dispose();
      phaseAssets.forEach(({ mat, geometries }) => {
        mat.dispose();
        geometries.forEach((g) => g.dispose());
      });
    };
  }, [phaseAssets, linerGeo, nomexMat, lacingMat]);

  useFrame((state) => {
    const { mode, frequencyHz } = useMotorStore.getState();
    if (mode === 'WORKING') {
      const visualOmega = (frequencyHz / 50) * 3.0;
      const theta = state.clock.elapsedTime * visualOmega;
      for (const { spec, mat } of phaseAssets) {
        const currentNorm = Math.abs(Math.sin(theta - spec.phaseShiftRad));
        mat.emissiveIntensity = 0.18 + currentNorm * 1.15;
      }
    } else {
      for (const { mat } of phaseAssets) {
        if (Math.abs(mat.emissiveIntensity - 0.08) > 0.01) {
          mat.emissiveIntensity = 0.08;
        }
      }
    }
  });

  return (
    <PartWrapper part={part}>
      {phaseAssets.map(({ spec, mat, geometries }) => (
        <group key={spec.key}>
          {geometries.map((geo, idx) => (
            <mesh
              key={`${spec.key}-${idx}`}
              geometry={geo}
              material={mat}
              castShadow
              receiveShadow
            />
          ))}
        </group>
      ))}

      {/* Ivory Nomex slot-liner insulation cuffs protruding from stator core ends */}
      <instancedMesh
        ref={linersRef}
        args={[linerGeo, nomexMat, TOTAL_SLOTS * 2]}
      />

      {/* Polyester end-turn binding lacing rings */}
      {[-1.18, 1.18].map((z) => (
        <mesh key={z} position={[0, 0, z]} material={lacingMat}>
          <torusGeometry args={[1.055, 0.012, 8, 56]} />
        </mesh>
      ))}
    </PartWrapper>
  );
};
