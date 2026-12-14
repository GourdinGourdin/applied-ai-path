"use client";
import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { ArrowRight, Menu, X } from "lucide-react";
import { Logo, ThemeToggle } from "@/components/app-shell";
import { Button } from "@/components/ui";

const links = [
  { href: "/courses", label: "Courses" },
  { href: "/track", label: "Career track" },
  { href: "/practice", label: "Practice" },
  { href: "/projects", label: "Projects" },
  { href: "/resources", label: "Resources" },
];

/** Public site header: surface bar with logo, links, theme switch and the two calls to action. */
export function LandingHeader() {
  const [open, setOpen] = useState(false);
  const menuId = useId();
  const toggleRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      // Focus may be on a link inside the menu, which is about to be hidden.
      toggleRef.current?.focus();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-surface">
      <div className="mx-auto flex h-16 max-w-[1180px] items-center gap-2 px-4 sm:px-6 lg:px-10">
        <Logo />
        <nav aria-label="Main" className="ml-6 hidden items-center gap-0.5 lg:flex">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className="inline-flex h-10 items-center rounded-md px-3 text-[15px] font-semibold text-fg transition-colors hover:bg-surface-2">
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
          <ThemeToggle />
          <span className="hidden md:contents">
            <Button href="/courses" variant="secondary" size="sm">
              Browse courses
            </Button>
          </span>
          <span className="hidden sm:contents">
            <Button href="/dashboard" size="sm">
              Start learning <ArrowRight size={16} aria-hidden />
            </Button>
          </span>
          <button
            ref={toggleRef}
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-controls={menuId}
            aria-label={open ? "Close menu" : "Open menu"}
            className="grid size-10 place-items-center rounded-md text-fg hover:bg-surface-2 lg:hidden"
          >
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>
      <div id={menuId} hidden={!open} className="border-t border-line bg-surface lg:hidden">
        <nav aria-label="Main menu" className="mx-auto flex max-w-[1180px] flex-col px-4 py-3 sm:px-6">
          {links.map((l) => (
            <Link key={l.href} href={l.href} onClick={() => setOpen(false)} className="flex h-11 items-center rounded-md px-3 text-base font-semibold hover:bg-surface-2">
              {l.label}
            </Link>
          ))}
          <div className="mt-3 grid gap-2 border-t border-line pt-3 md:hidden">
            <Button href="/courses" variant="secondary">
              Browse courses
            </Button>
            <span className="contents sm:hidden">
              <Button href="/dashboard">
                Start learning <ArrowRight size={16} aria-hidden />
              </Button>
            </span>
          </div>
        </nav>
      </div>
    </header>
  );
}
