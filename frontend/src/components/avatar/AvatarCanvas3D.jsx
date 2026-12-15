import React, { useEffect, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { ContactShadows } from "@react-three/drei";
import Avatar3DModel from "./Avatar3DModel";
import { getStateAccentHex } from "./avatarStates";
import { EXPERIENCE_MODES, GRAPHICS_QUALITY_PRESETS } from "../../styles/tokens";

function SanctuaryEnvironment({ accentHex, showPlants = true, shadows = true }) {
  return (
    <>
      {/* Curved Frosted Sanctuary Architectural Halo */}
      <mesh position={[0, 0.1, -1.35]}>
        <torusGeometry args={[1.38, 0.018, 12, 64]} />
        <meshStandardMaterial
          color={accentHex}
          emissive={accentHex}
          emissiveIntensity={0.6}
          roughness={0.3}
        />
      </mesh>
      <mesh position={[0, 0.1, -1.55]}>
        <circleGeometry args={[1.75, 48]} />
        <meshStandardMaterial color="#0b182e" roughness={0.95} metalness={0.05} />
      </mesh>

      {/* Subtle Periphery Indoor Botanical Accent Plants */}
      {showPlants ? (
        <>
          <group position={[-1.12, -0.82, -0.55]}>
            <mesh position={[0, 0, 0]}>
              <cylinderGeometry args={[0.14, 0.1, 0.24, 18]} />
              <meshStandardMaterial color="#1f2e43" roughness={0.7} />
            </mesh>
            <mesh position={[-0.04, 0.2, 0]} rotation={[0.1, 0, 0.35]}>
              <capsuleGeometry args={[0.032, 0.24, 6, 12]} />
              <meshStandardMaterial color="#1b5e58" roughness={0.65} />
            </mesh>
            <mesh position={[0.05, 0.24, 0.03]} rotation={[-0.1, 0, -0.3]}>
              <capsuleGeometry args={[0.032, 0.28, 6, 12]} />
              <meshStandardMaterial color="#25736b" roughness={0.65} />
            </mesh>
          </group>

          <group position={[1.14, -0.82, -0.55]}>
            <mesh position={[0, 0, 0]}>
              <cylinderGeometry args={[0.13, 0.095, 0.22, 18]} />
              <meshStandardMaterial color="#1f2e43" roughness={0.7} />
            </mesh>
            <mesh position={[0.03, 0.21, 0]} rotation={[0, 0, -0.28]}>
              <capsuleGeometry args={[0.03, 0.25, 6, 12]} />
              <meshStandardMaterial color="#1b5e58" roughness={0.65} />
            </mesh>
            <mesh position={[-0.04, 0.18, 0.03]} rotation={[0.12, 0, 0.3]}>
              <capsuleGeometry args={[0.028, 0.2, 6, 12]} />
              <meshStandardMaterial color="#2a7c73" roughness={0.65} />
            </mesh>
          </group>
        </>
      ) : null}

      {shadows ? (
        <ContactShadows
          position={[0, -1.04, 0]}
          opacity={0.42}
          scale={3.6}
          blur={2.4}
          far={2}
          color="#020617"
        />
      ) : null}
    </>
  );
}

export default function AvatarCanvas3D({
  avatarState = "idle",
  experienceMode = "standard",
  graphicsQuality = "auto",
  reducedMotion = false,
  speechEnergyRef,
}) {
  const [hidden, setHidden] = useState(() =>
    typeof document !== "undefined" ? document.hidden : false
  );
  const [cursorOffset, setCursorOffset] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const onVisibility = () => setHidden(document.hidden);
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  const qualityCfg = GRAPHICS_QUALITY_PRESETS[graphicsQuality] || GRAPHICS_QUALITY_PRESETS.auto;
  const modeCfg = EXPERIENCE_MODES[experienceMode] || EXPERIENCE_MODES.standard;
  const accentHex = getStateAccentHex(avatarState, experienceMode);
  const showPlants = qualityCfg.plants && experienceMode !== "focus";

  return (
    <div
      className="h-full w-full"
      onPointerMove={(e) => {
        if (reducedMotion) return;
        const rect = e.currentTarget.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
        setCursorOffset({ x: nx, y: ny });
      }}
      onPointerLeave={() => setCursorOffset({ x: 0, y: 0 })}
    >
      <Canvas
        dpr={qualityCfg.dpr}
        frameloop={hidden ? "never" : "always"}
        camera={{ position: [0, 0.02, 3.05], fov: 36 }}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      >
        <ambientLight intensity={experienceMode === "night" ? 0.42 : 0.72} color="#e2e8f0" />
        <directionalLight
          position={[2.4, 3.0, 2.5]}
          intensity={experienceMode === "night" ? 1.0 : 1.55}
          color={experienceMode === "night" ? "#fde68a" : "#ffffff"}
        />
        <pointLight
          position={[-2.2, 0.8, 1.4]}
          intensity={1.15}
          color={modeCfg.secondaryAccentHex}
        />
        <pointLight position={[0, -0.4, 1.6]} intensity={0.95} color={accentHex} />

        <SanctuaryEnvironment
          accentHex={accentHex}
          showPlants={showPlants}
          shadows={qualityCfg.shadows}
        />

        <Avatar3DModel
          avatarState={avatarState}
          experienceMode={experienceMode}
          speechEnergyRef={speechEnergyRef}
          reducedMotion={reducedMotion}
          cursorOffset={cursorOffset}
        />
      </Canvas>
    </div>
  );
}
