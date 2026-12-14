# Applied AI Path

A free, project-based learning platform for becoming an **applied AI engineer**. It takes you from Python foundations through LLM APIs, evals, RAG, agents and MCP, production LLMOps, fine-tuning and AI system design, ending with interview prep.

It's laid out like an online course platform (see `DESIGN.md` for the design system): a career track, course pages with syllabus chapters, XP, levels, streaks, a flashcard practice mode and portfolio projects. There's no account and no backend; progress is saved in your browser.

## What's inside

| Area | Route | What it does |
| --- | --- | --- |
| Landing | `/` | Overview of the track, skills, projects and FAQ |
| Dashboard | `/dashboard` | Continue learning, XP, level, streak, daily goal, next items, achievements, export/import of progress |
| Career track | `/track` | Track picker (sprint or full), pace calculator (background, hours/week, start date, fast track), Gantt timeline, track path, study week |
| Courses | `/courses`, `/courses/[slug]` | Catalog with search and filters; 11 courses, each with concepts, curated resources, exercises, a project and a self-test |
| Interview practice | `/practice` | 50-question flashcard deck with keyboard shortcuts, interview loop, take-home briefs |
| System design | `/system-design` | 45-minute framework, mock-interview timer, 12 prompts, interactive LLM cost calculator |
| Projects | `/projects` | The portfolio for your track (8 projects; the sprint keeps the essential criteria of each), with acceptance checklists |
| Resources | `/resources` | Free/low-cost/premium programs, budget, a searchable library of every resource, reading list |

## Two tracks

| Track | Hours ("can code a bit") | At 15 h/week | What it is |
| --- | --- | --- | --- |
| **3-month sprint** (default) | ~185 h (235 h new to coding, 170 h developer) | ~13 weeks | A curated cut of every course: the best short resources, 2–3 exercises, 8 scaled-down portfolio projects |
| **Full program** | ~820 h | ~55 weeks | Every resource, exercise and project, for depth |

Both tracks use the same 11 courses and item ids, so ticks carry over when you switch on the Career track page. **Hours** for each course are the counted resources' hours plus the exercises and project, plus a 15% buffer, adjusted to your background.

The sprint was researched and link-tested in December 2026: every URL was checked, video lengths were verified, and newer material (2025–2026) replaced longer courses where it was better. The research notes are in `research/sprint/`; `python3 scripts/build-sprint.py research/sprint/r[1-5]*.json` regenerates `src/data/sprint.ts`.

## Run it locally

```bash
npm install
npm run dev
```

Then open http://localhost:3000.

Run the tests (Node's built-in test runner, no extra dependencies):

```bash
npm test
```

## Edit the curriculum

- `src/data/raw.ts` holds the course content: topics, resources (with hours, price, core or optional), exercises, projects and self-tests, plus the interview question bank.
- `src/data/courses.ts` holds per-course metadata: slug, level, colour, icon and skills.
- `src/data/sprint.ts` holds the 3-month sprint cut of each course (generated, see above).
- `src/data/content.ts` holds programs, the reading list, the portfolio, interview loop and design prompts.

Progress is keyed by position (`p5-r3` means course 5, resource 3). Append new items at the end of a list rather than inserting in the middle, or existing learners' ticks will shift.

## Stack

Next.js (App Router) · React · TypeScript · Tailwind CSS · lucide-react. Deployed on Vercel. Progress uses `localStorage` (key `aap-progress-v1`), and you can move it between browsers with export and import on the dashboard.

## Credits

The curriculum links to free and paid resources from Anthropic, OpenAI, Google, Hugging Face, DeepLearning.AI, DataTalks.Club, and the authors credited on each item. Those links and materials belong to their owners. Course dates and prices were checked in December 2026 and change often.
