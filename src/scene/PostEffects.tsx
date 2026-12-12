import React from 'react';
import {
  Bloom,
  EffectComposer,
  SSAO,
  ToneMapping,
  Vignette,
} from '@react-three/postprocessing';
import { BlendFunction, ToneMappingMode } from 'postprocessing';
import { useMotorStore } from '../store/useMotorStore';

/**
 * Restrained studio post-processing pipeline tailored per theme so
 * light studio cyclorama stays spotless white without gray AO blotches or dark edges.
 */
export const PostEffects: React.FC = () => {
  const isLight = useMotorStore((s) => s.theme === 'light');

  return (
    <EffectComposer enableNormalPass multisampling={0}>
      <SSAO
        blendFunction={BlendFunction.MULTIPLY}
        samples={14}
        rings={4}
        worldDistanceThreshold={0.75}
        worldDistanceFalloff={0.35}
        worldProximityThreshold={0.35}
        worldProximityFalloff={0.15}
        radius={isLight ? 0.08 : 0.11}
        intensity={isLight ? 3.5 : 12}
        bias={0.02}
        luminanceInfluence={isLight ? 0.85 : 0.65}
      />
      <Bloom
        mipmapBlur
        luminanceThreshold={isLight ? 1.4 : 1.05}
        luminanceSmoothing={0.25}
        intensity={isLight ? 0.18 : 0.45}
      />
      <Vignette
        eskil={false}
        offset={0.28}
        darkness={isLight ? 0.04 : 0.48}
      />
      <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
    </EffectComposer>
  );
};
