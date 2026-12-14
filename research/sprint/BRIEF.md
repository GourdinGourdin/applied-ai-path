# Sprint track research brief (shared by all research agents)

Project: /Users/victor/Claude Code/Learning AI Engineering/applied-ai-path (Next.js learning platform "Applied AI Path").
Curriculum data: src/data/raw.ts (rawCourses p0..p10, questionBank) and src/data/content.ts. Schema: src/data/types.ts.
Hours formula (src/lib/curriculum.ts): (counted core resource hours + exercise hours + project hours) x 1.15, rounded to 5.
Backgrounds: new (new to coding), some (can code a bit, the default), dev (professional developer). PerBackground = number | {new,some,dev}.
Resource fields: t title, u url, s source, k "Free"|"Paid"|"Freemium", h hours, c 1 core / 0 optional, w "n" beginners only | "ns" new+some, n note.

## Goal
The existing FULL track (~820 h, ~13 months at 15 h/week) stays untouched. We are adding a 3-MONTH SPRINT track (~185 h for "some", 13 weeks at 15 h/week): same 11 courses, each with a curated "sprint cut". Shorter, still rigorous: the owner accepts less depth, not less quality. The sprint must still make someone interview-ready for applied AI engineer roles in 2026 (LLM APIs, structured outputs, tool use, evals, RAG, agents + MCP, production basics, system design, interviews).

## Sprint budgets (total hours shown to the learner for "some", i.e. after the 1.15 buffer)
p0 5 · p1 20 (new ~60, dev ~5) · p2 15 · p3 20 · p4 15 · p5 25 · p6 25 · p7 15 · p8 10 · p9 15 · p10 20 = ~185
Raw hours (before buffer) ≈ budget / 1.15. Stay within ±10% of each course budget.

## Your job for each course you own
1. Read the course in src/data/raw.ts.
2. TEST the content: check every existing resource URL with `curl -sSL -o /dev/null -w "%{http_code} %{url_effective}\n" --max-time 20 -A "Mozilla/5.0" URL` (403 from bot-blocking sites like oreilly/udemy/realpython is OK; flag 404/410/5xx/dead redirects). For YouTube videos, confirm they exist and get real duration (fetch the watch page and read "lengthSeconds", or use https://www.youtube.com/oembed?url=...). Correct any wrong hour estimates you can verify.
3. RESEARCH (WebSearch + WebFetch) for better or shorter high-quality material published or updated 2025-2026 where it beats what's there: official docs/courses from Anthropic, OpenAI, Google, Hugging Face, DeepLearning.AI short courses (~1-1.5 h each), Karpathy, Hamel Husain/Shreya Shankar (evals), Chip Huyen, Eugene Yan, Jason Liu, Simon Willison, Latent Space, MCP docs, etc. Prefer free, concise, practical, hands-on. Verify every new URL returns 200 (or a known bot-block 403) and is the right page. Never invent URLs or durations; if unsure, leave it out.
4. CHOOSE the sprint cut: pick resource indices (existing ones plus any you append) whose counted hours fit the budget; pick 2-3 exercises (existing indices, or append new shorter ones); a project only where it earns its place (sprint portfolio should end with ~4 solid projects across the track: LLM app with structured outputs (p3), RAG with evals (p5), agent + MCP server (p6), portfolio/capstone polish (p10); p1/p4/p7 may have a reduced project or none); pick exit self-test indices (2-3).
   - Audience: respect w flags. For "new" learners p1 may be large; for "dev" tiny.
   - Appended items get indices continuing after the current array length (do NOT reorder or delete existing items: progress ids are index-based).
   - Mark an appended item "sprintOnly": true if it should NOT appear in the full track (e.g. a shorter alternative). Otherwise it is also added to the full track (as optional c:0 unless it clearly belongs in core).

## Output
Write ONE JSON file per agent to /private/tmp/claude-501/s/394796483759/scratchpad/sprint/<your-name>.json with this exact shape (array of course entries):
[
 {
  "id": "p5",
  "append_res": [ {"t":"","u":"","s":"","k":"Free","h":1.5,"c":1,"n":"one-line why","sprintOnly":false} ],
  "append_ex": [ {"t":"exercise text","sprintOnly":true} ],
  "sprint": {
    "res": [0,2,5,9],
    "ex": [0,4],
    "xh": 5,                         // sprint exercise hours (number or {"new":..,"some":..,"dev":..})
    "proj": {"h": 8, "a": [0,1,3]} , // or null; h = sprint project hours, a = acceptance criteria indices kept
    "exit": [0,1]
  },
  "fixes": [ {"res": 3, "field": "u", "value": "https://...", "why": "404, moved"} ],   // also "h" corrections
  "sprint_hours_some": 25,
  "rationale": "2-4 sentences: what was kept, cut, added and why"
 }
]
Do NOT edit any file in the project (other agents are editing UI files). Only write your JSON file. Final report: max 120 words summary + any broken links you could not fix.
