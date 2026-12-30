"use client";

import React, { Suspense, useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";

const noopSubscribe = () => () => {};
const useIsClient = () => useSyncExternalStore(noopSubscribe, () => true, () => false);
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Canvas, useFrame } from "@react-three/fiber";
import { ContactShadows, Environment, Float, Html, OrbitControls, useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import { BasicLoader } from "@/components/ui/basic-loader";
import { buttonVariants } from "@/components/ui/button";
import { PreviewContainer, DEFAULT_COLORS } from "@/route-components/preview-engine/PreviewContainer";
import {
  DEMO_SHAPES,
  DEMO_SPACINGS,
  DEMO_VARIANTS,
  ProDemoShell,
  useDemoPreset,
  type DemoColor,
  type DemoShape,
  type DemoSpacing,
  type DemoVariant,
} from "./demo-shell";
import { cn } from "@/lib/utils";

const M4_MODEL_URL = "/models/m4.optimized.glb";
const DRACO_PATH = "/draco/";

/* ─────────────────────────── Shared WebGL Guard ─────────────────────────── */

class CanvasErrorBoundary extends React.Component<
  { fallback: React.ReactNode; children: React.ReactNode },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    if (this.state.failed) return this.props.fallback;
    return this.props.children;
  }
}

/* ─────────────────────────── 17. Particles ─────────────────────────── */

export function ParticlesDemo() {
  return (
    <ProDemoShell title="Particles" layouts={["default", "compact"]}>
      {({ colorStyle, surfaceClass, halftoneStyle, shapeClass }) => (
        <ParticlesInner
          accentHex={colorStyle.hex}
          surfaceClass={surfaceClass}
          halftoneStyle={halftoneStyle}
          shapeClass={shapeClass}
        />
      )}
    </ProDemoShell>
  );
}

function ParticlesInner({
  accentHex,
  surfaceClass,
  halftoneStyle,
  shapeClass,
}: {
  accentHex: string;
  surfaceClass: string;
  halftoneStyle?: React.CSSProperties;
  shapeClass: string;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const w = (canvas.width = canvas.offsetWidth || 640);
    const h = (canvas.height = canvas.offsetHeight || 260);
    const mouse = { x: -999, y: -999 };
    const pts = Array.from({ length: 42 }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.8,
      vy: (Math.random() - 0.5) * 0.8,
    }));

    const onMove = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      mouse.x = e.clientX - r.left;
      mouse.y = e.clientY - r.top;
    };
    const onLeave = () => {
      mouse.x = -999;
      mouse.y = -999;
    };
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerleave", onLeave);

    let raf = 0;
    const tick = () => {
      ctx.clearRect(0, 0, w, h);
      for (const p of pts) {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0 || p.x > w) p.vx *= -1;
        if (p.y < 0 || p.y > h) p.vy *= -1;

        const mdx = p.x - mouse.x;
        const mdy = p.y - mouse.y;
        const mdist = Math.hypot(mdx, mdy);
        if (mdist < 90 && mdist > 1) {
          p.x += (mdx / mdist) * 1.4;
          p.y += (mdy / mdist) * 1.4;
        }
      }

      ctx.strokeStyle = accentHex + "55";
      ctx.lineWidth = 1;
      for (let i = 0; i < pts.length; i++) {
        for (let j = i + 1; j < pts.length; j++) {
          const d = Math.hypot(pts[i].x - pts[j].x, pts[i].y - pts[j].y);
          if (d < 92) {
            ctx.beginPath();
            ctx.moveTo(pts[i].x, pts[i].y);
            ctx.lineTo(pts[j].x, pts[j].y);
            ctx.stroke();
          }
        }
      }

      ctx.fillStyle = accentHex;
      for (const p of pts) {
        ctx.beginPath();
        ctx.arc(p.x, p.y, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerleave", onLeave);
    };
  }, [accentHex]);

  return (
    <div style={halftoneStyle} className={cn("mx-auto w-full max-w-3xl overflow-hidden", surfaceClass)}>
      <div className={cn("relative w-full h-[260px] bg-zinc-950 overflow-hidden", shapeClass)}>
        <canvas ref={canvasRef} className="w-full h-full block" />
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center px-4">
          <p className="font-display text-lg font-semibold text-white">Interactive Particles</p>
          <p className="text-xs text-zinc-400 mt-1">Move your cursor across the canvas to repel nodes.</p>
        </div>
      </div>
    </div>
  );
}

/* ─────────────────────────── Shared Auto-Fit BMW M4 Model ─────────────────────────── */

