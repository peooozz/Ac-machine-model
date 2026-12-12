import React, { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { getPartById } from '../../../data/machineRegistry';
import { createStudioMaterial } from '../../../scene/materials';
import { PartWrapper } from '../PartWrapper';

export const DcBrushGear: React.FC = () => {
  const part = getPartById('dc-brush-gear')!;

  const materials = useMemo(
    () => ({
      brassRing: createStudioMaterial({
        color: '#c99a49',
        metalness: 0.9,
        roughness: 0.28,
        cutawayAffected: false,
      }),
      carbonBrush: createStudioMaterial({
        color: '#202228',
        metalness: 0.22,
        roughness: 0.72,
        cutawayAffected: false,
      }),
      pigtailCopper: createStudioMaterial({
        color: '#d9783e',
        metalness: 0.88,
        roughness: 0.28,
        cutawayAffected: false,
      }),
      springSteel: createStudioMaterial({
        color: '#cbd5e1',
        metalness: 0.95,
        roughness: 0.24,
        cutawayAffected: false,
      }),
    }),
    []
  );

  // Braided copper pigtail lead curving from outer brush back to holder terminal
  const pigtailGeo = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.57, 0.03),
      new THREE.Vector3(0.06, 0.65, 0.01),
      new THREE.Vector3(0.09, 0.69, -0.06),
      new THREE.Vector3(0.04, 0.67, -0.14),
    ]);
    return new THREE.TubeGeometry(curve, 18, 0.012, 6, false);
  }, []);

  useEffect(() => {
    return () => {
      pigtailGeo.dispose();
      Object.values(materials).forEach((m) => m.dispose());
    };
  }, [pigtailGeo, materials]);

  const brushAngles = [0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2];

  return (
    <PartWrapper part={part}>
      {/* Stationary cast-brass brush rocker ring */}
      <mesh position={[0, 0, -0.14]} material={materials.brassRing} castShadow>
        <torusGeometry args={[0.67, 0.042, 12, 48]} />
      </mesh>

      {/* 4 radial brush assemblies on neutral axes */}
      {brushAngles.map((angle, i) => (
        <group key={i} rotation={[0, 0, angle]}>
          {/* Brass holder bracket bolted to rocker ring */}
          <mesh position={[0, 0.56, -0.06]} material={materials.brassRing} castShadow>
            <boxGeometry args={[0.11, 0.19, 0.22]} />
          </mesh>

          {/* Graphite carbon brush kissing commutator at r = 0.442 */}
          <mesh position={[0, 0.515, 0.0]} material={materials.carbonBrush} castShadow>
            <boxGeometry args={[0.072, 0.145, 0.16]} />
          </mesh>

          {/* Phosphor-bronze pressure spring cap */}
          <mesh position={[0, 0.61, 0.0]} material={materials.springSteel}>
            <cylinderGeometry args={[0.028, 0.028, 0.065, 12]} />
          </mesh>

          {/* Braided copper pigtail shunt */}
          <mesh geometry={pigtailGeo} material={materials.pigtailCopper} />
        </group>
      ))}
    </PartWrapper>
  );
};
