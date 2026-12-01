"use client";

/**
 * @registry-slug scifi-helmet
 * @registry-name Sci-Fi Helmet
 * @registry-description A premium 3D Sci-Fi Helmet component with interactive orbit controls and cinematic lighting.
 * @registry-category ui
 * @registry-type components:ui
 * @registry-dependency framer-motion three @react-three/fiber @react-three/drei
 */

import React, { Suspense, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, ContactShadows, useGLTF, Html, OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import { cn } from "@/lib/utils";

try {
  useGLTF.preload("/models/bike.glb");
} catch (_) {}

// ─────────────────────────────────────────────────────────────────────────────
// Detect low-end device once (deviceMemory / hardwareConcurrency heuristic)
// ─────────────────────────────────────────────────────────────────────────────
function detectLowEnd(): boolean {
  if (typeof navigator === "undefined") return false;
  const mem = (navigator as any).deviceMemory;
  if (mem !== undefined && mem <= 4) return true;
  const cores = navigator.hardwareConcurrency;
  if (cores !== undefined && cores <= 4) return true;
  return false;
}

export type ScifiHelmetColor =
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

const scifiHelmetColors: Record<ScifiHelmetColor, { container: string; spinner: string; light: string }> = {
  default: {
    container: "bg-transparent",
    spinner: "border-t-primary",
    light: "#aaccff",
  },
  blue: {
    container: "bg-blue-500/5 border border-blue-600/20 dark:bg-blue-500/10 dark:border-blue-500/25",
    spinner: "border-t-blue-600 dark:border-t-blue-500",
    light: "#60a5fa",
  },
  emerald: {
    container: "bg-emerald-500/5 border border-emerald-500/20 dark:bg-emerald-500/10 dark:border-emerald-500/25",
    spinner: "border-t-emerald-500",
    light: "#34d399",
  },
  rose: {
    container: "bg-rose-500/5 border border-rose-500/20 dark:bg-rose-500/10 dark:border-rose-500/25",
    spinner: "border-t-rose-500",
    light: "#fb7185",
  },
  amber: {
    container: "bg-amber-500/5 border border-amber-500/20 dark:bg-amber-500/10 dark:border-amber-500/25",
    spinner: "border-t-amber-500",
    light: "#fbbf24",
  },
  violet: {
    container: "bg-violet-500/5 border border-violet-600/20 dark:bg-violet-500/10 dark:border-violet-500/25",
    spinner: "border-t-violet-600 dark:border-t-violet-500",
    light: "#a78bfa",
  },
  indigo: {
    container: "bg-indigo-500/5 border border-indigo-600/20 dark:bg-indigo-500/10 dark:border-indigo-500/25",
    spinner: "border-t-indigo-600 dark:border-t-indigo-500",
    light: "#818cf8",
  },
  sky: {
    container: "bg-sky-500/5 border border-sky-500/20 dark:bg-sky-500/10 dark:border-sky-500/25",
    spinner: "border-t-sky-500",
    light: "#38bdf8",
  },
  slate: {
    container: "bg-slate-500/5 border border-slate-600/20 dark:bg-slate-500/10 dark:border-slate-500/25",
    spinner: "border-t-slate-600 dark:border-t-slate-400",
    light: "#94a3b8",
  },
  orange: {
    container: "bg-orange-500/5 border border-orange-500/20 dark:bg-orange-500/10 dark:border-orange-500/25",
    spinner: "border-t-orange-500",
    light: "#fb923c",
  },
};

interface ModelProps {
  className?: string;
  color?: ScifiHelmetColor;
  autoRotate?: boolean;
  rotationSpeed?: number;
  enableControls?: boolean;
  shadows?: boolean;
  interactive?: boolean;
  scale?: number;
  cameraDistance?: number;
  animation?: boolean;
}

const AutoFitModel = React.memo(function AutoFitModel({
  url,
  scaleMultiplier = 1,
  animation = true,
}: {
  url: string;
  scaleMultiplier?: number;
  animation?: boolean;
}) {
  const { scene } = useGLTF(url);
  const groupRef = useRef<THREE.Group>(null);

  const { mesh, scaleFactor } = useMemo(() => {
    const cloned = scene.clone(true);
    const box = new THREE.Box3();
    cloned.updateMatrixWorld(true);
    cloned.traverse((node) => {
      if (node instanceof THREE.Mesh && node.geometry) {
        node.geometry.computeBoundingBox();
        if (node.geometry.boundingBox) {
          const b = node.geometry.boundingBox.clone();
          b.applyMatrix4(node.matrixWorld);
          box.union(b);
        }
      }
    });
    if (box.isEmpty()) box.setFromObject(cloned);

    const rSize = new THREE.Vector3();
    const rCenter = new THREE.Vector3();
    box.getSize(rSize);
    box.getCenter(rCenter);

    // Center the model precisely at the world origin (all axes)
    cloned.position.sub(rCenter);

    const maxDim = Math.max(rSize.x, rSize.y, rSize.z);
    const scale = (4.5 / maxDim) * scaleMultiplier;

    return { mesh: cloned, scaleFactor: scale };
  }, [scene, scaleMultiplier]);

  useFrame((state, delta) => {
    if (!groupRef.current) return;
    if (animation) {
      groupRef.current.scale.lerp(
        new THREE.Vector3(scaleFactor, scaleFactor, scaleFactor),
        delta * 5
      );
      groupRef.current.position.y = Math.sin(state.clock.elapsedTime * 0.8) * 0.12;
    } else {
      groupRef.current.scale.set(scaleFactor, scaleFactor, scaleFactor);
    }
  });

  return (
    <group ref={groupRef as any} scale={animation ? 0 : scaleFactor}>
      <primitive object={mesh} />
    </group>
  );
});

function CanvasLoader({ spinnerClass }: { spinnerClass: string }) {
  return (
    <Html center>
      <div className="flex flex-col items-center gap-3">
        <div className={cn("w-8 h-8 rounded-full border-4 border-muted-foreground/20 animate-spin", spinnerClass)} />
      </div>
    </Html>
  );
}

export function ScifiHelmet({
  className,
  color = "default",
  autoRotate = true,
  rotationSpeed = 1,
  enableControls = true,
  shadows = true,
  interactive = true,
  scale = 1,
  cameraDistance = 5,
  animation = true,
}: ModelProps) {
  const [lowEnd] = useState(detectLowEnd);
  const palette = scifiHelmetColors[color] ?? scifiHelmetColors.default;

  return (
    <div className={cn("relative w-full h-full", palette.container, className)}>
      <Canvas
        dpr={lowEnd ? 1 : [1, 1.5]}
        gl={{
          alpha: true,
          antialias: !lowEnd,
          powerPreference: lowEnd ? "low-power" : "high-performance",
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.2,
        }}
        camera={{
          position: [cameraDistance * 0.6, cameraDistance * 0.2, cameraDistance],
          fov: 40,
          near: 0.1,
          far: 100,
        }}
        style={{ width: "100%", height: "100%", pointerEvents: interactive ? "auto" : "none" }}
      >
        <ambientLight intensity={lowEnd ? 0.9 : 0.7} />
        <directionalLight position={[10, 15, 10]} intensity={lowEnd ? 1.5 : 2.0} castShadow={shadows && !lowEnd} />
        {!lowEnd && <directionalLight position={[-10, 8, -10]} intensity={0.8} color={palette.light} />}
        {!lowEnd && <directionalLight position={[0, -10, 5]} intensity={0.4} color="#ffffff" />}

        {/* Lightweight env on low-end — no background rendering */}
        <Environment preset={lowEnd ? "sunset" : undefined} files={lowEnd ? undefined : "/hdr/kloppenheim_06_1k.hdr"} background={false} />

        <Suspense fallback={<CanvasLoader spinnerClass={palette.spinner} />}>
          <AutoFitModel url="/models/bike.glb" scaleMultiplier={scale} animation={animation} />
        </Suspense>

        {/* Skip shadows on low-end — ContactShadows renders an extra FBO pass */}
        {shadows && !lowEnd && (
          <ContactShadows position={[0, -2.6, 0]} opacity={0.4} scale={10} blur={3} far={5} />
        )}

        {enableControls && (
          <OrbitControls
            makeDefault
            target={[0, 0, 0]}
            enablePan={false}
            enableZoom={interactive}
            enableDamping={!lowEnd}
            dampingFactor={0.08}
            minDistance={2}
            maxDistance={12}
            autoRotate={autoRotate}
            autoRotateSpeed={rotationSpeed}
          />
        )}
      </Canvas>
    </div>
  );
}
