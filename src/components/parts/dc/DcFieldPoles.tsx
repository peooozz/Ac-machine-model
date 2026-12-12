import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { getPartById } from '../../../data/machineRegistry';
import { createStudioMaterial } from '../../../scene/materials';
import { getProceduralTextures } from '../../../scene/proceduralTextures';
import { PartWrapper } from '../PartWrapper';

export const DcFieldPoles: React.FC = () => {
  const part = getPartById('dc-field-poles')!;
  const mainPolesRef = useRef<THREE.InstancedMesh>(null);
  const interpolesRef = useRef<THREE.InstancedMesh>(null);
  const poleBoltsRef = useRef<THREE.InstancedMesh>(null);

  const materials = useMemo(() => {
    const tex = getProceduralTextures();
    return {
      poleSteel: createStudioMaterial({
        color: '#6b7788',
        metalness: 0.92,
        roughness: 0.32,
        map: tex.brushedSteelMap,
        cutawayAffected: true,
      }),
      interpoleSteel: createStudioMaterial({
        color: '#808c9d',
        metalness: 0.94,
        roughness: 0.3,
        map: tex.brushedSteelMap,
        cutawayAffected: true,
      }),
      bolts: createStudioMaterial({
        color: '#cbd5e1',
        metalness: 0.96,
        roughness: 0.24,
        cutawayAffected: true,
      }),
    };
  }, []);

  // Salient main pole core + flared curved pole shoe profile in XY extruded along Z
  const mainPoleGeo = useMemo(() => {
    const shape = new THREE.Shape();
    // Pole oriented along +Y (r from 0.855 inner shoe to 1.275 yoke contact)
    shape.moveTo(-0.34, 0.86);
    shape.quadraticCurveTo(0, 0.835, 0.34, 0.86);
    shape.lineTo(0.32, 0.93);
    shape.lineTo(0.18, 0.95);
    shape.lineTo(0.18, 1.27);
    shape.lineTo(-0.18, 1.27);
    shape.lineTo(-0.18, 0.95);
    shape.lineTo(-0.32, 0.93);
    shape.closePath();

    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 1.44,
      bevelEnabled: true,
      bevelSize: 0.012,
      bevelThickness: 0.012,
      bevelSegments: 2,
    });
    geo.translate(0, 0, -0.72);
    geo.computeVertexNormals();
    return geo;
  }, []);

  const interpoleGeo = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(-0.07, 0.875);
    shape.lineTo(0.07, 0.875);
    shape.lineTo(0.07, 1.27);
    shape.lineTo(-0.07, 1.27);
    shape.closePath();

    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 1.36,
      bevelEnabled: true,
      bevelSize: 0.008,
      bevelThickness: 0.008,
      bevelSegments: 1,
    });
    geo.translate(0, 0, -0.68);
    geo.computeVertexNormals();
    return geo;
  }, []);

  const boltGeo = useMemo(() => new THREE.CylinderGeometry(0.036, 0.036, 0.1, 6), []);

  useEffect(() => {
    const dummy = new THREE.Object3D();
    // 4 Main poles at 45°, 135°, 225°, 315°
    if (mainPolesRef.current) {
      [0, 1, 2, 3].forEach((i) => {
        const a = (i * Math.PI) / 2 + Math.PI / 4;
        dummy.position.set(0, 0, -0.18);
        dummy.rotation.set(0, 0, a - Math.PI / 2);
        dummy.updateMatrix();
        mainPolesRef.current!.setMatrixAt(i, dummy.matrix);
      });
      mainPolesRef.current.instanceMatrix.needsUpdate = true;
    }

    // 4 Neutral-axis interpoles at 0°, 90°, 180°, 270°
    if (interpolesRef.current) {
      [0, 1, 2, 3].forEach((i) => {
        const a = (i * Math.PI) / 2;
        dummy.position.set(0, 0, -0.18);
        dummy.rotation.set(0, 0, a - Math.PI / 2);
        dummy.updateMatrix();
        interpolesRef.current!.setMatrixAt(i, dummy.matrix);
      });
      interpolesRef.current.instanceMatrix.needsUpdate = true;
    }

    // Mounting studs anchoring poles inside yoke
    if (poleBoltsRef.current) {
      let idx = 0;
      for (let i = 0; i < 4; i++) {
        const a = (i * Math.PI) / 2 + Math.PI / 4;
        for (const zOff of [-0.52, 0.16]) {
          dummy.position.set(Math.cos(a) * 1.24, Math.sin(a) * 1.24, zOff);
          dummy.rotation.set(0, 0, a - Math.PI / 2);
          dummy.updateMatrix();
          poleBoltsRef.current.setMatrixAt(idx++, dummy.matrix);
        }
      }
      poleBoltsRef.current.instanceMatrix.needsUpdate = true;
    }
  }, []);

  useEffect(() => {
    return () => {
      mainPoleGeo.dispose();
      interpoleGeo.dispose();
      boltGeo.dispose();
      Object.values(materials).forEach((m) => m.dispose());
    };
  }, [mainPoleGeo, interpoleGeo, boltGeo, materials]);

  return (
    <PartWrapper part={part}>
      <instancedMesh
        ref={mainPolesRef}
        args={[mainPoleGeo, materials.poleSteel, 4]}
        castShadow
        receiveShadow
      />
      <instancedMesh
        ref={interpolesRef}
        args={[interpoleGeo, materials.interpoleSteel, 4]}
        castShadow
        receiveShadow
      />
      <instancedMesh
        ref={poleBoltsRef}
        args={[boltGeo, materials.bolts, 8]}
      />
    </PartWrapper>
  );
};
