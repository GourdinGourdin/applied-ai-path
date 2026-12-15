import Link from "next/link";
import type { ReactNode } from "react";
import type { Level } from "@/data/types";

/*
 * Design system primitives. Rules (keep pages consistent):
 * - Radius: controls rounded-md (6px), cards rounded-lg (8px), page banners rounded-xl (12px). Nothing rounder.
 * - Depth: 1px borders (border-line) + shadow-card. No glows, no gradients, no blur.
 * - Colour: cream/navy surfaces, ink (navy) for structure, accent (blue) ONLY for primary actions,
 *   progress and the single most important highlight on a screen. Course colours only on CourseIcon and small marks.
 * - Type: eyebrow (uppercase micro-label) above titles; titles font-bold tracking-tight; body text-[15px].
 */

export const cn = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

type ButtonProps = {
  href?: string;
  external?: boolean;
  /** primary = blue CTA · secondary = outlined · ghost = text · dark = ink fill · inverse = on ink banners */
  variant?: "primary" | "secondary" | "ghost" | "dark" | "inverse";
  size?: "sm" | "md" | "lg";
  className?: string;
  children: ReactNode;
  onClick?: () => void;
  type?: "button" | "submit";
  disabled?: boolean;
  "aria-label"?: string;
};

const btnBase =
  "inline-flex items-center justify-center gap-2 rounded-md font-semibold transition-colors disabled:opacity-50 disabled:pointer-events-none whitespace-nowrap select-none";
const btnVariant = {
  primary: "bg-accent text-accent-ink hover:bg-accent-hover",
  secondary: "border-2 border-fg bg-transparent text-fg hover:bg-fg/5",
  ghost: "text-fg hover:bg-surface-2",
  dark: "bg-ink text-ink-fg hover:bg-ink-2",
  inverse: "bg-ink-2 text-ink-fg ring-1 ring-inset ring-white/10 hover:bg-ink-3",
};
const btnSize = { sm: "h-9 px-3.5 text-sm", md: "h-11 px-5 text-[15px]", lg: "h-12 px-6 text-base" };

/**
 * Button or link styled as a button. Pass href for navigation; external opens in a new tab.
 * Its base class is inline-flex, so a `hidden` className loses: to hide it responsively, wrap it in
 * <span className="hidden md:contents">.
 */
export function Button({ href, external, variant = "primary", size = "md", className, children, ...rest }: ButtonProps) {
  const cls = cn(btnBase, btnVariant[variant], btnSize[size], className);
  // A link can't be disabled, so a disabled one loses its href: no longer focusable or clickable.
  if (href && rest.disabled)
    return (
      <a role="link" aria-disabled="true" className={cn(cls, "pointer-events-none opacity-50")} aria-label={rest["aria-label"]}>
        {children}
      </a>
    );
  if (href && external)
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" onClick={rest.onClick} className={cls} aria-label={rest["aria-label"]}>
        {children}
        <span className="sr-only"> (opens in a new tab)</span>
      </a>
    );
  // Same-page anchors stay native: next/link ignores a click on the hash that is already in the URL.
  if (href?.startsWith("#"))
    return (
      <a href={href} onClick={rest.onClick} className={cls} aria-label={rest["aria-label"]}>
        {children}
      </a>
    );
  if (href)
    return (
      <Link href={href} onClick={rest.onClick} className={cls} aria-label={rest["aria-label"]}>
        {children}
      </Link>
    );
  return (
    <button type={rest.type ?? "button"} className={cls} {...rest}>
      {children}
    </button>
  );
}

/** White-paper (light) / navy (dark) card with a 1px border. */
export function Card({ className, children, id }: { className?: string; children: ReactNode; id?: string }) {
  return (
    <div id={id} className={cn("rounded-lg border border-line bg-surface shadow-card", className)}>
      {children}
    </div>
  );
}

