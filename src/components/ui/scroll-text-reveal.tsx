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
import { motion, useScroll, useTransform } from "framer-motion";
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

const scrollTextRevealColors: Record<ScrollTextRevealColor, string> = {
  default: "text-foreground",
  blue: "text-blue-600 dark:text-blue-400",
  emerald: "text-emerald-500 dark:text-emerald-400",
  rose: "text-rose-500 dark:text-rose-400",
  amber: "text-amber-500 dark:text-amber-400",
  violet: "text-violet-600 dark:text-violet-400",
  indigo: "text-indigo-600 dark:text-indigo-400",
  sky: "text-sky-500 dark:text-sky-400",
  slate: "text-slate-600 dark:text-slate-400",
  orange: "text-orange-500 dark:text-orange-400",
};

export interface ScrollTextRevealProps extends Omit<React.HTMLAttributes<HTMLSpanElement>, "color"> {
  children: string;
  color?: ScrollTextRevealColor;
  container?: React.RefObject<HTMLElement | null>;
}

export const ScrollTextReveal: React.FC<ScrollTextRevealProps> = React.memo(({ 
  children, 
  className, 
  color = "default",
  container,
  ...props 
}) => {
  const containerRef = useRef<HTMLSpanElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    container: container,
    offset: ["start 80%", "start 20%"],
  });

  if (typeof children !== "string") {
    return <span className={cn(scrollTextRevealColors[color], className)} {...props}>{children}</span>;
  }

  const characters = children.split("");

  return (
    <span 
      ref={containerRef} 
      className={cn("inline-flex flex-wrap", scrollTextRevealColors[color], className)} 
      {...props}
    >
      {characters.map((char, index) => {
        const start = index / characters.length;
        const end = start + (1 / characters.length);
        return (
          <Character key={index} progress={scrollYProgress} range={[start, end]}>
            {char === " " ? "\u00A0" : char}
          </Character>
        );
      })}
    </span>
  );
});
ScrollTextReveal.displayName = "ScrollTextReveal";

interface CharacterProps {
  children: React.ReactNode;
  progress: any;
  range: [number, number];
}

const Character: React.FC<CharacterProps> = ({ children, progress, range }) => {
  const opacity = useTransform(progress, range, [0.1, 1]);
  const y = useTransform(progress, range, [10, 0]);
  const filter = useTransform(progress, range, ["blur(8px)", "blur(0px)"]);
  
  return (
    <motion.span 
      style={{ opacity, y, filter }}
      className="inline-block transition-none"
    >
      {children}
    </motion.span>
  );
};
