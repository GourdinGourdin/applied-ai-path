# Applied AI Path

A free, project-based learning platform for becoming an **applied AI engineer**. It takes you from Python foundations through LLM APIs, evals, RAG, agents and MCP, production LLMOps, fine-tuning and AI system design, ending with interview prep.

It's laid out like an online course platform: a career track, course pages with syllabus chapters, XP, levels, streaks, a flashcard practice mode and portfolio projects. There's no account and no backend; progress is saved in your browser.

## What's inside

| Area | Route | What it does |
| --- | --- | --- |
| Landing | `/` | Overview of the track, skills, projects and FAQ |
| Dashboard | `/dashboard` | Continue learning, XP, level, streak, daily goal, next items, achievements, export/import of progress |
| Career track | `/track` | Pace calculator (background, hours/week, start date, fast track), Gantt timeline, track path, study week |
| Courses | `/courses`, `/courses/[slug]` | Catalog with search and filters; 11 courses, each with concepts, curated resources, exercises, a project and a self-test |
| Interview practice | `/practice` | 40-question flashcard deck with keyboard shortcuts, interview loop, take-home briefs |
| System design | `/system-design` | 45-minute framework, mock-interview timer, 12 prompts, interactive LLM cost calculator |
| Projects | `/projects` | The 8-project portfolio built across the track, with acceptance checklists |
| Resources | `/resources` | Free/low-cost/premium programs, budget, a searchable library of every resource, reading list |

**Hours** for each course are calculated as the core resources' hours plus the exercises and project, plus a 15% buffer, adjusted to your background. With "can code a bit" the whole track is about 820 hours, or roughly 55 weeks at 15 hours a week.

## Run it locally

```bash
npm install
npm run dev
```

Then open http://localhost:3000.

## Edit the curriculum

- `src/data/raw.ts` holds the course content: topics, resources (with hours, price, core or optional), exercises, projects and self-tests, plus the interview question bank.
- `src/data/courses.ts` holds per-course metadata: slug, level, colour, icon and skills.
- `src/data/content.ts` holds programs, the reading list, the portfolio, interview loop and design prompts.

Progress is keyed by position (`p5-r3` means course 5, resource 3). Append new items at the end of a list rather than inserting in the middle, or existing learners' ticks will shift.

## Stack

Next.js (App Router) · React · TypeScript · Tailwind CSS · lucide-react. Deployed on Vercel. Progress uses `localStorage` (key `aap-progress-v1`), and you can move it between browsers with export and import on the dashboard.

## Credits

The curriculum links to free and paid resources from Anthropic, OpenAI, Google, Hugging Face, DeepLearning.AI, DataTalks.Club, and the authors credited on each item. Those links and materials belong to their owners. Course dates and prices were checked in December 2026 and change often.