function AutoFitM4Model({ autoSpin = false }: { autoSpin?: boolean }) {
  const { scene } = useGLTF(M4_MODEL_URL, DRACO_PATH);
  const groupRef = useRef<THREE.Group>(null);
  const modelData = useMemo(() => {
    const cloned = scene.clone(true);
    const box = new THREE.Box3();
    cloned.updateMatrixWorld(true);
    cloned.traverse((node) => {
      if (node instanceof THREE.Mesh && node.geometry) {
        if (!node.geometry.boundingBox) node.geometry.computeBoundingBox();
        if (node.geometry.boundingBox) {
          const b = node.geometry.boundingBox.clone();
          b.applyMatrix4(node.matrixWorld);
          box.union(b);
        }
      }
    });
    if (box.isEmpty()) box.setFromObject(cloned);

    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);
    center.x = 0;
    cloned.position.sub(center);
    cloned.position.y += size.y / 2;

    const maxDim = Math.max(size.x, size.y, size.z) || 1;
    return { mesh: cloned, scale: 4.5 / maxDim };
  }, [scene]);

  useFrame((_, delta) => {
    if (autoSpin && groupRef.current) {
      groupRef.current.rotation.y += Math.min(delta, 0.05) * 0.25;
    }
  });

  return (
    <group ref={groupRef} scale={modelData.scale}>
      <primitive object={modelData.mesh} />
    </group>
  );
}

/* ─────────────────────────── 12. Automotive Carousel (Original Preview) ─────────────────────────── */

interface CarouselAnnotation {
  id: string;
  position: [number, number, number];
  label: string;
}

interface AutomotiveSlide {
  id: number;
  title: string;
  description: string;
  annotations: CarouselAnnotation[];
}

interface CarouselTarget {
  camPos: [number, number, number];
  camTarget: [number, number, number];
  align: "left" | "center" | "right";
}

const EASE_OUT_QUINT = [0.23, 1, 0.32, 1] as const;

const AUTOMOTIVE_SLIDES: AutomotiveSlide[] = [
  {
    id: 1,
    title: "THE VISION",
    description: "A masterclass in automotive engineering.",
    annotations: [],
  },
  {
    id: 2,
    title: "",
    description: "",
    annotations: [
      { id: "dash-1", position: [0.17, 0.75, 0.65], label: "M-Sport Steering Handle" },
      { id: "dash-2", position: [-0.4, 0.95, 0.65], label: "14.9-inch Curved Screen" },
      { id: "dash-3", position: [-0.3, 0.65, 0.5], label: "Carbon Fiber Gear" },
      { id: "dash-4", position: [-0.9, 0.88, 0.65], label: "Carbon Trim Dashboard" },
    ],
  },
  {
    id: 3,
    title: "",
    description: "",
    annotations: [
      { id: "seat-1", position: [0.35, 0.65, -0.15], label: "Ergonomic Driver Seat" },
      { id: "seat-2", position: [-0.35, 0.65, -0.15], label: "Ventilated Passenger Seat" },
    ],
  },
  {
    id: 4,
    title: "Aerodynamic Perfection",
    description:
      "Aggressive rear stance featuring the signature LED Taillight Matrix, active aero spoiler, and performance-tuned sport exhaust.",
    annotations: [],
  },
];

const CAROUSEL_ACTIVE_BG: Record<DemoColor, string> = {
  default: "bg-white",
  blue: "bg-blue-500",
  emerald: "bg-emerald-500",
  rose: "bg-rose-500",
  amber: "bg-amber-500",
  violet: "bg-violet-500",
  indigo: "bg-indigo-500",
  sky: "bg-sky-500",
  slate: "bg-slate-400",
  orange: "bg-orange-500",
};

function detectLowEndDevice(): boolean {
  if (typeof window === "undefined") return false;
  const nav = navigator as Navigator & { deviceMemory?: number };
  const cores = typeof nav.hardwareConcurrency === "number" ? nav.hardwareConcurrency : 8;
  const memory = typeof nav.deviceMemory === "number" ? nav.deviceMemory : 8;
  const coarsePointer = window.matchMedia?.("(pointer: coarse)").matches ?? false;
  return cores <= 4 || memory <= 4 || (coarsePointer && window.innerWidth < 768);
}

function CarouselAnnotations({
  annotations,
  isMobile,
  reducedMotion,
}: {
  annotations: CarouselAnnotation[];
  isMobile: boolean;
  reducedMotion: boolean;
}) {
  return (
    <>
      {annotations.map((ann, i) => {
        const stalkHeight = isMobile ? 16 + (i % 3) * 10 : 24 + (i % 3) * 14;
        return (
          <Html key={ann.id || i} position={ann.position} center occlude={false}>
            <motion.div
              initial={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.92, y: 4 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{
                duration: reducedMotion ? 0.12 : 0.28,
                delay: reducedMotion ? 0 : Math.min(i * 0.04, 0.12),
                ease: EASE_OUT_QUINT,
              }}
              className="flex flex-col items-center pointer-events-none select-none"
              style={{ paddingBottom: stalkHeight }}
            >
              <div
                className="px-3 py-1.5 sm:px-3.5 sm:py-1.5 bg-zinc-950/92 border border-blue-400/55 rounded-full text-white whitespace-nowrap font-semibold tracking-tight"
                style={{ fontSize: "clamp(10px, 1.1vw, 13px)", lineHeight: "1.2" }}
              >
                {ann.label}
              </div>
              <div
                className="w-px bg-linear-to-b from-blue-400/85 to-transparent mt-1"
                style={{ height: stalkHeight }}
              />
              <div
                className="rounded-full bg-blue-400 ring-2 ring-blue-400/30"
                style={{ width: "clamp(6px, 0.7vw, 9px)", height: "clamp(6px, 0.7vw, 9px)" }}
              />
            </motion.div>
          </Html>
        );
      })}
    </>
  );
}

