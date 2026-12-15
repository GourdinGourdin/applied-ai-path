import assert from "node:assert/strict";
import { afterEach, describe, it } from "node:test";
import { courses } from "@/data/courses";
import { isPublicUrl, parseRepo, readRepo, type RepoSnapshot, type WorkflowRun } from "./github";
import { RULES, checkRepo } from "./rules";

const snap = (files: Record<string, string>, more: Partial<RepoSnapshot> = {}): RepoSnapshot => ({
  owner: "ada",
  repo: "project",
  sha: "abc",
  dir: "",
  homepage: "",
  paths: Object.keys(files),
  files: Object.entries(files).map(([path, text]) => ({ path, text })),
  runs: [],
  partial: false,
  ...more,
});
const run = (path: string, conclusion = "success"): WorkflowRun => ({ name: "CI", path, event: "push", conclusion, url: "https://github.com/ada/project/actions/runs/1" });
const lorem = (n: number) => Array.from({ length: n }, (_, i) => `word${String.fromCharCode(97 + (i % 26))}`).join(" ");
const jsonl = (n: number) => Array.from({ length: n }, (_, i) => JSON.stringify({ id: i, tags: i === 0 ? ["edge_case"] : [] })).join("\n");
const ids = (c: string) => Object.keys(RULES).filter((k) => k.startsWith(`${c}-`));

const realFetch = globalThis.fetch;
afterEach(() => {
  globalThis.fetch = realFetch;
});
/** Answers by URL substring; anything else is a network error. */
const mockFetch = (routes: Record<string, unknown>) => {
  globalThis.fetch = (async (u: string) => {
    const hit = Object.keys(routes).find((k) => String(u).includes(k));
    if (!hit) throw new TypeError("network");
    const v = routes[hit];
    if (v instanceof Response) return v.clone();
    return new Response(typeof v === "string" ? v : JSON.stringify(v));
  }) as typeof fetch;
};

async function expectAll(course: string, s: RepoSnapshot, only = ids(course)) {
  const r = await checkRepo(s, only);
  const missing = only.flatMap((id) => r.criteria[id].filter((c) => !c.ok).map((c) => `${id}: ${c.label}`));
  assert.deepEqual(missing, []);
  assert.deepEqual(r.passed, only);
}

describe("repo links", () => {
  it("reads the forms people paste", () => {
    assert.deepEqual(parseRepo("ada/notes-api"), { owner: "ada", repo: "notes-api" });
    assert.deepEqual(parseRepo(" https://github.com/ada/notes.api.git "), { owner: "ada", repo: "notes.api" });
    assert.deepEqual(parseRepo("github.com/ada/mono/tree/main/apps/doc%20parse?tab=readme"), { owner: "ada", repo: "mono", branch: "main", dir: "apps/doc parse" });
    assert.deepEqual(parseRepo("https://www.github.com/ada/x/blob/main/README.md"), { owner: "ada", repo: "x" });
    for (const bad of ["", "ada", "https://gitlab.com/ada/x", "ada/..", "ada/x y", "javascript:alert(1)/x"]) assert.equal(parseRepo(bad), null, bad);
  });
  it("only lets public https hosts be probed", () => {
    assert.ok(isPublicUrl("https://notes.onrender.com/docs"));
    for (const bad of ["http://notes.onrender.com", "https://localhost/x", "https://192.168.1.1/", "https://[::1]/", "https://printer.local/", "https://example.com/", "https://host.dev:8443/", "nope"]) assert.ok(!isPublicUrl(bad), bad);
  });
});

