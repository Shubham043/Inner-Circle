import React, { useRef, useState, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { FBXLoader } from 'three/examples/jsm/loaders/FBXLoader.js';

interface CharacterSceneProps {
  scrollProgress: number; // Global scroll progress (0 on Page 1, 1+ on Page 2)
  isMobile: boolean;
}

export const CharacterScene: React.FC<CharacterSceneProps> = ({ scrollProgress, isMobile }) => {
  const modelRef = useRef<THREE.Group>(null);
  const leftLegRef = useRef<THREE.Group>(null);
  const rightLegRef = useRef<THREE.Group>(null);
  const leftArmRef = useRef<THREE.Group>(null);
  const rightArmRef = useRef<THREE.Group>(null);
  const bodyRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);
  const fbxRightArmRef = useRef<THREE.Object3D | null>(null);

  // States for FBX loading
  const [fbxModel, setFbxModel] = useState<THREE.Group | null>(null);
  const [mixer, setMixer] = useState<THREE.AnimationMixer | null>(null);
  const [actions, setActions] = useState<{ [key: string]: THREE.AnimationAction }>({});

  // Animation weight parameters for blending
  const walkWeightRef = useRef(0);
  const lastScrollProgressRef = useRef(0);
  const isMovingRef = useRef(false);
  const stopTimeoutRef = useRef<number | null>(null);
  const modelHeightRef = useRef<number>(175);
  const pointWeightRef = useRef(0);

  // Load the FBX model asynchronously on mount
  useEffect(() => {
    const loader = new FBXLoader();
    loader.load(
      '/standard_walk.fbx',
      (loadedFbx) => {
        // Lift the character slightly to stand on the floor
        loadedFbx.position.y = 0;

        // Traverse model to ensure shadows are enabled on all mesh nodes
        loadedFbx.traverse((child: any) => {
          if (child.isMesh) {
            child.castShadow = true;
            child.receiveShadow = true;
          }
        });

        // Calculate model height before any custom scale is applied
        const box = new THREE.Box3().setFromObject(loadedFbx);
        const size = new THREE.Vector3();
        box.getSize(size);
        if (size.y > 0) {
          modelHeightRef.current = size.y;
          console.log('FBX character actual height calculated:', size.y);
        }

        // Find right arm bone for pointing gesture
        loadedFbx.traverse((child: any) => {
          if (child.isBone || child.isMesh) {
            const name = child.name.toLowerCase();
            if (name.includes('rightarm') && !name.includes('fore') && !name.includes('hand')) {
              fbxRightArmRef.current = child;
              console.log('Found FBX right arm bone:', child.name);
            }
          }
        });

        // Apply fallback default scale
        loadedFbx.scale.setScalar(0.007);
        setFbxModel(loadedFbx);

        // Setup animation mixer for the FBX model
        const newMixer = new THREE.AnimationMixer(loadedFbx);
        setMixer(newMixer);

        // Map animations
        if (loadedFbx.animations && loadedFbx.animations.length > 0) {
          const walkAction = newMixer.clipAction(loadedFbx.animations[0]);
          walkAction.play();
          walkAction.setEffectiveWeight(0); // Start at 0, blend in on movement
          setActions({ walk: walkAction });
        }
      },
      undefined,
      (err) => {
        console.warn('Character FBX model not found at "/standard_walk.fbx". Using procedural cyberpunk avatar fallback.', err);
      }
    );

    return () => {
      if (mixer) mixer.stopAllAction();
    };
  }, []);

  useFrame((state, delta) => {
    // 1. Determine Movement and Scroll Dynamics
    // We cap Page 1 walking scroll calculations at 1.0 so the character walks through the viewport.
    const walkProgress = Math.max(0, Math.min(1.0, scrollProgress));
    
    // Check if the scroll position has changed significantly compared to the last frame
    const deltaScroll = Math.abs(scrollProgress - lastScrollProgressRef.current);
    lastScrollProgressRef.current = scrollProgress;

    if (deltaScroll > 0.0005 && scrollProgress < 1.0) {
      isMovingRef.current = true;
      // Reset stop timeout
      if (stopTimeoutRef.current) {
        clearTimeout(stopTimeoutRef.current);
        stopTimeoutRef.current = null;
      }
    } else if (isMovingRef.current && !stopTimeoutRef.current) {
      // Add a slight delay before returning to idle to smooth out quick scrolls
      stopTimeoutRef.current = window.setTimeout(() => {
        isMovingRef.current = false;
        stopTimeoutRef.current = null;
      }, 150);
    }

    // 2. Interpolate Walk Weight, Pointing Weight, Dynamic Height Scaling, and Rotations
    const targetWeight = isMovingRef.current ? 1 : 0;
    walkWeightRef.current = THREE.MathUtils.lerp(walkWeightRef.current, targetWeight, delta * 8);

    // Smooth pointing weight interpolation to prevent boundary trembling/shaking
    const targetPointWeight = scrollProgress >= 1.0 ? 1 : 0;
    pointWeightRef.current = THREE.MathUtils.lerp(pointWeightRef.current, targetPointWeight, delta * 8);

    // Apply dynamic 80% viewport height scaling (taller character, scaled down on mobile)
    const viewportHeight = state.viewport.height;
    const scaleMultiplier = isMobile ? 0.6 : 1.0;
    const baseScale = (fbxModel ? 1.0 : (viewportHeight * 0.8) / 1.8) * scaleMultiplier;

    if (fbxModel) {
      // Scale standard Mixamo FBX to 80% of viewport height using detected model height
      fbxModel.scale.setScalar(((viewportHeight * 0.8) / modelHeightRef.current) * scaleMultiplier);
    }

    // Determine target rotation:
    // - If we reach the right end (scrollProgress >= 1.0), face left (-Math.PI / 2).
    // - If we are walking or idle in between (0.0 < scrollProgress < 1.0), face right (Math.PI / 2).
    // - If at the very beginning (scrollProgress === 0), face camera (0).
    let targetRotationY = 0;
    if (scrollProgress >= 1.0) {
      targetRotationY = -Math.PI / 2;
    } else if (scrollProgress > 0) {
      targetRotationY = Math.PI / 2;
    }
    
    // Reposition character horizontally, relative to viewport width to reach the right end cleanly
    const targetPositionX = isMobile ? 0 : walkProgress * (state.viewport.width * 0.38);
    
    if (modelRef.current) {
      // Smoothly rotate the character
      modelRef.current.rotation.y = THREE.MathUtils.lerp(modelRef.current.rotation.y, targetRotationY, delta * 6);
      // Smoothly reposition the character
      modelRef.current.position.x = THREE.MathUtils.lerp(modelRef.current.position.x, targetPositionX, delta * 6);

      const basePosY = isMobile ? -0.1 : -1.2;

      // Page Transition: Fade out / scale down character scene as we scroll to Page 2 (starts after scrollProgress > 3.0)
      if (scrollProgress > 3.0) {
        const fadeScale = Math.max(0, 1 - (scrollProgress - 3.0) * 2);
        modelRef.current.scale.setScalar(baseScale * fadeScale);
        modelRef.current.position.y = basePosY - (scrollProgress - 3.0) * 2; // Sink down
      } else {
        modelRef.current.scale.setScalar(baseScale);
        modelRef.current.position.y = basePosY;
      }
    }

    // 3. Play Model Animations (FBX Mixer or Procedural Fallback)
    if (fbxModel && mixer) {
      if (actions.walk) {
        // Always keep walking animation weight at 1.0 to prevent falling back to T-pose
        actions.walk.setEffectiveWeight(1.0);

        if (scrollProgress > 0 && scrollProgress < 1.0 && deltaScroll > 0.0005) {
          // Play walking animation when actively scrolling Page 1
          actions.walk.paused = false;
          actions.walk.setEffectiveTimeScale(Math.min(1.5, Math.max(0.3, deltaScroll * 150)));
          mixer.update(delta);
        } else {
          // Pause walk cycle and smoothly return to standing pose (frame 0) with arms down
          actions.walk.paused = true;
          actions.walk.time = THREE.MathUtils.lerp(actions.walk.time, 0, delta * 8);
          mixer.update(0); // Force pose update
        }
      }

      // Point right hand towards left (the cards) at the end of Page 1 walk
      if (fbxRightArmRef.current) {
        // Smoothly blend the mixer rotation and the manual pointing gesture to avoid jitter
        const mixerRotX = fbxRightArmRef.current.rotation.x;
        const mixerRotZ = fbxRightArmRef.current.rotation.z;

        const pointingTargetX = -Math.PI / 2.2;
        const pointingTargetZ = -Math.PI / 4;

        fbxRightArmRef.current.rotation.x = THREE.MathUtils.lerp(mixerRotX, pointingTargetX, pointWeightRef.current);
        fbxRightArmRef.current.rotation.z = THREE.MathUtils.lerp(mixerRotZ, pointingTargetZ, pointWeightRef.current);
      }
    } else {
      // Procedural Cyberpunk Robot animation path
      const time = state.clock.elapsedTime;
      const walkSpeed = 12;

      if (bodyRef.current && headRef.current && leftLegRef.current && rightLegRef.current && leftArmRef.current && rightArmRef.current) {
        const weight = walkWeightRef.current;
        const pWeight = pointWeightRef.current;

        // Calculate walk/idle limb angles (base pose) and blend with pointing targets
        // Left Leg
        const leftLegWalkX = Math.sin(time * walkSpeed) * 0.6 * weight;
        const leftLegTargetX = THREE.MathUtils.lerp(leftLegWalkX, 0, pWeight);
        leftLegRef.current.rotation.x = THREE.MathUtils.lerp(leftLegRef.current.rotation.x, leftLegTargetX, delta * 5);

        // Right Leg
        const rightLegWalkX = -Math.sin(time * walkSpeed) * 0.6 * weight;
        const rightLegTargetX = THREE.MathUtils.lerp(rightLegWalkX, 0, pWeight);
        rightLegRef.current.rotation.x = THREE.MathUtils.lerp(rightLegRef.current.rotation.x, rightLegTargetX, delta * 5);

        // Left Arm
        const leftArmWalkX = -Math.cos(time * walkSpeed) * 0.6 * weight;
        const leftArmTargetX = THREE.MathUtils.lerp(leftArmWalkX, 0, pWeight);
        const leftArmTargetZ = THREE.MathUtils.lerp(-0.15 * weight, -0.15, pWeight);
        leftArmRef.current.rotation.x = THREE.MathUtils.lerp(leftArmRef.current.rotation.x, leftArmTargetX, delta * 5);
        leftArmRef.current.rotation.z = THREE.MathUtils.lerp(leftArmRef.current.rotation.z, leftArmTargetZ, delta * 5);

        // Right Arm (Pointed when pWeight > 0)
        const rightArmWalkX = Math.cos(time * walkSpeed) * 0.6 * weight;
        const rightArmBaseZ = 0.15 * (1 - weight);
        const rightArmTargetX = THREE.MathUtils.lerp(rightArmWalkX, -Math.PI / 2.2, pWeight);
        const rightArmTargetZ = THREE.MathUtils.lerp(rightArmBaseZ, -Math.PI / 2.5, pWeight);
        rightArmRef.current.rotation.x = THREE.MathUtils.lerp(rightArmRef.current.rotation.x, rightArmTargetX, delta * 6);
        rightArmRef.current.rotation.z = THREE.MathUtils.lerp(rightArmRef.current.rotation.z, rightArmTargetZ, delta * 6);

        // Body Y movement (bounce / breathing)
        const walkBodyY = (Math.abs(Math.sin(time * walkSpeed)) * 0.06 - 0.03) * weight + (Math.sin(time * 2) * 0.02 * (1 - weight));
        const targetBodyY = THREE.MathUtils.lerp(walkBodyY, Math.sin(time * 2) * 0.02, pWeight);
        bodyRef.current.position.y = THREE.MathUtils.lerp(bodyRef.current.position.y, targetBodyY, delta * 5);

        // Head Y movement
        const walkHeadY = 1.45 + (Math.sin(time * walkSpeed * 2) * 0.02 * weight);
        const targetHeadY = THREE.MathUtils.lerp(walkHeadY, 1.45 + Math.sin(time * 2 + 0.5) * 0.01, pWeight);
        headRef.current.position.y = THREE.MathUtils.lerp(headRef.current.position.y, targetHeadY, delta * 5);
      }
    }
  });

  if (fbxModel) {
    return (
      <group ref={modelRef} position={[0, isMobile ? -0.1 : -1.2, 0]} castShadow receiveShadow>
        <primitive object={fbxModel} />
      </group>
    );
  }

  // Beautiful Procedural Cyberpunk Robot Model Fallback
  return (
    <group ref={modelRef} position={[0, isMobile ? -0.1 : -1.2, 0]}>
      {/* Platform/Base with glowing circular edge */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]} receiveShadow>
        <ringGeometry args={[0, 1.2, 32]} />
        <meshStandardMaterial color="#0b0e1a" roughness={0.6} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
        <ringGeometry args={[1.18, 1.2, 32]} />
        <meshBasicMaterial color="#6366f1" toneMapped={false} />
      </mesh>

      {/* Robot Core Body */}
      <group ref={bodyRef}>
        {/* Hips */}
        <mesh position={[0, 0.65, 0]} castShadow>
          <cylinderGeometry args={[0.2, 0.22, 0.15, 16]} />
          <meshStandardMaterial color="#334155" metalness={0.8} roughness={0.2} />
        </mesh>

        {/* Spine connector */}
        <mesh position={[0, 0.8, 0]} castShadow>
          <cylinderGeometry args={[0.08, 0.08, 0.15, 8]} />
          <meshStandardMaterial color="#1e293b" metalness={0.9} roughness={0.1} />
        </mesh>

        {/* Chest Plate (Futuristic shape with emissive core) */}
        <mesh position={[0, 1.1, 0]} castShadow>
          <boxGeometry args={[0.45, 0.45, 0.3]} />
          <meshStandardMaterial color="#0f172a" metalness={0.9} roughness={0.1} />
        </mesh>
        {/* Glow Core */}
        <mesh position={[0, 1.1, 0.151]}>
          <planeGeometry args={[0.2, 0.2]} />
          <meshBasicMaterial color="#a855f7" toneMapped={false} />
        </mesh>

        {/* Head Joint */}
        <group ref={headRef} position={[0, 1.45, 0]}>
          <mesh position={[0, 0.15, 0]} castShadow>
            <sphereGeometry args={[0.18, 16, 16]} />
            <meshStandardMaterial color="#1e293b" metalness={0.8} roughness={0.2} />
          </mesh>
          {/* Cyber Visor Glow */}
          <mesh position={[0, 0.18, 0.13]}>
            <boxGeometry args={[0.22, 0.06, 0.05]} />
            <meshBasicMaterial color="#6366f1" toneMapped={false} />
          </mesh>
          {/* Antennas */}
          <mesh position={[0.1, 0.3, -0.05]} rotation={[0, 0, -0.2]} castShadow>
            <cylinderGeometry args={[0.01, 0.01, 0.15, 8]} />
            <meshStandardMaterial color="#64748b" />
          </mesh>
          <mesh position={[-0.1, 0.3, -0.05]} rotation={[0, 0, 0.2]} castShadow>
            <cylinderGeometry args={[0.01, 0.01, 0.15, 8]} />
            <meshStandardMaterial color="#64748b" />
          </mesh>
        </group>

        {/* Left Arm Joint & Arm */}
        <group ref={leftArmRef} position={[-0.28, 1.25, 0]}>
          {/* Shoulder */}
          <mesh castShadow>
            <sphereGeometry args={[0.08, 12, 12]} />
            <meshStandardMaterial color="#475569" metalness={0.8} />
          </mesh>
          {/* Upper Arm */}
          <mesh position={[0, -0.18, 0]} castShadow>
            <cylinderGeometry args={[0.045, 0.035, 0.25, 8]} />
            <meshStandardMaterial color="#0f172a" metalness={0.9} roughness={0.1} />
          </mesh>
          {/* Elbow Joint */}
          <mesh position={[0, -0.32, 0]}>
            <sphereGeometry args={[0.05, 8, 8]} />
            <meshBasicMaterial color="#6366f1" toneMapped={false} />
          </mesh>
          {/* Forearm */}
          <mesh position={[0, -0.48, 0]} castShadow>
            <cylinderGeometry args={[0.035, 0.03, 0.25, 8]} />
            <meshStandardMaterial color="#334155" metalness={0.8} />
          </mesh>
          {/* Hand */}
          <mesh position={[0, -0.62, 0]} castShadow>
            <boxGeometry args={[0.05, 0.06, 0.05]} />
            <meshStandardMaterial color="#1e293b" />
          </mesh>
        </group>

        {/* Right Arm Joint & Arm */}
        <group ref={rightArmRef} position={[0.28, 1.25, 0]}>
          {/* Shoulder */}
          <mesh castShadow>
            <sphereGeometry args={[0.08, 12, 12]} />
            <meshStandardMaterial color="#475569" metalness={0.8} />
          </mesh>
          {/* Upper Arm */}
          <mesh position={[0, -0.18, 0]} castShadow>
            <cylinderGeometry args={[0.045, 0.035, 0.25, 8]} />
            <meshStandardMaterial color="#0f172a" metalness={0.9} roughness={0.1} />
          </mesh>
          {/* Elbow Joint */}
          <mesh position={[0, -0.32, 0]}>
            <sphereGeometry args={[0.05, 8, 8]} />
            <meshBasicMaterial color="#6366f1" toneMapped={false} />
          </mesh>
          {/* Forearm */}
          <mesh position={[0, -0.48, 0]} castShadow>
            <cylinderGeometry args={[0.035, 0.03, 0.25, 8]} />
            <meshStandardMaterial color="#334155" metalness={0.8} />
          </mesh>
          {/* Hand */}
          <mesh position={[0, -0.62, 0]} castShadow>
            <boxGeometry args={[0.05, 0.06, 0.05]} />
            <meshStandardMaterial color="#1e293b" />
          </mesh>
        </group>
      </group>

      {/* Left Leg Joint & Leg */}
      <group ref={leftLegRef} position={[-0.13, 0.6, 0]}>
        {/* Hip Joint */}
        <mesh castShadow>
          <sphereGeometry args={[0.07, 12, 12]} />
          <meshStandardMaterial color="#475569" metalness={0.8} />
        </mesh>
        {/* Thigh */}
        <mesh position={[0, -0.22, 0]} castShadow>
          <cylinderGeometry args={[0.06, 0.05, 0.35, 8]} />
          <meshStandardMaterial color="#0f172a" metalness={0.9} roughness={0.1} />
        </mesh>
        {/* Knee Joint */}
        <mesh position={[0, -0.42, 0]}>
          <sphereGeometry args={[0.05, 8, 8]} />
          <meshBasicMaterial color="#a855f7" toneMapped={false} />
        </mesh>
        {/* Calf */}
        <mesh position={[0, -0.62, 0]} castShadow>
          <cylinderGeometry args={[0.05, 0.04, 0.35, 8]} />
          <meshStandardMaterial color="#334155" metalness={0.8} />
        </mesh>
        {/* Foot */}
        <mesh position={[0, -0.82, 0.05]} castShadow>
          <boxGeometry args={[0.07, 0.05, 0.16]} />
          <meshStandardMaterial color="#1e293b" metalness={0.5} />
        </mesh>
      </group>

      {/* Right Leg Joint & Leg */}
      <group ref={rightLegRef} position={[0.13, 0.6, 0]}>
        {/* Hip Joint */}
        <mesh castShadow>
          <sphereGeometry args={[0.07, 12, 12]} />
          <meshStandardMaterial color="#475569" metalness={0.8} />
        </mesh>
        {/* Thigh */}
        <mesh position={[0, -0.22, 0]} castShadow>
          <cylinderGeometry args={[0.06, 0.05, 0.35, 8]} />
          <meshStandardMaterial color="#0f172a" metalness={0.9} roughness={0.1} />
        </mesh>
        {/* Knee Joint */}
        <mesh position={[0, -0.42, 0]}>
          <sphereGeometry args={[0.05, 8, 8]} />
          <meshBasicMaterial color="#a855f7" toneMapped={false} />
        </mesh>
        {/* Calf */}
        <mesh position={[0, -0.62, 0]} castShadow>
          <cylinderGeometry args={[0.05, 0.04, 0.35, 8]} />
          <meshStandardMaterial color="#334155" metalness={0.8} />
        </mesh>
        {/* Foot */}
        <mesh position={[0, -0.82, 0.05]} castShadow>
          <boxGeometry args={[0.07, 0.05, 0.16]} />
          <meshStandardMaterial color="#1e293b" metalness={0.5} />
        </mesh>
      </group>
    </group>
  );
};