function CarouselCameraRig({
  target,
  layout,
  isMobile,
  reducedMotion,
  interactive,
}: {
  target: CarouselTarget;
  layout: number;
  isMobile: boolean;
  reducedMotion: boolean;
  interactive: boolean;
}) {
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const userInteracted = useRef(false);
  const isSettled = useRef(false);
  const initialized = useRef(false);
  const targetVecRef = useRef(new THREE.Vector3());
  const targetLookRef = useRef(new THREE.Vector3());
  const curSphRef = useRef(new THREE.Spherical());
  const tgtSphRef = useRef(new THREE.Spherical());

  useEffect(() => {
    userInteracted.current = false;
    isSettled.current = false;
    targetVecRef.current.set(...target.camPos);
    targetLookRef.current.set(...target.camTarget);
  }, [target]);

  useFrame((state, delta) => {
    const controls = controlsRef.current;
    if (!controls) return;
    if (userInteracted.current) {
      controls.update();
      return;
    }
    if (isSettled.current) return;

    const camera = state.camera;
    const targetVec = targetVecRef.current;
    const targetLook = targetLookRef.current;
    const targetFov = isMobile
      ? layout === 1
        ? 95
        : layout === 2
          ? 110
          : 75
      : layout === 1
        ? 75
        : 65;

    if (!initialized.current || reducedMotion) {
      initialized.current = true;
      camera.position.copy(targetVec);
      controls.target.copy(targetLook);
      if (camera instanceof THREE.PerspectiveCamera && Math.abs(camera.fov - targetFov) > 0.05) {
        camera.fov = targetFov;
        camera.updateProjectionMatrix();
      }
      controls.update();
      isSettled.current = true;
      return;
    }

    const dt = Math.min(delta, 0.05);
    const k = 4.6;

    let fovMoving = false;
    if (camera instanceof THREE.PerspectiveCamera) {
      const fovDiff = Math.abs(camera.fov - targetFov);
      if (fovDiff > 0.05) {
        camera.fov = THREE.MathUtils.damp(camera.fov, targetFov, k, dt);
        camera.updateProjectionMatrix();
        fovMoving = true;
      } else if (fovDiff > 0) {
        camera.fov = targetFov;
        camera.updateProjectionMatrix();
      }
    }

    const isCurrentlyInside = camera.position.length() < 2.2;
    const isTargetInside = targetVec.length() < 2.2;

    if (isCurrentlyInside && isTargetInside) {
      camera.position.x = THREE.MathUtils.damp(camera.position.x, targetVec.x, k, dt);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, targetVec.y, k, dt);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, targetVec.z, k, dt);
    } else {
      const curSph = curSphRef.current.setFromVector3(camera.position);
      const tgtSph = tgtSphRef.current.setFromVector3(targetVec);
      let dTheta = tgtSph.theta - curSph.theta;
      while (dTheta > Math.PI) dTheta -= Math.PI * 2;
      while (dTheta < -Math.PI) dTheta += Math.PI * 2;

      curSph.radius = THREE.MathUtils.damp(curSph.radius, tgtSph.radius, k, dt);
      curSph.phi = THREE.MathUtils.damp(curSph.phi, tgtSph.phi, k, dt);
      curSph.theta = THREE.MathUtils.damp(curSph.theta, curSph.theta + dTheta, k, dt);
      camera.position.setFromSpherical(curSph);
    }

    controls.target.x = THREE.MathUtils.damp(controls.target.x, targetLook.x, k, dt);
    controls.target.y = THREE.MathUtils.damp(controls.target.y, targetLook.y, k, dt);
    controls.target.z = THREE.MathUtils.damp(controls.target.z, targetLook.z, k, dt);

    if (
      !fovMoving &&
      camera.position.distanceToSquared(targetVec) < 0.000016 &&
      controls.target.distanceToSquared(targetLook) < 0.000016
    ) {
      camera.position.copy(targetVec);
      controls.target.copy(targetLook);
      isSettled.current = true;
    }

    controls.update();
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enabled={interactive}
      enablePan={false}
      enableZoom={interactive}
      enableRotate={interactive}
      enableDamping
      dampingFactor={0.07}
      minDistance={1}
      maxDistance={8}
      onStart={() => {
        userInteracted.current = true;
        isSettled.current = false;
      }}
    />
  );
}

function CarouselCanvasLoader() {
  return (
    <Html center>
      <div className="pointer-events-none">
        <BasicLoader />
      </div>
    </Html>
  );
}

