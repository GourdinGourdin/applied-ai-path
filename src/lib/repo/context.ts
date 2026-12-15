/** Search helpers over a repository snapshot. Each returns the evidence it found, so the learner sees why a check passed. */
import { isCode, isCompose, isConfig, isData, isDoc, isDockerfile, isNotebook, isWorkflow, type RepoFile, type RepoSnapshot } from "./github";

export interface Evidence {
  /** "src/app.py:42", "README.md", "14 tests" */
  text: string;
  url?: string;
}
export type Found = Evidence | null;

const isTest = (p: string) => /(^|\/)(tests?|__tests__|spec)\/|(^|\/)(test_[^/]+|[^/]+_test|[^/]+\.(test|spec))\.[a-z]+$/i.test(p);
const IMAGE = /!\[[^\]]*\]\([^)]+\)|<img\s/i;
const DIAGRAM_FILE = /(diagram|architecture|arch|flow|design|system)[^/]*\.(png|jpe?g|svg|webp|gif|drawio|excalidraw|mmd|mermaid)$/i;

export const words = (s: string) => (s.replace(/```[\s\S]*?```/g, " ").match(/[\p{L}\p{N}][\p{L}\p{N}'’-]*/gu) ?? []).length;

/** Comment-only lines don't count as code, or "# TODO: add retries" would pass the retry check. */
const isComment = (line: string) => /^\s*(#(?!\s*syntax)|\/\/|\*|\/\*|--)/.test(line);

export interface Table {
  path: string;
  header: string;
  rows: string[];
}

/** Markdown tables with at least a header, a separator and one row. */
export function tables(f: RepoFile): Table[] {
  const out: Table[] = [];
  const lines = f.text.split("\n");
  for (let i = 1; i < lines.length; i++) {
    if (!/^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)+\|?\s*$/.test(lines[i]) || !lines[i - 1].includes("|")) continue;
    const rows: string[] = [];
    let j = i + 1;
    for (; j < lines.length && lines[j].includes("|"); j++) if (/[\p{L}\p{N}]/u.test(lines[j])) rows.push(lines[j]);
    if (rows.length) out.push({ path: f.path, header: lines[i - 1], rows });
    i = j;
  }
  return out;
}

/** Text under each heading, sub-headings included. */
export function sections(f: RepoFile) {
  const lines = f.text.split("\n");
  const heads: { level: number; title: string; at: number }[] = [];
  let fenced = false;
  lines.forEach((l, at) => {
    if (/^\s*(```|~~~)/.test(l)) fenced = !fenced;
    const m = fenced ? null : /^(#{1,6})\s+(.+)$/.exec(l);
    if (m) heads.push({ level: m[1].length, title: m[2], at });
  });
  return heads.map((h, k) => {
    const end = heads.slice(k + 1).find((x) => x.level <= h.level)?.at ?? lines.length;
    return { path: f.path, title: h.title, level: h.level, line: h.at + 1, body: lines.slice(h.at + 1, end).join("\n") };
  });
}

/** Rows in a test-set file. JSON may wrap its list in an object ({"cases": [...]}). */
export function countCases(f: RepoFile): number {
  if (/\.(jsonl|ndjson)$/i.test(f.path)) return f.text.split("\n").filter((l) => l.trim().startsWith("{")).length;
  if (/\.(csv|tsv)$/i.test(f.path)) return Math.max(0, f.text.split("\n").filter((l) => l.trim()).length - 1);
  try {
    const j: unknown = JSON.parse(f.text);
    if (Array.isArray(j)) return j.length;
    if (j && typeof j === "object") return Math.max(0, ...Object.values(j).map((v) => (Array.isArray(v) ? v.length : 0)));
  } catch {
    /* not JSON */
  }
  return 0;
}

export class RepoContext {
  readonly snap: RepoSnapshot;
  readonly readme?: RepoFile;
  readonly codeFiles: RepoFile[];
  readonly testFiles: RepoFile[];
  readonly docFiles: RepoFile[];
  readonly workflows: RepoFile[];

  constructor(snap: RepoSnapshot) {
    this.snap = snap;
    const inDir = (p: string) => !snap.dir || p.startsWith(`${snap.dir}/`);
    this.readme = snap.files.filter((f) => inDir(f.path) && /(^|\/)readme\.(mdx?|rst|txt)$/i.test(f.path)).sort((a, b) => a.path.length - b.path.length)[0];
    this.codeFiles = snap.files.filter((f) => isCode(f.path) && !isTest(f.path));
    this.testFiles = snap.files.filter((f) => isCode(f.path) && isTest(f.path));
    this.docFiles = snap.files.filter((f) => isDoc(f.path) && inDir(f.path));
    this.workflows = snap.files.filter((f) => isWorkflow(f.path));
  }

  link(path: string, line?: number) {
    return `https://github.com/${this.snap.owner}/${this.snap.repo}/blob/${this.snap.sha}/${path.split("/").map(encodeURIComponent).join("/")}${line ? `#L${line}` : ""}`;
  }
  at(path: string, line?: number): Evidence {
    return { text: line ? `${path}:${line}` : path, url: this.link(path, line) };
  }

  private grep(files: RepoFile[], re: RegExp, comments: boolean): Found {
    for (const f of files) {
      const lines = f.text.split("\n");
      const k = lines.findIndex((l) => l.length < 2000 && re.test(l) && (comments || !isComment(l)));
      if (k >= 0) return this.at(f.path, isNotebook(f.path) ? undefined : k + 1);
    }
    return null;
  }
  /** In source code, outside tests and comments. */
  code(re: RegExp) {
    return this.grep(this.codeFiles, re, false);
  }
  /** In source code, tests, or config such as pyproject.toml and compose files. */
  anyCode(re: RegExp) {
    return this.grep([...this.codeFiles, ...this.testFiles, ...this.snap.files.filter((f) => isConfig(f.path))], re, false);
  }
  config(re: RegExp) {
    return this.grep(this.snap.files.filter((f) => isConfig(f.path)), re, false);
  }
  docs(re: RegExp) {
    return this.grep(this.docFiles, re, true);
  }
  inReadme(re: RegExp) {
    return this.readme ? this.grep([this.readme], re, true) : null;
  }
  count(re: RegExp, files = this.codeFiles) {
    const g = new RegExp(re.source, re.flags.includes("g") ? re.flags : `${re.flags}g`);
    return files.reduce((a, f) => a + (f.text.match(g)?.length ?? 0), 0);
  }
  path(re: RegExp): Found {
    const p = this.snap.paths.find((x) => re.test(x));
    return p ? this.at(p) : null;
  }
  compose(re: RegExp): Found {
    const f = this.snap.files.find((x) => isCompose(x.path) && re.test(x.text));
    return f ? this.at(f.path) : null;
  }
  dockerfile(): Found {
    const p = this.snap.paths.find(isDockerfile);
    return p ? this.at(p) : null;
  }

  /** At least n test functions. */
  tests(n: number): Found {
    const c = this.count(/^\s*(async )?def test_|\b(it|test)(\.each\([^)]*\))?\(\s*["'`]/gm, this.testFiles);
    return c >= n ? { text: `${c} tests` } : null;
  }

  /** A GitHub Actions workflow whose text matches every pattern. */
  workflow(...res: RegExp[]): Found {
    const w = this.matching(res)[0];
    return w ? this.at(w.path) : null;
  }
  private matching(res: RegExp[]) {
    return this.workflows.filter((w) => res.every((re) => re.test(w.text)));
  }
  /** Did the newest finished run of such a workflow on this branch succeed? GitHub ran it, so this is proof, not a claim. */
  green(...res: RegExp[]): Found {
    for (const w of this.matching(res)) {
      const run = this.snap.runs.find((r) => r.path.split("@")[0] === w.path && r.conclusion !== "cancelled" && r.conclusion !== "skipped");
      if (run?.conclusion === "success") return { text: `${run.name}: passing on GitHub`, url: run.url };
    }
    return null;
  }

  /** A markdown table whose header (or first column) covers every pattern, with at least minRows rows. */
  table(cols: RegExp[], minRows: number, rowMust: RegExp[] = [], readmeOnly = false): Found {
    for (const f of readmeOnly ? (this.readme ? [this.readme] : []) : this.docFiles)
      for (const t of tables(f)) {
        const firstCol = t.rows.map((r) => r.replace(/^\s*\|/, "").split("|")[0]).join("\n");
        const has = (head: string) => cols.every((c) => c.test(head));
        const body = t.rows.join("\n");
        const filled = /\d/.test(body);
        const across = has(t.header) && t.rows.length >= minRows;
        // Same table turned on its side: metrics as rows, models as columns.
        const down = has(firstCol) && t.header.split("|").filter((x) => x.trim()).length >= minRows + 1;
        if (filled && (across || down) && rowMust.every((m) => m.test(`${t.header}\n${body}`))) return { text: `table in ${f.path}`, url: this.link(f.path) };
      }
    return null;
  }

  /** A doc, or a section of one, about a subject with real substance to it. */
  writeup(subject: RegExp, minWords: number, must: RegExp[] = []): Found {
    for (const f of this.docFiles) {
      const named = subject.test(f.path.split("/").pop()!.replace(/[-_.]/g, " "));
      const hit = named && words(f.text) >= minWords && must.every((m) => m.test(f.text));
      if (hit) return { text: `${f.path} (${words(f.text)} words)`, url: this.link(f.path) };
      for (const s of sections(f))
        if (subject.test(s.title) && words(s.body) >= minWords && must.every((m) => m.test(s.body))) return { text: `“${s.title.trim()}” in ${f.path} (${words(s.body)} words)`, url: this.link(f.path, s.line) };
    }
    return null;
  }

  /** A mermaid block, an image in a document whose nearby text matches, or an image file named like a diagram. */
  diagram(about: RegExp = /architect|diagram|flow|overview|design|how it works/i): Found {
    const file = this.snap.paths.find((p) => DIAGRAM_FILE.test(p));
    if (file) return this.at(file);
    for (const f of this.docFiles) {
      if (/\.(mmd|mermaid)$/i.test(f.path) || /```mermaid/.test(f.text)) return this.at(f.path);
      const lines = f.text.split("\n");
      const k = lines.findIndex((l, i) => IMAGE.test(l) && about.test(lines.slice(Math.max(0, i - 6), i + 2).join(" ")));
      if (k >= 0) return this.at(f.path, k + 1);
    }
    return null;
  }

  /** A test set with at least n cases: one data file, or a folder with one file per case. */
  dataset(n: number): Found {
    const DIR = /(eval|golden|case|dataset|data|label|task|question|test|fixture)/i;
    const best = this.snap.files
      .filter((f) => isData(f.path) && DIR.test(f.path) && !/result|report|output|prediction/i.test(f.path))
      .map((f) => ({ f, n: countCases(f) }))
      .sort((a, b) => b.n - a.n)[0];
    if (best && best.n >= n) return { text: `${best.f.path} (${best.n} cases)`, url: this.link(best.f.path) };
    const dirs = new Map<string, number>();
    for (const p of this.snap.paths) {
      const d = p.slice(0, p.lastIndexOf("/"));
      if (DIR.test(d) && /\.(json|txt|pdf|png|jpe?g|ya?ml|md|html)$/i.test(p)) dirs.set(d, (dirs.get(d) ?? 0) + 1);
    }
    const dir = [...dirs].sort((a, b) => b[1] - a[1])[0];
    return dir && dir[1] >= n ? { text: `${dir[0]}/ (${dir[1]} files)`, url: this.link(dir[0]).replace("/blob/", "/tree/") } : null;
  }

  /** Addresses that could be the deployed app: the repo's website field, then README links that read like a deployment. */
  liveUrls(): string[] {
    const out = this.snap.homepage ? [this.snap.homepage] : [];
    const HOSTS = /\.(onrender\.com|fly\.dev|up\.railway\.app|railway\.app|vercel\.app|netlify\.app|pages\.dev|workers\.dev|run\.app|herokuapp\.com|hf\.space|streamlit\.app|azurewebsites\.net|modal\.run|koyeb\.app)(\/|$)/i;
    for (const line of (this.readme?.text ?? "").split("\n"))
      for (const m of line.matchAll(/https?:\/\/[^\s)>\]"'`|]+/g)) {
        const url = m[0].replace(/[.,;:]+$/, "");
        if (/shields\.io|badge|github\.com|githubusercontent/i.test(url)) continue;
        // On a custom domain, the words just before the link have to say it's the app: "Live demo: https://…".
        const before = line.slice(Math.max(0, m.index - 40), m.index);
        if (HOSTS.test(url) || /\b(live|demo|deployed|try it|app url|deployment)\b/i.test(before)) out.push(url);
      }
    return [...new Set(out)].slice(0, 4);
  }
}
