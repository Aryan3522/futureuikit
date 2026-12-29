"use client";

/**
 * @registry-slug drawer
 * @registry-name Drawer
 * @registry-description A Future UI Drawer component.
 * @registry-category ui
 * @registry-dependency framer-motion
 * @registry-dependency class-variance-authority
 * @registry-dependency lucide-react
 * @registry-dependency @radix-ui/react-slot
 * @registry-file src/components/ui/button.tsx
 */

import * as React from "react";
import { createPortal } from "react-dom";
import { Slot } from "@radix-ui/react-slot";
import { AnimatePresence, motion, useReducedMotion, type Variants } from "framer-motion";
import { cva } from "class-variance-authority";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

export type DrawerColor = "default" | "blue" | "emerald" | "rose" | "amber" | "violet" | "indigo" | "sky" | "slate" | "orange";
export type DrawerSize = "default" | "sm" | "md" | "lg" | "xl" | "full";
export type DrawerSpacing = "default" | "2x" | "4x" | "6x" | "8x";

const DrawerContext = React.createContext<{
  isOpen: boolean;
  setIsOpen: (value: boolean) => void;
  placement: "left" | "right" | "top" | "bottom";
  variant: "default" | "floating" | "glass" | "compact" | "elevated";
  color: DrawerColor;
  size: DrawerSize;
  spacing: DrawerSpacing;
} | null>(null);

function useDrawer() {
  const context = React.useContext(DrawerContext);
  if (!context) {
    throw new Error("Drawer components must be used within a Drawer provider");
  }
  return context;
}

export interface DrawerProps {
  children: React.ReactNode;
  isOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  defaultIsOpen?: boolean;
  placement?: "left" | "right" | "top" | "bottom";
  variant?: "default" | "floating" | "glass" | "compact" | "elevated";
  color?: DrawerColor;
  size?: DrawerSize;
  spacing?: DrawerSpacing;
}

export const Drawer = React.memo(function Drawer({
  children,
  isOpen: controlledIsOpen,
  onOpenChange,
  defaultIsOpen = false,
  placement = "right",
  variant = "default",
  color = "default",
  size = "default",
  spacing = "default",
}: DrawerProps) {
  const [uncontrolledIsOpen, setUncontrolledIsOpen] = React.useState(defaultIsOpen);

  const isControlled = controlledIsOpen !== undefined;
  const isOpen = isControlled ? controlledIsOpen : uncontrolledIsOpen;

  const setIsOpen = React.useCallback(
    (value: boolean) => {
      if (!isControlled) {
        setUncontrolledIsOpen(value);
      }
      onOpenChange?.(value);
    },
    [isControlled, onOpenChange]
  );

  return (
    <DrawerContext.Provider value={{ isOpen, setIsOpen, placement, variant, color, size, spacing }}>
      {children}
    </DrawerContext.Provider>
  );
});
Drawer.displayName = "Drawer";

export const DrawerTrigger = React.memo(React.forwardRef<
          HTMLButtonElement,
          React.ButtonHTMLAttributes<HTMLButtonElement> & { asChild?: boolean }
        >(({ className, children, asChild = false, onClick, ...props }, ref) => {
          const { setIsOpen } = useDrawer();

          const Comp = asChild ? Slot : "button";
          const buttonProps = asChild ? {} : { type: "button" as const };

          return (
            <Comp
              ref={ref as any}
              className={className}
              onClick={(e: React.MouseEvent<HTMLButtonElement>) => {
                setIsOpen(true);
                onClick?.(e);
              }}
              {...buttonProps}
              {...props}
            >
              {children}
            </Comp>
          );
        }));
DrawerTrigger.displayName = "DrawerTrigger";

// Exact iOS / macOS drawer deceleration curve — zero overshoot, silky settle
const EASE_DRAWER = [0.32, 0.72, 0, 1] as const;
const EASE_OUT_QUINT = [0.23, 1, 0.32, 1] as const;

