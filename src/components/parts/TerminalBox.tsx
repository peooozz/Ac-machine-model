import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { PARTS_BY_ID } from '../../data/parts';
import { createStudioMaterial } from '../../scene/materials';
import { getProceduralTextures } from '../../scene/proceduralTextures';
import { useMotorStore } from '../../store/useMotorStore';
import { PartWrapper } from './PartWrapper';

export const TerminalBox: React.FC = () => {
  const part = PARTS_BY_ID['terminal-box'];
  const lidGroupRef = useRef<THREE.Group>(null);
  const lidLiftRef = useRef(0);

  const materials = useMemo(() => {
    const tex = getProceduralTextures();
    return {
      boxIron: createStudioMaterial({
        color: '#2f3643',
        metalness: 0.5,
        roughness: 0.54,
        clearcoat: 0.14,
        bumpMap: tex.castIronBump,
        bumpScale: 0.012,
        cutawayAffected: false,
      }),
      insulatorBlock: createStudioMaterial({
        color: '#ffffff',
        metalness: 0.08,
        roughness: 0.7,
        map: tex.terminalLabelMap,
        cutawayAffected: false,
      }),
      brassStud: createStudioMaterial({
        color: '#fbbf24',
        metalness: 0.95,
        roughness: 0.22,
        cutawayAffected: false,
      }),
      copperLink: createStudioMaterial({
        color: '#ea580c',
        metalness: 0.92,
        roughness: 0.25,
        cutawayAffected: false,
      }),
      glandSteel: createStudioMaterial({
        color: '#94a3b8',
        metalness: 0.92,
        roughness: 0.28,
        cutawayAffected: false,
      }),
      phaseU: createStudioMaterial({
        color: '#c84b31',
        metalness: 0.35,
        roughness: 0.38,
        cutawayAffected: false,
      }),
      phaseV: createStudioMaterial({
        color: '#d49b35',
        metalness: 0.35,
        roughness: 0.38,
        cutawayAffected: false,
      }),
      phaseW: createStudioMaterial({
        color: '#3d6cb9',
        metalness: 0.35,
        roughness: 0.38,
        cutawayAffected: false,
      }),
    };
  }, []);

  const selectedPartId = useMotorStore((s) => s.selectedPartId);
  const hoveredPartId = useMotorStore((s) => s.hoveredPartId);
  const mode = useMotorStore((s) => s.mode);
  const cutaway = useMotorStore((s) => s.cutaway);
  const { invalidate } = useThree();

  // Lift cover smoothly when Terminal Box is inspected, in Exploded mode, or Cutaway
  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const shouldOpen =
      selectedPartId === part.id ||
      hoveredPartId === part.id ||
      mode === 'EXPLODED' ||
      cutaway;
    const target = shouldOpen ? 1 : 0;
    if (Math.abs(target - lidLiftRef.current) > 0.002) {
      lidLiftRef.current = THREE.MathUtils.damp(lidLiftRef.current, target, 8, dt);
      if (lidGroupRef.current) {
        lidGroupRef.current.position.y = 0.26 + lidLiftRef.current * 0.34;
        lidGroupRef.current.rotation.z = lidLiftRef.current * 0.22;
      }
      invalidate();
    }
  });

  useEffect(() => {
    return () => {
      Object.values(materials).forEach((m) => m.dispose());
    };
  }, [materials]);

  // 2x3 terminal post grid: front row U1/V1/W1, rear row W2/U2/V2
  const columns = [
    { x: -0.17, label: 'U1', mat: materials.phaseU },
    { x: 0, label: 'V1', mat: materials.phaseV },
    { x: 0.17, label: 'W1', mat: materials.phaseW },
  ];

  return (
    <PartWrapper part={part}>
      {/* Open-top lower cast-iron junction housing */}
      <mesh
        position={[0, 0.02, 0]}
        material={materials.boxIron}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[0.68, 0.08, 0.68]} />
      </mesh>
      {/* 4 housing perimeter walls */}
      <mesh position={[0, 0.14, 0.305]} material={materials.boxIron} castShadow>
        <boxGeometry args={[0.68, 0.2, 0.07]} />
      </mesh>
      <mesh position={[0, 0.14, -0.305]} material={materials.boxIron} castShadow>
        <boxGeometry args={[0.68, 0.2, 0.07]} />
      </mesh>
      <mesh position={[-0.305, 0.14, 0]} material={materials.boxIron} castShadow>
        <boxGeometry args={[0.07, 0.2, 0.54]} />
      </mesh>
      <mesh position={[0.305, 0.14, 0]} material={materials.boxIron} castShadow>
        <boxGeometry args={[0.07, 0.2, 0.54]} />
      </mesh>

      {/* Side cable gland entry (+X side) */}
      <mesh
        position={[0.41, 0.13, 0]}
        rotation={[0, 0, Math.PI / 2]}
        material={materials.glandSteel}
        castShadow
      >
        <cylinderGeometry args={[0.08, 0.09, 0.16, 16]} />
      </mesh>

      {/* Phenolic terminal block base */}
      <mesh position={[0, 0.1, 0]} material={materials.insulatorBlock}>
        <boxGeometry args={[0.48, 0.08, 0.42]} />
      </mesh>

      {/* U1/V1/W1 & W2/U2/V2 brass terminal posts + copper Delta links */}
      {columns.map((col) => (
        <group key={col.label}>
          {[0.1, -0.1].map((zOff, rowIdx) => (
            <group key={rowIdx} position={[col.x, 0.18, zOff]}>
              <mesh material={col.mat}>
                <cylinderGeometry args={[0.036, 0.036, 0.024, 16]} />
              </mesh>
              <mesh position={[0, 0.032, 0]} material={materials.brassStud}>
                <cylinderGeometry args={[0.02, 0.02, 0.075, 12]} />
              </mesh>
              <mesh position={[0, 0.028, 0]} material={materials.brassStud}>
                <cylinderGeometry args={[0.032, 0.032, 0.022, 6]} />
              </mesh>
            </group>
          ))}
          {/* Copper Delta bridge connecting front & back stud */}
          <mesh position={[col.x, 0.165, 0]} material={materials.copperLink}>
            <boxGeometry args={[0.042, 0.014, 0.24]} />
          </mesh>
        </group>
      ))}

      {/* Removable / lifting cast-iron top lid */}
      <group ref={lidGroupRef} position={[0, 0.26, 0]}>
        <mesh material={materials.boxIron} castShadow receiveShadow>
          <boxGeometry args={[0.72, 0.055, 0.72]} />
        </mesh>
        {/* 4 corner lid screws */}
        {[
          [-0.28, 0.035, -0.28],
          [0.28, 0.035, -0.28],
          [-0.28, 0.035, 0.28],
          [0.28, 0.035, 0.28],
        ].map(([x, y, z], i) => (
          <mesh
            key={i}
            position={[x, y, z]}
            material={materials.glandSteel}
          >
            <cylinderGeometry args={[0.024, 0.024, 0.02, 6]} />
          </mesh>
        ))}
      </group>
    </PartWrapper>
  );
};
