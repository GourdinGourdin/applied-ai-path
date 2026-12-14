import Link from "next/link";
import type { ReactNode } from "react";
import type { Level } from "@/data/types";

export const cn = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

type ButtonProps = {
  href?: string;
  external?: boolean;
  variant?: "primary" | "secondary" | "ghost" | "dark";
  size?: "sm" | "md" | "lg";
  className?: string;
  children: ReactNode;
  onClick?: () => void;
  type?: "button" | "submit";
  disabled?: boolean;
  "aria-label"?: string;
};

const btnBase =
  "inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition-colors disabled:opacity-50 disabled:pointer-events-none whitespace-nowrap";
const btnVariant = {
  primary: "bg-brand text-brand-ink hover:brightness-95 shadow-[inset_0_-2px_0_rgba(0,0,0,.12)]",
  secondary: "bg-surface text-fg border border-line hover:bg-surface-2",
  ghost: "text-fg hover:bg-surface-2",
  dark: "bg-fg text-bg hover:opacity-90",
};
const btnSize = { sm: "h-9 px-3 text-sm", md: "h-11 px-4 text-[15px]", lg: "h-13 px-6 text-base" };

/** Button or link styled as a button. Pass href for navigation; external opens in a new tab. */
export function Button({ href, external, variant = "primary", size = "md", className, children, ...rest }: ButtonProps) {
  const cls = cn(btnBase, btnVariant[variant], btnSize[size], className);
  if (href && external)
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={cls} aria-label={rest["aria-label"]}>
        {children}
      </a>
    );
  if (href)
    return (
      <Link href={href} className={cls} aria-label={rest["aria-label"]}>
        {children}
      </Link>
    );
  return (
    <button type={rest.type ?? "button"} className={cls} {...rest}>
      {children}
    </button>
  );
}

export function Card({ className, children, id }: { className?: string; children: ReactNode; id?: string }) {
  return (
    <div id={id} className={cn("rounded-2xl border border-line bg-surface", className)}>
      {children}
    </div>
  );
}

/** Horizontal progress bar. value is 0..1. */
export function ProgressBar({ value, color, className, height = 8 }: { value: number; color?: string; className?: string; height?: number }) {
  const v = Math.max(0, Math.min(1, value || 0));
  return (
    <div className={cn("w-full overflow-hidden rounded-full bg-surface-2", className)} style={{ height }} role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(v * 100)}>
      <div className="h-full rounded-full transition-[width] duration-500" style={{ width: `${v * 100}%`, background: color ?? "var(--fg)" }} />
    </div>
  );
}

/** Circular progress. value is 0..1; children render in the middle. */
export function ProgressRing({ value, size = 48, stroke = 5, color, children, className }: { value: number; size?: number; stroke?: number; color?: string; children?: ReactNode; className?: string }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const v = Math.max(0, Math.min(1, value || 0));
  return (
    <div className={cn("relative inline-grid place-items-center", className)} style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90" aria-hidden>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--surface-2)" strokeWidth={stroke} />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color ?? "var(--fg)"} strokeWidth={stroke} strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - v)} className="transition-[stroke-dashoffset] duration-500" />
      </svg>
      <div className="absolute inset-0 grid place-items-center text-xs font-semibold">{children}</div>
    </div>
  );
}

export function Pill({ children, tone = "neutral", className }: { children: ReactNode; tone?: "neutral" | "brand" | "ok" | "dark" | "outline"; className?: string }) {
  const tones = {
    neutral: "bg-surface-2 text-fg",
    brand: "bg-brand text-brand-ink",
    ok: "bg-ok/15 text-ok",
    dark: "bg-fg text-bg",
    outline: "border border-line text-muted",
  };
  return <span className={cn("inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[13px] font-medium whitespace-nowrap", tones[tone], className)}>{children}</span>;
}

/** Beginner / Intermediate / Advanced with a three-bar signal icon. */
export function LevelBadge({ level, className }: { level: Level; className?: string }) {
  const n = level === "Beginner" ? 1 : level === "Intermediate" ? 2 : 3;
  return (
    <span className={cn("inline-flex items-center gap-1.5 text-[13px] font-medium text-muted", className)}>
      <span className="flex items-end gap-[2px]" aria-hidden>
        {[1, 2, 3].map((i) => (
          <span key={i} className={cn("w-[3px] rounded-sm", i <= n ? "bg-fg" : "bg-line")} style={{ height: 4 + i * 3 }} />
        ))}
      </span>
      {level}
    </span>
  );
}

export function PageHeader({ kicker, title, subtitle, actions, children }: { kicker?: ReactNode; title: ReactNode; subtitle?: ReactNode; actions?: ReactNode; children?: ReactNode }) {
  return (
    <header className="mb-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0 max-w-3xl">
          {kicker && <div className="mb-2 text-sm font-medium text-muted">{kicker}</div>}
          <h1 className="text-3xl font-bold leading-tight tracking-tight sm:text-4xl">{title}</h1>
          {subtitle && <p className="mt-3 text-base text-muted sm:text-lg">{subtitle}</p>}
        </div>
        {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
      </div>
      {children}
    </header>
  );
}

export function SectionTitle({ title, subtitle, action, className }: { title: ReactNode; subtitle?: ReactNode; action?: ReactNode; className?: string }) {
  return (
    <div className={cn("mb-4 flex flex-wrap items-end justify-between gap-3", className)}>
      <div className="min-w-0">
        <h2 className="text-xl font-bold tracking-tight">{title}</h2>
        {subtitle && <p className="mt-1 text-sm text-muted">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

export function StatTile({ icon, label, value, sub, className }: { icon?: ReactNode; label: string; value: ReactNode; sub?: ReactNode; className?: string }) {
  return (
    <Card className={cn("p-4", className)}>
      <div className="flex items-center gap-2 text-sm text-muted">
        {icon}
        {label}
      </div>
      <div className="mt-1 text-2xl font-bold tracking-tight">{value}</div>
      {sub && <div className="mt-0.5 text-[13px] text-muted">{sub}</div>}
    </Card>
  );
}

/** Max-width page container used inside the app shell. */
export function Page({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 lg:px-10 lg:py-10", className)}>{children}</div>;
}