export function AutomotiveCarouselDemo() {
  const preset = useDemoPreset();
  const [previewColor, setPreviewColor] = useState<DemoColor>(preset?.color ?? "default");
  const [previewVariant, setPreviewVariant] = useState<DemoVariant>(preset?.variant ?? "solid");
  const [previewShape, setPreviewShape] = useState<DemoShape>(preset?.shape ?? "default");
  const [previewSpacing, setPreviewSpacing] = useState<DemoSpacing>(preset?.spacing ?? "default");
  const [orbitEnabled, setOrbitEnabled] = useState(false);

  const pillClass = (active: boolean, uppercase = false) =>
    cn(
      "px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer",
      uppercase ? "uppercase" : "capitalize",
      active
        ? "bg-background text-foreground ring-1 ring-border"
        : "text-muted-foreground hover:text-foreground hover:bg-muted/60"
    );

  return (
    <PreviewContainer
      title="Automotive Carousel"
      variantLabel="Button Style"
      canvasClassName="p-0 overflow-hidden bg-[#050507]"
      colors={DEFAULT_COLORS}
      activeColor={previewColor}
      onColorChange={(next) => setPreviewColor(next as DemoColor)}
      variants={DEMO_VARIANTS}
      activeVariant={previewVariant}
      onVariantChange={(next) => setPreviewVariant(next as DemoVariant)}
      extraControls={
        <div className="flex flex-col gap-5 w-full">
          <div className="grid grid-cols-1 sm:grid-cols-[128px_1fr] items-start sm:items-center gap-3 w-full">
            <span className="font-mono text-[11px] uppercase font-medium tracking-wider text-muted-foreground">
              Shape
            </span>
            <div className="flex items-center flex-wrap gap-1.5 p-1 bg-muted/40 rounded-lg border border-border/50 w-full">
              {DEMO_SHAPES.map((s) => (
                <button key={s} type="button" onClick={() => setPreviewShape(s)} className={pillClass(previewShape === s)}>
                  {s}
                </button>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-[128px_1fr] items-start sm:items-center gap-3 w-full">
            <span className="font-mono text-[11px] uppercase font-medium tracking-wider text-muted-foreground">
              Spacing
            </span>
            <div className="flex items-center flex-wrap gap-1.5 p-1 bg-muted/40 rounded-lg border border-border/50 w-full">
              {DEMO_SPACINGS.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setPreviewSpacing(s)}
                  className={pillClass(previewSpacing === s, true)}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-[128px_1fr] items-start sm:items-center gap-3 w-full">
            <span className="font-mono text-[11px] uppercase font-medium tracking-wider text-muted-foreground">
              3D Orbit
            </span>
            <div className="flex items-center flex-wrap gap-1.5 p-1 bg-muted/40 rounded-lg border border-border/50 w-full">
              <button type="button" onClick={() => setOrbitEnabled(false)} className={pillClass(!orbitEnabled)}>
                Scroll-Safe (Locked)
              </button>
              <button type="button" onClick={() => setOrbitEnabled(true)} className={pillClass(orbitEnabled)}>
                Interactive Orbit
              </button>
            </div>
          </div>
        </div>
      }
    >
      <div
        data-orbit={orbitEnabled ? "true" : "false"}
        className="fui-auto-carousel-preview relative w-full h-[360px] sm:h-[460px] lg:h-[540px] max-h-[75dvh] overflow-hidden bg-[#050507]"
      >
        <AutomotiveCarouselInner
          color={previewColor}
          variant={previewVariant}
          shape={previewShape}
          spacing={previewSpacing}
          interactive={orbitEnabled}
        />
      </div>
    </PreviewContainer>
  );
}

function AutomotiveCarouselInner({
  color,
  variant,
  shape,
  spacing,
  interactive,
}: {
  color: DemoColor;
  variant: DemoVariant;
  shape: DemoShape;
  spacing: DemoSpacing;
  interactive: boolean;
}) {
  const mounted = useIsClient();
  const rootRef = useRef<HTMLDivElement>(null);
  const swipeStartX = useRef<number | null>(null);
  const swipeStartY = useRef<number | null>(null);
  const prefersReducedMotion = useReducedMotion() ?? false;

  const [currentIndex, setCurrentIndex] = useState(0);
  const [isInView, setIsInView] = useState(true);
  const [contextLost, setContextLost] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const isLowEnd = useMemo(() => (typeof window === "undefined" ? false : detectLowEndDevice()), []);

  useEffect(() => {
    const updateSize = () => setIsMobile(window.innerWidth < 768);
    let timeoutId: ReturnType<typeof setTimeout> = setTimeout(updateSize, 0);
    const onResize = () => {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(updateSize, 150);
    };
    window.addEventListener("resize", onResize, { passive: true });
    return () => {
      window.removeEventListener("resize", onResize);
      clearTimeout(timeoutId);
    };
  }, []);

  useEffect(() => {
    const el = rootRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) setIsInView(entry.isIntersecting);
      },
      { rootMargin: "120px 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const safeLength = AUTOMOTIVE_SLIDES.length;
  const go = useCallback((delta: number) => {
    setCurrentIndex((prev) => (prev + delta + safeLength) % safeLength);
  }, [safeLength]);

  const goTo = useCallback((index: number) => {
    setCurrentIndex(((index % safeLength) + safeLength) % safeLength);
  }, [safeLength]);

  const handlePointerDown = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (interactive) return;
      swipeStartX.current = e.clientX;
      swipeStartY.current = e.clientY;
    },
    [interactive]
  );

  const handlePointerUp = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (interactive || swipeStartX.current === null || swipeStartY.current === null) return;
      const dx = e.clientX - swipeStartX.current;
      const dy = e.clientY - swipeStartY.current;
      swipeStartX.current = null;
      swipeStartY.current = null;
      if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.4) {
        go(dx < 0 ? 1 : -1);
      }
    },
    [interactive, go]
  );

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLDivElement>) => {
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        go(-1);
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        go(1);
      }
    },
    [go]
  );

  const handleCreated = useCallback(({ gl }: { gl: THREE.WebGLRenderer }) => {
    const canvas = gl.domElement;
    const onLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
    };
    const onRestored = () => setContextLost(false);
    canvas.addEventListener("webglcontextlost", onLost, false);
    canvas.addEventListener("webglcontextrestored", onRestored, false);
  }, []);

  const layout = currentIndex % 4;
  const targets = useMemo<CarouselTarget[]>(
    () => [
      { camPos: [3.5, 1.2, 4.0], camTarget: [0, 0.5, 0], align: "center" },
      {
        camPos: isMobile ? [0.35, 0.85, -0.35] : [0.15, 0.8, 0.05],
        camTarget: isMobile ? [-0.25, 0.6, 0.8] : [-0.1, 0.65, 0.8],
        align: "right",
      },
      { camPos: [-0.4, 1.0, 0.4], camTarget: [0.1, 0.75, -0.2], align: "left" },
      { camPos: [-3.0, 0.8, -4.5], camTarget: [0, 0.5, -2], align: "right" },
    ],
    [isMobile]
  );

  const currentTarget = targets[layout];
  const activeSlide = AUTOMOTIVE_SLIDES[currentIndex] ?? AUTOMOTIVE_SLIDES[0];

  const textAlign =
    currentTarget.align === "left"
      ? "items-center sm:items-end justify-end sm:justify-center text-center sm:text-right px-5 sm:pr-16 lg:pr-20 sm:pl-6 pb-24 sm:pb-0 sm:pt-8"
      : currentTarget.align === "right"
        ? "items-center sm:items-start justify-end sm:justify-center text-center sm:text-left px-5 sm:pl-16 lg:pl-20 sm:pr-6 pb-24 sm:pb-0 sm:pt-8"
        : "items-center justify-end text-center px-5 pb-24 sm:pb-28";

  const overlayGradient =
    currentTarget.align === "right"
      ? "bg-gradient-to-t sm:bg-gradient-to-l from-black/85 via-black/35 to-transparent w-full sm:w-3/4 h-[65%] sm:h-full absolute bottom-0 sm:right-0 sm:inset-y-0"
      : currentTarget.align === "left"
        ? "bg-gradient-to-t sm:bg-gradient-to-r from-black/85 via-black/35 to-transparent w-full sm:w-3/4 h-[65%] sm:h-full absolute bottom-0 sm:left-0 sm:inset-y-0"
        : "bg-gradient-to-t from-black/90 via-black/45 to-transparent h-[65%] sm:h-[68%] absolute bottom-0 inset-x-0";

  return (
    <div
      ref={rootRef}
      tabIndex={0}
      role="region"
      aria-roledescription="carousel"
      aria-label="Automotive 3D showcase"
      onKeyDown={handleKeyDown}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      className={cn(
        "relative w-full h-full overflow-hidden bg-[#050507] select-none @container focus:outline-none focus-visible:ring-1 focus-visible:ring-white/40",
        interactive ? "touch-none" : "touch-pan-y"
      )}
    >
      <div className="absolute inset-0 bg-linear-to-b from-zinc-900/40 via-[#050507] to-[#050507]" />

      {/* Slide Text */}
      <div className="absolute inset-0 z-30 pointer-events-none">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={currentIndex}
            className={cn("absolute inset-0 flex flex-col", textAlign)}
            initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -12 }}
            transition={{ duration: prefersReducedMotion ? 0.14 : 0.42, ease: EASE_OUT_QUINT }}
          >
            {(activeSlide.title || activeSlide.description) && (
              <div className={cn("absolute z-[-1] pointer-events-none", overlayGradient)} />
            )}
            <div className="relative z-10 max-w-2xl">
              {activeSlide.title && (
                <h2 className="text-[clamp(1.75rem,7cqw,4.5rem)] font-black text-white tracking-tighter leading-[1.03]">
                  {activeSlide.title}
                </h2>
              )}
              {activeSlide.description && (
                <p className="mt-[clamp(0.5rem,2cqw,1.1rem)] text-[clamp(0.875rem,2.4cqw,1.25rem)] text-white/80 font-medium tracking-tight leading-relaxed">
                  {activeSlide.description}
                </p>
              )}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* WebGL Canvas */}
      <div
        className={cn(
          "absolute inset-0 z-20",
          interactive ? "pointer-events-auto cursor-grab active:cursor-grabbing" : "pointer-events-none"
        )}
      >
        {contextLost ? (
          <div className="flex h-full w-full items-center justify-center bg-[#050507] px-6 text-center text-sm text-white/75">
            3D view paused — WebGL context was interrupted. Reloading when GPU resources return…
          </div>
        ) : (
          mounted && (
            <CanvasErrorBoundary
              fallback={
                <div className="flex h-full items-center justify-center text-xs text-zinc-400">
                  WebGL 3D carousel preview unavailable in this browser.
                </div>
              }
            >
              <Canvas
                frameloop={isInView ? "always" : "never"}
                dpr={isLowEnd ? 1 : [1, 1.5]}
                gl={{
                  alpha: false,
                  antialias: !isLowEnd,
                  powerPreference: isLowEnd ? "default" : "high-performance",
                  toneMapping: THREE.ACESFilmicToneMapping,
                  toneMappingExposure: 1.15,
                }}
                camera={{ position: [3.5, 1.2, 4.0], fov: isMobile ? 75 : 65, near: 0.1, far: 100 }}
                onCreated={handleCreated}
                style={{ width: "100%", height: "100%", touchAction: interactive ? "none" : "pan-y" }}
              >
                <color attach="background" args={["#050507"]} />
                <CarouselCameraRig
                  target={currentTarget}
                  layout={layout}
                  isMobile={isMobile}
                  reducedMotion={prefersReducedMotion}
                  interactive={interactive}
                />
                <ambientLight intensity={0.65} />
                <directionalLight position={[15, 20, 15]} intensity={2.4} />
                <directionalLight position={[-15, 10, -15]} intensity={1.0} color="#aaccff" />
                <directionalLight position={[0, 30, -10]} intensity={1.4} color="#ffffff" />
                <Suspense fallback={<CarouselCanvasLoader />}>
                  <Environment
                    files="/hdr/kloppenheim_06_1k.hdr"
                    background
                    ground={{ height: 1.5, radius: 20, scale: 20 }}
                  />
                  <AutoFitM4Model />
                  <CarouselAnnotations
                    annotations={activeSlide.annotations}
                    isMobile={isMobile}
                    reducedMotion={prefersReducedMotion}
                  />
                </Suspense>
                <ContactShadows
                  position={[0, 0.01, 0]}
                  opacity={0.55}
                  scale={14}
                  blur={isLowEnd ? 2.0 : 2.4}
                  far={4}
                  resolution={isLowEnd ? 256 : 512}
                  frames={1}
                />
              </Canvas>
            </CanvasErrorBoundary>
          )
        )}
      </div>

      {/* Slide Indicators */}
      <div
        className={cn(
          "absolute left-1/2 -translate-x-1/2 z-40 flex items-center",
          spacing === "2x"
            ? "gap-1.5 bottom-5 sm:bottom-6"
            : spacing === "6x"
              ? "gap-3.5 bottom-7 sm:bottom-9"
              : spacing === "8x"
                ? "gap-5 bottom-8 sm:bottom-11"
                : "gap-2.5 bottom-6 sm:bottom-8"
        )}
      >
        {AUTOMOTIVE_SLIDES.map((slide, idx) => {
          const active = idx === currentIndex;
          return (
            <button
              key={slide.id}
              type="button"
              onClick={() => goTo(idx)}
              aria-label={`Go to slide ${idx + 1}`}
              aria-current={active ? "true" : undefined}
              className="group flex h-6 items-center justify-center cursor-pointer"
            >
              <span
                className={cn(
                  "block h-1 transition-[width,background-color] duration-300 ease-[cubic-bezier(0.23,1,0.32,1)]",
                  shape === "square" ? "rounded-none" : shape === "sharp" ? "rounded-[2px]" : "rounded-full",
                  active
                    ? cn("w-8 sm:w-10", CAROUSEL_ACTIVE_BG[color])
                    : "w-2 sm:w-2.5 bg-white/30 group-hover:bg-white/60"
                )}
              />
            </button>
          );
        })}
      </div>

      {/* Navigation Buttons */}
      <div
        className={cn(
          "absolute z-50 flex items-center",
          spacing === "2x"
            ? "gap-2 bottom-4 right-4 sm:bottom-5 sm:right-5"
            : spacing === "6x"
              ? "gap-4 bottom-6 right-6 sm:bottom-8 sm:right-8"
              : spacing === "8x"
                ? "gap-5 bottom-7 right-7 sm:bottom-10 sm:right-10"
                : "gap-2.5 sm:gap-3 bottom-5 right-5 sm:bottom-7 sm:right-7"
        )}
      >
        <button
          type="button"
          onClick={() => go(-1)}
          className={cn(
            buttonVariants({ variant, color, shape, spacing }),
            "p-0 w-10 h-10 sm:w-11 sm:h-11 flex items-center justify-center cursor-pointer active:scale-95 transition-[transform,background-color,color,border-color] duration-150",
            variant === "outline" && "border-white/25 bg-zinc-950/75 text-white hover:bg-zinc-900/90",
            variant === "ghost" && "text-white hover:bg-white/15",
            variant === "link" && "text-white",
            variant === "solid" && color === "default" && "bg-white text-zinc-950 hover:bg-zinc-200"
          )}
          aria-label="Previous slide"
        >
          <ChevronLeft size={isMobile ? 18 : 20} />
        </button>
        <button
          type="button"
          onClick={() => go(1)}
          className={cn(
            buttonVariants({ variant, color, shape, spacing }),
            "p-0 w-10 h-10 sm:w-11 sm:h-11 flex items-center justify-center cursor-pointer active:scale-95 transition-[transform,background-color,color,border-color] duration-150",
            variant === "outline" && "border-white/25 bg-zinc-950/75 text-white hover:bg-zinc-900/90",
            variant === "ghost" && "text-white hover:bg-white/15",
            variant === "link" && "text-white",
            variant === "solid" && color === "default" && "bg-white text-zinc-950 hover:bg-zinc-200"
          )}
          aria-label="Next slide"
        >
          <ChevronRight size={isMobile ? 18 : 20} />
        </button>
      </div>
    </div>
  );
}

