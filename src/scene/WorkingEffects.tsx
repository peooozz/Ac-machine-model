import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { computeMotorPhysics, useMotorStore } from '../store/useMotorStore';

const BAR_COUNT = 28;
const PARTICLES_PER_BAR = 3;
const TOTAL_BAR_PARTICLES = BAR_COUNT * PARTICLES_PER_BAR;
const SKEW_ANGLE = (Math.PI * 2) / BAR_COUNT;

interface WorkingEffectsProps {
  workingSpinRef: React.MutableRefObject<number>;
}

/**
 * Renders live electromagnetic visualizations in WORKING mode:
 * - P-pole rotating stator magnetic field vectors orbiting at synchronous speed Ns (reversible via phase swap).
 * - Smooth inertial rotor angular velocity Nr = Ns(1 - s).
 * - Induced squirrel-cage rotor bar current pulses flowing axially at slip frequency.
 */
export const WorkingEffects: React.FC<WorkingEffectsProps> = ({
  workingSpinRef,
}) => {
  const mode = useMotorStore((s) => s.mode);
  const poles = useMotorStore((s) => s.poles);
  const frequencyHz = useMotorStore((s) => s.frequencyHz);
  const slipPercent = useMotorStore((s) => s.slipPercent);
  const phaseReversed = useMotorStore((s) => s.phaseReversed);
  const showFieldArrows = useMotorStore((s) => s.showFieldArrows);
  const showInducedCurrent = useMotorStore((s) => s.showInducedCurrent);

  const fieldGroupRef = useRef<THREE.Group>(null);
  const particlesRef = useRef<THREE.InstancedMesh>(null);
  const fieldAngleRef = useRef(0);
  const slipPhaseRef = useRef(0);
  const currentRotorOmegaRef = useRef(0);

  const particleGeo = useMemo(() => {
    const geo = new THREE.CapsuleGeometry(0.022, 0.11, 4, 8);
    geo.rotateX(Math.PI / 2);
    return geo;
  }, []);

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
      color: new THREE.Color('#e2b887').multiplyScalar(1.65),
      toneMapped: false,
      transparent: true,
      opacity: 0.9,
    });
    const southMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color('#6b93d6').multiplyScalar(1.6),
      toneMapped: false,
      transparent: true,
      opacity: 0.9,
    });
    const ringMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color('#d9ab73').multiplyScalar(1.15),
      toneMapped: false,
      transparent: true,
      opacity: 0.35,
    });
    return { northMat, southMat, ringMat };
  }, []);

  useEffect(() => {
    return () => {
      particleGeo.dispose();
      particleMat.dispose();
      poleAssets.northMat.dispose();
      poleAssets.southMat.dispose();
      poleAssets.ringMat.dispose();
    };
  }, [particleGeo, particleMat, poleAssets]);

  const dummy = useMemo(() => new THREE.Object3D(), []);
  const tmpColor = useMemo(() => new THREE.Color(), []);
  const northCurrentColor = useMemo(
    () => new THREE.Color('#e5be8e').multiplyScalar(1.9),
    []
  );
  const southCurrentColor = useMemo(
    () => new THREE.Color('#7ca3e6').multiplyScalar(1.85),
    []
  );
  const dimIdle = useMemo(() => new THREE.Color('#181b22'), []);

  useFrame((_, delta) => {
    if (mode !== 'WORKING') return;

    const dt = Math.min(delta, 0.05);
    const { syncRpm, rotorRpm } = computeMotorPhysics(
      frequencyHz,
      poles,
      slipPercent
    );

    const dir = phaseReversed ? -1 : 1;
    const visualScale = 0.0022;
    const omegaSync = dir * syncRpm * visualScale;
    const targetRotorOmega = dir * rotorRpm * visualScale;

    // Smooth mechanical inertia when changing poles, frequency, or reversing phases
    currentRotorOmegaRef.current = THREE.MathUtils.damp(
      currentRotorOmegaRef.current,
      targetRotorOmega,
      4.5,
      dt
    );

    const omegaSlip = Math.abs(omegaSync - currentRotorOmegaRef.current);

    fieldAngleRef.current += omegaSync * dt;
    workingSpinRef.current += currentRotorOmegaRef.current * dt;
    slipPhaseRef.current += (0.45 + omegaSlip * 12) * dt;

    if (fieldGroupRef.current) {
      fieldGroupRef.current.rotation.z = fieldAngleRef.current;
    }

    const mesh = particlesRef.current;
    if (mesh && showInducedCurrent) {
      const sNorm = slipPercent / 10;
      const step = (Math.PI * 2) / BAR_COUNT;
      const polePairs = poles / 2;
      const rBar = 0.772;
      const zHalf = 0.88;

      let idx = 0;
      for (let b = 0; b < BAR_COUNT; b++) {
        const barBaseAngle = b * step + step * 0.72 + workingSpinRef.current;
        const relAngle = fieldAngleRef.current - barBaseAngle;
        const inducedSign = Math.sin(polePairs * relAngle);
        const absStrength = Math.abs(inducedSign) * sNorm;

        for (let p = 0; p < PARTICLES_PER_BAR; p++) {
          const flowDir = (inducedSign >= 0 ? 1 : -1) * dir;
          const phase =
            ((p / PARTICLES_PER_BAR +
              slipPhaseRef.current * flowDir * (0.35 + sNorm * 1.15)) %
              1 +
              1) %
            1;
          const zPos = THREE.MathUtils.lerp(-zHalf, zHalf, phase);
          const fracZ = (zPos + zHalf) / (2 * zHalf) - 0.5;
          const angleAtZ = barBaseAngle + fracZ * SKEW_ANGLE;

          dummy.position.set(
            Math.cos(angleAtZ) * rBar,
            Math.sin(angleAtZ) * rBar,
            zPos
          );
          dummy.rotation.set(0, 0, angleAtZ);
          const s = sNorm < 0.01 ? 0.001 : 0.4 + absStrength * 0.85;
          dummy.scale.set(s, s, 0.7 + absStrength * 0.85);
          dummy.updateMatrix();
          mesh.setMatrixAt(idx, dummy.matrix);

          if (sNorm < 0.01) {
            tmpColor.copy(dimIdle);
          } else {
            tmpColor
              .copy(inducedSign >= 0 ? northCurrentColor : southCurrentColor)
              .multiplyScalar(0.28 + absStrength * 1.1);
          }
          mesh.setColorAt(idx, tmpColor);
          idx++;
        }
      }
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    }
  });

  if (mode !== 'WORKING') return null;

  const poleIndices = Array.from({ length: poles }, (_, i) => i);

  return (
    <group>
      {showFieldArrows && (
        <group ref={fieldGroupRef}>
          {[-0.86, 0, 0.86].map((z) => (
            <mesh key={z} position={[0, 0, z]} material={poleAssets.ringMat}>
              <torusGeometry args={[0.835, 0.006, 8, 64]} />
            </mesh>
          ))}

          {poleIndices.map((i) => {
            const angle = (i / poles) * Math.PI * 2;
            const isNorth = i % 2 === 0;
            const mat = isNorth ? poleAssets.northMat : poleAssets.southMat;
            const rField = 0.838;
            return (
              <group
                key={i}
                position={[Math.cos(angle) * rField, Math.sin(angle) * rField, 0]}
                rotation={[0, 0, angle]}
              >
                <mesh material={mat}>
                  <boxGeometry args={[0.022, 0.14, 1.78]} />
                </mesh>
                <mesh
                  position={[isNorth ? -0.045 : 0.045, 0, 0.96]}
                  rotation={[0, 0, isNorth ? Math.PI / 2 : -Math.PI / 2]}
                  material={mat}
                >
                  <coneGeometry args={[0.05, 0.13, 10]} />
                </mesh>
                <mesh
                  position={[isNorth ? -0.045 : 0.045, 0, -0.96]}
                  rotation={[0, 0, isNorth ? Math.PI / 2 : -Math.PI / 2]}
                  material={mat}
                >
                  <coneGeometry args={[0.05, 0.13, 10]} />
                </mesh>
              </group>
            );
          })}
        </group>
      )}

      {showInducedCurrent && (
        <instancedMesh
          ref={particlesRef}
          args={[particleGeo, particleMat, TOTAL_BAR_PARTICLES]}
          frustumCulled={false}
        />
      )}
    </group>
  );
};
