"use client";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  Check,
  ChevronRight,
  Clock,
  ExternalLink,
  FileText,
  GraduationCap,
  Hammer,
  ListChecks,
  PlayCircle,
  Trophy,
  Zap,
} from "lucide-react";
import { courseBySlug, courseNumber, courses } from "@/data/courses";
import { fmtMinutes } from "@/lib/outline";
import { PASS_MARK, type LessonChapter, type LessonCourse, type LessonStep } from "@/data/lessons/types";
import type { Course } from "@/data/types";
import { planCourses, xpForId } from "@/lib/curriculum";
import {
  chapterDone,
  chapterItemIds,
  completeItems,
  examDone,
  examItemIds,
  playerActions,
  usePlayer,
  visibleSteps,
  type CoursePlace,
} from "@/lib/player";
import { useProgress, type ProgressState } from "@/lib/progress";
import { Button, Card, ProgressBar, cn } from "@/components/ui";
import { CourseIcon } from "@/components/course-icon";
import { useHydrated } from "@/components/course/helpers";
import { Blocks, Inline, blockSpeech } from "./blocks";
import { GuideAvatar, NarratorBar, useNarrator } from "./narrator";
import { Quiz } from "./quiz";

/** Checkpoints have 2-3 questions: 2 of 3 is enough. */
const CHECK_PASS = 2 / 3;
const pad = (n: number) => String(n).padStart(2, "0");
const stepIcon = { lesson: BookOpen, video: PlayCircle, read: FileText, practice: Hammer } as const;
const stepLabel = { lesson: "Lesson", video: "Video", read: "Read", practice: "Practice" } as const;

interface Section {
  id: string;
  title: string;
  ch?: LessonChapter;
  steps: LessonStep[];
}

