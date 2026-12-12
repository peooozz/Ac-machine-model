import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { ThreeEvent, useFrame, useThree } from '@react-three/fiber';
import { Html, Line } from '@react-three/drei';
import { getLocalizedPart, MotorPartData } from '../../data/parts';
import { useMotorStore } from '../../store/useMotorStore';
import { STATOR_CUTAWAY_PLANE, StudioMaterialUserData } from '../../scene/materials';

interface PartWrapperProps {
  part: MotorPartData;
  /** Optional extra axial rotation (e.g., rotor/shaft/fan spinning in WORKING mode) */
  workingSpinRef?: React.MutableRefObject<number>;
  children: React.ReactNode;
}

const tmpColor = new THREE.Color();

function easeInOutCubic(x: number): number {
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

export const PartWrapper: React.FC<PartWrapperProps> = ({
  part,
  workingSpinRef,
  children,
}) => {
  const outerGroupRef = useRef<THREE.Group>(null);
  const spinGroupRef = useRef<THREE.Group>(null);
  const materialsRef = useRef<THREE.Material[]>([]);

  // Smooth global explode tracker (0.65 during initial preload -> 0 on intro)
  const smoothGlobalExplodeRef = useRef(0.65);
  const currentHoverLiftRef = useRef(0);
  const currentOpacityFactorRef = useRef(1);
  const currentRimRef = useRef(0);
  const prevCutawayRef = useRef<boolean | null>(null);

  const selectedPartId = useMotorStore((s) => s.selectedPartId);
  const hoveredPartId = useMotorStore((s) => s.hoveredPartId);
  const mode = useMotorStore((s) => s.mode);
  const theme = useMotorStore((s) => s.theme);
  const language = useMotorStore((s) => s.language);
  const cutaway = useMotorStore((s) => s.cutaway);
  const showLabels = useMotorStore((s) => s.showLabels);
  const introComplete = useMotorStore((s) => s.introComplete);

  const isLight = theme === 'light';
  const localized = getLocalizedPart(part, language);

  const selectPart = useMotorStore((s) => s.selectPart);
  const setHoveredPart = useMotorStore((s) => s.setHoveredPart);

  const { invalidate } = useThree();

  const isSelected = selectedPartId === part.id;
  const isHovered = hoveredPartId === part.id;
  const isDimmed = selectedPartId !== null && !isSelected;

  // Collect unique materials inside this part's subtree once on mount
  useEffect(() => {
    const group = spinGroupRef.current;
    if (!group) return;
    const found = new Set<THREE.Material>();
    group.traverse((obj) => {
      const mesh = obj as THREE.Mesh;
      if (mesh.isMesh && mesh.material) {
        if (Array.isArray(mesh.material)) {
          mesh.material.forEach((m) => found.add(m));
        } else {
          found.add(mesh.material);
        }
      }
    });
    materialsRef.current = Array.from(found);
    prevCutawayRef.current = null;
  }, []);

  // Apply selective cutaway clipping plane when toggled
  useEffect(() => {
    if (!part.cutawayAffected) return;
    if (prevCutawayRef.current === cutaway) return;
    prevCutawayRef.current = cutaway;

    for (const mat of materialsRef.current) {
      const ud = mat.userData as Partial<StudioMaterialUserData>;
      if (ud.cutawayAffected === false) continue;

      if (cutaway) {
        mat.clippingPlanes = [STATOR_CUTAWAY_PLANE];
        mat.clipShadows = true;
        mat.side = THREE.DoubleSide;
      } else {
        mat.clippingPlanes = null;
        mat.clipShadows = false;
        mat.side = THREE.FrontSide;
      }
      mat.needsUpdate = true;
    }
    invalidate();
  }, [cutaway, part.cutawayAffected, invalidate]);

  useEffect(() => {
    if (isHovered) {
      document.body.style.cursor = 'pointer';
      return () => {
        document.body.style.cursor = 'auto';
      };
    }
  }, [isHovered]);

  const [winStart, winEnd] = useMemo(() => part.explodeRange, [part.explodeRange]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const storeState = useMotorStore.getState();
    const isLoaded = storeState.loadingProgress >= 100;
    const globalTarget = isLoaded ? storeState.explodeAmount : 0.65;

    smoothGlobalExplodeRef.current = THREE.MathUtils.damp(
      smoothGlobalExplodeRef.current,
      globalTarget,
      isLoaded ? 5.2 : 12,
      dt
    );

    // Map global 0..1 progress through this part's realistic disassembly window [winStart, winEnd]
    const g = smoothGlobalExplodeRef.current;
    const localRaw =
      g <= 0.0005
        ? 0
        : g >= 0.9995
          ? 1
          : THREE.MathUtils.clamp((g - winStart) / Math.max(0.05, winEnd - winStart), 0, 1);
    const t = easeInOutCubic(localRaw);

    // Subtle tactile micro-lift on hover so parts feel interactive under cursor
    const hoverTarget = isHovered && introComplete ? 1 : 0;
    currentHoverLiftRef.current = THREE.MathUtils.damp(
      currentHoverLiftRef.current,
      hoverTarget,
      11,
      dt
    );
    const liftY = currentHoverLiftRef.current * (mode === 'EXPLODED' ? 0.14 : 0.04);

    if (outerGroupRef.current) {
      outerGroupRef.current.position.set(
        THREE.MathUtils.lerp(part.assembledPos[0], part.explodedPos[0], t),
        THREE.MathUtils.lerp(part.assembledPos[1], part.explodedPos[1], t) + liftY,
        THREE.MathUtils.lerp(part.assembledPos[2], part.explodedPos[2], t)
      );
    }

    if (spinGroupRef.current) {
      const workingAngle = workingSpinRef ? workingSpinRef.current : 0;
      spinGroupRef.current.rotation.z = workingAngle + part.explodeSpin * t;
    }

    // Smooth ghost dimming (14%) for non-selected parts + warm champagne rim glow
    const targetOpacityFactor = isDimmed ? 0.14 : 1.0;
    currentOpacityFactorRef.current = THREE.MathUtils.damp(
      currentOpacityFactorRef.current,
      targetOpacityFactor,
      10,
      dt
    );

    const pulse = isSelected
      ? 1.15 + Math.sin(state.clock.elapsedTime * 3.0) * 0.25
      : isHovered
        ? 0.85
        : 0;
    currentRimRef.current = THREE.MathUtils.damp(
      currentRimRef.current,
      pulse,
      11,
      dt
    );

    tmpColor.set(part.highlightColor);

    for (const mat of materialsRef.current) {
      const stdMat = mat as THREE.MeshStandardMaterial;
      const ud = stdMat.userData as Partial<StudioMaterialUserData>;
      const baseOp = ud.baseOpacity ?? 1;
      const nextOp = baseOp * currentOpacityFactorRef.current;

      if (Math.abs(stdMat.opacity - nextOp) > 0.002) {
        stdMat.opacity = nextOp;
        const shouldBeTransparent = nextOp < 0.98;
        if (stdMat.transparent !== shouldBeTransparent) {
          stdMat.transparent = shouldBeTransparent;
          stdMat.depthWrite = !shouldBeTransparent;
        }
      }

      if (ud.rimUniforms) {
        ud.rimUniforms.uRimColor.value.copy(tmpColor);
        ud.rimUniforms.uRimStrength.value = currentRimRef.current;
      }
    }

    if (
      Math.abs(globalTarget - smoothGlobalExplodeRef.current) > 0.001 ||
      Math.abs(hoverTarget - currentHoverLiftRef.current) > 0.002 ||
      Math.abs(targetOpacityFactor - currentOpacityFactorRef.current) > 0.002 ||
      Math.abs(pulse - currentRimRef.current) > 0.005 ||
      isSelected
    ) {
      invalidate();
    }
  });

  const handlePointerOver = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    setHoveredPart(part.id);
    invalidate();
  };

  const handlePointerOut = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    if (useMotorStore.getState().hoveredPartId === part.id) {
      setHoveredPart(null);
      invalidate();
    }
  };

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    selectPart(part.id);
    invalidate();
  };

  const showFloatingLabel =
    introComplete &&
    showLabels &&
    (mode === 'EXPLODED' || isSelected || isHovered);

  const labelAnchor: [number, number, number] = [0, 0, 0];
  const labelPos = part.labelOffset;

  return (
    <group
      ref={outerGroupRef}
      userData={{ motorPartId: part.id }}
      position={part.assembledPos}
      onPointerOver={handlePointerOver}
      onPointerOut={handlePointerOut}
      onClick={handleClick}
    >
      <group ref={spinGroupRef}>{children}</group>

      {showFloatingLabel && (
        <group>
          <Line
            points={[labelAnchor, labelPos]}
            color={isSelected || isHovered ? part.highlightColor : '#6b7280'}
            lineWidth={isSelected ? 1.5 : 1}
            transparent
            opacity={isDimmed ? 0.16 : isSelected || isHovered ? 0.9 : 0.45}
          />
          <mesh position={labelPos}>
            <sphereGeometry args={[0.028, 12, 12]} />
            <meshBasicMaterial
              color={isSelected || isHovered ? part.highlightColor : '#9ca3af'}
              transparent
              opacity={isDimmed ? 0.2 : 0.9}
            />
          </mesh>
          <Html
            position={labelPos}
            center
            distanceFactor={8.5}
            zIndexRange={[10, 0]}
            style={{
              pointerEvents: 'auto',
              opacity: isDimmed ? 0.18 : 1,
              transition: 'opacity 0.22s ease',
            }}
          >
            <button
              type="button"
              onClick={(ev) => {
                ev.stopPropagation();
                selectPart(part.id);
              }}
              className={`group flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1 text-[11px] font-medium tracking-wide backdrop-blur-xl transition-all ${
                isSelected
                  ? isLight
                    ? 'scale-105 border-[#9f6729]/75 bg-white/80 text-slate-900 shadow-[0_8px_22px_rgba(15,23,42,0.14)]'
                    : 'scale-105 border-[#d9ab73]/80 bg-[#111318]/92 text-[#f4d7b0] shadow-[0_6px_24px_rgba(0,0,0,0.75)]'
                  : isHovered
                    ? isLight
                      ? 'border-[#9f6729]/55 bg-white/75 text-slate-900 shadow-[0_6px_18px_rgba(15,23,42,0.12)]'
                      : 'border-[#d9ab73]/55 bg-[#111318]/90 text-white shadow-[0_6px_18px_rgba(0,0,0,0.65)]'
                    : isLight
                      ? 'border-white/75 bg-white/55 text-slate-800 hover:border-[#9f6729]/50 hover:bg-white/80'
                      : 'border-white/12 bg-[#111318]/78 text-zinc-300 hover:border-[#d9ab73]/50 hover:text-white'
              }`}
            >
              <span
                className="inline-block h-1.5 w-1.5 rounded-full"
                style={{ backgroundColor: part.highlightColor }}
              />
              <span>{localized.name}</span>
            </button>
          </Html>
        </group>
      )}
    </group>
  );
};
