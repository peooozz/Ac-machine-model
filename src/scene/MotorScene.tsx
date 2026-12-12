import React, { Suspense, useEffect, useState } from 'react';
import * as THREE from 'three';
import { Environment, Lightformer } from '@react-three/drei';
import { Canvas } from '@react-three/fiber';
import { DcMotorAssembly } from '../components/DcMotorAssembly';
import { MotorAssembly } from '../components/MotorAssembly';
import { useMotorStore } from '../store/useMotorStore';
import { CameraRig } from './CameraRig';
import { CutawayController } from './CutawayController';
import { HandRaycaster } from './HandRaycaster';
import { IntroAssembly } from './IntroAssembly';
import { PostEffects } from './PostEffects';
import { StudioFloor } from './StudioFloor';

export const MotorScene: React.FC = () => {
  const [postReady, setPostReady] = useState(false);
  const [recentActivity, setRecentActivity] = useState(true);

  const theme = useMotorStore((s) => s.theme);
  const machineType = useMotorStore((s) => s.machineType);
  const mode = useMotorStore((s) => s.mode);
  const explodeAmount = useMotorStore((s) => s.explodeAmount);
  const cutaway = useMotorStore((s) => s.cutaway);
  const cutawayDepth = useMotorStore((s) => s.cutawayDepth);
  const introComplete = useMotorStore((s) => s.introComplete);
  const handTrackingEnabled = useMotorStore((s) => s.handTrackingEnabled);
  const selectedPartId = useMotorStore((s) => s.selectedPartId);
  const hoveredPartId = useMotorStore((s) => s.hoveredPartId);
  const selectPart = useMotorStore((s) => s.selectPart);

  const isLight = theme === 'light';
  const bgColor = isLight ? '#f4f6f9' : '#090a0d';

  useEffect(() => {
    setRecentActivity(true);
    const id = window.setTimeout(() => setRecentActivity(false), 2800);
    return () => clearTimeout(id);
  }, [
    theme,
    mode,
    explodeAmount,
    cutaway,
    cutawayDepth,
    selectedPartId,
    hoveredPartId,
    introComplete,
  ]);

  useEffect(() => {
    if (!introComplete) return;
    const id = window.setTimeout(() => setPostReady(true), 250);
    return () => clearTimeout(id);
  }, [introComplete]);

  const frameloop: 'always' | 'demand' =
    !introComplete ||
    recentActivity ||
    handTrackingEnabled ||
    mode === 'WORKING' ||
    selectedPartId !== null ||
    hoveredPartId !== null
      ? 'always'
      : 'demand';

  return (
    <div className="relative h-full w-full touch-none">
      <Canvas
        shadows
        dpr={[1, 2]}
        frameloop={frameloop}
        camera={{ position: [4.35, 1.75, 4.35], fov: 40, near: 0.1, far: 90 }}
        gl={{
          antialias: true,
          localClippingEnabled: true,
          toneMapping: THREE.NoToneMapping,
          powerPreference: 'high-performance',
        }}
        onPointerMissed={() => {
          if (
            useMotorStore.getState().selectedPartId &&
            !useMotorStore.getState().tourActive
          ) {
            selectPart(null);
          }
        }}
      >
        <color attach="background" args={[bgColor]} />
        <fog attach="fog" args={[bgColor, isLight ? 32 : 18, isLight ? 68 : 42]} />

        {/* Architectural automotive-grade neutral & warm studio softboxes */}
        <Environment
          key={theme}
          resolution={256}
          frames={1}
          environmentIntensity={isLight ? 1.15 : 1.15}
        >
          <color attach="background" args={[bgColor]} />
          <Lightformer
            form="rect"
            intensity={isLight ? 2.4 : 3.4}
            color="#ffffff"
            position={[0, 8, 1]}
            rotation={[Math.PI / 2, 0, 0]}
            scale={[14, 6, 1]}
          />
          <Lightformer
            form="rect"
            intensity={isLight ? 2.2 : 2.9}
            color="#f8fafc"
            position={[7, 3, 6]}
            rotation={[0, -Math.PI / 4, 0]}
            scale={[5, 8, 1]}
          />
          <Lightformer
            form="rect"
            intensity={isLight ? 1.6 : 2.3}
            color={isLight ? '#f1f5f9' : '#e8c89e'}
            position={[-8, 2.5, -2]}
            rotation={[0, Math.PI / 2, 0]}
            scale={[10, 4, 1]}
          />
          <Lightformer
            form="rect"
            intensity={isLight ? 1.5 : 1.6}
            color="#e2e8f0"
            position={[3, 1, -8]}
            rotation={[0, 0, 0]}
            scale={[8, 3, 1]}
          />
          <Lightformer
            form="circle"
            intensity={isLight ? 2.2 : 0.9}
            color={isLight ? '#f8fafc' : '#22252e'}
            position={[0, -6, 0]}
            rotation={[-Math.PI / 2, 0, 0]}
            scale={[16, 16, 1]}
          />
        </Environment>

        <ambientLight intensity={isLight ? 0.85 : 0.38} color="#ffffff" />

        {/* Primary Overhead Warm-White Studio Key Light */}
        <directionalLight
          position={[6, 8, 5]}
          intensity={isLight ? 2.3 : 2.6}
          color="#fffcf7"
          castShadow
          shadow-mapSize={[1024, 1024]}
          shadow-camera-near={1}
          shadow-camera-far={24}
          shadow-camera-left={-9}
          shadow-camera-right={9}
          shadow-camera-top={5}
          shadow-camera-bottom={-5}
          shadow-bias={-0.0004}
        />

        {/* Architectural Platinum Fill Light */}
        <directionalLight
          position={[-5, 4, 5]}
          intensity={isLight ? 1.45 : 1.25}
          color="#dbe3ee"
        />

        {/* Subtle Champagne-Bronze Rim Backlight */}
        <directionalLight
          position={[-6, 4, -6]}
          intensity={isLight ? 1.35 : 1.7}
          color="#e5be8e"
        />

        <CutawayController />
        <HandRaycaster />
        <CameraRig />
        <IntroAssembly key={machineType} />
        {machineType === 'dc' ? (
          <DcMotorAssembly key="dc" />
        ) : (
          <MotorAssembly key="ac" />
        )}
        <StudioFloor />

        {postReady && (
          <Suspense fallback={null}>
            <PostEffects />
          </Suspense>
        )}
      </Canvas>
    </div>
  );
};