export function CoursePlayer({ slug, lessons: L }: { slug: string; lessons: LessonCourse }) {
  const course = courseBySlug(slug)!;
  const s = useProgress();
  const pl = usePlayer();
  const hydrated = useHydrated();
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const top = useRef<HTMLDivElement>(null);
  const track = s.prefs.track;

  const sections: Section[] = useMemo(
    () =>
      [
        ...L.chapters.map((ch) => ({ id: ch.id, title: ch.title, ch, steps: visibleSteps(course, ch, track) })),
        { id: "exam", title: "Final exam", steps: [] },
      ],
    [L, course, track],
  );

  // A ?ch=c3 link (from the course page) opens that chapter once, then the URL is cleaned up.
  const urlCh = params.get("ch");
  useEffect(() => {
    if (!hydrated || !urlCh) return;
    if (sections.some((x) => x.id === urlCh)) playerActions.setPlace(course.id, { ch: urlCh, step: 0 });
    router.replace(pathname, { scroll: false });
  }, [hydrated, urlCh, sections, course.id, router, pathname]);

  // Coming back after passing a chapter: open the next unfinished section, not the quiz already passed.
  const resumed = useRef(false);
  useEffect(() => {
    if (!hydrated || resumed.current) return;
    resumed.current = true;
    if (urlCh) return;
    const at = pl.place[course.id];
    const cur = sections.findIndex((x) => x.id === at?.ch);
    const ch = sections[cur]?.ch;
    if (!at || !ch || at.step < sections[cur].steps.length || !chapterDone(course, ch, s)) return;
    const nextOpen = sections.slice(cur + 1).find((x) => (x.ch ? !chapterDone(course, x.ch, s) : !examDone(course, s)));
    if (nextOpen) playerActions.setPlace(course.id, { ch: nextOpen.id, step: 0 });
  }, [hydrated, urlCh, pl, sections, course, s]);

  if (!hydrated) return <PlayerSkeleton course={course} />;

  const place = resolvePlace(pl.place[course.id], sections, course, s);
  const secIdx = sections.findIndex((x) => x.id === place.ch);
  const sec = sections[secIdx];
  const chaptersDone = L.chapters.filter((ch) => chapterDone(course, ch, s)).length;
  const finished = examDone(course, s) && chaptersDone === L.chapters.length;

  const go = (p: CoursePlace) => {
    playerActions.setPlace(course.id, p);
    requestAnimationFrame(() => top.current?.scrollIntoView({ block: "start", behavior: "smooth" }));
  };
  const lastStep = sec.ch ? sec.steps.length : 0; // index of the quiz
  const prev = (): CoursePlace | null => {
    if (place.step > 0) return { ch: sec.id, step: place.step - 1 };
    const p = sections[secIdx - 1];
    return p ? { ch: p.id, step: p.ch ? p.steps.length : 0 } : null;
  };
  const next = (): CoursePlace | null => {
    if (place.step < lastStep) return { ch: sec.id, step: place.step + 1 };
    const n = sections[secIdx + 1];
    return n ? { ch: n.id, step: 0 } : null;
  };
  const p = prev();
  const n = next();

  return (
    <div ref={top} className="scroll-mt-20">
      <PlayerHeader course={course} done={chaptersDone + (examDone(course, s) ? 1 : 0)} total={sections.length} finished={finished} />
      <div className="mt-6 grid gap-6 lg:grid-cols-[300px_minmax(0,1fr)] lg:items-start">
        <Outline course={course} sections={sections} place={place} s={s} go={go} />
        <Card className="min-w-0 overflow-hidden">
          <div className="border-b border-line px-5 py-4 sm:px-8">
            <p className="eyebrow">{sec.ch ? `Chapter ${secIdx + 1} of ${L.chapters.length}` : "Final exam"}</p>
            <h1 className="mt-1 text-2xl leading-tight font-bold tracking-tight text-balance">{sec.title}</h1>
            {sec.ch && <p className="mt-1 text-[15px] text-muted">{sec.ch.summary}</p>}
          </div>
          <div className="px-5 py-6 sm:px-8 sm:py-8">
            {sec.ch ? (
              place.step < sec.steps.length ? (
                <StepView key={`${sec.id}-${place.step}`} course={course} step={sec.steps[place.step]} s={s} />
              ) : (
                <ChapterQuiz key={`${sec.id}-quiz`} course={course} ch={sec.ch} s={s} next={n} go={go} best={pl.best[`${course.id}:${sec.id}`]} />
              )
            ) : (
              <ExamView key="exam" course={course} s={s} best={pl.best[`${course.id}:exam`]} chaptersLeft={L.chapters.length - chaptersDone} questions={L.exam} />
            )}
          </div>
          <nav aria-label="Lesson navigation" className="flex items-center justify-between gap-3 border-t border-line bg-surface-2 px-5 py-4 sm:px-8">
            {p ? (
              <Button variant="ghost" onClick={() => go(p)}>
                <ArrowLeft size={16} aria-hidden /> Previous
              </Button>
            ) : (
              <span />
            )}
            {n && place.step < lastStep ? (
              <Button onClick={() => go(n)}>
                {place.step + 1 === lastStep ? "Take the chapter quiz" : "Continue"} <ArrowRight size={16} aria-hidden />
              </Button>
            ) : n ? (
              <Button variant="secondary" onClick={() => go(n)}>
                {n.ch === "exam" ? "Go to the final exam" : "Next chapter"} <ArrowRight size={16} aria-hidden />
              </Button>
            ) : (
              <Button variant="secondary" href={`/courses/${course.slug}`}>
                Back to the course page
              </Button>
            )}
          </nav>
        </Card>
      </div>
    </div>
  );
}

/** Stored place if it still exists on this track; else the first chapter not yet passed. */
function resolvePlace(stored: CoursePlace | undefined, sections: Section[], course: Course, s: ProgressState): CoursePlace {
  const sec = stored && sections.find((x) => x.id === stored.ch);
  if (stored && sec) return { ch: sec.id, step: Math.min(stored.step, sec.ch ? sec.steps.length : 0) };
  const first = sections.find((x) => (x.ch ? !chapterDone(course, x.ch, s) : !examDone(course, s)));
  return { ch: (first ?? sections[0]).id, step: 0 };
}

