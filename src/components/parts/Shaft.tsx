import React, { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { getPartById } from '../../data/machineRegistry';
import { createStudioMaterial } from '../../scene/materials';
import { getProceduralTextures } from '../../scene/proceduralTextures';
import { PartWrapper } from './PartWrapper';

interface ShaftProps {
  workingSpinRef: React.MutableRefObject<number>;
  partId?: string;
}

export const Shaft: React.FC<ShaftProps> = ({
  workingSpinRef,
  partId = 'shaft',
}) => {
  const part = getPartById(partId)!;

  const materials = useMemo(() => {
    const tex = getProceduralTextures();
    return {
      brushedSteel: createStudioMaterial({
        color: '#e2e8f0',
        metalness: 1.0,
        roughness: 0.34,
        map: tex.brushedSteelMap,
        cutawayAffected: false,
      }),
      keywayRecess: createStudioMaterial({
        color: '#334155',
        metalness: 0.85,
        roughness: 0.55,
        cutawayAffected: false,
      }),
      featherKey: createStudioMaterial({
        color: '#f8fafc',
        metalness: 1.0,
        roughness: 0.2,
        cutawayAffected: false,
      }),
      circlip: createStudioMaterial({
        color: '#1e293b',
        metalness: 0.9,
        roughness: 0.35,
        cutawayAffected: false,
      }),
    };
  }, []);

  // Stepped shaft profile aligned to exact bearing, rotor, and fan positions
  const shaftGeometry = useMemo(() => {
    const pts = [
      new THREE.Vector2(0.0, -2.35),
      new THREE.Vector2(0.125, -2.35),
      new THREE.Vector2(0.14, -2.32),
      // Rear fan seat
      new THREE.Vector2(0.14, -1.8),
      // Rear bearing journal (centered around local z = -1.63)
      new THREE.Vector2(0.185, -1.8),
      new THREE.Vector2(0.185, -1.36),
      // Step to rotor core press-fit seat
      new THREE.Vector2(0.21, -1.36),
      new THREE.Vector2(0.21, -1.12),
      new THREE.Vector2(0.24, -1.1),
      new THREE.Vector2(0.24, 0.82),
      new THREE.Vector2(0.21, 0.84),
      new THREE.Vector2(0.21, 1.15),
      // Front bearing journal (centered around local z = +1.33)
      new THREE.Vector2(0.185, 1.15),
      new THREE.Vector2(0.185, 1.56),
      // Drive-end output shaft
      new THREE.Vector2(0.165, 1.58),
      new THREE.Vector2(0.165, 2.48),
      new THREE.Vector2(0.145, 2.52),
      new THREE.Vector2(0.0, 2.52),
    ];
    const geo = new THREE.LatheGeometry(pts, 48);
    geo.rotateX(Math.PI / 2);
    geo.computeVertexNormals();
    return geo;
  }, []);

  useEffect(() => {
    return () => {
      shaftGeometry.dispose();
      Object.values(materials).forEach((m) => m.dispose());
    };
  }, [shaftGeometry, materials]);

  return (
    <PartWrapper part={part} workingSpinRef={workingSpinRef}>
      <mesh
        geometry={shaftGeometry}
        material={materials.brushedSteel}
        castShadow
        receiveShadow
      />

      {/* Milled keyway recess bed on drive end */}
      <mesh position={[0, 0.158, 2.06]} material={materials.keywayRecess}>
        <boxGeometry args={[0.048, 0.02, 0.68]} />
      </mesh>

      {/* Precision steel feather key seated in keyway */}
      <mesh
        position={[0, 0.175, 2.06]}
        material={materials.featherKey}
        castShadow
      >
        <boxGeometry args={[0.044, 0.036, 0.64]} />
      </mesh>

      {/* Retaining snap-ring circlips adjacent to bearings & fan */}
      {[-1.81, 1.565].map((z) => (
        <mesh key={z} position={[0, 0, z]} material={materials.circlip}>
          <torusGeometry args={[0.175, 0.012, 8, 28]} />
        </mesh>
      ))}
    </PartWrapper>
  );
};