const drawerVariants = cva(
  "fixed z-[2147483647] flex flex-col focus:outline-none transform-gpu",
  {
    variants: {
      placement: {
        left: "inset-y-0 left-0 h-full",
        right: "inset-y-0 right-0 h-full",
        top: "inset-x-0 top-0 w-full flex-col",
        bottom: "inset-x-0 bottom-0 w-full flex-col",
      },
      variant: {
        default: "bg-background border-border",
        floating: "bg-background border border-border rounded-3xl",
        glass: "bg-white/88 dark:bg-zinc-950/84 backdrop-blur-md border-border/70",
        compact: "bg-background border-border",
        elevated: "bg-card border-border",
      },
      color: {
        default: "border-border",
        blue: "border-blue-500/50 dark:border-blue-400/50",
        emerald: "border-emerald-500/50 dark:border-emerald-400/50",
        rose: "border-rose-500/50 dark:border-rose-400/50",
        amber: "border-amber-500/50 dark:border-amber-400/50",
        violet: "border-violet-500/50 dark:border-violet-400/50",
        indigo: "border-indigo-500/50 dark:border-indigo-400/50",
        sky: "border-sky-500/50 dark:border-sky-400/50",
        slate: "border-slate-500/50 dark:border-slate-400/50",
        orange: "border-orange-500/50 dark:border-orange-400/50",
      },
      size: {
        default: "",
        sm: "",
        md: "",
        lg: "",
        xl: "",
        full: "",
      }
    },
    compoundVariants: [
      { placement: ["left", "right"], size: ["default", "md"], className: "w-3/4 sm:w-[400px]" },
      { placement: ["left", "right"], size: "sm", className: "w-[280px]" },
      { placement: ["left", "right"], size: "lg", className: "w-5/6 sm:w-[600px]" },
      { placement: ["left", "right"], size: "xl", className: "w-[90vw] sm:w-[800px]" },
      { placement: ["left", "right"], size: "full", className: "w-screen" },

      { placement: ["top", "bottom"], size: ["default", "md"], className: "h-auto max-h-[50dvh]" },
      { placement: ["top", "bottom"], size: "sm", className: "h-auto max-h-[30dvh]" },
      { placement: ["top", "bottom"], size: "lg", className: "h-auto max-h-[80dvh]" },
      { placement: ["top", "bottom"], size: "xl", className: "h-[90dvh]" },
      { placement: ["top", "bottom"], size: "full", className: "h-[100dvh]" },

      {
        placement: ["left", "right"],
        variant: "compact",
        size: "default",
        className: "w-[280px]",
      },
      {
        placement: ["left", "right"],
        variant: "floating",
        className: "h-[calc(100%-2rem)] my-4 mx-4",
      },
      {
        placement: ["top", "bottom"],
        variant: "floating",
        className: "mx-auto w-[calc(100%-2rem)]",
      },
      { placement: "top", variant: "floating", className: "mt-4" },
      { placement: "bottom", variant: "floating", className: "mb-4" },

      {
        placement: "left",
        variant: ["default", "compact", "glass", "elevated"],
        className: "border-r",
      },
      {
        placement: "right",
        variant: ["default", "compact", "glass", "elevated"],
        className: "border-l",
      },
      {
        placement: "top",
        variant: ["default", "compact", "glass", "elevated"],
        className: "border-b",
      },
      {
        placement: "bottom",
        variant: ["default", "compact", "glass", "elevated"],
        className: "border-t",
      },
    ],
    defaultVariants: {
      placement: "right",
      variant: "default",
      color: "default",
      size: "default",
    },
  }
);

const getSpacingClass = (spacing: DrawerSpacing, component: "header" | "body" | "footer") => {
  if (component === "header") {
    switch (spacing) {
      case "2x": return "p-2 pb-1";
      case "4x": return "p-4 pb-2";
      case "6x": return "p-6 pb-3";
      case "8x": return "p-8 pb-4";
      default: return "p-6";
    }
  } else if (component === "body") {
    switch (spacing) {
      case "2x": return "p-2 pt-0";
      case "4x": return "p-4 pt-0";
      case "6x": return "p-6 pt-0";
      case "8x": return "p-8 pt-0";
      default: return "p-6 pt-0";
    }
  } else {
    switch (spacing) {
      case "2x": return "p-2";
      case "4x": return "p-4";
      case "6x": return "p-6";
      case "8x": return "p-8";
      default: return "p-6";
    }
  }
};

