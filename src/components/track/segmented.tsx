"use client";
import { useId, type CSSProperties } from "react";
import { cn } from "@/components/ui";

export interface SegmentedOption<T extends string> {
  value: T;
  label: string;
}

/** Segmented control built on native radio inputs, so arrow keys and screen readers work out of the box. */
export function Segmented<T extends string>({
  label,
  value,
  options,
  onChange,
  hideLabel,
  stretch,
  className,
}: {
  label: string;
  value: T;
  options: SegmentedOption<T>[];
  onChange: (v: T) => void;
  hideLabel?: boolean;
  /** Equal-width segments that fill the container. */
  stretch?: boolean;
  className?: string;
}) {
  const name = useId();
  return (
    <fieldset className={cn("min-w-0", className)}>
      <legend className={cn("mb-2 text-sm font-semibold", hideLabel && "sr-only")}>{label}</legend>
      <div
        className={cn(
          "gap-1 rounded-xl border border-line bg-surface-2 p-1",
          // Stretch: stacked on very narrow screens, equal columns from 420px.
          stretch ? "grid grid-cols-1 min-[420px]:grid-cols-[repeat(var(--seg-cols),minmax(0,1fr))]" : "inline-flex flex-wrap",
        )}
        style={stretch ? ({ "--seg-cols": options.length } as CSSProperties) : undefined}
      >
        {options.map((o) => (
          <label key={o.value} className="relative min-w-0 cursor-pointer">
            <input type="radio" name={name} value={o.value} checked={value === o.value} onChange={() => onChange(o.value)} className="peer sr-only" />
            <span
              className={cn(
                "flex min-h-11 items-center justify-center rounded-lg py-1.5 text-center text-sm leading-tight font-medium text-muted transition-colors",
                stretch ? "px-2" : "px-3",
                "hover:text-fg peer-checked:bg-surface peer-checked:font-semibold peer-checked:text-fg peer-checked:shadow-[0_1px_2px_rgba(0,0,0,.08),0_0_0_1px_var(--line)]",
                "peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-fg",
              )}
            >
              {o.label}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
