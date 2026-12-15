"use client";
import { Fragment, type ReactNode } from "react";
import { KeyRound, Lightbulb } from "lucide-react";
import type { Block } from "@/data/lessons/types";
import { cn } from "@/components/ui";

/** Inline `code` and **bold**. */
export function Inline({ text }: { text: string }) {
  const out: ReactNode[] = [];
  const re = /(`[^`]+`|\*\*[^*]+\*\*)/g;
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index));
    const t = m[0];
    out.push(
      t.startsWith("`") ? (
        <code key={m.index} className="rounded-sm bg-surface-3 px-1 py-px font-mono text-[0.9em]">
          {t.slice(1, -1)}
        </code>
      ) : (
        <strong key={m.index} className="font-bold">
          {t.slice(2, -2)}
        </strong>
      ),
    );
    last = m.index + t.length;
  }
  if (last < text.length) out.push(text.slice(last));
  return <>{out.map((x, i) => (typeof x === "string" ? <Fragment key={`t${i}`}>{x}</Fragment> : x))}</>;
}

/** The text the narrator reads for a block, or null for blocks it skips (code). */
export function blockSpeech(b: Block): string | null {
  if ("p" in b) return b.p;
  if ("h" in b) return b.h;
  if ("ul" in b) return b.ul.join(". ");
  if ("ol" in b) return b.ol.map((x, i) => `${i + 1}. ${x}`).join(" ");
  if ("tip" in b) return `Tip. ${b.tip}`;
  if ("key" in b) return `Key takeaway. ${b.key}`;
  return null;
}

/** Lesson body. `reading` is the block the narrator is on; clicking a block can start reading there. */
export function Blocks({ body, reading, onReadFrom }: { body: Block[]; reading: number; onReadFrom?: (i: number) => void }) {
  return (
    <div className="space-y-4 text-[16.5px] leading-[1.7]">
      {body.map((b, i) => {
        const on = reading === i;
        const ring = cn("-mx-3 rounded-md px-3 transition-colors", on && "bg-accent-soft");
        const read = onReadFrom && blockSpeech(b) !== null ? () => onReadFrom(i) : undefined;
        const k = `${i}`;
        if ("p" in b)
          return (
            <p key={k} className={ring} onDoubleClick={read}>
              <Inline text={b.p} />
            </p>
          );
        if ("h" in b)
          return (
            <h3 key={k} className={cn(ring, "pt-2 text-lg font-bold tracking-tight")}>
              <Inline text={b.h} />
            </h3>
          );
        if ("ul" in b || "ol" in b) {
          const items = "ul" in b ? b.ul : b.ol;
          const List = "ul" in b ? "ul" : "ol";
          return (
            <List key={k} className={cn(ring, "space-y-1.5 py-0.5 pl-6", "ul" in b ? "list-disc" : "list-decimal")}>
              {items.map((x, j) => (
                <li key={j} className="pl-1 marker:text-muted">
                  <Inline text={x} />
                </li>
              ))}
            </List>
          );
        }
        if ("code" in b)
          return (
            <pre key={k} className="overflow-x-auto rounded-lg bg-ink p-4 text-[13.5px] leading-relaxed text-ink-fg">
              <code className="font-mono">{b.code}</code>
            </pre>
          );
        if ("tip" in b)
          return (
            <div key={k} className={cn("flex gap-3 rounded-lg border border-line bg-surface-2 p-4 text-[15.5px]", on && "border-accent bg-accent-soft")}>
              <Lightbulb size={18} aria-hidden className="mt-1 shrink-0 text-accent-text" />
              <p>
                <span className="font-bold">Tip. </span>
                <Inline text={b.tip} />
              </p>
            </div>
          );
        return (
          <div key={k} className={cn("flex gap-3 rounded-lg border-l-4 border-accent bg-surface-2 p-4 text-[15.5px]", on && "bg-accent-soft")}>
            <KeyRound size={18} aria-hidden className="mt-1 shrink-0 text-accent-text" />
            <p>
              <span className="font-bold">Key takeaway. </span>
              <Inline text={b.key} />
            </p>
          </div>
        );
      })}
    </div>
  );
}
