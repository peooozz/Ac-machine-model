import React from 'react';
import { ContactShadows, MeshReflectorMaterial } from '@react-three/drei';
import { useMotorStore } from '../store/useMotorStore';

/**
 * Architectural studio floor:
 * - Dark mode: deep obsidian reflective surface
 * - Light mode: crisp bright white-slate studio cyclorama floor with clean contact shadow
 */
export const StudioFloor: React.FC = () => {
  const mode = useMotorStore((s) => s.mode);
  const theme = useMotorStore((s) => s.theme);
  const isLight = theme === 'light';

  return (
    <group>
      {isLight ? (
        <mesh
          rotation={[-Math.PI / 2, 0, 0]}
          position={[0, -1.728, 0]}
          receiveShadow
        >
          <circleGeometry args={[38, 72]} />
          <meshStandardMaterial
            color="#eef2f6"
            roughness={0.78}
            metalness={0.04}
          />
        </mesh>
      ) : (
        <mesh
          rotation={[-Math.PI / 2, 0, 0]}
          position={[0, -1.728, 0]}
          receiveShadow
        >
          <circleGeometry args={[34, 72]} />
          <MeshReflectorMaterial
            blur={[360, 120]}
            resolution={512}
            mixBlur={1}
            mixStrength={24}
            roughness={0.84}
            depthScale={1.1}
            minDepthThreshold={0.45}
            maxDepthThreshold={1.4}
            color="#090b0f"
            metalness={0.55}
            mirror={0.42}
          />
        </mesh>
      )}

      {/* Subtle plinth reference rings */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.721, 0]}>
        <ringGeometry args={[2.55, 2.565, 96]} />
        <meshBasicMaterial
          color={isLight ? '#92581d' : '#d9ab73'}
          transparent
          opacity={isLight ? 0.24 : 0.14}
        />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.721, 0]}>
        <ringGeometry args={[3.45, 3.46, 96]} />
        <meshBasicMaterial
          color={isLight ? '#64748b' : '#9ca3af'}
          transparent
          opacity={isLight ? 0.18 : 0.07}
        />
      </mesh>

      <ContactShadows
        position={[0, -1.723, 0]}
        opacity={isLight ? 0.28 : 0.68}
        scale={22}
        blur={isLight ? 2.7 : 2.4}
        far={4.5}
        resolution={256}
        frames={mode === 'EXPLODED' ? 2 : 1}
        color={isLight ? '#0f172a' : '#030407'}
      />
    </group>
  );
};
