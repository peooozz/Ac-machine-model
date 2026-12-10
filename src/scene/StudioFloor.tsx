import React from 'react';
import { ContactShadows, MeshReflectorMaterial } from '@react-three/drei';
import { useMotorStore } from '../store/useMotorStore';

/**
 * Architectural studio floor adapting seamlessly between Dark Obsidian and Light Daylight themes.
 */
export const StudioFloor: React.FC = () => {
  const mode = useMotorStore((s) => s.mode);
  const theme = useMotorStore((s) => s.theme);
  const isLight = theme === 'light';

  return (
    <group>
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
          mixStrength={isLight ? 14 : 24}
          roughness={isLight ? 0.72 : 0.84}
          depthScale={1.1}
          minDepthThreshold={0.45}
          maxDepthThreshold={1.4}
          color={isLight ? '#dde2eb' : '#090b0f'}
          metalness={isLight ? 0.2 : 0.55}
          mirror={isLight ? 0.25 : 0.42}
        />
      </mesh>

      {/* Whisper-quiet plinth reference rings */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.721, 0]}>
        <ringGeometry args={[2.55, 2.565, 96]} />
        <meshBasicMaterial
          color={isLight ? '#9f6729' : '#d9ab73'}
          transparent
          opacity={isLight ? 0.22 : 0.14}
        />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.721, 0]}>
        <ringGeometry args={[3.45, 3.46, 96]} />
        <meshBasicMaterial
          color={isLight ? '#475569' : '#9ca3af'}
          transparent
          opacity={isLight ? 0.14 : 0.07}
        />
      </mesh>

      <ContactShadows
        position={[0, -1.723, 0]}
        opacity={isLight ? 0.42 : 0.68}
        scale={22}
        blur={2.4}
        far={4.5}
        resolution={256}
        frames={mode === 'EXPLODED' ? 2 : 1}
        color={isLight ? '#1e293b' : '#030407'}
      />
    </group>
  );
};
