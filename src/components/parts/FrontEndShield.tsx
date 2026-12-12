import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { getPartById } from '../../data/machineRegistry';
import { createStudioMaterial } from '../../scene/materials';
import { getProceduralTextures } from '../../scene/proceduralTextures';
import { PartWrapper } from './PartWrapper';

const BALL_COUNT = 10;
const BOLT_COUNT = 6;

interface EndShieldGeometryProps {
  /** +1 for Drive End (Front), -1 for Non-Drive End (Rear) */
  direction: 1 | -1;
}

export const EndShieldGeometryGroup: React.FC<EndShieldGeometryProps> = ({
  direction,
}) => {
  const ballsRef = useRef<THREE.InstancedMesh>(null);
  const boltsRef = useRef<THREE.InstancedMesh>(null);
  const ribsRef = useRef<THREE.InstancedMesh>(null);

  const materials = useMemo(() => {
    const tex = getProceduralTextures();
    return {
      castIron: createStudioMaterial({
        color: '#303744',
        metalness: 0.5,
        roughness: 0.54,
        clearcoat: 0.14,
        bumpMap: tex.castIronBump,
        bumpScale: 0.012,
        cutawayAffected: true,
      }),
      bearingSteel: createStudioMaterial({
        color: '#d8e0ea',
        metalness: 1.0,
        roughness: 0.22,
        map: tex.brushedSteelMap,
        cutawayAffected: true,
      }),
      chromeBalls: createStudioMaterial({
        color: '#f8fafc',
        metalness: 1.0,
        roughness: 0.08,
        cutawayAffected: true,
      }),
      brassCage: createStudioMaterial({
        color: '#f59e0b',
        metalness: 0.9,
        roughness: 0.28,
        cutawayAffected: true,
      }),
      bolts: createStudioMaterial({
        color: '#cbd5e1',
        metalness: 0.95,
        roughness: 0.26,
        cutawayAffected: true,
      }),
    };
  }, []);

  const shieldGeo = useMemo(() => {
    const d = direction;
    // CCW cross-section in (r, y) for clean outward normals around open bearing pocket
    const rawPts: [number, number][] = [
      [0.27, 0.2 * d],
      [0.27, 0.08 * d],
      [0.342, 0.08 * d],
      [0.342, -0.075 * d],
      [0.26, -0.075 * d],
      [0.26, -0.12 * d],
      [0.42, -0.12 * d],
      [0.45, 0.07 * d],
      [1.26, -0.03 * d],
      [1.28, -0.16 * d],
      [1.47, -0.16 * d],
      [1.47, -0.02 * d],
      [1.36, 0.09 * d],
      [0.46, 0.2 * d],
      [0.27, 0.2 * d],
    ];
    // LatheGeometry requires consistent CCW winding; reverse array when mirrored
    const ordered = d === 1 ? rawPts : [...rawPts].reverse();
    const pts = ordered.map(([r, y]) => new THREE.Vector2(r, y));
    const geo = new THREE.LatheGeometry(pts, 56);
    geo.rotateX(Math.PI / 2);
    geo.computeVertexNormals();
    return geo;
  }, [direction]);

  const outerRaceGeo = useMemo(() => {
    const pts = [
      new THREE.Vector2(0.285, -0.07),
      new THREE.Vector2(0.34, -0.07),
      new THREE.Vector2(0.34, 0.07),
      new THREE.Vector2(0.285, 0.07),
      new THREE.Vector2(0.285, 0.035),
      new THREE.Vector2(0.305, 0),
      new THREE.Vector2(0.285, -0.035),
      new THREE.Vector2(0.285, -0.07),
    ];
    const geo = new THREE.LatheGeometry(pts, 36);
    geo.rotateX(Math.PI / 2);
    geo.computeVertexNormals();
    return geo;
  }, []);

  const innerRaceGeo = useMemo(() => {
    const pts = [
      new THREE.Vector2(0.187, -0.07),
      new THREE.Vector2(0.238, -0.07),
      new THREE.Vector2(0.238, -0.035),
      new THREE.Vector2(0.218, 0),
      new THREE.Vector2(0.238, 0.035),
      new THREE.Vector2(0.238, 0.07),
      new THREE.Vector2(0.187, 0.07),
      new THREE.Vector2(0.187, -0.07),
    ];
    const geo = new THREE.LatheGeometry(pts, 36);
    geo.rotateX(Math.PI / 2);
    geo.computeVertexNormals();
    return geo;
  }, []);

  const ballGeo = useMemo(() => new THREE.SphereGeometry(0.036, 16, 16), []);
  const boltGeo = useMemo(
    () => new THREE.CylinderGeometry(0.038, 0.038, 0.14, 6),
    []
  );
  const ribGeo = useMemo(() => new THREE.BoxGeometry(0.045, 0.72, 0.07), []);

  useEffect(() => {
    const balls = ballsRef.current;
    if (balls) {
      const dummy = new THREE.Object3D();
      const rPitch = 0.262;
      for (let i = 0; i < BALL_COUNT; i++) {
        const a = (i / BALL_COUNT) * Math.PI * 2;
        dummy.position.set(Math.cos(a) * rPitch, Math.sin(a) * rPitch, 0);
        dummy.rotation.set(0, 0, 0);
        dummy.updateMatrix();
        balls.setMatrixAt(i, dummy.matrix);
      }
      balls.instanceMatrix.needsUpdate = true;
    }

    const bolts = boltsRef.current;
    if (bolts) {
      const dummy = new THREE.Object3D();
      const rBolt = 1.38;
      for (let i = 0; i < BOLT_COUNT; i++) {
        const a = (i / BOLT_COUNT) * Math.PI * 2 + Math.PI / 6;
        dummy.position.set(
          Math.cos(a) * rBolt,
          Math.sin(a) * rBolt,
          -0.06 * direction
        );
        dummy.rotation.set(Math.PI / 2, 0, 0);
        dummy.updateMatrix();
        bolts.setMatrixAt(i, dummy.matrix);
      }
      bolts.instanceMatrix.needsUpdate = true;
    }

    const ribs = ribsRef.current;
    if (ribs) {
      const dummy = new THREE.Object3D();
      const rRib = 0.85;
      for (let i = 0; i < BOLT_COUNT; i++) {
        const a = (i / BOLT_COUNT) * Math.PI * 2;
        dummy.position.set(
          Math.cos(a) * rRib,
          Math.sin(a) * rRib,
          0.11 * direction
        );
        dummy.rotation.set(0, 0, a - Math.PI / 2);
        dummy.updateMatrix();
        ribs.setMatrixAt(i, dummy.matrix);
      }
      ribs.instanceMatrix.needsUpdate = true;
    }
  }, [direction]);

  useEffect(() => {
    return () => {
      shieldGeo.dispose();
      outerRaceGeo.dispose();
      innerRaceGeo.dispose();
      ballGeo.dispose();
      boltGeo.dispose();
      ribGeo.dispose();
      Object.values(materials).forEach((m) => m.dispose());
    };
  }, [shieldGeo, outerRaceGeo, innerRaceGeo, ballGeo, boltGeo, ribGeo, materials]);

  return (
    <>
      <mesh
        geometry={shieldGeo}
        material={materials.castIron}
        castShadow
        receiveShadow
      />
      <instancedMesh
        ref={ribsRef}
        args={[ribGeo, materials.castIron, BOLT_COUNT]}
        castShadow
      />
      <instancedMesh
        ref={boltsRef}
        args={[boltGeo, materials.bolts, BOLT_COUNT]}
        castShadow
      />

      {/* Deep-groove ball bearing */}
      <mesh geometry={outerRaceGeo} material={materials.bearingSteel} />
      <mesh geometry={innerRaceGeo} material={materials.bearingSteel} />
      <mesh material={materials.brassCage}>
        <torusGeometry args={[0.262, 0.015, 10, 32]} />
      </mesh>
      <instancedMesh
        ref={ballsRef}
        args={[ballGeo, materials.chromeBalls, BALL_COUNT]}
      />

      {/* Brass grease zerk nipple atop bearing hub */}
      <mesh position={[0, 0.48, 0.08 * direction]} material={materials.brassCage}>
        <cylinderGeometry args={[0.018, 0.024, 0.09, 8]} />
      </mesh>
    </>
  );
};

export const FrontEndShield: React.FC<{ partId?: string }> = ({
  partId = 'front-shield',
}) => {
  const part = getPartById(partId)!;
  return (
    <PartWrapper part={part}>
      <EndShieldGeometryGroup direction={1} />
    </PartWrapper>
  );
};
