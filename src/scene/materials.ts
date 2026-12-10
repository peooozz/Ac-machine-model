import * as THREE from 'three';

/**
 * Shared clipping plane for stator/housing cutaway mode.
 * Normal (-1, 0, 0) clips +X side (facing hero camera) when constant -> 0,
 * and keeps all geometry when constant >= 10.
 */
export const STATOR_CUTAWAY_PLANE = new THREE.Plane(
  new THREE.Vector3(-1, 0, 0),
  12
);

export interface RimMaterialUniforms {
  uRimColor: { value: THREE.Color };
  uRimStrength: { value: number };
}

export interface StudioMaterialUserData {
  rimUniforms: RimMaterialUniforms;
  baseOpacity: number;
  baseEmissive: THREE.Color;
  baseEmissiveIntensity: number;
  cutawayAffected: boolean;
}

export interface CreateStudioMaterialParams {
  color: THREE.ColorRepresentation;
  metalness: number;
  roughness: number;
  emissive?: THREE.ColorRepresentation;
  emissiveIntensity?: number;
  opacity?: number;
  transparent?: boolean;
  side?: THREE.Side;
  cutawayAffected?: boolean;
  clearcoat?: number;
  clearcoatRoughness?: number;
  map?: THREE.Texture;
  bumpMap?: THREE.Texture;
  bumpScale?: number;
}

/**
 * Creates a MeshPhysicalMaterial configured for our studio PBR look,
 * enhanced with optional procedural grain/brushed maps and a uniform-driven
 * Fresnel rim glow injected safely into the emissive shader stage.
 */
export function createStudioMaterial(
  params: CreateStudioMaterialParams
): THREE.MeshPhysicalMaterial {
  const mat = new THREE.MeshPhysicalMaterial({
    color: params.color,
    metalness: params.metalness,
    roughness: params.roughness,
    emissive: params.emissive ?? 0x000000,
    emissiveIntensity: params.emissiveIntensity ?? 0,
    opacity: params.opacity ?? 1,
    transparent: params.transparent ?? false,
    side: params.side ?? THREE.FrontSide,
    clearcoat: params.clearcoat ?? 0,
    clearcoatRoughness: params.clearcoatRoughness ?? 0.25,
    envMapIntensity: 1.25,
    map: params.map ?? null,
    bumpMap: params.bumpMap ?? null,
    bumpScale: params.bumpScale ?? 0.008,
  });

  const rimUniforms: RimMaterialUniforms = {
    uRimColor: { value: new THREE.Color('#22d3ee') },
    uRimStrength: { value: 0 },
  };

  const userData: StudioMaterialUserData = {
    rimUniforms,
    baseOpacity: params.opacity ?? 1,
    baseEmissive: new THREE.Color(params.emissive ?? 0x000000),
    baseEmissiveIntensity: params.emissiveIntensity ?? 0,
    cutawayAffected: params.cutawayAffected ?? false,
  };
  mat.userData = userData;

  mat.customProgramCacheKey = () => 'motor-fresnel-rim-v1';

  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uRimColor = rimUniforms.uRimColor;
    shader.uniforms.uRimStrength = rimUniforms.uRimStrength;

    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <common>',
      `#include <common>
      uniform vec3 uRimColor;
      uniform float uRimStrength;`
    );

    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <emissivemap_fragment>',
      `#include <emissivemap_fragment>
      if (uRimStrength > 0.001) {
        vec3 rimViewDir = normalize(vViewPosition);
        float rimNdotV = abs(dot(normalize(normal), rimViewDir));
        float rimFactor = pow(1.0 - clamp(rimNdotV, 0.0, 1.0), 2.35);
        totalEmissiveRadiance += uRimColor * rimFactor * uRimStrength;
      }`
    );
  };

  return mat;
}
