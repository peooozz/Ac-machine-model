import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { getPartById } from '../../../data/machineRegistry';
import { createStudioMaterial } from '../../../scene/materials';
import { useMotorStore } from '../../../store/useMotorStore';
import { PartWrapper } from '../PartWrapper';

export const DcFieldWindings: React.FC = () => {
  const part = getPartById('dc-field-windings')!;
  const mainCoilsRef = useRef<THREE.InstancedMesh>(null);
  const interpoleCoilsRef = useRef<THREE.InstancedMesh>(null);
  const bobbinsRef = useRef<THREE.InstancedMesh>(null);

  const materials = useMemo(
    () => ({
      fieldCopper: createStudioMaterial({
        color: '#c86432',
        metalness: 0.88,
        roughness: 0.22,
        emissive: '#9a3412',
        emissiveIntensity: 0.08,
        clearcoat: 0.55,
        clearcoatRoughness: 0.14,
        cutawayAffected: true,
      }),
      interpoleCopper: createStudioMaterial({
        color: '#d9874c',
        metalness: 0.9,
        roughness: 0.22,
        emissive: '#9a3412',
        emissiveIntensity: 0.08,
        clearcoat: 0.45,
        cutawayAffected: true,
      }),
      nomexBobbin: createStudioMaterial({
        color: '#e7dec8',
        metalness: 0.05,
        roughness: 0.78,
        cutawayAffected: true,
      }),
    }),
    []
  );

  // Hollow rectangular field coil sleeve wrapping pole shank (r = 0.96..1.24)
  const mainCoilGeo = useMemo(() => {
    const outer = new THREE.Shape();
    outer.moveTo(-0.27, -0.82);
    outer.lineTo(0.27, -0.82);
    outer.lineTo(0.27, 0.82);
    outer.lineTo(-0.27, 0.82);
    outer.closePath();

    const hole = new THREE.Path();
    hole.moveTo(-0.185, -0.73);
    hole.lineTo(-0.185, 0.73);
    hole.lineTo(0.185, 0.73);
    hole.lineTo(0.185, -0.73);
    hole.closePath();
    outer.holes.push(hole);

    const geo = new THREE.ExtrudeGeometry(outer, {
      depth: 0.24,
      bevelEnabled: true,
      bevelSize: 0.018,
      bevelThickness: 0.018,
      bevelSegments: 2,
    });
    // Orient coil axis radially along +Y
    geo.rotateX(-Math.PI / 2);
    geo.computeVertexNormals();
    return geo;
  }, []);

  const interpoleCoilGeo = useMemo(() => {
    const outer = new THREE.Shape();
    outer.moveTo(-0.135, -0.76);
    outer.lineTo(0.135, -0.76);
    outer.lineTo(0.135, 0.76);
    outer.lineTo(-0.135, 0.76);
    outer.closePath();

    const hole = new THREE.Path();
    hole.moveTo(-0.075, -0.69);
    hole.lineTo(-0.075, 0.69);
    hole.lineTo(0.075, 0.69);
    hole.lineTo(0.075, -0.69);
    hole.closePath();
    outer.holes.push(hole);

    const geo = new THREE.ExtrudeGeometry(outer, {
      depth: 0.24,
      bevelEnabled: true,
      bevelSize: 0.012,
      bevelThickness: 0.012,
      bevelSegments: 2,
    });
    geo.rotateX(-Math.PI / 2);
    geo.computeVertexNormals();
    return geo;
  }, []);

  const bobbinGeo = useMemo(() => {
    const outer = new THREE.Shape();
    outer.moveTo(-0.29, -0.84);
    outer.lineTo(0.29, -0.84);
    outer.lineTo(0.29, 0.84);
    outer.lineTo(-0.29, 0.84);
    outer.closePath();

    const hole = new THREE.Path();
    hole.moveTo(-0.185, -0.73);
    hole.lineTo(-0.185, 0.73);
    hole.lineTo(0.185, 0.73);
    hole.lineTo(0.185, -0.73);
    hole.closePath();
    outer.holes.push(hole);

    const geo = new THREE.ExtrudeGeometry(outer, { depth: 0.018, bevelEnabled: false });
    geo.rotateX(-Math.PI / 2);
    return geo;
  }, []);

  useEffect(() => {
    const dummy = new THREE.Object3D();

    if (mainCoilsRef.current) {
      [0, 1, 2, 3].forEach((i) => {
        const a = (i * Math.PI) / 2 + Math.PI / 4;
        const rBase = 0.97;
        dummy.position.set(Math.cos(a) * rBase, Math.sin(a) * rBase, -0.18);
        dummy.rotation.set(0, 0, a - Math.PI / 2);
        dummy.updateMatrix();
        mainCoilsRef.current!.setMatrixAt(i, dummy.matrix);
      });
      mainCoilsRef.current.instanceMatrix.needsUpdate = true;
    }

    if (interpoleCoilsRef.current) {
      [0, 1, 2, 3].forEach((i) => {
        const a = (i * Math.PI) / 2;
        const rBase = 0.95;
        dummy.position.set(Math.cos(a) * rBase, Math.sin(a) * rBase, -0.18);
        dummy.rotation.set(0, 0, a - Math.PI / 2);
        dummy.updateMatrix();
        interpoleCoilsRef.current!.setMatrixAt(i, dummy.matrix);
      });
      interpoleCoilsRef.current.instanceMatrix.needsUpdate = true;
    }

    if (bobbinsRef.current) {
      let idx = 0;
      for (let i = 0; i < 4; i++) {
        const a = (i * Math.PI) / 2 + Math.PI / 4;
        for (const rCollar of [0.955, 1.22]) {
          dummy.position.set(Math.cos(a) * rCollar, Math.sin(a) * rCollar, -0.18);
          dummy.rotation.set(0, 0, a - Math.PI / 2);
          dummy.updateMatrix();
          bobbinsRef.current.setMatrixAt(idx++, dummy.matrix);
        }
      }
      bobbinsRef.current.instanceMatrix.needsUpdate = true;
    }
  }, []);

  useFrame(() => {
    const { mode, machineType, dcFieldAmps, dcLoadAmps } = useMotorStore.getState();
    if (mode === 'WORKING' && machineType === 'dc') {
      materials.fieldCopper.emissiveIntensity = 0.14 + (dcFieldAmps / 3.0) * 0.45;
      materials.interpoleCopper.emissiveIntensity = 0.12 + (dcLoadAmps / 65) * 0.6;
    } else {
      materials.fieldCopper.emissiveIntensity = 0.08;
      materials.interpoleCopper.emissiveIntensity = 0.08;
    }
  });

  useEffect(() => {
    return () => {
      mainCoilGeo.dispose();
      interpoleCoilGeo.dispose();
      bobbinGeo.dispose();
      Object.values(materials).forEach((m) => m.dispose());
    };
  }, [mainCoilGeo, interpoleCoilGeo, bobbinGeo, materials]);

  return (
    <PartWrapper part={part}>
      <instancedMesh
        ref={mainCoilsRef}
        args={[mainCoilGeo, materials.fieldCopper, 4]}
        castShadow
        receiveShadow
      />
      <instancedMesh
        ref={interpoleCoilsRef}
        args={[interpoleCoilGeo, materials.interpoleCopper, 4]}
        castShadow
        receiveShadow
      />
      <instancedMesh
        ref={bobbinsRef}
        args={[bobbinGeo, materials.nomexBobbin, 8]}
      />
    </PartWrapper>
  );
};