function PlayerHeader({ course, done, total, finished }: { course: Course; done: number; total: number; finished: boolean }) {
  return (
    <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
      <Link href={`/courses/${course.slug}`} className="inline-flex min-h-10 items-center gap-1.5 text-sm font-semibold text-muted hover:text-fg">
        <ArrowLeft size={16} aria-hidden /> Course page
      </Link>
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <CourseIcon course={course} size={32} />
        <div className="min-w-0">
          <p className="eyebrow">Course {pad(courseNumber(course))}</p>
          <p className="truncate font-bold">{course.t}</p>
        </div>
      </div>
      <div className="flex w-full items-center gap-3 sm:w-64">
        <ProgressBar value={done / total} className="flex-1" color={finished ? "var(--ok)" : undefined} label="Course progress" />
        <span className="shrink-0 text-sm font-semibold tabular-nums">
          {done}/{total}
        </span>
      </div>
    </div>
  );
}

function Outline({ course, sections, place, s, go }: { course: Course; sections: Section[]; place: CoursePlace; s: ProgressState; go: (p: CoursePlace) => void }) {
  const list = (
    <ol className="space-y-1">
      {sections.map((sec, i) => {
        const done = sec.ch ? chapterDone(course, sec.ch, s) : examDone(course, s);
        const current = sec.id === place.ch;
        return (
          <li key={sec.id}>
            <button
              type="button"
              onClick={() => go({ ch: sec.id, step: 0 })}
              aria-current={current ? "step" : undefined}
              className={cn("flex w-full items-start gap-3 rounded-md px-2.5 py-2.5 text-left hover:bg-surface-2", current && "bg-surface-2")}
            >
              <span
                aria-hidden
                className={cn(
                  "mt-px grid size-6 shrink-0 place-items-center rounded-full text-[11px] font-bold",
                  done ? "bg-ok text-surface" : current ? "bg-accent text-accent-ink" : "border border-line-strong text-muted",
                )}
              >
                {done ? <Check size={13} strokeWidth={3} /> : sec.ch ? i + 1 : <GraduationCap size={13} />}
              </span>
              <span className={cn("min-w-0 text-sm leading-snug", current ? "font-bold" : "font-medium")}>
                {sec.title}
                <span className="sr-only">{done ? ", completed" : ""}</span>
              </span>
            </button>
            {current && sec.ch && (
              <ol className="mt-1 mb-2 ml-[1.375rem] space-y-0.5 border-l border-line pl-3">
                {sec.steps.map((st, j) => {
                  const Icon = stepIcon[st.kind];
                  const stDone = st.kind === "practice" && Boolean(s.done[`${course.id}-x${st.ex}`]);
                  return (
                    <li key={j}>
                      <button
                        type="button"
                        onClick={() => go({ ch: sec.id, step: j })}
                        aria-current={place.step === j ? "step" : undefined}
                        className={cn(
                          "flex w-full items-start gap-2 rounded-md px-2 py-1.5 text-left text-[13px] hover:bg-surface-2",
                          place.step === j ? "font-bold text-fg" : "text-muted",
                        )}
                      >
                        {stDone ? <Check size={14} aria-hidden className="mt-0.5 shrink-0 text-ok" /> : <Icon size={14} aria-hidden className="mt-0.5 shrink-0" />}
                        <span className="min-w-0">
                          <span className="sr-only">{stepLabel[st.kind]}: </span>
                          {st.title}
                        </span>
                      </button>
                    </li>
                  );
                })}
                <li>
                  <button
                    type="button"
                    onClick={() => go({ ch: sec.id, step: sec.steps.length })}
                    aria-current={place.step === sec.steps.length ? "step" : undefined}
                    className={cn(
                      "flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-[13px] hover:bg-surface-2",
                      place.step === sec.steps.length ? "font-bold text-fg" : "text-muted",
                    )}
                  >
                    <ListChecks size={14} aria-hidden className="shrink-0" /> Chapter quiz
                  </button>
                </li>
              </ol>
            )}
          </li>
        );
      })}
    </ol>
  );
  return (
    <>
      <details className="rounded-lg border border-line bg-surface shadow-card lg:hidden">
        <summary className="flex min-h-12 cursor-pointer items-center justify-between px-4 text-sm font-bold">
          Course outline <ChevronRight size={16} aria-hidden className="text-muted" />
        </summary>
        <div className="border-t border-line p-2">{list}</div>
      </details>
      <nav aria-label="Course outline" className="sticky top-20 hidden max-h-[calc(100dvh-6rem)] overflow-y-auto rounded-lg border border-line bg-surface p-2 shadow-card lg:block">
        <p className="eyebrow px-2.5 pt-2 pb-1">Outline</p>
        {list}
      </nav>
    </>
  );
}

