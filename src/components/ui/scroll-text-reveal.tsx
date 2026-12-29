"use client";

/**
 * @registry-slug scroll-text-reveal
 * @registry-name Scroll Text Reveal
 * @registry-description A text reveal animation on scroll.
 * @registry-category ui
 * @registry-dependency framer-motion
 * @registry-dependency clsx
 * @registry-dependency tailwind-merge
 */
import React, { useRef } from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { cn } from "@/lib/utils";

export type ScrollTextRevealColor =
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

export type ScrollTextRevealVariant = "character" | "word";

const COLOR_HEX_MAP: Record<ScrollTextRevealColor, string> = {
  default: "hsl(var(--foreground))",
  blue: "#2563eb",
  emerald: "#10b981",
  rose: "#f43f5e",
  amber: "#f59e0b",
  violet: "#7c3aed",
  indigo: "#4f46e5",
  sky: "#0ea5e9",
  slate: "#475569",
  orange: "#f97316",
};

export interface ScrollTextRevealProps
  extends Omit<React.HTMLAttributes<HTMLSpanElement>, "color"> {
  children: string;
  color?: ScrollTextRevealColor;
  variant?: ScrollTextRevealVariant;
  container?: React.RefObject<HTMLElement | null>;
  blur?: boolean;
  offset?: NonNullable<Parameters<typeof useScroll>[0]>["offset"];
}

export const ScrollTextReveal: React.FC<ScrollTextRevealProps> = React.memo<ScrollTextRevealProps>(
  ({
    children,
    className,
    color = "default",
    variant = "character",
    container,
    blur = false,
    offset = ["start 88%", "end 45%"],
    style,
    ...props
  }) => {
    const targetRef = useRef<HTMLSpanElement>(null);
    const prefersReducedMotion = Boolean(useReducedMotion());

    const { scrollYProgress } = useScroll({
      target: targetRef,
      container,
      offset,
    });

    const resolvedColor = COLOR_HEX_MAP[color] ?? COLOR_HEX_MAP.default;

    if (typeof children !== "string" || prefersReducedMotion) {
      return (
        <span
          ref={targetRef}
          className={cn("inline", className)}
          style={{ color: resolvedColor, ...style }}
          {...props}
        >
          {children}
        </span>
      );
    }

    const words = children.split(/\s+/).filter(Boolean);

    if (variant === "word") {
      return (
        <span
          ref={targetRef}
          className={cn("flex flex-wrap justify-center gap-x-[0.26em] gap-y-[0.06em]", className)}
          style={{ color: resolvedColor, ...style }}
          {...props}
        >
          {words.map((word, wordIdx) => {
            const total = words.length;
            const start = (wordIdx / total) * 0.82;
            const end = Math.min(1, start + Math.max(0.18, 2 / total));
            return (
              <RevealUnit
                key={`${word}-${wordIdx}`}
                progress={scrollYProgress}
                range={[start, end]}
                blur={blur}
              >
                {word}
              </RevealUnit>
            );
          })}
        </span>
      );
    }

    // Group characters by word so words never split mid-word across lines
    const totalChars = words.reduce((acc, w) => acc + w.length, 0) || 1;
    let cursor = 0;

    return (
      <span
        ref={targetRef}
        className={cn("flex flex-wrap justify-center gap-x-[0.26em] gap-y-[0.06em]", className)}
        style={{ color: resolvedColor, ...style }}
        {...props}
      >
        {words.map((word, wordIdx) => {
          const chars = word.split("");
          const wordElement = (
            <span key={`w-${wordIdx}`} className="inline-flex whitespace-nowrap">
              {chars.map((char, charIdx) => {
                const idx = cursor++;
                const start = (idx / totalChars) * 0.84;
                const end = Math.min(1, start + Math.max(0.08, 4.5 / totalChars));
                return (
                  <RevealUnit
                    key={`c-${wordIdx}-${charIdx}`}
                    progress={scrollYProgress}
                    range={[start, end]}
                    blur={blur}
                  >
                    {char}
                  </RevealUnit>
                );
              })}
            </span>
          );
          return wordElement;
        })}
      </span>
    );
  }
);
ScrollTextReveal.displayName = "ScrollTextReveal";

interface RevealUnitProps {
  children: React.ReactNode;
  progress: MotionValue<number>;
  range: [number, number];
  blur: boolean;
}

const RevealUnit: React.FC<RevealUnitProps> = ({
  children,
  progress,
  range,
  blur,
}) => {
  if (blur) {
    return (
      <BlurRevealUnit progress={progress} range={range}>
        {children}
      </BlurRevealUnit>
    );
  }

  return (
    <CrispRevealUnit progress={progress} range={range}>
      {children}
    </CrispRevealUnit>
  );
};

const CrispRevealUnit: React.FC<Omit<RevealUnitProps, "blur">> = ({
  children,
  progress,
  range,
}) => {
  const opacity = useTransform(progress, range, [0.14, 1]);
  const y = useTransform(progress, range, [8, 0]);

  return (
    <motion.span
      style={{ opacity, y, willChange: "transform, opacity" }}
      className="inline-block transition-none"
    >
      {children}
    </motion.span>
  );
};

const BlurRevealUnit: React.FC<Omit<RevealUnitProps, "blur">> = ({
  children,
  progress,
  range,
}) => {
  const opacity = useTransform(progress, range, [0.14, 1]);
  const y = useTransform(progress, range, [8, 0]);
  const filter = useTransform(progress, range, ["blur(6px)", "blur(0px)"]);

  return (
    <motion.span
      style={{ opacity, y, filter, willChange: "transform, opacity, filter" }}
      className="inline-block transition-none"
    >
      {children}
    </motion.span>
  );
};

export default ScrollTextReveal;