/** Uppercase micro-label shown above titles, e.g. COURSE · CAREER TRACK · PRACTICE. */
export function Eyebrow({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("eyebrow", className)}>{children}</div>;
}

/** Horizontal progress bar. value is 0..1. Defaults to the accent colour. label is its screen-reader name, e.g. "Course progress". */
export function ProgressBar({ value, color, className, height = 8, track, label = "Progress" }: { value: number; color?: string; className?: string; height?: number; track?: string; label?: string }) {
  const v = Math.max(0, Math.min(1, value || 0));
  return (
    <div
      className={cn("w-full overflow-hidden rounded-full", className)}
      style={{ height, background: track ?? "var(--surface-3)" }}
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(v * 100)}
    >
      <div className="h-full rounded-full transition-[width] duration-500" style={{ width: `${v * 100}%`, background: color ?? "var(--accent)" }} />
    </div>
  );
}

/**
 * Circular progress. value is 0..1; children render in the middle and stay readable.
 * Without a label the ring is decorative (the children carry the value); with one it is a named progressbar.
 */
export function ProgressRing({ value, size = 48, stroke = 5, color, track, children, className, label }: { value: number; size?: number; stroke?: number; color?: string; track?: string; children?: ReactNode; className?: string; label?: string }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const v = Math.max(0, Math.min(1, value || 0));
  return (
    <div className={cn("relative inline-grid place-items-center", className)} style={{ width: size, height: size }}>
      <svg
        width={size}
        height={size}
        className="-rotate-90"
        role={label ? "progressbar" : undefined}
        aria-label={label}
        aria-valuemin={label ? 0 : undefined}
        aria-valuemax={label ? 100 : undefined}
        aria-valuenow={label ? Math.round(v * 100) : undefined}
        aria-hidden={label ? undefined : true}
      >
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={track ?? "var(--surface-3)"} strokeWidth={stroke} />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color ?? "var(--accent)"} strokeWidth={stroke} strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - v)} className="transition-[stroke-dashoffset] duration-500" />
      </svg>
      <div className="absolute inset-0 grid place-items-center text-xs font-semibold">{children}</div>
    </div>
  );
}

/** Small status/metadata tag. Square-ish (rounded-md), not a bubble. */
export function Pill({ children, tone = "neutral", className }: { children: ReactNode; tone?: "neutral" | "accent" | "brand" | "ok" | "dark" | "outline" | "warn"; className?: string }) {
  const tones = {
    neutral: "bg-surface-2 text-fg",
    accent: "bg-accent-soft text-accent-text",
    brand: "bg-accent-soft text-accent-text",
    ok: "bg-ok-soft text-ok",
    warn: "bg-warn/15 text-warn",
    dark: "bg-ink text-ink-fg",
    outline: "border border-line-strong text-muted",
  };
  return <span className={cn("inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[13px] font-semibold whitespace-nowrap", tones[tone], className)}>{children}</span>;
}

/** Filter chip (toggle button). Active = ink fill, like a selected tab. */
export function Chip({ active, onClick, children, count, className, "aria-label": ariaLabel }: { active?: boolean; onClick?: () => void; children: ReactNode; count?: number; className?: string; "aria-label"?: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      aria-label={ariaLabel}
      className={cn(
        "inline-flex h-10 items-center gap-2 rounded-md px-3.5 text-[15px] font-semibold transition-colors",
        active ? "bg-ink text-ink-fg" : "bg-surface-2 text-fg hover:bg-surface-3",
        className,
      )}
    >
      {children}
      {count !== undefined && <span className={cn("text-[13px] tabular-nums", active ? "text-ink-muted" : "text-muted")}>{count}</span>}
    </button>
  );
}

