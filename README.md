# Applied AI Path

A free, project-based learning platform for becoming an **applied AI engineer**. It takes you from Python foundations through LLM APIs, evals, RAG, agents and MCP, production LLMOps, fine-tuning and AI system design, ending with interview prep.

It's laid out like an online course platform (see `DESIGN.md` for the design system): a career track, course pages with syllabus chapters, XP, levels, streaks, a flashcard practice mode and portfolio projects. There's no account and no backend; progress is saved in your browser.

## What's inside

| Area | Route | What it does |
| --- | --- | --- |
| Landing | `/` | Overview of the track, skills, projects and FAQ |
| Dashboard | `/dashboard` | Continue learning, XP, level, streak, daily goal, next items, achievements, export/import of progress |
| Career track | `/track` | Track picker (sprint or full), pace calculator (background, hours/week, start date, fast track), Gantt timeline, track path, study week |
| Courses | `/courses`, `/courses/[slug]` | Catalog with search and filters; 11 courses, each with chapters, curated resources, exercises, a project and a final exam |
| Course player | `/courses/[slug]/learn` | Narrated lessons, embedded videos, readings, practice steps, graded chapter quizzes and a final exam |
| Interview practice | `/practice` | 50-question flashcard deck with keyboard shortcuts, interview loop, take-home briefs |
| System design | `/system-design` | 45-minute framework, mock-interview timer, 12 prompts, interactive LLM cost calculator |
| Projects | `/projects` | The portfolio for your track (8 projects; the sprint keeps the essential criteria of each), checked against your GitHub repository |
| Resources | `/resources` | Free/low-cost/premium programs, budget, a searchable library of every resource, reading list |

## Two tracks

| Track | Hours ("can code a bit") | At 15 h/week | What it is |
| --- | --- | --- | --- |
| **3-month sprint** (default) | ~185 h (235 h new to coding, 170 h developer) | ~13 weeks | A curated cut of every course: the best short resources, 2–3 exercises, 8 scaled-down portfolio projects |
| **Full program** | ~820 h | ~55 weeks | Every resource, exercise and project, for depth |

Both tracks use the same 11 courses and item ids, so progress carries over when you switch on the Career track page. **Hours** for each course are the counted resources' hours plus the exercises and project, plus a 15% buffer, adjusted to your background.

The sprint was researched and link-tested in December 2026: every URL was checked, video lengths were verified, and newer material (2025–2026) replaced longer courses where it was better. The research notes are in `research/sprint/`; `python3 scripts/build-sprint.py research/sprint/r[1-5]*.json` regenerates `src/data/sprint.ts`.

## How courses are completed

Nobody ticks their own work off. Each chapter ends in a quiz and each course in an exam, both with an 80% pass mark. Passing a chapter completes its topics and resources and awards the XP; a practice step completes its exercise when its short check is passed; the exam completes the self-test. 

Project criteria are checked against the learner's public GitHub repository (`src/lib/repo`). The browser reads the code, documents and GitHub Actions results through GitHub's public API, opens the deployed app, and completes each criterion whose checks all pass, with a link to the evidence. No token or server is involved, so private repositories aren't supported and GitHub's limit of 60 requests an hour applies (a check uses 4). The checks look for evidence and never run the learner's code; `rules.ts` lists every one.

Lessons are read aloud with the browser's own speech synthesis, so there is no API key or audio to host. Voices depend on the device. Videos are YouTube embeds in privacy-enhanced mode.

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
- `src/data/lessons/p0.ts` to `p10.ts` hold the lessons, videos, quizzes and exam of each course (schema in `types.ts`). `npm test` checks that every topic, resource and exercise is covered and that quizzes can't be guessed from answer position or length; `ONLY=p5 npm test` checks one course. Client components must not import `@/data/lessons`: pages load it on the server and pass one course down.
- `src/data/courses.ts` holds per-course metadata: slug, level, colour, icon and skills.
- `src/data/sprint.ts` holds the 3-month sprint cut of each course (generated, see above).
- `src/data/content.ts` holds programs, the reading list, the portfolio, interview loop and design prompts.

Progress is keyed by position (`p5-r3` means course 5, resource 3). Append new items at the end of a list rather than inserting in the middle, or existing learners' progress will shift.

## Stack

Next.js (App Router) · React · TypeScript · Tailwind CSS · lucide-react. Deployed on Vercel. Progress uses `localStorage` (key `aap-progress-v1`), and you can move it, together with quiz scores, course places and linked repositories, between browsers with export and import on the dashboard.

## Credits

The curriculum links to free and paid resources from Anthropic, OpenAI, Google, Hugging Face, DeepLearning.AI, DataTalks.Club, and the authors credited on each item. Those links and materials belong to their owners. Course dates and prices were checked in December 2026 and change often.