export const DrawerContent = React.memo(React.forwardRef<
          HTMLDivElement,
          React.HTMLAttributes<HTMLDivElement> & { container?: HTMLElement | null }
        >(({ className, children, container, ...props }, ref) => {
          const { isOpen, setIsOpen, placement, variant, color, size } = useDrawer();
          const prefersReducedMotion = useReducedMotion() ?? false;
          const contentRef = React.useRef<HTMLDivElement>(null);
          const [mounted, setMounted] = React.useState(false);

          React.useEffect(() => {
            // eslint-disable-next-line react-hooks/set-state-in-effect
            setMounted(true);
          }, []);

          // Expose ref
          React.useImperativeHandle(ref, () => contentRef.current!);

          // Scroll lock with scrollbar-width compensation (prevents page jump on frame 1) & Escape key
          React.useEffect(() => {
            if (!isOpen) return;

            const prevOverflow = document.body.style.overflow;
            const prevPaddingRight = document.body.style.paddingRight;
            const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;

            document.body.style.overflow = "hidden";
            if (scrollbarWidth > 0) {
              document.body.style.paddingRight = `${scrollbarWidth}px`;
            }

            const handleKeyDown = (e: KeyboardEvent) => {
              if (e.key === "Escape") {
                setIsOpen(false);
              }
            };

            document.addEventListener("keydown", handleKeyDown);

            return () => {
              document.body.style.overflow = prevOverflow;
              document.body.style.paddingRight = prevPaddingRight;
              document.removeEventListener("keydown", handleKeyDown);
            };
          }, [isOpen, setIsOpen]);

          // Focus trap (focus deferred until slide finishes so focus paint never drops a frame)
          React.useEffect(() => {
            if (!isOpen || !contentRef.current) return;

            const node = contentRef.current;
            const focusableElements = node.querySelectorAll(
              'a[href], button:not([disabled]), textarea, input:not([disabled]), select, [tabindex]:not([tabindex="-1"])'
            );

            const firstElement = focusableElements[0] as HTMLElement | undefined;
            const lastElement = focusableElements[focusableElements.length - 1] as HTMLElement | undefined;

            const focusTimer = window.setTimeout(() => {
              if (firstElement) {
                firstElement.focus({ preventScroll: true });
              } else {
                node.focus({ preventScroll: true });
              }
            }, 340);

            const handleTabKey = (e: KeyboardEvent) => {
              if (e.key !== "Tab" || !firstElement || !lastElement) return;

              if (e.shiftKey) {
                if (document.activeElement === firstElement || document.activeElement === node) {
                  lastElement.focus({ preventScroll: true });
                  e.preventDefault();
                }
              } else {
                if (document.activeElement === lastElement) {
                  firstElement.focus({ preventScroll: true });
                  e.preventDefault();
                }
              }
            };

            document.addEventListener("keydown", handleTabKey);
            return () => {
              window.clearTimeout(focusTimer);
              document.removeEventListener("keydown", handleTabKey);
            };
          }, [isOpen]);

          const isFloating = variant === "floating";
          const offsetX = prefersReducedMotion
            ? 0
            : placement === "left"
              ? isFloating ? "-106%" : "-100%"
              : placement === "right"
                ? isFloating ? "106%" : "100%"
                : 0;
          const offsetY = prefersReducedMotion
            ? 0
            : placement === "top"
              ? isFloating ? "-106%" : "-100%"
              : placement === "bottom"
                ? isFloating ? "106%" : "100%"
                : 0;

          const animationVariants: Variants = {
            hidden: {
              x: offsetX,
              y: offsetY,
              opacity: prefersReducedMotion || isFloating ? 0 : 1,
              scale: prefersReducedMotion ? 1 : isFloating ? 0.96 : 1,
            },
            visible: {
              x: 0,
              y: 0,
              opacity: 1,
              scale: 1,
              transition: prefersReducedMotion
                ? { duration: 0.14, ease: EASE_OUT_QUINT }
                : { duration: 0.34, ease: EASE_DRAWER },
            },
            exit: {
              x: offsetX,
              y: offsetY,
              opacity: prefersReducedMotion || isFloating ? 0 : 1,
              scale: prefersReducedMotion ? 1 : isFloating ? 0.96 : 1,
              transition: prefersReducedMotion
                ? { duration: 0.12, ease: EASE_OUT_QUINT }
                : { duration: 0.24, ease: EASE_DRAWER },
            },
          };

          if (!mounted) return null;

          const target = container || document.body;
          const positionClass = container ? "absolute" : "fixed";

          return createPortal(
            <AnimatePresence>
              {isOpen && (
                <motion.div
                  key="drawer-backdrop"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1, transition: { duration: prefersReducedMotion ? 0.12 : 0.24, ease: EASE_OUT_QUINT } }}
                  exit={{ opacity: 0, transition: { duration: prefersReducedMotion ? 0.1 : 0.18, ease: EASE_OUT_QUINT } }}
                  style={{ willChange: "opacity" }}
                  className={cn(`${positionClass} inset-0 z-[2147483647] bg-black/45 dark:bg-black/68`)}
                  onClick={() => setIsOpen(false)}
                  aria-hidden="true"
                />
              )}
              {isOpen && (
                <motion.div
                  key="drawer-panel"
                  ref={contentRef}
                  variants={animationVariants}
                  initial="hidden"
                  animate="visible"
                  exit="exit"
                  role="dialog"
                  aria-modal="true"
                  tabIndex={-1}
                  style={{ willChange: "transform, opacity", contain: "layout paint style" }}
                  className={cn(drawerVariants({ placement, variant, color, size }).replace("fixed", positionClass), className)}
                  {...(props as React.ComponentProps<typeof motion.div>)}
                >
                  {children}
                </motion.div>
              )}
            </AnimatePresence>,
            target
          );
        }));