/* ─────────────────────────── 18. BMW M4 3D ─────────────────────────── */

export function BmwM4Demo() {
  return (
    <ProDemoShell title="BMW M4 3D Viewer" layouts={["default", "wide"]}>
      {({ colorStyle, surfaceClass, halftoneStyle, shapeClass }) => (
        <BmwM4Inner
          accentHex={colorStyle.hex}
          surfaceClass={surfaceClass}
          halftoneStyle={halftoneStyle}
          shapeClass={shapeClass}
        />
      )}
    </ProDemoShell>
  );
}

function BmwM4Inner({
  accentHex,
  surfaceClass,
  halftoneStyle,
  shapeClass,
}: {
  accentHex: string;
  surfaceClass: string;
  halftoneStyle?: React.CSSProperties;
  shapeClass: string;
}) {
  const mounted = useIsClient();

  return (
    <div style={halftoneStyle} className={cn("mx-auto w-full max-w-3xl overflow-hidden", surfaceClass)}>
      <div className={cn("relative h-[320px] w-full bg-zinc-950 overflow-hidden", shapeClass)}>
        {mounted ? (
          <CanvasErrorBoundary
            fallback={
              <div className="flex h-full items-center justify-center text-xs text-zinc-400">
                WebGL preview unavailable in this browser.
              </div>
            }
          >
            <Canvas camera={{ position: [4.2, 1.9, 4.4], fov: 38 }} dpr={[1, 1.5]}>
              <ambientLight intensity={0.9} />
              <hemisphereLight args={["#ffffff", "#1e293b", 1.2]} />
              <directionalLight position={[5, 8, 5]} intensity={2.4} />
              <pointLight position={[-4, 2, -4]} intensity={1.5} color={accentHex} />
              <Suspense fallback={null}>
                <Environment files="/hdr/kloppenheim_06_1k.hdr" background ground={{ height: 1.5, radius: 20, scale: 20 }} />
                <AutoFitM4Model autoSpin />
              </Suspense>
              <OrbitControls enablePan={false} enableZoom={true} minDistance={2.5} maxDistance={8} />
            </Canvas>
          </CanvasErrorBoundary>
        ) : null}
        <span className="pointer-events-none absolute bottom-3 left-3 rounded-full border border-white/15 bg-black/60 px-2.5 py-1 font-mono text-[10px] text-zinc-200">
          Drag to orbit · Scroll to zoom
        </span>
      </div>
    </div>
  );
}

