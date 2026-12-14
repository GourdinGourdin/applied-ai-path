import { cn } from "@/components/ui";

/** Placeholder block shown until the browser has loaded the learner's saved plan. */
export function Skel({ className, w, h = 16 }: { className?: string; w?: number | string; h?: number | string }) {
  return <span aria-hidden className={cn("inline-block animate-pulse rounded-md bg-surface-2 align-middle", className)} style={{ width: w ?? "100%", height: h }} />;
}
