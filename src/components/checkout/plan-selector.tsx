"use client";

import type { LucideIcon } from "lucide-react";
import { motion } from "framer-motion";
import { Check, Infinity as InfinityIcon, Layers } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatINR, formatUSD } from "./format";

export type PurchaseKind = "single" | "yearly";
export type DisplayCurrency = "INR" | "USD";

interface PlanOption {
  value: PurchaseKind;
  title: string;
  subtitle: string;
  price: number;
  usdPrice: number;
  cadence: string;
  badge?: string;
  icon: LucideIcon;
  features: string[];
}

export function PlanSelector({
  selected,
  onSelect,
  single,
  singleUsd = 0,
  yearly,
  yearlyUsd = 0,
  displayCurrency = "INR",
  componentTitle,
  premiumCount,
  disabled = false,
}: {
  selected: PurchaseKind;
  onSelect: (kind: PurchaseKind) => void;
  single: number;
  singleUsd?: number;
  yearly: number;
  yearlyUsd?: number;
  displayCurrency?: DisplayCurrency;
  componentTitle: string;
  premiumCount: number;
  disabled?: boolean;
}) {
  const options: PlanOption[] = [];

  if (single > 0) {
    options.push({
      value: "single",
      title: "Individual component",
      subtitle: `One source delivery for ${componentTitle}.`,
      price: single,
      usdPrice: singleUsd,
      cadence: "One-time · Permanent license",
      icon: InfinityIcon,
      features: [
        `Editable source code for ${componentTitle}`,
        "Use in personal and client projects",
        "No renewal or recurring billing",
      ],
    });
  }

  if (yearly > 0) {
    options.push({
      value: "yearly",
      title: "Yearly premium access",
      subtitle: `Access all ${premiumCount} active premium components for one full year.`,
      price: yearly,
      usdPrice: yearlyUsd,
      cadence: "One-time · 12 months access",
      badge: "Full catalog",
      icon: Layers,
      features: [
        `All ${premiumCount} active premium components included`,
        "View & download source across your library",
        "One-time payment — does not auto-renew",
      ],
    });
  }

  return (
    <fieldset disabled={disabled} className="space-y-3 min-w-0">
      <div className="flex items-center justify-between gap-4">
        <legend className="text-sm font-medium text-foreground">
          Select access option
        </legend>
        <span className="font-mono-label text-[11px] uppercase tracking-wider text-muted-foreground">
          One-time payment
        </span>
      </div>

      <div className="grid grid-cols-1 gap-3">
        {options.map((option) => {
          const isSelected = selected === option.value;
          const Icon = option.icon;

          return (
            <label
              key={option.value}
              className={cn(
                "group relative flex flex-col gap-4 rounded-[12px] border p-5 sm:p-6 transition-colors duration-200 cursor-pointer select-none",
                isSelected
                  ? "border-foreground/80 bg-muted/40 dark:bg-muted/30"
                  : "border-border/80 bg-card/50 hover:border-foreground/30 hover:bg-muted/20",
                disabled && "opacity-60 cursor-not-allowed pointer-events-none"
              )}
            >
              {/* Animated selection ring using Framer Motion layoutId */}
              {isSelected && (
                <motion.span
                  layoutId="checkout-plan-ring"
                  transition={{
                    type: "spring",
                    stiffness: 420,
                    damping: 36,
                    mass: 0.7,
                  }}
                  aria-hidden="true"
                  className="pointer-events-none absolute -inset-px rounded-[12px] ring-1 ring-primary/40"
                />
              )}

              <input
                type="radio"
                name="checkout-access-plan"
                value={option.value}
                checked={isSelected}
                onChange={() => onSelect(option.value)}
                disabled={disabled}
                className="sr-only"
              />

              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-3.5 min-w-0">
                  {/* Accessible custom radio indicator */}
                  <span
                    aria-hidden="true"
                    className={cn(
                      "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-colors duration-150",
                      isSelected
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border bg-background group-hover:border-foreground/40"
                    )}
                  >
                    <motion.span
                      initial={false}
                      animate={{
                        scale: isSelected ? 1 : 0,
                        opacity: isSelected ? 1 : 0,
                      }}
                      transition={{ duration: 0.16, ease: "easeOut" }}
                    >
                      <Check className="h-3 w-3 stroke-[3]" />
                    </motion.span>
                  </span>

                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <Icon className="h-4 w-4 text-muted-foreground shrink-0" />
                      <span className="text-[15px] font-semibold tracking-tight text-foreground">
                        {option.title}
                      </span>
                      {option.badge && (
                        <span className="inline-flex items-center rounded-full border border-primary/25 bg-primary/10 px-2 py-0.5 font-mono-label text-[10px] font-medium uppercase tracking-wider text-primary">
                          {option.badge}
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      {option.subtitle}
                    </p>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  {displayCurrency === "USD" ? (
                    <>
                      <div className="font-display text-xl sm:text-2xl font-semibold tracking-tight tabular-nums text-foreground">
                        {option.usdPrice > 0 ? formatUSD(option.usdPrice) : "Unavailable"}
                      </div>
                      <div className="mt-0.5 font-mono text-[10px] uppercase tracking-wider text-muted-foreground whitespace-nowrap tabular-nums">
                        USD
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="font-display text-xl sm:text-2xl font-semibold tracking-tight tabular-nums text-foreground">
                        {formatINR(option.price)}
                      </div>
                      <div className="mt-0.5 font-mono text-[10px] uppercase tracking-wider text-muted-foreground whitespace-nowrap tabular-nums">
                        INR
                      </div>
                    </>
                  )}
                </div>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pt-3 border-t border-border/50">
                <ul className="space-y-1.5 text-xs text-muted-foreground">
                  {option.features.map((feature) => (
                    <li key={feature} className="flex items-center gap-2">
                      <Check
                        className={cn(
                          "h-3.5 w-3.5 shrink-0 transition-colors",
                          isSelected ? "text-primary" : "text-muted-foreground/70"
                        )}
                      />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
                <span className="font-mono text-[11px] text-muted-foreground shrink-0">
                  {option.cadence}
                </span>
              </div>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
