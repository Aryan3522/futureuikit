"use client";

import type { ReactNode } from "react";

interface ChoiceProps<T extends string> {
  label: string;
  values: readonly T[];
  active?: string;
  onChange: (value: T) => void;
  swatch?: (value: T) => ReactNode;
}

export function PreviewChoice<T extends string>({ label, values, active, onChange, swatch }: ChoiceProps<T>) {
  return (
    <div className="grid w-full items-center gap-2 sm:grid-cols-[8rem_1fr]">
      <span>{label}</span>
      <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label={label}>
        {values.map(value => (
          <button key={value} type="button" aria-pressed={active === value} onClick={() => onChange(value)}>
            {swatch?.(value)}
            {value}
          </button>
        ))}
      </div>
    </div>
  );
}