function StepView({ course, step, s }: { course: Course; step: LessonStep; s: ProgressState }) {
  if (step.kind === "lesson") return <LessonView step={step} />;
  if (step.kind === "video") return <VideoView step={step} />;
  if (step.kind === "read") return <ReadView step={step} />;
  return <PracticeView course={course} step={step} s={s} />;
}

function StepMeta({ kind, minutes, extra }: { kind: LessonStep["kind"]; minutes?: number; extra?: string }) {
  const Icon = stepIcon[kind];
  return (
    <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] font-semibold text-muted">
      <span className="inline-flex items-center gap-1.5">
        <Icon size={15} aria-hidden /> {stepLabel[kind]}
      </span>
      {minutes ? (
        <span className="inline-flex items-center gap-1.5">
          <Clock size={14} aria-hidden /> {fmtMinutes(minutes)}
        </span>
      ) : null}
      {extra && <span>{extra}</span>}
    </p>
  );
}

function LessonView({ step }: { step: Extract<LessonStep, { kind: "lesson" }> }) {
  // The narrator reads every block that has words; map its position back to the block index for highlighting.
  const spoken = useMemo(() => step.body.map((b, i) => [i, blockSpeech(b)] as const).filter((x): x is readonly [number, string] => x[1] !== null), [step.body]);
  const parts = useMemo(() => [step.title, ...spoken.map((x) => x[1])], [step.title, spoken]);
  const n = useNarrator(parts);
  const reading = n.index > 0 ? spoken[n.index - 1][0] : -1;
  return (
    <article>
      <StepMeta kind="lesson" minutes={step.minutes} />
      <h2 className={cn("mt-2 text-xl font-bold tracking-tight sm:text-2xl", n.index === 0 && "text-accent-text")}>{step.title}</h2>
      <div className="mt-4">
        <NarratorBar n={n} minutes={step.minutes} />
      </div>
      <div className="mt-6 max-w-[68ch]">
        <Blocks body={step.body} reading={reading} onReadFrom={(bi) => n.playFrom(1 + spoken.findIndex((x) => x[0] === bi))} />
      </div>
    </article>
  );
}

function VideoView({ step }: { step: Extract<LessonStep, { kind: "video" }> }) {
  const src = `https://www.youtube-nocookie.com/embed/${step.youtubeId}?rel=0&modestbranding=1${step.start ? `&start=${step.start}` : ""}`;
  return (
    <article>
      <StepMeta kind="video" minutes={step.minutes} extra={step.channel} />
      <h2 className="mt-2 text-xl font-bold tracking-tight sm:text-2xl">{step.title}</h2>
      <div className="mt-4 flex gap-3 rounded-lg border border-line bg-surface-2 p-4 text-[15px]">
        <GuideAvatar speaking={false} size={36} />
        <p className="leading-relaxed">
          <span className="font-bold">What to watch for: </span>
          <Inline text={step.why} />
        </p>
      </div>
      <div className="mt-5 aspect-video overflow-hidden rounded-lg bg-ink">
        <iframe
          src={src}
          title={step.title}
          className="size-full"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          loading="lazy"
          referrerPolicy="strict-origin-when-cross-origin"
        />
      </div>
      <a
        href={`https://www.youtube.com/watch?v=${step.youtubeId}${step.start ? `&t=${step.start}s` : ""}`}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-3 inline-flex min-h-10 items-center gap-1.5 text-sm font-semibold text-link hover:underline"
      >
        Open on YouTube <ExternalLink size={14} aria-hidden />
        <span className="sr-only"> (opens in a new tab)</span>
      </a>
    </article>
  );
}

