/**
 * Reads a public GitHub repository straight from the browser: no server, no token.
 * One check costs 3-4 API calls (GitHub allows 60 an hour per IP address); file contents come from
 * raw.githubusercontent.com, which doesn't count toward that limit.
 */
export interface RepoRef {
  owner: string;
  repo: string;
  branch?: string;
  /** Only look inside this folder ("apps/docparse"), for learners who keep every project in one repo. */
  dir?: string;
}
export interface RepoFile {
  path: string;
  text: string;
}
export interface WorkflowRun {
  name: string;
  path: string;
  event: string;
  conclusion: string | null;
  url: string;
}
export interface RepoSnapshot {
  owner: string;
  repo: string;
  sha: string;
  dir: string;
  homepage: string;
  /** every path in scope, including files too big or too many to read */
  paths: string[];
  files: RepoFile[];
  /** newest first, finished runs on the default branch */
  runs: WorkflowRun[];
  /** some files were left out because the repo is large */
  partial: boolean;
}

export class RepoError extends Error {}

const NAME = /^[A-Za-z0-9._-]+$/;

/** Accepts "owner/repo", a repo URL, or a folder URL like https://github.com/me/mono/tree/main/docparse. */
export function parseRepo(input: string): RepoRef | null {
  const raw = input.trim().replace(/^(https?:\/\/)?(www\.)?github\.com\//i, "").replace(/[?#].*$/, "").replace(/\/+$/, "");
  if (/^[a-z]+:\/\//i.test(raw)) return null;
  const [owner, name, kind, branch, ...rest] = raw.split("/");
  const repo = name?.replace(/\.git$/, "");
  if (!owner || !repo || !NAME.test(owner) || !NAME.test(repo) || /^\.+$/.test(repo)) return null;
  if (kind === undefined) return { owner, repo };
  if (kind !== "tree" || !branch) return { owner, repo };
  let dir = rest.join("/");
  try {
    dir = decodeURIComponent(dir);
  } catch {
    return null;
  }
  return { owner, repo, branch, dir: dir || undefined };
}

const SKIP = /(^|\/)(node_modules|\.venv|venv|env|site-packages|__pycache__|dist|build|out|\.next|vendor|third_party|coverage|htmlcov|\.git)\//;
const LOCK = /(^|\/)(package-lock\.json|yarn\.lock|pnpm-lock\.yaml|uv\.lock|poetry\.lock|Cargo\.lock|go\.sum)$/;
export const isWorkflow = (p: string) => /(^|\/)\.github\/workflows\/[^/]+\.ya?ml$/.test(p);
export const isCompose = (p: string) => /(^|\/)(docker-)?compose[^/]*\.ya?ml$/.test(p);
export const isDockerfile = (p: string) => /(^|\/)([^/]+\.)?Dockerfile(\.[^/]+)?$/.test(p);
export const isDoc = (p: string) => /\.(mdx?|rst|txt|mermaid|mmd)$/i.test(p) && !/requirements[^/]*\.txt$/.test(p);
export const isNotebook = (p: string) => p.endsWith(".ipynb");
export const isCode = (p: string) => /\.(py|tsx?|jsx?|mjs|cjs|go|rs|java|kt|rb|cs|php|swift|sql|sh)$/i.test(p) || isNotebook(p);
export const isConfig = (p: string) => /\.(toml|cfg|ini|ya?ml)$/i.test(p) || /(^|\/)(Makefile|Justfile|Procfile|Modelfile|package\.json|\.coveragerc|requirements[^/]*\.txt|(jest|vitest)\.config\.[a-z]+)$/.test(p) || isDockerfile(p);
export const isData = (p: string) => /\.(jsonl|ndjson|csv|tsv|json)$/i.test(p) && !LOCK.test(p) && !/(^|\/)(package|tsconfig[^/]*|\.[^/]+)\.json$/.test(p);
const EVALISH = /(eval|golden|case|label|dataset|data|task|question|result|report|test)/i;

const MAX_FILES = 220;
const MAX_BYTES = 400_000;
const MAX_DATA_BYTES = 2_000_000;

/** Lower sorts first: the files that matter most for the checks are read before the cap bites. */
function priority(p: string) {
  const depth = p.split("/").length;
  if (/(^|\/)readme\.[a-z]+$/i.test(p)) return depth;
  if (isWorkflow(p) || isCompose(p) || isDockerfile(p)) return 10 + depth;
  if (isDoc(p)) return 30 + depth;
  if (isConfig(p)) return 40 + depth;
  if (isData(p)) return 60 + depth;
  return 50 + depth;
}

const api = "https://api.github.com";

async function getJson<T>(url: string, missing: string): Promise<T> {
  let res: Response;
  try {
    res = await fetch(url, { headers: { Accept: "application/vnd.github+json" } });
  } catch {
    throw new RepoError("Couldn't reach GitHub. Check your connection, then try again.");
  }
  if (res.ok) return (await res.json()) as T;
  if (res.status === 403 || res.status === 429) {
    const reset = Number(res.headers.get("x-ratelimit-reset")) * 1000;
    const mins = reset > Date.now() ? Math.ceil((reset - Date.now()) / 60_000) : 0;
    throw new RepoError(`GitHub's free hourly limit is used up.${mins ? ` Try again in ${mins} min.` : " Try again later."}`);
  }
  if (res.status === 404) throw new RepoError(missing);
  if (res.status === 409) throw new RepoError("This repository is empty. Push some code first.");
  throw new RepoError(`GitHub answered with an error (${res.status}). Try again in a moment.`);
}

const encodePath = (p: string) => p.split("/").map(encodeURIComponent).join("/");
export const rawUrl = (owner: string, repo: string, ref: string, path: string) => `https://raw.githubusercontent.com/${owner}/${repo}/${ref}/${encodePath(path)}`;

/** Notebooks become plain text: code cells as they are, text cells as "# " free markdown, plus text outputs. */
function notebookText(json: string) {
  try {
    const nb = JSON.parse(json) as { cells?: { source?: string | string[]; outputs?: { text?: string | string[] }[] }[] };
    const join = (x?: string | string[]) => (Array.isArray(x) ? x.join("") : (x ?? ""));
    return (nb.cells ?? []).map((c) => [join(c.source), ...(c.outputs ?? []).map((o) => join(o.text))].join("\n")).join("\n\n");
  } catch {
    return "";
  }
}

async function pool<T, R>(items: T[], size: number, fn: (x: T) => Promise<R>): Promise<R[]> {
  const out: R[] = new Array(items.length);
  let i = 0;
  await Promise.all(
    Array.from({ length: Math.min(size, items.length) }, async () => {
      while (i < items.length) {
        const k = i++;
        out[k] = await fn(items[k]);
      }
    }),
  );
  return out;
}

export async function readRepo(ref: RepoRef): Promise<RepoSnapshot> {
  const base = `${api}/repos/${ref.owner}/${ref.repo}`;
  const meta = await getJson<{ default_branch: string; homepage: string | null; fork: boolean; name: string; owner: { login: string } }>(
    base,
    "GitHub can't find that repository. Check the link, and make sure the repository is public.",
  );
  if (meta.fork) throw new RepoError("This repository is a fork. Link the one you built yourself.");
  const branch = ref.branch ?? meta.default_branch;
  const [commit, runsRes] = await Promise.all([
    getJson<{ sha: string }>(`${base}/commits/${encodeURIComponent(branch)}`, `GitHub can't find the branch “${branch}”.`),
    getJson<{ workflow_runs?: { name: string; path: string; event: string; conclusion: string | null; html_url: string }[] }>(
      `${base}/actions/runs?branch=${encodeURIComponent(branch)}&status=completed&per_page=100`,
      "",
    ).catch((e) => {
      if (e instanceof RepoError && /limit/.test(e.message)) throw e;
      return { workflow_runs: [] };
    }),
  ]);
  const tree = await getJson<{ tree: { path: string; type: string; size?: number }[]; truncated: boolean }>(`${base}/git/trees/${commit.sha}?recursive=1`, "GitHub couldn't list the files.");

  const dir = ref.dir ? `${ref.dir}/` : "";
  const inScope = tree.tree.filter((f) => f.type === "blob" && !SKIP.test(f.path) && (f.path.startsWith(dir) || isWorkflow(f.path)));
  if (dir && !inScope.some((f) => f.path.startsWith(dir))) throw new RepoError(`There's no folder “${ref.dir}” on the branch “${branch}”.`);

  const readable = inScope
    .filter((f) => {
      const size = f.size ?? 0;
      if (LOCK.test(f.path)) return false;
      if (isData(f.path) && !isConfig(f.path)) return EVALISH.test(f.path) && size <= MAX_DATA_BYTES;
      return (isDoc(f.path) || isCode(f.path) || isConfig(f.path)) && size <= (isNotebook(f.path) ? MAX_DATA_BYTES : MAX_BYTES);
    })
    .sort((a, b) => priority(a.path) - priority(b.path));
  const picked = readable.slice(0, MAX_FILES);
  let failed = 0;
  const files = await pool(picked, 12, async (f): Promise<RepoFile> => {
    try {
      const res = await fetch(rawUrl(ref.owner, ref.repo, commit.sha, f.path));
      if (!res.ok) throw new Error();
      const text = await res.text();
      return { path: f.path, text: isNotebook(f.path) ? notebookText(text) : text };
    } catch {
      failed++;
      return { path: f.path, text: "" };
    }
  });
  if (failed > 0 && failed >= picked.length / 2) throw new RepoError("GitHub didn't send the files. Try again in a moment.");

  return {
    owner: meta.owner.login,
    repo: meta.name,
    sha: commit.sha,
    dir: ref.dir ?? "",
    homepage: meta.homepage ?? "",
    paths: inScope.map((f) => f.path),
    files,
    runs: (runsRes.workflow_runs ?? []).map((r) => ({ name: r.name, path: r.path, event: r.event, conclusion: r.conclusion, url: r.html_url })),
    partial: tree.truncated || readable.length > picked.length || failed > 0,
  };
}

/** Merged pull requests by this person in repositories they don't own. */
export async function mergedPullElsewhere(user: string): Promise<string | null> {
  const q = encodeURIComponent(`type:pr is:merged is:public author:${user} -user:${user}`);
  const res = await getJson<{ items?: { html_url: string }[] }>(`${api}/search/issues?q=${q}&per_page=1`, "GitHub couldn't search pull requests.");
  return res.items?.[0]?.html_url ?? null;
}

/** README of another public repo, or null. */
export async function readmeOf(owner: string, repo: string): Promise<string | null> {
  for (const name of ["README.md", "readme.md"]) {
    try {
      const res = await fetch(rawUrl(owner, repo, "HEAD", name));
      if (res.ok) return await res.text();
    } catch {
      return null;
    }
  }
  return null;
}

/** A published Hugging Face model with a README (its model card). */
export async function hasModelCard(id: string): Promise<boolean> {
  try {
    const res = await fetch(`https://huggingface.co/api/models/${id}`);
    if (!res.ok) return false;
    const m = (await res.json()) as { siblings?: { rfilename: string }[] };
    return Boolean(m.siblings?.some((f) => f.rfilename === "README.md"));
  } catch {
    return false;
  }
}

/** Only public https hosts: a README must not be able to point the browser at someone's local network. */
export function isPublicUrl(u: string) {
  try {
    const { protocol, hostname, port } = new URL(u);
    return protocol === "https:" && !port && /\.[a-z]{2,}$/i.test(hostname) && !/(\.local|\.internal|\.lan|\.home|\.localhost|\.test|\.example)$|(^|\.)example\.(com|org|net)$/i.test(hostname);
  } catch {
    return false;
  }
}

/** Does anything answer at this address? Browsers hide the status of other sites, so this only proves the server is up. */
export async function answers(url: string): Promise<boolean> {
  if (!isPublicUrl(url)) return false;
  try {
    // Free hosting tiers sleep; give them time to wake up.
    await fetch(url, { mode: "no-cors", credentials: "omit", referrerPolicy: "no-referrer", signal: AbortSignal.timeout(45_000) });
    return true;
  } catch {
    return false;
  }
}
