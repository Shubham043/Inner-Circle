import React, { useRef, useState, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

interface BicycleSceneProps {
  scrollProgress: number; // Global scroll progress (0 on Page 1, 1 on Page 2, etc.)
  bicycleScrollTop: number; // Scroll position of the left overlay text container
  isMobile?: boolean;
}

export const BicycleScene: React.FC<BicycleSceneProps> = ({ scrollProgress: _scrollProgress, bicycleScrollTop, isMobile }) => {
  const bicycleGroupRef = useRef<THREE.Group>(null);
  const frontWheelRef = useRef<THREE.Group>(null);
  const backWheelRef = useRef<THREE.Group>(null);
  const pedalsRef = useRef<THREE.Group>(null);

  // States for dynamic GLTF loading
  const [gltf, setGltf] = useState<any>(null);
  
  // Track wheel rotation angles
  const currentRotationRef = useRef(0);

  // Attempt to load bicycle.glb asynchronously on mount (crash-proof)
  useEffect(() => {
    const loader = new GLTFLoader();
    loader.load(
      '/models/bicycle.glb',
      (loadedGltf) => {
        setGltf(loadedGltf);
        
        // Locate wheel parts inside the model hierarchy
        loadedGltf.scene.traverse((child: any) => {
          if (child.isMesh) {
            // Check common wheel names
            const name = child.name.toLowerCase();
            if (name.includes('wheel') && name.includes('front')) {
              frontWheelRef.current = child;
            } else if (name.includes('wheel') && name.includes('back')) {
              backWheelRef.current = child;
            } else if (name.includes('pedal') || name.includes('crank')) {
              pedalsRef.current = child;
            }
          }
        });
      },
      undefined,
      (err) => {
        console.warn('Bicycle GLTF model not found at "/models/bicycle.glb". Using procedural bicycle fallback.', err);
      }
    );
  }, []);

  useFrame((state, delta) => {
    if (bicycleGroupRef.current) {
      const mobileActive = isMobile || state.size.width < 768;
      const targetScale = mobileActive ? 0.8 : 0.9;
      const targetY = mobileActive ? 0.15 : -0.5;
      
      bicycleGroupRef.current.scale.setScalar(targetScale);
      bicycleGroupRef.current.position.y = targetY;
      bicycleGroupRef.current.position.x = 0;
    }

    // 2. Drive Wheel & Pedal Rotations
    // We map the scrollTop of the overlay list to rotation (divide by 100 to get a responsive speed)
    const targetRotation = bicycleScrollTop * 0.015;
    
    // Smoothly interpolate rotation to prevent sudden jumps
    currentRotationRef.current = THREE.MathUtils.lerp(currentRotationRef.current, targetRotation, delta * 12);

    // Apply rotations
    if (gltf) {
      // Try to rotate identified nodes from the loaded GLTF model
      if (frontWheelRef.current) frontWheelRef.current.rotation.x = currentRotationRef.current;
      if (backWheelRef.current) backWheelRef.current.rotation.x = currentRotationRef.current;
      if (pedalsRef.current) pedalsRef.current.rotation.x = currentRotationRef.current * 0.5;
    } else {
      // Rotate the procedural wheel refs directly
      if (frontWheelRef.current) frontWheelRef.current.rotation.z = -currentRotationRef.current;
      if (backWheelRef.current) backWheelRef.current.rotation.z = -currentRotationRef.current;
      if (pedalsRef.current) pedalsRef.current.rotation.z = -currentRotationRef.current * 0.5;
    }
  });

  const initialY = isMobile ? 0.15 : -0.5;

  if (gltf) {
    return (
      <group ref={bicycleGroupRef} position={[0, initialY, 0]} rotation={[0, -Math.PI / 6, 0]}>
        <primitive object={gltf.scene} />
      </group>
    );
  }

  // Premium Procedural 3D Bicycle Fallback Component
  return (
    <group ref={bicycleGroupRef} position={[0, initialY, 0]} rotation={[0, -Math.PI / 5, 0]}>
      {/* Platform/Base */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.6, 0]} receiveShadow>
        <ringGeometry args={[0, 1.8, 32]} />
        <meshStandardMaterial color="#0b0e1a" roughness={0.7} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.59, 0]}>
        <ringGeometry args={[1.78, 1.8, 32]} />
        <meshBasicMaterial color="#a855f7" toneMapped={false} />
      </mesh>

      {/* BACK WHEEL */}
      <group ref={backWheelRef} position={[-0.9, 0, 0]}>
        {/* Tire */}
        <mesh castShadow>
          <torusGeometry args={[0.6, 0.05, 12, 48]} />
          <meshStandardMaterial color="#0f111a" roughness={0.9} />
        </mesh>
        {/* Metal Rim */}
        <mesh castShadow>
          <torusGeometry args={[0.56, 0.015, 8, 32]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.9} roughness={0.1} />
        </mesh>
        {/* Hub */}
        <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[0.06, 0.06, 0.1, 12]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.9} />
        </mesh>
        {/* Spokes (Procedural Cylinders) */}
        {[...Array(12)].map((_, i) => {
          const angle = (i * Math.PI) / 6;
          return (
            <mesh key={i} rotation={[0, 0, angle]} castShadow>
              <cylinderGeometry args={[0.003, 0.003, 1.12, 4]} />
              <meshStandardMaterial color="#e2e8f0" metalness={0.8} />
            </mesh>
          );
        })}
      </group>

      {/* FRONT WHEEL */}
      <group ref={frontWheelRef} position={[0.9, 0, 0]}>
        {/* Tire */}
        <mesh castShadow>
          <torusGeometry args={[0.6, 0.05, 12, 48]} />
          <meshStandardMaterial color="#0f111a" roughness={0.9} />
        </mesh>
        {/* Rim */}
        <mesh castShadow>
          <torusGeometry args={[0.56, 0.015, 8, 32]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.9} roughness={0.1} />
        </mesh>
        {/* Hub */}
        <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[0.06, 0.06, 0.1, 12]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.9} />
        </mesh>
        {/* Spokes */}
        {[...Array(12)].map((_, i) => {
          const angle = (i * Math.PI) / 6;
          return (
            <mesh key={i} rotation={[0, 0, angle]} castShadow>
              <cylinderGeometry args={[0.003, 0.003, 1.12, 4]} />
              <meshStandardMaterial color="#e2e8f0" metalness={0.8} />
            </mesh>
          );
        })}
      </group>

      {/* BICYCLE FRAME (Cyan/Indigo Carbon Design) */}
      <group position={[0, 0, 0]}>
        {/* Chainstay: Back Hub to Pedals Hub */}
        <mesh position={[-0.5, -0.05, 0]} rotation={[0, 0, 0.15]} castShadow>
          <cylinderGeometry args={[0.02, 0.02, 0.82, 8]} />
          <meshStandardMaterial color="#312e81" metalness={0.7} />
        </mesh>
        {/* Seatstay: Back Hub to Seat Joint */}
        <mesh position={[-0.55, 0.3, 0]} rotation={[0, 0, -0.65]} castShadow>
          <cylinderGeometry args={[0.018, 0.018, 0.85, 8]} />
          <meshStandardMaterial color="#4f46e5" metalness={0.8} />
        </mesh>
        {/* Down Tube: Pedals Hub to Handlebar post base */}
        <mesh position={[0.2, 0.2, 0]} rotation={[0, 0, -0.85]} castShadow>
          <cylinderGeometry args={[0.03, 0.03, 1.05, 8]} />
          <meshStandardMaterial color="#4f46e5" metalness={0.8} roughness={0.2} />
        </mesh>
        {/* Seat Tube: Pedals Hub to Seat Joint */}
        <mesh position={[-0.15, 0.3, 0]} rotation={[0, 0, 0.35]} castShadow>
          <cylinderGeometry args={[0.028, 0.028, 0.72, 8]} />
          <meshStandardMaterial color="#312e81" metalness={0.7} />
        </mesh>
        {/* Top Tube: Seat Joint to Handlebar post */}
        <mesh position={[0.2, 0.58, 0]} rotation={[0, 0, -0.1]} castShadow>
          <cylinderGeometry args={[0.025, 0.025, 0.85, 8]} />
          <meshStandardMaterial color="#4f46e5" metalness={0.8} roughness={0.2} />
        </mesh>
        
        {/* Front Fork (Connects front hub to handlebars) */}
        <group position={[0.9, 0, 0]}>
          <mesh position={[-0.2, 0.45, 0]} rotation={[0, 0, 0.3]} castShadow>
            <cylinderGeometry args={[0.02, 0.02, 0.95, 8]} />
            <meshStandardMaterial color="#94a3b8" metalness={0.9} />
          </mesh>
        </group>

        {/* Handlebars Post & Handlebars */}
        <mesh position={[0.67, 0.88, 0]} rotation={[0, 0, 0.3]} castShadow>
          <cylinderGeometry args={[0.025, 0.025, 0.15, 8]} />
          <meshStandardMaterial color="#64748b" metalness={0.9} />
        </mesh>
        {/* Handlebars Bar (T-Shape) */}
        <mesh position={[0.65, 0.95, 0]} rotation={[Math.PI / 2, 0, -0.2]} castShadow>
          <cylinderGeometry args={[0.02, 0.02, 0.5, 12]} />
          <meshStandardMaterial color="#1e293b" roughness={0.5} />
        </mesh>
        {/* Grips */}
        <mesh position={[0.65, 0.95, 0.22]} rotation={[Math.PI / 2, 0, -0.2]}>
          <cylinderGeometry args={[0.022, 0.022, 0.1, 12]} />
          <meshStandardMaterial color="#6366f1" toneMapped={false} />
        </mesh>
        <mesh position={[0.65, 0.95, -0.22]} rotation={[Math.PI / 2, 0, -0.2]}>
          <cylinderGeometry args={[0.022, 0.022, 0.1, 12]} />
          <meshStandardMaterial color="#6366f1" toneMapped={false} />
        </mesh>

        {/* Seat (Saddle) */}
        <mesh position={[-0.28, 0.68, 0]} rotation={[0, 0, 0.15]} castShadow>
          <boxGeometry args={[0.22, 0.04, 0.1]} />
          <meshStandardMaterial color="#0f172a" roughness={0.8} />
        </mesh>

        {/* PEDALS HUB & CRANKS */}
        <group ref={pedalsRef} position={[-0.1, -0.05, 0]}>
          {/* Main Gear/Sprocket */}
          <mesh position={[0, 0, 0.03]} rotation={[0, 0, 0]} castShadow>
            <cylinderGeometry args={[0.12, 0.12, 0.015, 16]} />
            <meshStandardMaterial color="#94a3b8" metalness={0.9} />
          </mesh>
          {/* Left Pedal Arm */}
          <group rotation={[0, 0, 0]}>
            <mesh position={[0, 0.15, 0.05]} castShadow>
              <boxGeometry args={[0.02, 0.3, 0.01]} />
              <meshStandardMaterial color="#e2e8f0" metalness={0.8} />
            </mesh>
            <mesh position={[0, 0.28, 0.08]} rotation={[0, 0, 0]} castShadow>
              <boxGeometry args={[0.08, 0.03, 0.07]} />
              <meshStandardMaterial color="#1e293b" roughness={0.8} />
            </mesh>
          </group>
          {/* Right Pedal Arm (180 deg offset) */}
          <group rotation={[0, 0, Math.PI]}>
            <mesh position={[0, 0.15, -0.05]} castShadow>
              <boxGeometry args={[0.02, 0.3, 0.01]} />
              <meshStandardMaterial color="#e2e8f0" metalness={0.8} />
            </mesh>
            <mesh position={[0, 0.28, -0.08]} rotation={[0, 0, 0]} castShadow>
              <boxGeometry args={[0.08, 0.03, 0.07]} />
              <meshStandardMaterial color="#1e293b" roughness={0.8} />
            </mesh>
          </group>
        </group>
      </group>
    </group>
  );
};