describe("project rules", () => {
  it("cover every project criterion, and nothing else", () => {
    const want = courses.flatMap((c) => (c.proj?.a ?? []).map((_, i) => `${c.id}-a${i}`));
    assert.deepEqual(Object.keys(RULES).sort(), want.sort());
    for (const [id, checks] of Object.entries(RULES)) assert.ok(checks.length > 0, id);
  });

  it("pass nothing for an empty or unrelated repository", async () => {
    mockFetch({ "search/issues": { items: [] } });
    for (const files of [{}, { "README.md": "# Hello\n\nMy first repository." }] as Record<string, string>[]) assert.deepEqual((await checkRepo(snap(files), Object.keys(RULES))).passed, []);
  });

  it("ignore comments and dictionary lookups", async () => {
    const r = await checkRepo(snap({ "app.py": "# max_retries, timeout, fallback, openai, anthropic\nx = data.get('a')\ncache.delete('b')\n" }), ["p3-a1", "p1-a0"]);
    assert.ok([...r.criteria["p3-a1"], ...r.criteria["p1-a0"]].every((c) => !c.ok));
  });

  const wf = ".github/workflows/ci.yml";
  const notes = {
    "README.md": "# Notes API\n\nLive demo: https://notes.onrender.com\n\n## Setup\n\n```bash\ndocker compose up\n```\n",
    "app/main.py": "class NoteIn(BaseModel):\n  title: str\n@app.post('/notes', status_code=201)\n@app.get('/notes/{id}')\n@app.patch('/notes/{id}')\n@app.delete('/notes/{id}')\nraise HTTPException(404)\n",
    "tests/test_notes.py": Array.from({ length: 8 }, (_, i) => `def test_${i}():\n  pass`).join("\n"),
    "compose.yaml": "services:\n  api:\n    build: .\n  db:\n    image: postgres:17\n",
    Dockerfile: "FROM python:3.13",
    [wf]: "on:\n  pull_request:\n  push:\njobs:\n  t:\n    steps:\n      - run: pytest --cov=app --cov-fail-under=80\n",
  };
  it("course 01", async () => {
    mockFetch({ "notes.onrender.com": "ok" });
    await expectAll("p1", snap(notes, { runs: [run(wf)] }));
  });
  it("course 01 fails when the newest run is red or the app is down", async () => {
    mockFetch({});
    const r = await checkRepo(snap(notes, { runs: [run(wf, "failure"), run(wf)] }), ids("p1"));
    assert.deepEqual(r.passed, ["p1-a0", "p1-a2"]);
  });
  it("doesn't take any README link for the deployed app", async () => {
    mockFetch({ "docker.com": "ok" });
    const r = await checkRepo(snap({ "README.md": "# X\n\n## Setup\n\n```\nmake\n```\n\nUses [Docker](https://www.docker.com) in development and production.\n" }), ["p1-a3"]);
    assert.deepEqual(r.criteria["p1-a3"].map((c) => c.ok), [false, true]);
  });
  it("course 02", async () => {
    await expectAll(
      "p2",
      snap({
        "train.py": "block_size = 128\nloss.backward()\noptimizer.step()\nidx = torch.multinomial(p, 1)\n",
        "README.md": `# Tiny GPT\n\n## Sample output\n\nTo be or not to be, quoth he\n\n## Changing the context length\n\nFrom 64 to 256. ${lorem(60)}\n`,
        "attention.md": `# Attention\n\nQueries, keys and values, then softmax. ${lorem(350)}\n\n![attention diagram](a.png)\n`,
      }),
    );
  });
  it("course 03", async () => {
    await expectAll(
      "p3",
      snap({
        "evals/labels.jsonl": jsonl(50),
        "llm.py":
          "import anthropic, openai\nclient = anthropic.Anthropic(max_retries=3, timeout=30)\nr = Invoice.model_validate(x)\ndef fallback(): ...\nn = r.usage.input_tokens\ncost_usd = n * price\nlatency_ms = 1\nlogger.info('call', cost_usd, latency_ms)\n",
        "README.md": "# DocParse\n\nSchema-valid: 99.5% (199 of 200)\n\n| Model | Cost per doc | p95 latency |\n| --- | --- | --- |\n| A | $0.01 | 2 s |\n| B | $0.02 | 1 s |\n",
      }),
    );
  });
  it("course 04", async () => {
    await expectAll(
      "p4",
      snap(
        {
          "evals/golden.jsonl": jsonl(100),
          "evals/run.py": "def check_totals(x): ...\nJUDGE_PROMPT = 'x'\nthreshold = 0.9\nif score < threshold:\n  sys.exit(1)\n",
          "README.md": `# EvalKit\n\nJudge: TPR 0.93, TNR 0.90\n\n| Metric | A | B | C |\n|---|---|---|---|\n| Accuracy | 91% | 90% | 80% |\n| Cost | $1 | $2 | $3 |\n| Latency | 1 s | 2 s | 3 s |\n\n## What error analysis taught me\n\n12 failures. ${lorem(200)}\n`,
          [wf]: "on: [pull_request, push]\njobs:\n  evals:\n    steps:\n      - run: python evals/run.py\n",
        },
        { runs: [run(wf)] },
      ),
    );
  });
  it("course 05", async () => {
    mockFetch({ "ask.fly.dev": "ok" });
    await expectAll(
      "p5",
      snap(
        {
          "ingest.py": "h = hashlib.sha256(text)\nindex.upsert(chunks)\n",
          "search.py": "bm25 = BM25Okapi(x)\nrows = db('ORDER BY embedding <=> q')\nmerged = rrf(a, b)\ntop = reranker.rerank(q, merged)\nSYSTEM = \"If the passages don't say, answer I don't know\"\ncitations = [c.source_url for c in top]\nreturn StreamingResponse(gen())\n",
          "evals/questions.json": JSON.stringify({ questions: Array.from({ length: 20 }, () => ({ q: "x" })) }),
          "evals/metrics.py": "def recall_at_k(): ...\ndef mrr(): ...\ndef faithfulness(): ...\n",
          "README.md": "# Ask\n\n| Setup | recall@5 | MRR |\n|---|---|---|\n| Vector | 0.7 | 0.5 |\n| + hybrid | 0.8 | 0.6 |\n| + reranker | 0.9 | 0.8 |\n",
        },
        { homepage: "https://ask.fly.dev" },
      ),
    );
  });
  it("course 06", async () => {
    await expectAll(
      "p6",
      snap({
        "server.py": "mcp = FastMCP('ops')\n@mcp.tool()\ndef a(): ...\n@mcp.tool()\ndef b(): ...\n",
        "agent.py": "MAX_STEPS = 12\ntoken_budget = 50_000\nif tool.writes and not approved(): ...\nfrom langfuse import observe\n",
        "evals/tasks.jsonl": jsonl(30),
        "README.md": `# Ops agent\n\nSuccess rate: 84%. Cost: $0.04 per task. pass^3: 71%.\n\n## Failure modes\n\nFixed by limits. ${lorem(200)}\n`,
      }),
    );
  });
  it("course 07", async () => {
    await expectAll(
      "p7",
      snap(
        {
          "api.py": "Depends(get_current_user)\n@limiter.limit('5/minute')  # slowapi\nfrom slowapi import Limiter\nreturn StreamingResponse(g())\nfrom langfuse import observe\nclean = redact(text)\nif detect_injection(text): ...\n",
          "tests/test_guardrails.py": "def test_injection(): ...\n",
          [wf]: "on: push\njobs:\n  evals:\n    steps: []\n  deploy:\n    needs: evals\n",
          "docs/runbook.md": `# Runbook\n\n${lorem(120)}\n`,
          "docs/dashboard.png": "",
          "README.md": `# Prod\n\n## Dashboard\n\nLatency, cost per request, errors and feedback. ${lorem(25)}\n\n## Cost report\n\n$12 a month. ${lorem(40)}\n\n## User feedback\n\nSeven real users tried it. ${lorem(120)}\n\n## Architecture\n\n\`\`\`mermaid\ngraph TD\n\`\`\`\n`,
        },
        { runs: [run(wf)] },
      ),
    );
  });
  it("course 08", async () => {
    mockFetch({ "api/models/ada/tickets-lora": { siblings: [{ rfilename: "README.md" }] } });
    const files = {
      "serve.py": "base_url = 'http://localhost:11434'  # local\nclient = ollama.Client()\n",
      "README.md": `# Small\n\nModel: https://huggingface.co/ada/tickets-lora\n\n| Model | Accuracy | p95 latency | Cost |\n|---|---|---|---|\n| Frontier | 95% | 2 s | $9 |\n| Fine-tuned | 93% | 1 s | $1 |\n\n## Results\n\nIt was 2 points worse. ${lorem(250)}\n`,
    };
    await expectAll("p8", snap(files));
    mockFetch({ "api/models/": { siblings: [{ rfilename: "README.md" }] } });
    const base = { ...files, "README.md": files["README.md"].replace("ada/tickets-lora", "Qwen/Qwen3-4B") };
    assert.ok(!(await checkRepo(snap(base), ["p8-a2"])).passed.length, "someone else's base model isn't the learner's model card");
  });
  it("course 09", async () => {
    await expectAll(
      "p9",
      snap({
        "DESIGN.md": `# Design\n\n## Requirements\n\n${lorem(40)}\n\np95 latency under 3 s\n\n## Architecture\n\n![architecture](a.png)\n\n## Cost model\n\n1,000 requests, 3,000 tokens each, $9 a day. ${lorem(40)}\n\n## Eval plan\n\nMetrics: recall. ${lorem(60)}\n\n## Risks and failure modes\n\n${lorem(60)}\n`,
      }),
    );
  });
  it("course 10", async () => {
    const readme = `# A\n\n${lorem(60)}\n\nDemo: https://youtu.be/abc\n\n| Setup | Score |\n|---|---|\n| A | 0.9 |\n\n![architecture](a.png)\n`;
    mockFetch({ "raw.githubusercontent.com/ada/": readme, "search/issues": { items: [{ html_url: "https://github.com/x/y/pull/3" }] }, "blog.dev": "ok" });
    const s = snap({
      "README.md": "# Ada\n\nhttps://github.com/ada/one https://github.com/ada/two https://github.com/ada/three\n\n## Writing\n\n- https://blog.dev/a\n- https://blog.dev/b\n- https://blog.dev/c\n",
    });
    await expectAll("p10", s);
  });

  it("warns about committed secrets", async () => {
    const r = await checkRepo(snap({ ".env": "", "a.py": `key = "sk-ant-${"a".repeat(40)}"` }), []);
    assert.equal(r.warnings.length, 2);
    assert.ok(!r.warnings.join().includes("sk-ant"));
  });
});

