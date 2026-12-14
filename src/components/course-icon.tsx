import { Bot, Brain, Briefcase, Code, Compass, FlaskConical, Library, Network, Plug, Rocket, SlidersHorizontal, type LucideIcon } from "lucide-react";
import type { Course, IconKey } from "@/data/types";
import { cn } from "./ui";

export const iconMap: Record<IconKey, LucideIcon> = {
  compass: Compass,
  code: Code,
  brain: Brain,
  plug: Plug,
  flask: FlaskConical,
  library: Library,
  bot: Bot,
  rocket: Rocket,
  sliders: SlidersHorizontal,
  network: Network,
  briefcase: Briefcase,
};

/** Coloured rounded tile with the course's icon. */
export function CourseIcon({ course, size = 44, className }: { course: Course; size?: number; className?: string }) {
  const Icon = iconMap[course.icon];
  return (
    <span className={cn("inline-grid shrink-0 place-items-center rounded-[28%] text-white", className)} style={{ width: size, height: size, background: course.color }} aria-hidden>
      <Icon size={Math.round(size * 0.5)} strokeWidth={2.2} />
    </span>
  );
}
