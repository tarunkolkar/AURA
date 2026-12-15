import React, { useEffect, useState } from "react";
import { Canvas } from "@react-three/fiber";

function ReceptionArchitecture() {
  return (
    <group position={[0, -0.35, 0]}>
      {/* Warm Ivory Reception Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.45, 0]}>
        <planeGeometry args={[10, 4]} />
        <meshStandardMaterial color="#f5f1e8" roughness={0.9} />
      </mesh>

      {/* Curved Cream Architectural Backdrop */}
      <mesh position={[0, 0.45, -1.4]}>
        <boxGeometry args={[6.4, 2.2, 0.16]} />
        <meshStandardMaterial color="#fbf9f3" roughness={0.85} />
      </mesh>
      <mesh position={[0, 0.55, -1.25]}>
        <torusGeometry args={[1.05, 0.045, 12, 48, Math.PI]} />
        <meshStandardMaterial color="#b7d3be" roughness={0.65} />
      </mesh>

      {/* Natural Sage Reception Bench */}
      <mesh position={[0, -0.18, -0.65]}>
        <boxGeometry args={[1.8, 0.14, 0.48]} />
        <meshStandardMaterial color="#d2e2d7" roughness={0.72} />
      </mesh>

      {/* Botanical Ceramic Planters */}
      {[-1.55, 1.55].map((x) => (
        <group key={x} position={[x, -0.22, -0.6]}>
          <mesh>
            <cylinderGeometry args={[0.17, 0.13, 0.36, 20]} />
            <meshStandardMaterial color="#ebe5da" roughness={0.75} />
          </mesh>
          <mesh position={[-0.05, 0.28, 0]} rotation={[0.1, 0, 0.32]}>
            <capsuleGeometry args={[0.045, 0.32, 6, 12]} />
            <meshStandardMaterial color="#4b8b72" roughness={0.7} />
          </mesh>
          <mesh position={[0.06, 0.34, 0.02]} rotation={[-0.08, 0, -0.25]}>
            <capsuleGeometry args={[0.045, 0.38, 6, 12]} />
            <meshStandardMaterial color="#2f6f5b" roughness={0.7} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

export default function CareLounge3D({ reducedMotion = false }) {
  const [hidden, setHidden] = useState(() =>
    typeof document !== "undefined" ? document.hidden : false
  );

  useEffect(() => {
    const onVis = () => setHidden(document.hidden);
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  return (
    <Canvas
      dpr={[1, 1.5]}
      frameloop={hidden || reducedMotion ? "demand" : "always"}
      camera={{ position: [0, 0.28, 2.75], fov: 38 }}
      gl={{ antialias: true, alpha: true }}
    >
      <ambientLight intensity={1.15} color="#fffcf5" />
      <directionalLight position={[2.2, 3.2, 2.5]} intensity={1.3} color="#fff7ed" />
      <pointLight position={[-1.8, 1.1, 1.2]} intensity={0.6} color="#a7f3d0" />
      <ReceptionArchitecture />
    </Canvas>
  );
}