/* ─────────────────────────── 19. Sci-Fi Helmet 3D ─────────────────────────── */

function ProceduralHelmet({ accentHex, wireframe }: { accentHex: string; wireframe: boolean }) {
  const group = useRef<THREE.Group>(null);
  useFrame((_, delta) => {
    if (group.current) group.current.rotation.y += delta * 0.4;
  });
  return (
    <Float speed={2} rotationIntensity={0.25} floatIntensity={0.35}>
      <group ref={group}>
        <mesh>
          <icosahedronGeometry args={[1.05, 2]} />
          <meshStandardMaterial color="#1e2028" metalness={0.85} roughness={0.2} wireframe={wireframe} />
        </mesh>
        <mesh position={[0, 0.08, 0.72]} rotation={[0.1, 0, 0]}>
          <boxGeometry args={[1.25, 0.36, 0.5]} />
          <meshStandardMaterial color={accentHex} emissive={accentHex} emissiveIntensity={1.2} metalness={0.6} roughness={0.15} wireframe={wireframe} />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[1.38, 0.03, 16, 64]} />
          <meshStandardMaterial color={accentHex} emissive={accentHex} emissiveIntensity={0.7} />
        </mesh>
      </group>
    </Float>
  );
}

export function ScifiHelmetDemo() {
  return (
    <ProDemoShell title="Sci-Fi Helmet 3D" layouts={["default", "compact"]}>
      {({ colorStyle, surfaceClass, halftoneStyle, shapeClass }) => (
        <ScifiHelmetInner
          accentHex={colorStyle.hex}
          surfaceClass={surfaceClass}
          halftoneStyle={halftoneStyle}
          shapeClass={shapeClass}
        />
      )}
    </ProDemoShell>
  );
}

