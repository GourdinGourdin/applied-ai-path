"use client";
import Link from "next/link";
import { useEffect, useId, useState } from "react";
import { ArrowRight, Menu, X } from "lucide-react";
import { Logo, ThemeToggle } from "@/components/app-shell";
import { Button } from "@/components/ui";

const links = [
  { href: "/courses", label: "Courses" },
  { href: "/track", label: "Career track" },
  { href: "/practice", label: "Practice" },
  { href: "/resources", label: "Resources" },
];

/** Public site header: logo, primary links, theme switch and the main call to action. */
export function LandingHeader() {
  const [open, setOpen] = useState(false);
  const menuId = useId();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-surface/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-2 px-4 sm:px-6 lg:px-8">
        <Logo />
        <nav aria-label="Main" className="ml-8 hidden items-center gap-1 md:flex">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className="inline-flex h-10 items-center rounded-lg px-3 text-[15px] font-medium text-muted transition-colors hover:bg-surface-2 hover:text-fg">
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-1 sm:gap-2">
          <ThemeToggle />
          <div className="hidden sm:block">
            <Button href="/dashboard">
              Start learning <ArrowRight size={16} />
            </Button>
          </div>
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-controls={menuId}
            aria-label={open ? "Close menu" : "Open menu"}
            className="grid size-11 place-items-center rounded-xl text-fg hover:bg-surface-2 md:hidden"
          >
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>
      <div id={menuId} hidden={!open} className="border-t border-line bg-surface md:hidden">
        <nav aria-label="Main menu" className="mx-auto flex max-w-6xl flex-col px-4 py-3 sm:px-6">
          {links.map((l) => (
            <Link key={l.href} href={l.href} onClick={() => setOpen(false)} className="flex h-12 items-center rounded-xl px-3 text-base font-medium hover:bg-surface-2">
              {l.label}
            </Link>
          ))}
          <Button href="/dashboard" size="lg" className="mt-2 w-full sm:hidden">
            Start learning <ArrowRight size={16} />
          </Button>
        </nav>
      </div>
    </header>
  );
}
