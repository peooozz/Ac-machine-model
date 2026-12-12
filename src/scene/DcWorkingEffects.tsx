import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { computeDcMotorPhysics, useMotorStore } from '../store/useMotorStore';

const SLOTS = 24;
const PARTICLES_PER_SLOT = 3;
const TOTAL_PARTICLES = SLOTS * PARTICLES_PER_SLOT;

interface DcWorkingEffectsProps {
  workingSpinRef: React.MutableRefObject<number>;
}

/**
 * Renders live DC electromagnetic commutation in WORKING mode:
 * - Stationary 4-pole N/S field flux arrows pointing across the air gap
 * - Armature conductor current pulses reversing direction across the stationary brush neutral zones
 * - Subtle glowing contact pulse at the 4 carbon-brush commutator interfaces
 */
export const DcWorkingEffects: React.FC<DcWorkingEffectsProps> = ({
  workingSpinRef,
}) => {
  const mode = useMotorStore((s) => s.mode);
  const dcArmatureVolts = useMotorStore((s) => s.dcArmatureVolts);
  const dcFieldAmps = useMotorStore((s) => s.dcFieldAmps);
  const dcLoadAmps = useMotorStore((s) => s.dcLoadAmps);
  const dcPolarityReversed = useMotorStore((s) => s.dcPolarityReversed);
  const showFieldArrows = useMotorStore((s) => s.showFieldArrows);
  const showBrushSparks = useMotorStore((s) => s.showBrushSparks);

  const particlesRef = useRef<THREE.InstancedMesh>(null);
  const brushesGlowRef = useRef<THREE.InstancedMesh>(null);
  const currentOmegaRef = useRef(0);
  const flowPhaseRef = useRef(0);

  const particleGeo = useMemo(() => {
    const geo = new THREE.CapsuleGeometry(0.022, 0.1, 4, 8);
    geo.rotateX(Math.PI / 2);
    return geo;
  }, []);

  const sparkGeo = useMemo(() => new THREE.SphereGeometry(0.045, 10, 10), []);

  const particleMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: '#ffffff',
        toneMapped: false,
        transparent: true,
        opacity: 0.92,
      }),
    []
  );

  const poleAssets = useMemo(() => {
    const northMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color('#e2b887').multiplyScalar(1.6),
      toneMapped: false,
      transparent: true,
      opacity: 0.85,
    });
    const southMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color('#6b93d6').multiplyScalar(1.55),
      toneMapped: false,
      transparent: true,
      opacity: 0.85,
    });
    const sparkMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color('#f5c070').multiplyScalar(2.0),
      toneMapped: false,
      transparent: true,
      opacity: 0.85,
    });
    return { northMat, southMat, sparkMat };
  }, []);

  useEffect(() => {
    return () => {
      particleGeo.dispose();
      sparkGeo.dispose();
      particleMat.dispose();
      poleAssets.northMat.dispose();
      poleAssets.southMat.dispose();
      poleAssets.sparkMat.dispose();
    };
  }, [particleGeo, sparkGeo, particleMat, poleAssets]);

  const dummy = useMemo(() => new THREE.Object3D(), []);
  const tmpColor = useMemo(() => new THREE.Color(), []);
  const posColor = useMemo(
    () => new THREE.Color('#e5be8e').multiplyScalar(1.9),
    []
  );
  const negColor = useMemo(
    () => new THREE.Color('#7ca3e6').multiplyScalar(1.85),
    []
  );

  useFrame((state, delta) => {
    if (mode !== 'WORKING') return;

    const dt = Math.min(delta, 0.05);
    const { speedRpm } = computeDcMotorPhysics(
      dcArmatureVolts,
      dcFieldAmps,
      dcLoadAmps
    );

    const dir = dcPolarityReversed ? -1 : 1;
    const targetOmega = dir * speedRpm * 0.0022;

    currentOmegaRef.current = THREE.MathUtils.damp(
      currentOmegaRef.current,
      targetOmega,
      4.5,
      dt
    );

    workingSpinRef.current += currentOmegaRef.current * dt;
    flowPhaseRef.current += (0.55 + (dcLoadAmps / 65) * 1.65) * dt;

    const mesh = particlesRef.current;
    if (mesh) {
      const iNorm = dcLoadAmps / 65;
      const step = (Math.PI * 2) / SLOTS;
      const rSlot = 0.77;
      const zCenter = -0.18;
      const zHalf = 0.65;

      let idx = 0;
      for (let s = 0; s < SLOTS; s++) {
        // World angle of slot as armature rotates
        const angle = s * step + step * 0.72 + workingSpinRef.current;
        // Main poles sit at 45°, 135°, 225°, 315° -> sin(2 * angle) flips sign cleanly at 0/90/180/270° neutral brush axes!
        const poleZone = Math.sin(2 * angle) * dir;
        const absStrength = Math.abs(poleZone) * (0.35 + iNorm * 0.75);

        for (let p = 0; p < PARTICLES_PER_SLOT; p++) {
          const flowDir = poleZone >= 0 ? 1 : -1;
          const phase =
            ((p / PARTICLES_PER_SLOT + flowPhaseRef.current * flowDir) % 1 + 1) %
            1;
          const zPos = zCenter + THREE.MathUtils.lerp(-zHalf, zHalf, phase);

          dummy.position.set(
            Math.cos(angle) * rSlot,
            Math.sin(angle) * rSlot,
            zPos
          );
          dummy.rotation.set(0, 0, angle);
          const sc = 0.4 + absStrength * 0.75;
          dummy.scale.set(sc, sc, 0.75 + absStrength * 0.75);
          dummy.updateMatrix();
          mesh.setMatrixAt(idx, dummy.matrix);

          tmpColor
            .copy(poleZone >= 0 ? posColor : negColor)
            .multiplyScalar(0.3 + absStrength);
          mesh.setColorAt(idx, tmpColor);
          idx++;
        }
      }
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    }

    // Commutator brush contact pulse
    const sparks = brushesGlowRef.current;
    if (sparks && showBrushSparks) {
      const iNorm = dcLoadAmps / 65;
      const t = state.clock.elapsedTime;
      for (let b = 0; b < 4; b++) {
        const a = (b * Math.PI) / 2;
        const flicker = 0.6 + 0.4 * Math.sin(t * 28 + b * 1.7);
        const s = (0.45 + iNorm * 0.75) * flicker;
        dummy.position.set(Math.cos(a) * 0.445, Math.sin(a) * 0.445, -1.16);
        dummy.scale.set(s, s, s * 1.4);
        dummy.updateMatrix();
        sparks.setMatrixAt(b, dummy.matrix);
      }
      sparks.instanceMatrix.needsUpdate = true;
    }
  });

  if (mode !== 'WORKING') return null;

  // Stationary 4 salient pole flux vectors at 45°, 135°, 225°, 315°
  const poleAngles = [
    Math.PI / 4,
    (3 * Math.PI) / 4,
    (5 * Math.PI) / 4,
    (7 * Math.PI) / 4,
  ];
  const fluxIntensity = 0.65 + (dcFieldAmps / 3.0) * 0.65;

  return (
    <group>
      {showFieldArrows &&
        poleAngles.map((angle, i) => {
          const isNorth = i % 2 === 0;
          const mat = isNorth ? poleAssets.northMat : poleAssets.southMat;
          const rAirGap = 0.835;
          return (
            <group
              key={i}
              position={[Math.cos(angle) * rAirGap, Math.sin(angle) * rAirGap, -0.18]}
              rotation={[0, 0, angle]}
              scale={[fluxIntensity, 1, 1]}
            >
              <mesh material={mat}>
                <boxGeometry args={[0.022, 0.24, 1.38]} />
              </mesh>
              <mesh
                position={[isNorth ? -0.05 : 0.05, 0, 0.74]}
                rotation={[0, 0, isNorth ? Math.PI / 2 : -Math.PI / 2]}
                material={mat}
              >
                <coneGeometry args={[0.05, 0.13, 10]} />
              </mesh>
              <mesh
                position={[isNorth ? -0.05 : 0.05, 0, -0.74]}
                rotation={[0, 0, isNorth ? Math.PI / 2 : -Math.PI / 2]}
                material={mat}
              >
                <coneGeometry args={[0.05, 0.13, 10]} />
              </mesh>
            </group>
          );
        })}

      <instancedMesh
        ref={particlesRef}
        args={[particleGeo, particleMat, TOTAL_PARTICLES]}
        frustumCulled={false}
      />

      {showBrushSparks && (
        <instancedMesh
          ref={brushesGlowRef}
          args={[sparkGeo, poleAssets.sparkMat, 4]}
          frustumCulled={false}
        />
      )}
    </group>
  );
};