function ScifiHelmetInner({
  accentHex,
  surfaceClass,
  halftoneStyle,
  shapeClass,
}: {
  accentHex: string;
  surfaceClass: string;
  halftoneStyle?: React.CSSProperties;
  shapeClass: string;
}) {
  const mounted = useIsClient();
  const [wireframe, setWireframe] = useState(false);

  return (
    <div style={halftoneStyle} className={cn("mx-auto w-full max-w-3xl overflow-hidden", surfaceClass)}>
      <div className={cn("relative h-[300px] w-full bg-zinc-950 overflow-hidden", shapeClass)}>
        {mounted ? (
          <CanvasErrorBoundary
            fallback={
              <div className="flex h-full items-center justify-center text-xs text-zinc-400">
                WebGL preview unavailable in this browser.
              </div>
            }
          >
            <Canvas camera={{ position: [0, 0.5, 4.2], fov: 40 }} dpr={[1, 1.5]}>
              <ambientLight intensity={0.45} />
              <directionalLight position={[4, 6, 4]} intensity={1.6} />
              <pointLight position={[-3, -2, 3]} intensity={1.4} color={accentHex} />
              <ProceduralHelmet accentHex={accentHex} wireframe={wireframe} />
              <OrbitControls enablePan={false} />
            </Canvas>
          </CanvasErrorBoundary>
        ) : null}
        <button
          type="button"
          onClick={() => setWireframe((w) => !w)}
          className="absolute bottom-3 right-3 rounded-full border border-white/20 bg-black/60 px-3 py-1 font-mono text-[10px] text-zinc-200 hover:bg-black/80 cursor-pointer"
        >
          {wireframe ? "Solid View" : "Wireframe"}
        </button>
      </div>
    </div>
  );
}