/** Beginner / Intermediate / Advanced with a three-bar signal icon. */
export function LevelBadge({ level, className, onInk }: { level: Level; className?: string; onInk?: boolean }) {
  const n = level === "Beginner" ? 1 : level === "Intermediate" ? 2 : 3;
  return (
    <span className={cn("inline-flex items-center gap-2 text-[15px] font-medium", onInk ? "text-ink-fg" : "text-fg", className)}>
      <span className="flex items-end gap-[2px]" aria-hidden>
        {[1, 2, 3].map((i) => (
          <span key={i} className="w-[4px] rounded-[1px]" style={{ height: 5 + i * 4, background: i <= n ? "var(--ok)" : onInk ? "rgba(255,255,255,.2)" : "var(--line-strong)" }} />
        ))}
      </span>
      {level}
    </span>
  );
}

/**
 * Ink banner at the top of a page (like a platform's section hero).
 * tag = small highlighted badge next to the title; art = decorative illustration on the right (hidden on mobile).
 */
export function PageHero({ eyebrow, title, tag, children, actions, art, className }: { eyebrow?: ReactNode; title: ReactNode; tag?: ReactNode; children?: ReactNode; actions?: ReactNode; art?: ReactNode; className?: string }) {
  return (
    <section className={cn("ink-lines relative mb-8 overflow-hidden rounded-xl bg-ink px-6 py-8 text-ink-fg sm:px-10 sm:py-10", className)}>
      <div className="relative flex items-center gap-8">
        <div className="min-w-0 flex-1">
          {eyebrow && <div className="eyebrow mb-3 !text-ink-muted">{eyebrow}</div>}
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-[28px] font-bold leading-tight tracking-tight sm:text-4xl">{title}</h1>
            {tag && <span className="inline-flex items-center gap-1.5 rounded-md bg-accent px-2 py-1 text-[13px] font-bold text-accent-ink">{tag}</span>}
          </div>
          {children && <div className="mt-3 max-w-2xl text-base leading-relaxed text-ink-fg/85 sm:text-lg">{children}</div>}
          {actions && <div className="mt-6 flex flex-wrap gap-3">{actions}</div>}
        </div>
        {art && <div className="hidden shrink-0 md:block" aria-hidden>{art}</div>}
      </div>
    </section>
  );
}

/** Section heading with optional icon and right-aligned action ("See all"). */
export function SectionTitle({ title, subtitle, action, icon, className }: { title: ReactNode; subtitle?: ReactNode; action?: ReactNode; icon?: ReactNode; className?: string }) {
  return (
    <div className={cn("mb-4 flex flex-wrap items-end justify-between gap-3", className)}>
      <div className="min-w-0">
        <h2 className="flex items-center gap-2 text-[22px] font-bold tracking-tight">
          {icon}
          {title}
        </h2>
        {subtitle && <p className="mt-1 text-[15px] text-muted">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

/** Text link styled like platform "See all" links. */
export function TextLink({ href, children, className, external }: { href: string; children: ReactNode; className?: string; external?: boolean }) {
  const cls = cn("inline-flex items-center gap-1 text-[15px] font-semibold text-link hover:underline underline-offset-4", className);
  return external ? (
    <a href={href} target="_blank" rel="noopener noreferrer" className={cls}>
      {children}
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  ) : (
    <Link href={href} className={cls}>
      {children}
    </Link>
  );
}

export function StatTile({ icon, label, value, sub, className }: { icon?: ReactNode; label: string; value: ReactNode; sub?: ReactNode; className?: string }) {
  return (
    <Card className={cn("p-4", className)}>
      <div className="flex items-center gap-2 text-sm font-medium text-muted">
        {icon}
        {label}
      </div>
      <div className="mt-1.5 text-[26px] font-bold leading-none tracking-tight tabular-nums">{value}</div>
      {sub && <div className="mt-1.5 text-[13px] text-muted">{sub}</div>}
    </Card>
  );
}

/** Max-width page container used inside the app shell. */
export function Page({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("mx-auto w-full max-w-[1180px] px-4 py-6 sm:px-6 lg:px-10 lg:py-8", className)}>{children}</div>;
}