function ReadView({ step }: { step: Extract<LessonStep, { kind: "read" }> }) {
  return (
    <article>
      <StepMeta kind="read" minutes={step.minutes} extra={step.source} />
      <h2 className="mt-2 text-xl font-bold tracking-tight sm:text-2xl">{step.title}</h2>
      <div className="mt-4 flex gap-3 rounded-lg border border-line bg-surface-2 p-4 text-[15px]">
        <GuideAvatar speaking={false} size={36} />
        <p className="leading-relaxed">
          <Inline text={step.why} />
        </p>
      </div>
      <div className="mt-5 flex flex-wrap items-center gap-3">
        <Button href={step.url} external>
          Open the reading <ExternalLink size={16} aria-hidden />
        </Button>
        <span className="text-sm text-muted">Opens in a new tab. Come back here when you&apos;re done: the chapter quiz checks it.</span>
      </div>
    </article>
  );
}

function PracticeView({ course, step, s }: { course: Course; step: Extract<LessonStep, { kind: "practice" }>; s: ProgressState }) {
  const id = `${course.id}-x${step.ex}`;
  const done = Boolean(s.done[id]);
  return (
    <article>
      <StepMeta kind="practice" extra={done ? "Completed" : "Hands-on"} />
      <h2 className="mt-2 text-xl font-bold tracking-tight sm:text-2xl">{step.title}</h2>
      <p className="mt-3 max-w-[68ch] text-[16px] leading-relaxed">
        <Inline text={step.brief} />
      </p>
      <ol className="mt-4 max-w-[68ch] space-y-2.5">
        {step.steps.map((x, i) => (
          <li key={i} className="flex gap-3 text-[15.5px] leading-relaxed">
            <span aria-hidden className="grid size-7 shrink-0 place-items-center rounded-full bg-surface-3 text-xs font-bold">
              {i + 1}
            </span>
            <span className="pt-0.5">
              <Inline text={x} />
            </span>
          </li>
        ))}
      </ol>
      <div className="mt-8 rounded-lg border border-line p-5">
        <p className="eyebrow">Checkpoint</p>
        <p className="mt-1 mb-4 text-sm text-muted">Built it? Answer these to complete the exercise and earn {xpForId(id)} XP.</p>
        <Quiz
          questions={step.check}
          title="Checkpoint"
          passed={done}
          passMark={CHECK_PASS}
          onFinish={(score) => {
            playerActions.recordScore(`${course.id}:x${step.ex}`, score);
            if (score >= CHECK_PASS - 1e-9) completeItems([id], s);
          }}
          doneSlot={<p className="flex items-center gap-2 text-sm font-semibold text-ok">
            <Check size={16} aria-hidden /> Exercise completed
          </p>}
        />
      </div>
    </article>
  );
}

function ChapterQuiz({ course, ch, s, next, go, best }: { course: Course; ch: LessonChapter; s: ProgressState; next: CoursePlace | null; go: (p: CoursePlace) => void; best?: number }) {
  const ids = chapterItemIds(course, ch, s.prefs.track);
  const xp = ids.reduce((a, id) => a + xpForId(id), 0);
  const done = chapterDone(course, ch, s);
  return (
    <div>
      {done && best !== undefined && (
        <p className="mb-5 flex items-center gap-2 rounded-md bg-ok-soft px-3 py-2 text-sm font-semibold text-ok">
          <Check size={16} aria-hidden /> Chapter complete · best score {Math.round(best * 100)}%. You can retake the quiz any time.
        </p>
      )}
      <Quiz
        questions={ch.quiz}
        title="Chapter quiz"
        passed={done}
        onFinish={(score) => {
          playerActions.recordScore(`${course.id}:${ch.id}`, score);
          if (score >= PASS_MARK - 1e-9) completeItems(ids, s);
        }}
        doneSlot={
          <div className="rounded-lg border border-line p-5">
            <div className="flex items-center gap-3">
              <span className="grid size-11 place-items-center rounded-full bg-ok text-surface">
                <Award size={22} aria-hidden />
              </span>
              <div>
                <p className="text-lg font-bold tracking-tight">Chapter complete</p>
                <p className="inline-flex items-center gap-1 text-sm font-semibold text-muted">
                  <Zap size={14} aria-hidden /> {xp} XP earned · {ids.length} items completed for you
                </p>
              </div>
            </div>
            <p className="mt-4 text-sm font-bold">You can now:</p>
            <ul className="mt-2 space-y-1.5">
              {ch.outcomes.map((o) => (
                <li key={o} className="flex gap-2 text-[15px]">
                  <Check size={16} aria-hidden className="mt-1 shrink-0 text-ok" />
                  <Inline text={o} />
                </li>
              ))}
            </ul>
            {next && (
              <Button className="mt-5" onClick={() => go(next)}>
                {next.ch === "exam" ? "Go to the final exam" : "Start the next chapter"} <ArrowRight size={16} aria-hidden />
              </Button>
            )}
          </div>
        }
      />
    </div>
  );
}

