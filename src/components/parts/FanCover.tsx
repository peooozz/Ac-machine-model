import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { PARTS_BY_ID } from '../../data/parts';
import { createStudioMaterial } from '../../scene/materials';
import { getProceduralTextures } from '../../scene/proceduralTextures';
import { PartWrapper } from './PartWrapper';

const GRILLE_SPOKES = 20;
const VENT_SLOTS = 28;
const MOUNT_EARS = 4;

export const FanCover: React.FC = () => {
  const part = PARTS_BY_ID['fan-cover'];
  const spokesRef = useRef<THREE.InstancedMesh>(null);
  const ventsRef = useRef<THREE.InstancedMesh>(null);
  const earsRef = useRef<THREE.InstancedMesh>(null);
  const boltsRef = useRef<THREE.InstancedMesh>(null);

  const materials = useMemo(() => {
    const tex = getProceduralTextures();
    return {
      cowl: createStudioMaterial({
        color: '#2a303b',
        metalness: 0.6,
        roughness: 0.42,
        clearcoat: 0.24,
        clearcoatRoughness: 0.34,
        bumpMap: tex.castIronBump,
        bumpScale: 0.007,
        cutawayAffected: true,
      }),
      grilleRing: createStudioMaterial({
        color: '#8892a0',
        metalness: 0.9,
        roughness: 0.26,
        map: tex.brushedSteelMap,
        cutawayAffected: true,
      }),
      medallion: createStudioMaterial({
        color: '#e5e7eb',
        metalness: 0.96,
        roughness: 0.22,
        map: tex.brushedSteelMap,
        cutawayAffected: true,
      }),
      champagneTrim: createStudioMaterial({
        color: '#d9ab73',
        metalness: 0.85,
        roughness: 0.28,
        emissive: '#785124',
        emissiveIntensity: 0.25,
        cutawayAffected: true,
      }),
    };
  }, []);

  // Multi-step deep-drawn stamped steel cowl with intake lip & stiffener bead
  const cowlGeo = useMemo(() => {
    const pts = [
      new THREE.Vector2(1.04, -0.24),
      new THREE.Vector2(1.16, -0.24),
      new THREE.Vector2(1.32, -0.17),
      new THREE.Vector2(1.41, -0.02),
      new THREE.Vector2(1.445, 0.06),
      new THREE.Vector2(1.428, 0.14),
      new THREE.Vector2(1.428, 0.86),
      new THREE.Vector2(1.465, 0.89),
      new THREE.Vector2(1.465, 0.935),
      new THREE.Vector2(1.392, 0.935),
      new THREE.Vector2(1.392, 0.1),
      new THREE.Vector2(1.36, -0.01),
      new THREE.Vector2(1.29, -0.14),
      new THREE.Vector2(1.14, -0.205),
      new THREE.Vector2(1.04, -0.205),
      new THREE.Vector2(1.04, -0.24),
    ];
    const geo = new THREE.LatheGeometry(pts, 64);
    geo.rotateX(Math.PI / 2);
    geo.computeVertexNormals();
    return geo;
  }, []);

  const spokeGeo = useMemo(() => new THREE.BoxGeometry(0.018, 0.92, 0.018), []);
  const ventBarGeo = useMemo(() => new THREE.BoxGeometry(0.028, 0.065, 0.2), []);
  const earGeo = useMemo(() => new THREE.BoxGeometry(0.14, 0.12, 0.05), []);
  const boltGeo = useMemo(
    () => new THREE.CylinderGeometry(0.026, 0.026, 0.08, 6),
    []
  );

  useEffect(() => {
    const dummy = new THREE.Object3D();

    if (spokesRef.current) {
      for (let i = 0; i < GRILLE_SPOKES; i++) {
        const a = (i / GRILLE_SPOKES) * Math.PI * 2;
        const r = 0.6;
        dummy.position.set(Math.cos(a) * r, Math.sin(a) * r, -0.215);
        dummy.rotation.set(0, 0, a - Math.PI / 2);
        dummy.updateMatrix();
        spokesRef.current.setMatrixAt(i, dummy.matrix);
      }
      spokesRef.current.instanceMatrix.needsUpdate = true;
    }

    if (ventsRef.current) {
      for (let i = 0; i < VENT_SLOTS; i++) {
        const a = (i / VENT_SLOTS) * Math.PI * 2;
        const r = 1.432;
        dummy.position.set(Math.cos(a) * r, Math.sin(a) * r, 0.72);
        dummy.rotation.set(0, 0, a - Math.PI / 2);
        dummy.updateMatrix();
        ventsRef.current.setMatrixAt(i, dummy.matrix);
      }
      ventsRef.current.instanceMatrix.needsUpdate = true;
    }

    if (earsRef.current && boltsRef.current) {
      for (let i = 0; i < MOUNT_EARS; i++) {
        const a = (i / MOUNT_EARS) * Math.PI * 2 + Math.PI / 4;
        const r = 1.49;
        dummy.position.set(Math.cos(a) * r, Math.sin(a) * r, 0.91);
        dummy.rotation.set(0, 0, a - Math.PI / 2);
        dummy.updateMatrix();
        earsRef.current.setMatrixAt(i, dummy.matrix);

        dummy.position.set(Math.cos(a) * (r + 0.01), Math.sin(a) * (r + 0.01), 0.935);
        dummy.rotation.set(Math.PI / 2, 0, 0);
        dummy.updateMatrix();
        boltsRef.current.setMatrixAt(i, dummy.matrix);
      }
      earsRef.current.instanceMatrix.needsUpdate = true;
      boltsRef.current.instanceMatrix.needsUpdate = true;
    }
  }, []);

  useEffect(() => {
    return () => {
      cowlGeo.dispose();
      spokeGeo.dispose();
      ventBarGeo.dispose();
      earGeo.dispose();
      boltGeo.dispose();
      Object.values(materials).forEach((m) => m.dispose());
    };
  }, [cowlGeo, spokeGeo, ventBarGeo, earGeo, boltGeo, materials]);

  return (
    <PartWrapper part={part}>
      <mesh
        geometry={cowlGeo}
        material={materials.cowl}
        castShadow
        receiveShadow
      />

      {/* Concentric perforated intake guard rings */}
      {[0.24, 0.44, 0.64, 0.84, 1.02].map((radius, idx) => (
        <mesh
          key={radius}
          position={[0, 0, -0.218]}
          material={idx === 0 ? materials.champagneTrim : materials.grilleRing}
        >
          <torusGeometry args={[radius, idx === 0 ? 0.012 : 0.013, 10, 48]} />
        </mesh>
      ))}

      {/* Brushed stainless rear intake medallion */}
      <mesh
        position={[0, 0, -0.215]}
        rotation={[Math.PI / 2, 0, 0]}
        material={materials.medallion}
      >
        <cylinderGeometry args={[0.19, 0.19, 0.028, 32]} />
      </mesh>

      {/* Radial intake grille spokes */}
      <instancedMesh
        ref={spokesRef}
        args={[spokeGeo, materials.grilleRing, GRILLE_SPOKES]}
      />

      {/* Side exhaust louver ribs */}
      <instancedMesh
        ref={ventsRef}
        args={[ventBarGeo, materials.grilleRing, VENT_SLOTS]}
      />

      {/* 4 bolted mounting ears securing cover to stator frame */}
      <instancedMesh
        ref={earsRef}
        args={[earGeo, materials.cowl, MOUNT_EARS]}
        castShadow
      />
      <instancedMesh
        ref={boltsRef}
        args={[boltGeo, materials.medallion, MOUNT_EARS]}
      />
    </PartWrapper>
  );
};
