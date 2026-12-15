import React, { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { getStateAccentHex } from "./avatarStates";

/**
 * Procedural futuristic gender-neutral ceramic humanoid bust built with Three.js.
 * Sculpted white ceramic upper-body & head with obsidian visor faceplate,
 * animated blinking eyes, approximate TTS-synced mouth light bar, sternum breath
 * emblem, and expressive state-driven posture transitions.
 */
export default function Avatar3DModel({
  avatarState = "idle",
  experienceMode = "standard",
  speechEnergyRef,
  reducedMotion = false,
  cursorOffset = { x: 0, y: 0 },
}) {
  const rootRef = useRef(null);
  const headRef = useRef(null);
  const torsoRef = useRef(null);
  const leftLidRef = useRef(null);
  const rightLidRef = useRef(null);
  const leftEyeRef = useRef(null);
  const rightEyeRef = useRef(null);
  const mouthRef = useRef(null);
  const chestGlowRef = useRef(null);
  const earLeftRef = useRef(null);
  const earRightRef = useRef(null);

  const blinkTimerRef = useRef({ nextAt: 2.8, blinkingUntil: 0 });
  const accentColor = useMemo(
    () => new THREE.Color(getStateAccentHex(avatarState, experienceMode)),
    [avatarState, experienceMode]
  );

  // Polished satin ceramic + dark glass + metallic titanium joint materials
  const materials = useMemo(() => {
    const ceramic = new THREE.MeshPhysicalMaterial({
      color: "#f2f6fb",
      roughness: 0.24,
      metalness: 0.05,
      clearcoat: 0.85,
      clearcoatRoughness: 0.16,
    });
    const ceramicWarm = new THREE.MeshPhysicalMaterial({
      color: "#e6edf5",
      roughness: 0.3,
      metalness: 0.08,
      clearcoat: 0.6,
    });
    const joint = new THREE.MeshStandardMaterial({
      color: "#1a2639",
      roughness: 0.38,
      metalness: 0.65,
    });
    const visor = new THREE.MeshPhysicalMaterial({
      color: "#06101f",
      roughness: 0.12,
      metalness: 0.25,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
    });
    const accent = new THREE.MeshStandardMaterial({
      color: "#2dd4bf",
      emissive: "#2dd4bf",
      emissiveIntensity: 1.35,
      roughness: 0.2,
    });
    return { ceramic, ceramicWarm, joint, visor, accent };
  }, []);

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();
    const dt = Math.min(delta, 0.05);
    const speedFactor = experienceMode === "night" ? 0.55 : avatarState === "calm_resting" ? 0.72 : 1.0;

    // 1. Update emissive accent smoothly
    materials.accent.color.lerp(accentColor, dt * 4);
    materials.accent.emissive.lerp(accentColor, dt * 4);
    const baseEmissive =
      avatarState === "speaking"
        ? 1.8
        : avatarState === "listening"
          ? 1.65
          : avatarState === "night_mode"
            ? 0.75
            : 1.25;
    materials.accent.emissiveIntensity = THREE.MathUtils.lerp(
      materials.accent.emissiveIntensity,
      baseEmissive,
      dt * 5
    );

    if (reducedMotion) {
      if (headRef.current) {
        headRef.current.rotation.set(0, 0, 0);
      }
      if (mouthRef.current) {
        mouthRef.current.scale.set(1, 0.35, 1);
      }
      return;
    }

    // 2. Natural / Guided breathing (4-4-6 cadence when guided_breathing active)
    let breathWave = Math.sin(t * 1.45 * speedFactor) * 0.5 + 0.5;
    if (avatarState === "guided_breathing") {
      const cycle = t % 14; // 4s inhale, 4s hold, 6s exhale
      if (cycle < 4) breathWave = cycle / 4;
      else if (cycle < 8) breathWave = 1;
      else breathWave = Math.max(0, 1 - (cycle - 8) / 6);
    }

    if (torsoRef.current) {
      torsoRef.current.position.y = THREE.MathUtils.lerp(
        torsoRef.current.position.y,
        -0.58 + breathWave * 0.018,
        dt * 5
      );
      const s = 1 + breathWave * 0.016;
      torsoRef.current.scale.set(s, 1, s);
    }

    if (chestGlowRef.current) {
      const glowScale = 0.92 + breathWave * (avatarState === "guided_breathing" ? 0.35 : 0.14);
      chestGlowRef.current.scale.setScalar(glowScale);
    }

    // 3. Natural blinking every 3.2 - 5.2 seconds
    if (t >= blinkTimerRef.current.nextAt) {
      blinkTimerRef.current.blinkingUntil = t + 0.14;
      blinkTimerRef.current.nextAt = t + 3.2 + (Math.sin(t * 7.3) + 1) * 1.0;
    }
    const isBlinking = t < blinkTimerRef.current.blinkingUntil || avatarState === "blinking";
    const eyeSquint = avatarState === "night_mode" ? 0.45 : isBlinking ? 0.06 : 1.0;
    if (leftEyeRef.current && rightEyeRef.current) {
      const ny = THREE.MathUtils.lerp(leftEyeRef.current.scale.y, eyeSquint, dt * 22);
      leftEyeRef.current.scale.y = ny;
      rightEyeRef.current.scale.y = ny;
    }
    if (leftLidRef.current && rightLidRef.current) {
      const lidOffset = avatarState === "night_mode" ? 0.016 : isBlinking ? 0.004 : 0.036;
      leftLidRef.current.position.y = THREE.MathUtils.lerp(leftLidRef.current.position.y, 0.06 + lidOffset, dt * 20);
      rightLidRef.current.position.y = leftLidRef.current.position.y;
    }

    // 4. Expressive head pose per interaction state + subtle cursor parallax
    let targetPitch = -cursorOffset.y * 0.08;
    let targetYaw = cursorOffset.x * 0.16;
    let targetRoll = 0;

    if (avatarState === "listening") {
      targetPitch += 0.07;
      targetRoll = 0.04;
    } else if (avatarState === "typing") {
      targetPitch += 0.1;
      targetYaw += -0.05;
      targetRoll = -0.04;
    } else if (avatarState === "thinking") {
      targetPitch -= 0.09;
      targetYaw += Math.sin(t * 0.8) * 0.1 + 0.08;
    } else if (avatarState === "speaking") {
      targetPitch += Math.sin(t * 3.1) * 0.035;
      targetYaw += Math.sin(t * 1.4) * 0.04;
    } else if (avatarState === "nodding" || avatarState === "task_completed") {
      targetPitch += Math.sin(t * 7.5) * 0.12;
    } else if (avatarState === "serious_attentive") {
      // Grounded, neutral steady posture without excessive bounce
      targetPitch = 0.02;
      targetYaw = cursorOffset.x * 0.06;
    } else if (avatarState === "night_mode") {
      targetPitch += 0.05;
      targetYaw += Math.sin(t * 0.35) * 0.03;
    } else {
      targetPitch += Math.sin(t * 0.7 * speedFactor) * 0.02;
      targetYaw += Math.sin(t * 0.45 * speedFactor) * 0.035;
    }

    if (headRef.current) {
      headRef.current.rotation.x = THREE.MathUtils.lerp(headRef.current.rotation.x, targetPitch, dt * 5);
      headRef.current.rotation.y = THREE.MathUtils.lerp(headRef.current.rotation.y, targetYaw, dt * 5);
      headRef.current.rotation.z = THREE.MathUtils.lerp(headRef.current.rotation.z, targetRoll, dt * 5);
    }

    // 5. Approximate mouth synchronization using SpeechSynthesis pulse energy
    if (mouthRef.current) {
      let mouthOpen = 0.22;
      if (avatarState === "speaking") {
        const externalEnergy = speechEnergyRef?.current || 0;
        const cadence = (Math.sin(t * 15) * 0.35 + Math.sin(t * 23) * 0.25 + 0.55) * 0.65;
        mouthOpen = THREE.MathUtils.clamp(0.32 + Math.max(externalEnergy, cadence), 0.25, 1.35);
      } else if (avatarState === "listening") {
        mouthOpen = 0.32 + Math.sin(t * 5) * 0.05;
      } else if (avatarState === "task_completed" || avatarState === "nodding") {
        mouthOpen = 0.42;
      }
      mouthRef.current.scale.y = THREE.MathUtils.lerp(mouthRef.current.scale.y, mouthOpen, dt * 18);
      mouthRef.current.scale.x = THREE.MathUtils.lerp(
        mouthRef.current.scale.x,
        avatarState === "speaking" ? 1.15 : 1.0,
        dt * 12
      );
    }

    // 6. Ear halo subtle listening pulse
    if (earLeftRef.current && earRightRef.current) {
      const earScale =
        avatarState === "listening" ? 1.0 + Math.sin(t * 6) * 0.08 : 1.0;
      earLeftRef.current.scale.setScalar(earScale);
      earRightRef.current.scale.setScalar(earScale);
    }

    // Gentle floating levitation amplitude (very calm, never distracting)
    if (rootRef.current) {
      const bobAmp = avatarState === "serious_attentive" ? 0.004 : 0.014;
      rootRef.current.position.y = Math.sin(t * 0.9 * speedFactor) * bobAmp;
    }
  });

  return (
    <group ref={rootRef} position={[0, 0.05, 0]}>
      {/* Head Assembly */}
      <group ref={headRef} position={[0, 0.26, 0]}>
        {/* Sculpted White Ceramic Cranium */}
        <mesh material={materials.ceramic} castShadow receiveShadow scale={[0.94, 1.08, 0.96]}>
          <sphereGeometry args={[0.38, 40, 40]} />
        </mesh>

        {/* Rounded Jaw / Chin Soft Contour */}
        <mesh
          material={materials.ceramicWarm}
          position={[0, -0.17, 0.05]}
          scale={[0.82, 0.72, 0.85]}
          castShadow
        >
          <sphereGeometry args={[0.26, 32, 24]} />
        </mesh>

        {/* Curved Obsidian Glass Visor Faceplate */}
        <mesh
          material={materials.visor}
          position={[0, -0.01, 0.14]}
          scale={[0.86, 0.74, 0.76]}
        >
          <sphereGeometry args={[0.32, 36, 32]} />
        </mesh>

        {/* Soft Recessed Visor Rim Glow Accents (flush to face) */}
        <mesh material={materials.accent} position={[-0.22, 0.01, 0.25]} rotation={[0, -0.45, 0]}>
          <capsuleGeometry args={[0.006, 0.045, 8, 12]} />
        </mesh>
        <mesh material={materials.accent} position={[0.22, 0.01, 0.25]} rotation={[0, 0.45, 0]}>
          <capsuleGeometry args={[0.006, 0.045, 8, 12]} />
        </mesh>

        {/* Expressive Rounded Eyes */}
        <mesh ref={leftEyeRef} material={materials.accent} position={[-0.105, 0.055, 0.365]}>
          <sphereGeometry args={[0.042, 24, 24]} />
        </mesh>
        <mesh ref={rightEyeRef} material={materials.accent} position={[0.105, 0.055, 0.365]}>
          <sphereGeometry args={[0.042, 24, 24]} />
        </mesh>

        {/* Upper Eyelid Caps (for organic blinking & gentle Night resting gaze) */}
        <mesh ref={leftLidRef} material={materials.visor} position={[-0.105, 0.096, 0.37]} scale={[1.15, 0.45, 0.8]}>
          <sphereGeometry args={[0.044, 16, 16]} />
        </mesh>
        <mesh ref={rightLidRef} material={materials.visor} position={[0.105, 0.096, 0.37]} scale={[1.15, 0.45, 0.8]}>
          <sphereGeometry args={[0.044, 16, 16]} />
        </mesh>

        {/* Speaking / Listening Voice Light Bar */}
        <mesh ref={mouthRef} material={materials.accent} position={[0, -0.085, 0.362]} rotation={[0, 0, Math.PI / 2]}>
          <capsuleGeometry args={[0.014, 0.08, 8, 16]} />
        </mesh>

        {/* Sleek Ceramic Acoustic Ear Halos (flush to cranium) */}
        <group position={[-0.335, 0.01, 0.0]} rotation={[0, Math.PI / 2, 0]}>
          <mesh material={materials.joint}>
            <cylinderGeometry args={[0.085, 0.085, 0.036, 24]} />
          </mesh>
          <mesh ref={earLeftRef} material={materials.accent} position={[0, 0.019, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.064, 0.009, 12, 32]} />
          </mesh>
        </group>

        <group position={[0.335, 0.01, 0.0]} rotation={[0, -Math.PI / 2, 0]}>
          <mesh material={materials.joint}>
            <cylinderGeometry args={[0.085, 0.085, 0.036, 24]} />
          </mesh>
          <mesh ref={earRightRef} material={materials.accent} position={[0, 0.019, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.064, 0.009, 12, 32]} />
          </mesh>
        </group>
      </group>

      {/* Articulated Neck & Collar Joint */}
      <group position={[0, -0.14, -0.01]}>
        <mesh material={materials.joint}>
          <cylinderGeometry args={[0.11, 0.135, 0.24, 24]} />
        </mesh>
        <mesh material={materials.ceramicWarm} position={[0, -0.07, 0]}>
          <torusGeometry args={[0.145, 0.024, 12, 32]} />
        </mesh>
      </group>

      {/* Upper Body & Ceramic Shoulders */}
      <group ref={torsoRef} position={[0, -0.58, 0]}>
        {/* Main Torso Bust */}
        <mesh material={materials.ceramic} castShadow receiveShadow scale={[1.38, 0.92, 0.78]}>
          <sphereGeometry args={[0.42, 40, 32]} />
        </mesh>

        {/* Shoulder Caps */}
        <mesh material={materials.ceramicWarm} position={[-0.5, 0.05, 0]} scale={[0.92, 0.9, 0.88]}>
          <sphereGeometry args={[0.18, 24, 24]} />
        </mesh>
        <mesh material={materials.ceramicWarm} position={[0.5, 0.05, 0]} scale={[0.92, 0.9, 0.88]}>
          <sphereGeometry args={[0.18, 24, 24]} />
        </mesh>

        {/* Collarbone Seam Accent */}
        <mesh material={materials.joint} position={[0, 0.26, 0.14]} rotation={[Math.PI / 2.2, 0, 0]}>
          <torusGeometry args={[0.24, 0.014, 12, 32, Math.PI]} />
        </mesh>

        {/* Luminous Sternum Breathing Emblem */}
        <group ref={chestGlowRef} position={[0, 0.06, 0.315]}>
          <mesh material={materials.joint}>
            <torusGeometry args={[0.078, 0.012, 12, 32]} />
          </mesh>
          <mesh material={materials.accent}>
            <torusGeometry args={[0.054, 0.011, 12, 32]} />
          </mesh>
          <mesh material={materials.accent}>
            <sphereGeometry args={[0.022, 16, 16]} />
          </mesh>
        </group>
      </group>
    </group>
  );
}