DrawerContent.displayName = "DrawerContent";

export const DrawerHeader = React.memo(React.forwardRef<
          HTMLDivElement,
          React.HTMLAttributes<HTMLDivElement>
        >(({ className, children, ...props }, ref) => {
          const { spacing } = useDrawer();
          return (
          <div
            ref={ref}
            className={cn("flex flex-col space-y-1.5", getSpacingClass(spacing, "header"), className)}
            {...props}
          >
            {children}
          </div>
          );
        }));
DrawerHeader.displayName = "DrawerHeader";

export const DrawerTitle = React.memo(React.forwardRef<
          HTMLHeadingElement,
          React.HTMLAttributes<HTMLHeadingElement>
        >(({ className, ...props }, ref) => (
          <h2
            ref={ref}
            className={cn(
              "text-lg font-semibold leading-none tracking-tight",
              className
            )}
            {...props}
          />
        )));
DrawerTitle.displayName = "DrawerTitle";

export const DrawerDescription = React.memo(React.forwardRef<
          HTMLParagraphElement,
          React.HTMLAttributes<HTMLParagraphElement>
        >(({ className, ...props }, ref) => (
          <p
            ref={ref}
            className={cn("text-sm text-muted-foreground", className)}
            {...props}
          />
        )));
DrawerDescription.displayName = "DrawerDescription";

export const DrawerBody = React.memo(React.forwardRef<
          HTMLDivElement,
          React.HTMLAttributes<HTMLDivElement>
        >(({ className, ...props }, ref) => {
          const { spacing } = useDrawer();
          return (
          <div
            ref={ref}
            className={cn("flex-1 overflow-y-auto", getSpacingClass(spacing, "body"), className)}
            {...props}
          />
          );
        }));
DrawerBody.displayName = "DrawerBody";

export const DrawerFooter = React.memo(React.forwardRef<
          HTMLDivElement,
          React.HTMLAttributes<HTMLDivElement>
        >(({ className, ...props }, ref) => {
          const { spacing } = useDrawer();
          return (
          <div
            ref={ref}
            className={cn("mt-auto flex flex-col gap-2", getSpacingClass(spacing, "footer"), className)}
            {...props}
          />
          );
        }));
DrawerFooter.displayName = "DrawerFooter";

export const DrawerClose = React.memo(React.forwardRef<
          HTMLButtonElement,
          React.ButtonHTMLAttributes<HTMLButtonElement> & { asChild?: boolean }
        >(({ className, asChild = false, ...props }, ref) => {
          const { setIsOpen } = useDrawer();

          if (asChild) {
            const Comp = Slot;
            return (
              <Comp
                ref={ref}
                onClick={(e: React.MouseEvent<HTMLButtonElement>) => {
                  setIsOpen(false);
                  props.onClick?.(e);
                }}
                {...props}
              />
            );
          }

          return (
            <motion.button
              whileTap={{ scale: 0.9 }}
              ref={ref}
              type="button"
              onClick={() => setIsOpen(false)}
              className={cn(
                "absolute right-4 top-4 rounded-full p-2 opacity-70 ring-offset-background transition-opacity hover:opacity-100 hover:bg-secondary focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:pointer-events-none",
                className
              )}
              {...(props as any)}
            >
              <X className="h-4 w-4" />
              <span className="sr-only">Close</span>
            </motion.button>
          );
        }));
DrawerClose.displayName = "DrawerClose";