/* ─────────────────────────── 20. Noir Hero 3D ─────────────────────────── */

function NoirSculpture({ accentHex }: { accentHex: string }) {
  const ref = useRef<THREE.Mesh>(null);
  useFrame((_, delta) => {
    if (ref.current) {
      ref.current.rotation.x += delta * 0.25;
      ref.current.rotation.y += delta * 0.35;
    }
  });
  return (
    <Float speed={1.6} floatIntensity={0.45}>
      <mesh ref={ref}>
        <torusKnotGeometry args={[0.92, 0.28, 128, 24]} />
        <meshStandardMaterial color="#e5e7eb" metalness={0.95} roughness={0.12} emissive={accentHex} emissiveIntensity={0.12} />
      </mesh>
    </Float>
  );
}

export function NoirHero3DDemo() {
  return (
    <ProDemoShell title="Noir Hero 3D" layouts={["default", "wide"]}>
      {({ colorStyle, surfaceClass, halftoneStyle, shapeClass }) => (
        <NoirHeroInner
          accentHex={colorStyle.hex}
          surfaceClass={surfaceClass}
          halftoneStyle={halftoneStyle}
          shapeClass={shapeClass}
        />
      )}
    </ProDemoShell>
  );
}

function NoirHeroInner({
  accentHex,
  surfaceClass,
  halftoneStyle,
  shapeClass,
}: {
  accentHex: string;
  surfaceClass: string;
  halftoneStyle?: React.CSSProperties;
  shapeClass: string;
}) {
  const mounted = useIsClient();

  return (
    <div style={halftoneStyle} className={cn("mx-auto w-full max-w-3xl overflow-hidden", surfaceClass)}>
      <div className={cn("relative h-[300px] w-full bg-[#050507] overflow-hidden", shapeClass)}>
        {mounted ? (
          <CanvasErrorBoundary
            fallback={
              <div className="flex h-full items-center justify-center text-xs text-zinc-400">
                WebGL preview unavailable in this browser.
              </div>
            }
          >
            <Canvas camera={{ position: [0, 0, 4.4], fov: 42 }} dpr={[1, 1.5]}>
              <ambientLight intensity={0.4} />
              <directionalLight position={[4, 5, 4]} intensity={1.8} />
              <pointLight position={[-4, -3, -2]} intensity={1.6} color={accentHex} />
              <NoirSculpture accentHex={accentHex} />
              <OrbitControls enablePan={false} enableZoom={false} />
            </Canvas>
          </CanvasErrorBoundary>
        ) : null}
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center px-4">
          <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-zinc-400 mb-2">
            Noir 3D Stage
          </span>
          <h3 className="font-display text-2xl sm:text-3xl font-semibold text-white tracking-tight">
            Spatial Interfaces
          </h3>
        </div>
      </div>
    </div>
  );
}
