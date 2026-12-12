import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { getPartById } from '../../../data/machineRegistry';
import { createStudioMaterial } from '../../../scene/materials';
import { getProceduralTextures } from '../../../scene/proceduralTextures';
import { PartWrapper } from '../PartWrapper';

export const DcYoke: React.FC = () => {
  const part = getPartById('dc-yoke')!;
  const boltsRef = useRef<THREE.InstancedMesh>(null);
  const washersRef = useRef<THREE.InstancedMesh>(null);
  const ribsRef = useRef<THREE.InstancedMesh>(null);

  const materials = useMemo(() => {
    const tex = getProceduralTextures();
    return {
      rolledSteel: createStudioMaterial({
        color: '#2b323e',
        metalness: 0.54,
        roughness: 0.48,
        clearcoat: 0.18,
        clearcoatRoughness: 0.38,
        bumpMap: tex.castIronBump,
        bumpScale: 0.008,
        cutawayAffected: true,
      }),
      machinedFlange: createStudioMaterial({
        color: '#94a3b8',
        metalness: 0.94,
        roughness: 0.28,
        map: tex.brushedSteelMap,
        cutawayAffected: true,
      }),
      boltSteel: createStudioMaterial({
        color: '#cbd5e1',
        metalness: 0.96,
        roughness: 0.24,
        cutawayAffected: true,
      }),
      brassGround: createStudioMaterial({
        color: '#fbbf24',
        metalness: 0.95,
        roughness: 0.22,
        cutawayAffected: true,
      }),
      nameplate: createStudioMaterial({
        color: '#ffffff',
        metalness: 0.65,
        roughness: 0.34,
        map: tex.dcNameplateMap,
        cutawayAffected: true,
      }),
    };
  }, []);

  // Heavy rolled-steel magnetic yoke barrel (smooth outer profile + machined end spigots)
  const barrelGeometry = useMemo(() => {
    const pts = [
      new THREE.Vector2(1.28, -1.34),
      new THREE.Vector2(1.47, -1.34),
      new THREE.Vector2(1.47, -1.2),
      new THREE.Vector2(1.435, -1.16),
      new THREE.Vector2(1.435, 1.16),
      new THREE.Vector2(1.47, 1.2),
      new THREE.Vector2(1.47, 1.34),
      new THREE.Vector2(1.28, 1.34),
      new THREE.Vector2(1.28, -1.34),
    ];
    const geo = new THREE.LatheGeometry(pts, 72);
    geo.rotateX(Math.PI / 2);
    geo.computeVertexNormals();
    return geo;
  }, []);

  const footGeometry = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(-1.14, -1.72);
    shape.lineTo(1.14, -1.72);
    shape.lineTo(1.14, -1.58);
    shape.lineTo(0.92, -1.56);
    shape.lineTo(0.84, -1.16);
    shape.lineTo(-0.84, -1.16);
    shape.lineTo(-0.92, -1.56);
    shape.lineTo(-1.14, -1.58);
    shape.closePath();

    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.36,
      bevelEnabled: true,
      bevelSegments: 3,
      steps: 1,
      bevelSize: 0.016,
      bevelThickness: 0.016,
    });
    geo.translate(0, 0, -0.18);
    geo.rotateY(Math.PI / 2);
    geo.computeVertexNormals();
    return geo;
  }, []);

  const boltGeo = useMemo(() => new THREE.CylinderGeometry(0.046, 0.046, 0.065, 6), []);
  const washerGeo = useMemo(() => new THREE.CylinderGeometry(0.072, 0.072, 0.018, 16), []);
  const bandRibGeo = useMemo(() => new THREE.TorusGeometry(1.445, 0.018, 10, 64), []);

  useEffect(() => {
    const coords: [number, number, number][] = [
      [-1.06, -1.535, -0.94],
      [-1.06, -1.535, 0.94],
      [1.06, -1.535, -0.94],
      [1.06, -1.535, 0.94],
    ];
    const dummy = new THREE.Object3D();
    if (boltsRef.current) {
      coords.forEach(([x, y, z], idx) => {
        dummy.position.set(x, y, z);
        dummy.rotation.set(0, 0, 0);
        dummy.updateMatrix();
        boltsRef.current!.setMatrixAt(idx, dummy.matrix);
      });
      boltsRef.current.instanceMatrix.needsUpdate = true;
    }
    if (washersRef.current) {
      coords.forEach(([x, y, z], idx) => {
        dummy.position.set(x, y - 0.032, z);
        dummy.rotation.set(0, 0, 0);
        dummy.updateMatrix();
        washersRef.current!.setMatrixAt(idx, dummy.matrix);
      });
      washersRef.current.instanceMatrix.needsUpdate = true;
    }
    if (ribsRef.current) {
      [-0.78, 0.78].forEach((z, idx) => {
        dummy.position.set(0, 0, z);
        dummy.rotation.set(0, 0, 0);
        dummy.updateMatrix();
        ribsRef.current!.setMatrixAt(idx, dummy.matrix);
      });
      ribsRef.current.instanceMatrix.needsUpdate = true;
    }
  }, []);

  useEffect(() => {
    return () => {
      barrelGeometry.dispose();
      footGeometry.dispose();
      boltGeo.dispose();
      washerGeo.dispose();
      bandRibGeo.dispose();
      Object.values(materials).forEach((m) => m.dispose());
    };
  }, [barrelGeometry, footGeometry, boltGeo, washerGeo, bandRibGeo, materials]);

  return (
    <PartWrapper part={part}>
      <mesh
        geometry={barrelGeometry}
        material={materials.rolledSteel}
        castShadow
        receiveShadow
      />

      {/* Structural rolled yoke stiffening bands */}
      <instancedMesh
        ref={ribsRef}
        args={[bandRibGeo, materials.machinedFlange, 2]}
      />

      {/* Mounting feet */}
      <mesh
        position={[-1.04, 0, 0]}
        geometry={footGeometry}
        material={materials.rolledSteel}
        castShadow
        receiveShadow
      />
      <mesh
        position={[1.04, 0, 0]}
        geometry={footGeometry}
        material={materials.rolledSteel}
        castShadow
        receiveShadow
      />

      <instancedMesh ref={boltsRef} args={[boltGeo, materials.boltSteel, 4]} castShadow />
      <instancedMesh ref={washersRef} args={[washerGeo, materials.machinedFlange, 4]} />

      {/* Brass protective earth lug */}
      <mesh
        position={[1.21, -1.61, 0.56]}
        rotation={[0, 0, Math.PI / 2]}
        material={materials.brassGround}
      >
        <cylinderGeometry args={[0.032, 0.032, 0.06, 6]} />
      </mesh>

      {/* Top Terminal Box pedestal */}
      <mesh position={[0, 1.44, 0]} material={materials.rolledSteel} castShadow>
        <boxGeometry args={[0.72, 0.22, 0.72]} />
      </mesh>

      {/* Laser-etched DC Nameplate on +X side */}
      <group position={[1.45, 0.25, 0]} rotation={[0, Math.PI / 2, 0]}>
        <mesh material={materials.nameplate} castShadow>
          <boxGeometry args={[0.92, 0.46, 0.025]} />
        </mesh>
        {[
          [-0.41, 0.18, 0.015],
          [0.41, 0.18, 0.015],
          [-0.41, -0.18, 0.015],
          [0.41, -0.18, 0.015],
        ].map(([rx, ry, rz], i) => (
          <mesh
            key={i}
            position={[rx, ry, rz]}
            rotation={[Math.PI / 2, 0, 0]}
            material={materials.boltSteel}
          >
            <cylinderGeometry args={[0.014, 0.014, 0.012, 8]} />
          </mesh>
        ))}
      </group>

      {/* Lifting eye lug */}
      <mesh
        position={[0, 1.57, 0.96]}
        rotation={[0, Math.PI / 2, 0]}
        material={materials.machinedFlange}
        castShadow
      >
        <torusGeometry args={[0.145, 0.042, 14, 28]} />
      </mesh>
    </PartWrapper>
  );
};
