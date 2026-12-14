// Lets Node run the app's TypeScript directly, the way the bundler resolves it:
//   node --experimental-strip-types --import ./scripts/ts-resolve.mjs file.ts
// Maps the "@/..." alias to src/ and adds the extension that extensionless imports leave out.
import { existsSync } from "node:fs";
import { register } from "node:module";
import { fileURLToPath } from "node:url";
import { isMainThread } from "node:worker_threads";

// Loaded once with --import (main thread) to register itself; Node then loads it again on the hooks thread.
if (isMainThread) register(import.meta.url);

const SRC = new URL("../src/", import.meta.url);
const EXTS = [".ts", ".tsx", "/index.ts", "/index.tsx"];

export async function resolve(specifier, context, next) {
  const spec = specifier.startsWith("@/") ? new URL(specifier.slice(2), SRC).href : specifier;
  const isPath = /^(\.{1,2}\/|file:)/.test(spec);
  if (isPath && !/\.[cm]?[jt]sx?$/.test(spec)) {
    const base = new URL(spec, context.parentURL).href;
    const hit = EXTS.map((ext) => base + ext).find((u) => existsSync(fileURLToPath(u)));
    if (hit) return next(hit, context);
  }
  return next(spec, context);
}
