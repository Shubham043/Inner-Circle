import React from 'react';
import { Canvas } from '@react-three/fiber';
import { Stars } from '@react-three/drei';
import { CharacterScene } from './CharacterScene';

interface CanvasContainerProps {
  scrollProgress: number; // Global scroll progress
  isMobile: boolean;
}

export const CanvasContainer: React.FC<CanvasContainerProps> = ({ scrollProgress, isMobile }) => {
  return (
    <div className="canvas-wrapper">
      <Canvas
        shadows
        camera={{ position: [0, 0, 4], fov: 45 }}
        gl={{ antialias: true }}
      >
        {/* Deep space stars environment */}
        <Stars 
          radius={80} 
          depth={40} 
          count={1500} 
          factor={4} 
          saturation={0.5} 
          fade 
          speed={1.5} 
        />

        {/* Ambient environment light */}
        <ambientLight intensity={0.4} />

        {/* Key Directional Light for casting sharp, realistic shadows */}
        <directionalLight
          castShadow
          position={[5, 8, 5]}
          intensity={1.2}
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
          shadow-camera-far={25}
          shadow-camera-left={-4}
          shadow-camera-right={4}
          shadow-camera-top={4}
          shadow-camera-bottom={-4}
        />

        {/* Spotlight adding depth and color contrast to the characters */}
        <spotLight
          position={[-3, 5, 2]}
          angle={0.4}
          penumbra={1}
          intensity={1.5}
          color="#6366f1" // Blue-Indigo spotlight
          castShadow
        />

        {/* Subtle cyan fill light from beneath */}
        <pointLight 
          position={[0, -2, 2]} 
          intensity={0.8} 
          color="#a855f7" // Purple pointlight
        />

        {/* Floor grid / shadows receiver */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, isMobile ? -0.11 : -1.21, 0]} receiveShadow>
          <planeGeometry args={[100, 100]} />
          <shadowMaterial opacity={0.4} />
        </mesh>

        {/* Scene 1: Page 1 - Walking Character */}
        <CharacterScene scrollProgress={scrollProgress} isMobile={isMobile} />
      </Canvas>
    </div>
  );
};
