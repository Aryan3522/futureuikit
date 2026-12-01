/**
 * @registry-slug noir-hero-3d
 * @registry-name Noir Hero 3D
 * @registry-description A Future UI Noir Hero 3D component.
 * @registry-category ui
 * @registry-dependency @react-three/fiber @react-three/drei three
 */
"use client"

import * as React from "react"
import { Canvas, useFrame } from "@react-three/fiber"
import { Environment, MeshTransmissionMaterial, OrbitControls } from "@react-three/drei"
import * as THREE from "three"

// ─────────────────────────────────────────────────────────────────────────────
// Detect low-end device once at module level (never re-evaluates)
// ─────────────────────────────────────────────────────────────────────────────
function detectLowEnd(): boolean {
  if (typeof navigator === "undefined") return false;
  const mem = (navigator as any).deviceMemory;
  if (mem !== undefined && mem <= 4) return true;
  const cores = navigator.hardwareConcurrency;
  if (cores !== undefined && cores <= 4) return true;
  return false;
}

// ─────────────────────────────────────────────────────────────────────────────
// GeometricCore
// Low-end:  IcosahedronGeometry (20 faces, 0 subdivision) — trivial cost
// High-end: TorusKnotGeometry with moderate tessellation
// ─────────────────────────────────────────────────────────────────────────────
export type NoirHero3DColor =
  | "default"
  | "blue"
  | "emerald"
  | "rose"
  | "amber"
  | "violet"
  | "indigo"
  | "sky"
  | "slate"
  | "orange";

const noirColorConfig: Record<
  NoirHero3DColor,
  { container: string; light: string; standard: string; glass: string }
> = {
  default: {
    container: "bg-transparent",
    light: "#ffffff",
    standard: "#e4e4e7",
    glass: "#f4f4f5",
  },
  blue: {
    container: "bg-blue-500/5 dark:bg-blue-500/10",
    light: "#2563eb",
    standard: "#60a5fa",
    glass: "#93c5fd",
  },
  emerald: {
    container: "bg-emerald-500/5 dark:bg-emerald-500/10",
    light: "#10b981",
    standard: "#34d399",
    glass: "#6ee7b7",
  },
  rose: {
    container: "bg-rose-500/5 dark:bg-rose-500/10",
    light: "#f43f5e",
    standard: "#fb7185",
    glass: "#fda4af",
  },
  amber: {
    container: "bg-amber-500/5 dark:bg-amber-500/10",
    light: "#f59e0b",
    standard: "#fbbf24",
    glass: "#fcd34d",
  },
  violet: {
    container: "bg-violet-500/5 dark:bg-violet-500/10",
    light: "#8b5cf6",
    standard: "#c0a8ff",
    glass: "#e0d4ff",
  },
  indigo: {
    container: "bg-indigo-500/5 dark:bg-indigo-500/10",
    light: "#4f46e5",
    standard: "#818cf8",
    glass: "#a5b4fc",
  },
  sky: {
    container: "bg-sky-500/5 dark:bg-sky-500/10",
    light: "#0ea5e9",
    standard: "#38bdf8",
    glass: "#7dd3fc",
  },
  slate: {
    container: "bg-slate-500/5 dark:bg-slate-500/10",
    light: "#475569",
    standard: "#94a3b8",
    glass: "#cbd5e1",
  },
  orange: {
    container: "bg-orange-500/5 dark:bg-orange-500/10",
    light: "#f97316",
    standard: "#fb923c",
    glass: "#fdba74",
  },
};

function GeometricCore({ lowEnd, standardColor, glassColor }: { lowEnd: boolean; standardColor: string; glassColor: string }) {
  const meshRef = React.useRef<THREE.Mesh>(null!)
  const speed = lowEnd ? 0.12 : 0.18

  useFrame((_, delta) => {
    meshRef.current.rotation.x += delta * speed
    meshRef.current.rotation.y += delta * (speed * 1.3)
    meshRef.current.rotation.z += delta * (speed * 0.65)
  })

  return (
    <mesh ref={meshRef}>
      {lowEnd ? (
        // Extremely cheap fallback — icosahedron with 1 subdivision = 80 faces
        <icosahedronGeometry args={[1.8, 1]} />
      ) : (
        // Moderate tessellation — 64×16 = 1,024 segments (was 256×64 = 16,384)
        <torusKnotGeometry args={[1.6, 0.6, 64, 16]} />
      )}

      {lowEnd ? (
        // Cheap physically-based material — zero FBO cost
        <meshStandardMaterial
          color={standardColor}
          metalness={0.6}
          roughness={0.2}
          envMapIntensity={1.5}
        />
      ) : (
        // Transmission glass — FBO resolution reduced to 256 (was 1024)
        <MeshTransmissionMaterial
          backside={false}
          thickness={1.2}
          chromaticAberration={0.04}
          anisotropicBlur={0.1}
          clearcoat={0.8}
          clearcoatRoughness={0.15}
          envMapIntensity={2}
          resolution={256}
          distortion={0.15}
          distortionScale={0.2}
          temporalDistortion={0.05}
          color={glassColor}
        />
      )}
    </mesh>
  )
}

export function NoirHero3D({ className, color = "default" }: { className?: string; color?: NoirHero3DColor }) {
  const [lowEnd] = React.useState(detectLowEnd)
  const palette = noirColorConfig[color] ?? noirColorConfig.default

  return (
    <div className={[palette.container, className].filter(Boolean).join(" ")}>
      <Canvas
        camera={{ position: [0, 0, 8.5], fov: 45 }}
        gl={{
          alpha: true,
          // Disable antialias on low-end — huge GPU cost savings
          antialias: !lowEnd,
          powerPreference: lowEnd ? "low-power" : "high-performance",
          // Limit pixel ratio hard — prevents GPU thrash on retina + low-end
        }}
        // dpr: low-end locked to 1, high-end capped at 1.5
        dpr={lowEnd ? 1 : [1, 1.5]}
        // Only re-render when something changes — saves battery/CPU when idle
        frameloop="always"
        style={{ overflow: "visible" }}
      >
        <React.Suspense fallback={null}>
          <OrbitControls
            enableZoom={false}
            enablePan={false}
            // Disable damping on low-end to avoid extra per-frame work
            enableDamping={!lowEnd}
            dampingFactor={0.08}
            autoRotate={lowEnd}
            autoRotateSpeed={0.5}
          />

          <ambientLight intensity={lowEnd ? 0.5 : 0.2} />
          <directionalLight position={[10, 10, 10]} intensity={lowEnd ? 1.2 : 2} color={palette.light} />
          {!lowEnd && <pointLight position={[-10, -10, -10]} intensity={1} color="#c6c6c6" />}

          <GeometricCore lowEnd={lowEnd} standardColor={palette.standard} glassColor={palette.glass} />

          {/* preset="dawn" is lighter than "city" — smaller env map */}
          <Environment preset="dawn" />
        </React.Suspense>
      </Canvas>
    </div>
  )
}