describe("reading a repository", () => {
  const ok = {
    "/commits/": { sha: "abc" },
    "/actions/runs": { workflow_runs: [] },
    "/git/trees/": { truncated: false, tree: [{ path: "app/a.py", type: "blob", size: 5 }, { path: "node_modules/x.js", type: "blob", size: 5 }, { path: "other/b.py", type: "blob", size: 5 }] },
    "raw.githubusercontent.com": "x = 1",
  };
  const meta = { default_branch: "main", homepage: null, fork: false, name: "p", owner: { login: "ada" } };
  it("keeps to the linked folder and skips dependencies", async () => {
    mockFetch({ ...ok, "api.github.com/repos/ada/p": meta });
    assert.deepEqual((await readRepo({ owner: "ada", repo: "p" })).files.map((f) => f.path).sort(), ["app/a.py", "other/b.py"]);
    assert.deepEqual((await readRepo({ owner: "ada", repo: "p", branch: "main", dir: "app" })).files.map((f) => f.path), ["app/a.py"]);
    await assert.rejects(readRepo({ owner: "ada", repo: "p", branch: "main", dir: "nope" }), /no folder/);
  });
  it("explains private repos, forks and the hourly limit", async () => {
    const ref = { owner: "ada", repo: "p" };
    mockFetch({ "api.github.com": new Response("{}", { status: 404 }) });
    await assert.rejects(readRepo(ref), /public/);
    mockFetch({ "api.github.com": new Response("{}", { status: 403 }) });
    await assert.rejects(readRepo(ref), /hourly limit/);
    mockFetch({ "api.github.com": { ...meta, fork: true } });
    await assert.rejects(readRepo(ref), /fork/);
  });
});