function ExamView({ course, s, best, chaptersLeft, questions }: { course: Course; s: ProgressState; best?: number; chaptersLeft: number; questions: LessonChapter["quiz"] }) {
  const ids = examItemIds(course, s.prefs.track);
  const done = examDone(course, s);
  const plan = planCourses(s.prefs);
  const nextCourse = plan[plan.indexOf(course) + 1] ?? courses[courses.indexOf(course) + 1];
  return (
    <div>
      {!done && (
        <p className="mb-5 rounded-md border border-line bg-surface-2 px-4 py-3 text-[15px]">
          {questions.length} questions across the whole course. Score 80% to pass: that completes the course self-test.
          {chaptersLeft > 0 && ` You still have ${chaptersLeft} ${chaptersLeft === 1 ? "chapter" : "chapters"} to pass, but you can try the exam now.`}
        </p>
      )}
      {done && best !== undefined && (
        <p className="mb-5 flex items-center gap-2 rounded-md bg-ok-soft px-3 py-2 text-sm font-semibold text-ok">
          <Check size={16} aria-hidden /> Exam passed · best score {Math.round(best * 100)}%
        </p>
      )}
      <Quiz
        questions={questions}
        title="Final exam"
        passed={done}
        onFinish={(score) => {
          playerActions.recordScore(`${course.id}:exam`, score);
          if (score >= PASS_MARK - 1e-9) completeItems(ids, s);
        }}
        doneSlot={
          <div className="rounded-lg border border-line p-5">
            <div className="flex items-center gap-3">
              <span className="grid size-11 place-items-center rounded-full bg-accent text-accent-ink">
                <Trophy size={22} aria-hidden />
              </span>
              <div>
                <p className="text-lg font-bold tracking-tight">Self-test passed</p>
                <p className="text-sm text-muted">
                  {chaptersLeft > 0 ? `Pass the ${chaptersLeft} remaining chapter ${chaptersLeft === 1 ? "quiz" : "quizzes"} to finish the course.` : "Course complete. Your certificate is on the course page."}
                </p>
              </div>
            </div>
            <div className="mt-5 flex flex-wrap gap-3">
              <Button href={`/courses/${course.slug}`} variant="secondary">
                Course page
              </Button>
              {nextCourse && chaptersLeft === 0 && (
                <Button href={`/courses/${nextCourse.slug}/learn`}>
                  Start course {pad(courseNumber(nextCourse))} <ArrowRight size={16} aria-hidden />
                </Button>
              )}
            </div>
          </div>
        }
      />
    </div>
  );
}

function PlayerSkeleton({ course }: { course: Course }) {
  return (
    <div aria-busy="true">
      <PlayerHeader course={course} done={0} total={1} finished={false} />
      <div className="mt-6 grid gap-6 lg:grid-cols-[300px_minmax(0,1fr)]">
        <div className="hidden h-96 animate-pulse rounded-lg bg-surface-2 lg:block" />
        <div className="h-[32rem] animate-pulse rounded-lg bg-surface-2" />
      </div>
    </div>
  );
}
