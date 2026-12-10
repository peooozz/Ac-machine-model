import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { PARTS_BY_ID } from '../../data/parts';
import { createStudioMaterial } from '../../scene/materials';
import { getProceduralTextures } from '../../scene/proceduralTextures';
import { PartWrapper } from './PartWrapper';

export const StatorFrame: React.FC = () => {
  const part = PARTS_BY_ID['stator-frame'];
  const finsRef = useRef<THREE.InstancedMesh>(null);
  const boltsRef = useRef<THREE.InstancedMesh>(null);
  const washersRef = useRef<THREE.InstancedMesh>(null);

  const materials = useMemo(() => {
    const tex = getProceduralTextures();
    return {
      castIron: createStudioMaterial({
        color: '#2e343f',
        metalness: 0.48,
        roughness: 0.54,
        clearcoat: 0.14,
        clearcoatRoughness: 0.44,
        bumpMap: tex.castIronBump,
        bumpScale: 0.013,
        cutawayAffected: true,
      }),
      machinedFlange: createStudioMaterial({
        color: '#94a3b8',
        metalness: 0.94,
        roughness: 0.3,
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
        map: tex.nameplateMap,
        cutawayAffected: true,
      }),
    };
  }, []);

  // Barrel housing profile via LatheGeometry (lathe Y becomes Z via rotation.x = PI/2)
  const barrelGeometry = useMemo(() => {
    const pts = [
      new THREE.Vector2(1.28, -1.32),
      new THREE.Vector2(1.485, -1.32),
      new THREE.Vector2(1.485, -1.19),
      new THREE.Vector2(1.405, -1.15),
      new THREE.Vector2(1.405, 1.15),
      new THREE.Vector2(1.485, 1.19),
      new THREE.Vector2(1.485, 1.32),
      new THREE.Vector2(1.28, 1.32),
      new THREE.Vector2(1.28, -1.32),
    ];
    const geo = new THREE.LatheGeometry(pts, 72);
    geo.rotateX(Math.PI / 2);
    geo.computeVertexNormals();
    return geo;
  }, []);

  // Gusseted mounting foot profile extruded along X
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

  const finGeometry = useMemo(() => new THREE.BoxGeometry(0.03, 0.155, 2.24), []);
  const boltGeometry = useMemo(
    () => new THREE.CylinderGeometry(0.046, 0.046, 0.065, 6),
    []
  );
  const washerGeometry = useMemo(
    () => new THREE.CylinderGeometry(0.072, 0.072, 0.018, 16),
    []
  );

  // Cooling fin angles around Z, skipping terminal box (+Y), mounting feet (-Y), and nameplate (+X)
  const finAngles = useMemo(() => {
    const angles: number[] = [];
    const total = 44;
    for (let i = 0; i < total; i++) {
      const a = (i / total) * Math.PI * 2;
      const dx = Math.cos(a);
      const dy = Math.sin(a);
      if (dy > 0.85 && Math.abs(dx) < 0.55) continue;
      if (dy < -0.68 && Math.abs(dx) < 0.78) continue;
      if (dx > 0.88 && dy > -0.15 && dy < 0.52) continue; // Clear space for nameplate on +X
      angles.push(a);
    }
    return angles;
  }, []);

  useEffect(() => {
    const mesh = finsRef.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    finAngles.forEach((angle, idx) => {
      const r = 1.47;
      dummy.position.set(Math.cos(angle) * r, Math.sin(angle) * r, 0);
      dummy.rotation.set(0, 0, angle - Math.PI / 2);
      dummy.updateMatrix();
      mesh.setMatrixAt(idx, dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
  }, [finAngles]);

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
  }, []);

  useEffect(() => {
    return () => {
      barrelGeometry.dispose();
      footGeometry.dispose();
      finGeometry.dispose();
      boltGeometry.dispose();
      washerGeometry.dispose();
      Object.values(materials).forEach((m) => m.dispose());
    };
  }, [barrelGeometry, footGeometry, finGeometry, boltGeometry, washerGeometry, materials]);

  return (
    <PartWrapper part={part}>
      {/* Main ribbed barrel */}
      <mesh
        geometry={barrelGeometry}
        material={materials.castIron}
        castShadow
        receiveShadow
      />

      {/* Instanced radial cooling fins */}
      <instancedMesh
        ref={finsRef}
        args={[finGeometry, materials.castIron, finAngles.length]}
        castShadow
        receiveShadow
      />

      {/* Left & Right cast-iron mounting feet */}
      <mesh
        position={[-1.04, 0, 0]}
        geometry={footGeometry}
        material={materials.castIron}
        castShadow
        receiveShadow
      />
      <mesh
        position={[1.04, 0, 0]}
        geometry={footGeometry}
        material={materials.castIron}
        castShadow
        receiveShadow
      />

      {/* Foot anchor bolts & machined washers */}
      <instancedMesh
        ref={boltsRef}
        args={[boltGeometry, materials.boltSteel, 4]}
        castShadow
      />
      <instancedMesh
        ref={washersRef}
        args={[washerGeometry, materials.machinedFlange, 4]}
      />

      {/* Brass protective earth (PE) lug on front-right foot */}
      <mesh
        position={[1.21, -1.61, 0.56]}
        rotation={[0, 0, Math.PI / 2]}
        material={materials.brassGround}
      >
        <cylinderGeometry args={[0.032, 0.032, 0.06, 6]} />
      </mesh>

      {/* Top Terminal Box mounting pedestal */}
      <mesh
        position={[0, 1.43, 0]}
        material={materials.castIron}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[0.72, 0.22, 0.72]} />
      </mesh>

      {/* Laser-etched aluminum specification nameplate on +X side */}
      <group position={[1.45, 0.28, 0]} rotation={[0, Math.PI / 2, -0.18]}>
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

      {/* Forged lifting eye lug near front top */}
      <mesh
        position={[0, 1.56, 0.96]}
        rotation={[0, Math.PI / 2, 0]}
        material={materials.machinedFlange}
        castShadow
      >
        <torusGeometry args={[0.145, 0.042, 14, 28]} />
      </mesh>
    </PartWrapper>
  );
};
