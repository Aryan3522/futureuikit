/**
 * @registry-slug velocity-marquee
 * @registry-name Velocity Marquee
 * @registry-description An interactive marquee grid of glowing cards.
 * @registry-category ui
 * @registry-type components:ui
 * @registry-file src/components/internal/marquee-track.tsx
 */
"use client";

import React from "react";
import MarqueeTrack, { GlowingCard } from "@/components/internal/marquee-track";

export type VelocityMarqueeColor =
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
export type VelocityMarqueeShape = "default" | "square" | "rounded" | "sharp";
export type VelocityMarqueeSpacing = "default" | "2x" | "4x" | "6x" | "8x";

export interface VelocityMarqueeProps {
  items: any[];
  containerRef?: React.RefObject<HTMLElement | null>;
  color?: VelocityMarqueeColor;
  shape?: VelocityMarqueeShape;
  spacing?: VelocityMarqueeSpacing;
  paused?: boolean;
  speed?: number;
  velocityBoost?: number;
}

const VelocityMarquee = ({
  items = [],
  containerRef,
  color = "default",
  shape = "default",
  spacing = "default",
  paused = false,
  speed = 0.045,
  velocityBoost = 0,
}: VelocityMarqueeProps) => {
  const reversedItems = React.useMemo(() => [...items].reverse(), [items]);

  return (
    <section className="relative w-full py-4 sm:py-6 bg-background overflow-hidden space-y-2">
      <MarqueeTrack
        items={items}
        baseVelocity={-Math.abs(speed)}
        paused={paused}
        velocityBoost={velocityBoost}
        containerRef={containerRef}
        color={color}
        shape={shape}
        spacing={spacing}
        renderItem={(project: any, i: number, skewX: any, rotateZ: any) => (
          <GlowingCard
            key={`a-${project.name}-${i}`}
            item={project}
            skewX={skewX}
            rotateZ={rotateZ}
            color={color}
            shape={shape}
            spacing={spacing}
          />
        )}
      />
      <MarqueeTrack
        items={reversedItems}
        baseVelocity={Math.abs(speed)}
        paused={paused}
        velocityBoost={velocityBoost}
        containerRef={containerRef}
        color={color}
        shape={shape}
        spacing={spacing}
        renderItem={(project: any, i: number, skewX: any, rotateZ: any) => (
          <GlowingCard
            key={`b-${project.name}-${i}`}
            item={project}
            skewX={skewX}
            rotateZ={rotateZ}
            color={color}
            shape={shape}
            spacing={spacing}
          />
        )}
      />
    </section>
  );
};

export default VelocityMarquee;
