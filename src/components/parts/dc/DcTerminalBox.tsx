import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { getPartById } from '../../../data/machineRegistry';
import { createStudioMaterial } from '../../../scene/materials';
import { getProceduralTextures } from '../../../scene/proceduralTextures';
import { useMotorStore } from '../../../store/useMotorStore';
import { PartWrapper } from '../PartWrapper';

export const DcTerminalBox: React.FC = () => {
  const part = getPartById('dc-terminal-box')!;
  const lidGroupRef = useRef<THREE.Group>(null);
  const lidLiftRef = useRef(0);

  const materials = useMemo(() => {
    const tex = getProceduralTextures();
    return {
      boxIron: createStudioMaterial({
        color: '#2e3542',
        metalness: 0.5,
        roughness: 0.52,
        clearcoat: 0.14,
        bumpMap: tex.castIronBump,
        bumpScale: 0.011,
        cutawayAffected: false,
      }),
      insulatorBlock: createStudioMaterial({
        color: '#ffffff',
        metalness: 0.08,
        roughness: 0.7,
        map: tex.dcTerminalLabelMap,
        cutawayAffected: false,
      }),
      brassStud: createStudioMaterial({
        color: '#fbbf24',
        metalness: 0.95,
        roughness: 0.22,
        cutawayAffected: false,
      }),
      glandSteel: createStudioMaterial({
        color: '#94a3b8',
        metalness: 0.92,
        roughness: 0.28,
        cutawayAffected: false,
      }),
      armatureCollar: createStudioMaterial({
        color: '#d9783e',
        metalness: 0.4,
        roughness: 0.35,
        cutawayAffected: false,
      }),
      fieldCollar: createStudioMaterial({
        color: '#4673b8',
        metalness: 0.4,
        roughness: 0.35,
        cutawayAffected: false,
      }),
    };
  }, []);

  const selectedPartId = useMotorStore((s) => s.selectedPartId);
  const hoveredPartId = useMotorStore((s) => s.hoveredPartId);
  const mode = useMotorStore((s) => s.mode);
  const cutaway = useMotorStore((s) => s.cutaway);
  const { invalidate } = useThree();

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

  // 4-stud matrix: Left column = Armature A1/A2, Right column = Field F1/F2
  const studs = [
    { x: -0.12, z: -0.1, mat: materials.armatureCollar },
    { x: -0.12, z: 0.1, mat: materials.armatureCollar },
    { x: 0.12, z: -0.1, mat: materials.fieldCollar },
    { x: 0.12, z: 0.1, mat: materials.fieldCollar },
  ];

  return (
    <PartWrapper part={part}>
      <mesh position={[0, 0.02, 0]} material={materials.boxIron} castShadow receiveShadow>
        <boxGeometry args={[0.68, 0.08, 0.68]} />
      </mesh>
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

      <mesh
        position={[0.41, 0.13, 0]}
        rotation={[0, 0, Math.PI / 2]}
        material={materials.glandSteel}
        castShadow
      >
        <cylinderGeometry args={[0.08, 0.09, 0.16, 16]} />
      </mesh>

      <mesh position={[0, 0.1, 0]} material={materials.insulatorBlock}>
        <boxGeometry args={[0.48, 0.08, 0.42]} />
      </mesh>

      {studs.map((s, i) => (
        <group key={i} position={[s.x, 0.18, s.z]}>
          <mesh material={s.mat}>
            <cylinderGeometry args={[0.038, 0.038, 0.024, 16]} />
          </mesh>
          <mesh position={[0, 0.032, 0]} material={materials.brassStud}>
            <cylinderGeometry args={[0.021, 0.021, 0.075, 12]} />
          </mesh>
          <mesh position={[0, 0.028, 0]} material={materials.brassStud}>
            <cylinderGeometry args={[0.034, 0.034, 0.022, 6]} />
          </mesh>
        </group>
      ))}

      <group ref={lidGroupRef} position={[0, 0.26, 0]}>
        <mesh material={materials.boxIron} castShadow receiveShadow>
          <boxGeometry args={[0.72, 0.055, 0.72]} />
        </mesh>
        {[
          [-0.28, 0.035, -0.28],
          [0.28, 0.035, -0.28],
          [-0.28, 0.035, 0.28],
          [0.28, 0.035, 0.28],
        ].map(([x, y, z], i) => (
          <mesh key={i} position={[x, y, z]} material={materials.glandSteel}>
            <cylinderGeometry args={[0.024, 0.024, 0.02, 6]} />
          </mesh>
        ))}
      </group>
    </PartWrapper>
  );
};
