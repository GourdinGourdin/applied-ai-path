import assert from "node:assert/strict";
import { describe, it } from "node:test";
import type { Background, Course, Track } from "@/data/types";
import {
  courseHours,
  courseItems,
  courseProgress,
  courses,
  currentCourse,
  isDayKey,
  isFinished,
  isKnownId,
  levelFromXp,
  nextUp,
  parseDay,
  recentXp,
  slipLabel,
  streak,
  timeline,
  todayKey,
  totalXp,
  xpForId,
  XP,
} from "./curriculum";
import { defaultPrefs, type Prefs, type ProgressState } from "./progress";

const BGS: Background[] = ["new", "some", "dev"];
const TRACKS: Track[] = ["sprint", "full"];
const byId = (id: string) => courses.find((c) => c.id === id)!;
const state = (prefs: Partial<Prefs> = {}, done: string[] = []): ProgressState => ({
  v: 1,
  done: Object.fromEntries(done.map((id) => [id, 1_700_000_000_000])),
  practice: {},
  xpLog: {},
  prefs: { ...defaultPrefs, ...prefs },
});
const exitIds = (c: Course, track: Track) => courseItems(c, "some", track).filter((i) => i.kind === "exit").map((i) => i.id);
/** Run fn with the process in another time zone (Node re-reads TZ when it changes). */
function inTz<T>(tz: string, fn: () => T): T {
  const old = process.env.TZ;
  process.env.TZ = tz;
  try {
    return fn();
  } finally {
    if (old === undefined) delete process.env.TZ;
    else process.env.TZ = old;
  }
}

describe("courseHours", () => {
  const mini = (over: Partial<Course> = {}): Course => ({
    id: "p99",
    slug: "mini",
    s: "Mini",
    t: "Mini",
    goal: "",
    why: "",
    topics: ["a"],
    res: [
      { t: "core", u: "https://example.com/1", s: "x", k: "Free", h: 10, c: 1 },
      { t: "optional", u: "https://example.com/2", s: "x", k: "Free", h: 40, c: 0 },
      { t: "beginners", u: "https://example.com/3", s: "x", k: "Free", h: 6, c: 1, w: "n" },
      { t: "not devs", u: "https://example.com/4", s: "x", k: "Free", h: 4, c: 1, w: "ns" },
      { t: "sprint only", u: "https://example.com/5", s: "x", k: "Free", h: 2, c: 1 },
    ],
    xh: { new: 8, some: 5, dev: 2 },
    ex: ["e0", "e1"],
    proj: { t: "P", h: 20, d: "", a: ["a0", "a1"] },
    exit: ["x0"],
    sprint: { res: [0, 1, 4], ex: [0], xh: 1, proj: { h: 3, a: [1] }, exit: [0] },
    fullSkip: { res: [4] },
    level: "Beginner",
    color: "#000",
    icon: "code",
    summary: "",
    skills: [],
    ...over,
  });

  it("counts core resources for the learner's background, plus exercises and project, with a 15% buffer rounded to 5", () => {
    // full: core 10 + beginners 6 + not-devs 4 (optional and sprint-only skipped) + ex 8 + project 20 = 48 → 55.2 → 55
    assert.deepEqual(courseHours(mini(), "new", "full"), { learn: 20, ex: 8, pr: 20, total: 55 });
    // some: 10 + 4 + 5 + 20 = 39 → 44.85 → 45
    assert.deepEqual(courseHours(mini(), "some", "full"), { learn: 14, ex: 5, pr: 20, total: 45 });
    // dev: 10 + 2 + 20 = 32 → 36.8 → 35
    assert.deepEqual(courseHours(mini(), "dev", "full"), { learn: 10, ex: 2, pr: 20, total: 35 });
  });

  it("sprint counts every picked resource (optional ones too), the sprint exercise hours and sprint project", () => {
    // 10 + 40 + 2 + 1 + 3 = 56 → 64.4 → 65
    assert.deepEqual(courseHours(mini(), "dev", "sprint"), { learn: 52, ex: 1, pr: 3, total: 65 });
  });

  it("never returns less than 5 hours", () => {
    const tiny = mini({ res: [{ t: "r", u: "https://example.com", s: "x", k: "Free", h: 0.25, c: 1 }], xh: 0, proj: undefined, sprint: undefined });
    assert.equal(courseHours(tiny, "some", "full").total, 5);
    assert.equal(courseHours(tiny, "some", "sprint").total, 5);
  });

  it("falls back to the full cut when a course has no sprint layer", () => {
    const noSprint = mini({ sprint: undefined, fullSkip: undefined });
    assert.deepEqual(courseHours(noSprint, "some", "sprint"), courseHours(noSprint, "some", "full"));
  });

  it("matches hand-worked numbers for real courses", () => {
    // p0 full: 0.5 + 0.75 + 2.25 + 4 × 0.5 = 5.5 h of resources + 3 h exercises = 8.5 → 9.775 → 10
    assert.equal(courseHours(byId("p0"), "some", "full").total, 10);
    // p0 sprint: resources 0,1,3,4,5,6 = 3.25 h + 1.5 h exercises = 4.75 → 5.46 → 5
    assert.equal(courseHours(byId("p0"), "some", "sprint").total, 5);
    // p1 full, new to coding: 104 h of core resources + settings page 0.5 + 10 + 30 = 144.5 → 166.2 → 165
    assert.equal(courseHours(byId("p1"), "new", "full").total, 165);
    // p1 full, developer: FastAPI 8 + Pydantic 2 + settings 0.5 + 1 + 4 = 15.5 → 17.8 → 20
    assert.equal(courseHours(byId("p1"), "dev", "full").total, 20);
    // p1 sprint, some coding: 12 h of resources + 2 + 4.5 = 18.5 → 21.3 → 20
    assert.equal(courseHours(byId("p1"), "some", "sprint").total, 20);
  });

  it("keeps the track totals near the advertised figures", () => {
    const total = (bg: Background, track: Track) => courses.reduce((a, c) => a + courseHours(c, bg, track).total, 0);
    const near = (actual: number, target: number) => assert.ok(Math.abs(actual - target) <= target * 0.05, `${actual} h is not within 5% of ${target} h`);
    near(total("some", "full"), 820);
    near(total("some", "sprint"), 185);
    for (const track of TRACKS) {
      assert.ok(total("new", track) > total("some", track), `${track}: new > some`);
      assert.ok(total("some", track) > total("dev", track), `${track}: some > dev`);
    }
    for (const bg of BGS) assert.ok(total(bg, "sprint") < total(bg, "full") / 3, `${bg}: sprint is a small cut of the full program`);
  });

  it("returns whole multiples of 5 for every course, track and background", () => {
    for (const c of courses)
      for (const track of TRACKS)
        for (const bg of BGS) {
          const h = courseHours(c, bg, track);
          assert.ok(h.total >= 5 && h.total % 5 === 0, `${c.id} ${track} ${bg}: ${h.total}`);
          assert.ok([h.learn, h.ex, h.pr].every((x) => Number.isFinite(x) && x >= 0), `${c.id} ${track} ${bg}: finite parts`);
        }
  });
});

describe("tracks and items", () => {
  it("gives every item a unique, well-formed, known id", () => {
    const seen = new Set<string>();
    for (const c of courses) {
      const ids = new Set<string>();
      for (const track of TRACKS) for (const bg of BGS) for (const it of courseItems(c, bg, track)) ids.add(it.id);
      for (const id of ids) {
        assert.match(id, /^p\d+-[trxae]\d+$/);
        assert.ok(id.startsWith(`${c.id}-`), id);
        assert.ok(isKnownId(id), id);
        assert.ok(!seen.has(id), `duplicate id ${id}`);
        seen.add(id);
      }
    }
  });

  it("hides sprint-only items from the full track and shows exactly the sprint cut in the sprint", () => {
    for (const c of courses) {
      const full = courseItems(c, "some", "full").map((i) => i.id);
      const sprint = courseItems(c, "some", "sprint").map((i) => i.id);
      for (const i of c.fullSkip?.res ?? []) assert.ok(!full.includes(`${c.id}-r${i}`) && sprint.includes(`${c.id}-r${i}`), `${c.id}-r${i}`);
      for (const i of c.fullSkip?.ex ?? []) assert.ok(!full.includes(`${c.id}-x${i}`) && sprint.includes(`${c.id}-x${i}`), `${c.id}-x${i}`);
      const sp = c.sprint!;
      const kinds = { r: sp.res, x: sp.ex, a: sp.proj?.a ?? [], e: sp.exit };
      for (const [k, picked] of Object.entries(kinds)) {
        const got = sprint.filter((id) => id.startsWith(`${c.id}-${k}`)).map((id) => Number(id.slice(c.id.length + 2)));
        assert.deepEqual(got.sort((a, b) => a - b), [...picked].sort((a, b) => a - b), `${c.id} sprint ${k}`);
      }
    }
  });

  it("flags optional resources only in the full track", () => {
    const p5 = byId("p5");
    assert.ok(courseItems(p5, "some", "full").some((i) => i.optional));
    assert.ok(!courseItems(p5, "some", "sprint").some((i) => i.optional));
  });

  it("knows which ids exist", () => {
    for (const id of ["p0-t0", "p0-r6", "p1-a3", "p10-e2", "iq-0-0", "iq-5-0"]) assert.ok(isKnownId(id), id);
    for (const id of ["p0-r7", "p0-a0", "p11-r0", "p1-r01", "iq-99-0", "iq-0-999", "p1-q0", "bogus", "", "p1-r-1"]) assert.ok(!isKnownId(id), id);
  });

  it("gives XP by item kind, matching the syllabus items", () => {
    assert.equal(xpForId("p5-t0"), XP.topic);
    assert.equal(xpForId("p5-x0"), XP.exercise);
    assert.equal(xpForId("p5-a0"), XP.project);
    assert.equal(xpForId("p5-e0"), XP.exit);
    assert.equal(xpForId("p5-r0"), XP.resource);
    assert.equal(xpForId("p5-r10"), XP.optionalResource);
    assert.equal(xpForId("iq-1-2"), XP.question);
    assert.equal(xpForId("nonsense"), 0);
    for (const c of courses) for (const track of TRACKS) for (const it of courseItems(c, "some", track)) assert.equal(xpForId(it.id), it.xp, it.id);
  });
});

describe("progress through the track", () => {
  it("finishes a course when every exit criterion of the track is ticked", () => {
    const p2 = byId("p2");
    const sprintExits = exitIds(p2, "sprint");
    assert.ok(sprintExits.length < p2.exit.length, "p2's sprint drops an exit criterion");
    assert.equal(isFinished(p2, state({ track: "sprint" }, sprintExits.slice(0, -1))), false);
    assert.equal(isFinished(p2, state({ track: "sprint" }, sprintExits)), true);
    assert.equal(isFinished(p2, state({ track: "full" }, sprintExits)), false);
    assert.equal(isFinished(p2, state({ track: "full" }, exitIds(p2, "full"))), true);
  });

  it("has at least one exit criterion per course and track, so no course is finished before it starts", () => {
    for (const c of courses) for (const track of TRACKS) assert.ok(exitIds(c, track).length > 0, `${c.id} ${track}`);
    for (const track of TRACKS) assert.equal(currentCourse(state({ track }))?.id, "p0");
  });

  it("suggests the next unticked items in order: resources, exercises, project, self-test", () => {
    const s = state({ track: "sprint" }, ["p0-r0"]);
    assert.deepEqual(
      nextUp(s, 4).map((i) => i.id),
      ["p0-r1", "p0-r3", "p0-r4", "p0-r5"],
    );
    const all = nextUp(s, 100);
    const rank = { resource: 0, exercise: 1, project: 2, exit: 3 } as Record<string, number>;
    assert.ok(all.every((it, i) => i === 0 || rank[all[i - 1].kind] <= rank[it.kind]));
    assert.ok(all.every((it) => it.course.id === "p0" && it.kind !== "topic"));
  });

  it("skips resources that don't count for the learner's background", () => {
    const ids = nextUp(state({ track: "full", bg: "dev" }, exitIds(byId("p0"), "full")), 100).map((i) => i.id);
    assert.ok(ids.length > 0 && ids.every((id) => id.startsWith("p1-")));
    assert.ok(!ids.includes("p1-r0"), "CS50 is for beginners only");
    assert.ok(ids.includes("p1-r5"));
  });

  it("moves to the next course on finishing, skips fine-tuning on the fast track and ends empty", () => {
    const upTo = (last: number, track: Track) => courses.slice(0, last + 1).flatMap((c) => exitIds(c, track));
    assert.equal(currentCourse(state({ track: "sprint" }, upTo(0, "sprint")))?.id, "p1");
    assert.equal(currentCourse(state({ track: "sprint" }, upTo(7, "sprint")))?.id, "p8");
    assert.equal(currentCourse(state({ track: "sprint", fast: true }, upTo(7, "sprint")))?.id, "p9");
    const allDone = state({ track: "full" }, upTo(courses.length - 1, "full"));
    assert.equal(currentCourse(allDone), undefined);
    assert.deepEqual(nextUp(allDone), []);
  });

  it("reports course progress against counted, non-optional items", () => {
    const p0 = byId("p0");
    const empty = courseProgress(p0, state());
    assert.equal(empty.done, 0);
    assert.equal(empty.started, false);
    const items = courseItems(p0, "some", "sprint");
    const full = courseProgress(p0, state({}, items.map((i) => i.id)));
    assert.equal(full.done, full.total);
    assert.equal(full.pct, 1);
    assert.equal(full.finished, true);
    assert.equal(full.xpEarned, full.xpTotal);
  });

  it("totals XP over every tick", () => {
    assert.equal(totalXp(state({}, ["p0-r0", "p0-x0", "iq-0-0", "unknown"])), XP.resource + XP.exercise + XP.question);
  });

  it("levels up at 500 XP, then every level needs 250 XP more", () => {
    assert.deepEqual(levelFromXp(0), { level: 1, intoLevel: 0, levelSize: 500 });
    assert.deepEqual(levelFromXp(499), { level: 1, intoLevel: 499, levelSize: 500 });
    assert.deepEqual(levelFromXp(500), { level: 2, intoLevel: 0, levelSize: 750 });
    assert.deepEqual(levelFromXp(1249), { level: 2, intoLevel: 749, levelSize: 750 });
    assert.deepEqual(levelFromXp(1250), { level: 3, intoLevel: 0, levelSize: 1000 });
    assert.deepEqual(levelFromXp(2250), { level: 4, intoLevel: 0, levelSize: 1250 });
  });
});

describe("days and streaks", () => {
  const at = (y: number, m: number, d: number, h = 12, min = 0) => new Date(y, m - 1, d, h, min);

  it("writes local days as YYYY-MM-DD and parses them back to local midnight", () => {
    assert.equal(todayKey(at(2026, 1, 5)), "2026-01-05");
    assert.equal(todayKey(at(2026, 12, 31, 23, 59)), "2026-12-31");
    assert.equal(todayKey(at(2027, 1, 1, 0, 0)), "2027-01-01");
    const d = parseDay("2026-03-08");
    assert.deepEqual([d.getFullYear(), d.getMonth(), d.getDate(), d.getHours()], [2026, 2, 8, 0]);
    assert.equal(parseDay("0002-01-15").getFullYear(), 2, "two-digit years are not shifted to the 1900s");
  });

  it("accepts only real calendar days", () => {
    for (const s of ["2026-12-14", "2028-02-29", "0002-01-15", "20270-01-01"]) assert.ok(isDayKey(s), s);
    for (const s of ["", "2026-02-29", "2026-13-01", "2026-00-10", "2026-1-5", "2026-12-14T00:00", "abc", "26-12-14"]) assert.ok(!isDayKey(s), s);
  });

  it("counts consecutive active days ending today, or yesterday when today is still empty", () => {
    const log = { "2026-12-12": 10, "2026-12-13": 25, "2026-12-14": 50, "2026-12-10": 5 };
    assert.equal(streak(log, at(2026, 12, 14)), 3);
    assert.equal(streak(log, at(2026, 12, 15, 8)), 3, "nothing yet today keeps yesterday's streak");
    assert.equal(streak(log, at(2026, 12, 16)), 0, "a missed day breaks it");
    assert.equal(streak({ ...log, "2026-12-13": 0 }, at(2026, 12, 14)), 1, "a day whose XP was all taken back doesn't count");
    assert.equal(streak({}, at(2026, 12, 14)), 0);
  });

  it("rolls over at local midnight", () => {
    const log = { "2026-12-13": 10 };
    assert.equal(streak(log, at(2026, 12, 13, 23, 59)), 1);
    assert.equal(streak(log, at(2026, 12, 14, 0, 0)), 1);
    assert.equal(streak(log, at(2026, 12, 15, 0, 0)), 0);
  });

  it("survives daylight-saving changes, including zones whose clocks skip midnight", () => {
    const cases: [string, string[], [number, number, number]][] = [
      ["America/New_York", ["2026-03-07", "2026-03-08", "2026-03-09"], [2026, 3, 9]],
      ["Europe/London", ["2026-10-24", "2026-10-25", "2026-10-26"], [2026, 10, 26]],
      // Chile moves clocks from 24:00 to 01:00, so 6 September 2026 has no midnight there.
      ["America/Santiago", ["2026-09-05", "2026-09-06", "2026-09-07"], [2026, 9, 7]],
    ];
    for (const [tz, days, [y, m, d]] of cases)
      inTz(tz, () => {
        const log = Object.fromEntries(days.map((k) => [k, 10]));
        assert.equal(streak(log, at(y, m, d, 0, 30)), 3, tz);
        assert.equal(streak(log, at(y, m, d, 23, 30)), 3, tz);
        assert.deepEqual(
          recentXp(log, 4, at(y, m, d, 0, 30)).map((r) => [r.key, r.xp]),
          [[todayKey(new Date(y, m - 1, d - 3, 12)), 0], ...days.map((k) => [k, 10])],
          tz,
        );
      });
  });
});

describe("timeline", () => {
  /** The calendar day `n` days after `start`, computed in UTC so it can't be off by DST. */
  const plusDays = (start: string, n: number) => {
    const [y, m, d] = start.split("-").map(Number);
    return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10);
  };

  it("lays the courses end to end from the start date at the chosen pace", () => {
    for (const track of TRACKS) {
      const p: Prefs = { ...defaultPrefs, track, start: "2027-01-04", hpw: 15 };
      const tl = timeline(p);
      assert.equal(todayKey(tl.start), "2027-01-04");
      assert.equal(tl.rows.length, courses.length);
      assert.equal(tl.totalHours, courses.reduce((a, c) => a + courseHours(c, "some", track).total, 0));
      assert.equal(tl.weeks, tl.totalHours / 15);
      tl.rows.forEach((r, i) => {
        assert.equal(todayKey(r.start), plusDays("2027-01-04", Math.round((r.startHour / 15) * 7)), `${track} ${r.course.id} start`);
        assert.equal(todayKey(r.end), plusDays("2027-01-04", Math.round(((r.startHour + r.hours) / 15) * 7)), `${track} ${r.course.id} end`);
        if (i > 0) assert.equal(r.start.getTime(), tl.rows[i - 1].end.getTime(), "no gaps between courses");
      });
      assert.equal(tl.end.getTime(), tl.rows.at(-1)!.end.getTime());
      assert.equal(tl.applyFrom?.getTime(), tl.rows.find((r) => r.course.id === "p9")!.start.getTime());
    }
  });

  it("keeps calendar days right across daylight-saving changes", () => {
    for (const tz of ["America/New_York", "Europe/London", "America/Santiago", "Australia/Sydney"])
      inTz(tz, () => {
        const tl = timeline({ ...defaultPrefs, track: "full", start: "2026-08-30", hpw: 7 }, new Date(2026, 7, 1, 12));
        for (const r of tl.rows) {
          assert.equal(todayKey(r.start), plusDays("2026-08-30", Math.round(r.startHour)), `${tz} ${r.course.id}`);
          assert.ok(r.start.getHours() <= 1, `${tz} ${r.course.id} starts at (or just after) midnight`);
        }
      });
  });

  it("drops fine-tuning on the fast track", () => {
    const tl = timeline({ ...defaultPrefs, fast: true });
    assert.ok(!tl.rows.some((r) => r.course.id === "p8"));
    assert.equal(tl.totalHours, timeline(defaultPrefs).totalHours - courseHours(byId("p8"), "some", "sprint").total);
  });

  it("starts today when the start date is empty or invalid, and keeps past or future dates as given", () => {
    const now = new Date(2026, 11, 14, 18, 0);
    assert.equal(todayKey(timeline({ ...defaultPrefs, start: "" }, now).start), "2026-12-14");
    assert.equal(todayKey(timeline({ ...defaultPrefs, start: "2026-02-30" }, now).start), "2026-12-14");
    assert.equal(todayKey(timeline({ ...defaultPrefs, start: "2025-06-01" }, now).start), "2025-06-01");
    assert.equal(todayKey(timeline({ ...defaultPrefs, start: "2027-09-01" }, now).start), "2027-09-01");
  });

  const now = new Date(2026, 11, 15, 18, 0);
  /** A state with the given items ticked on the given days (YYYY-MM-DD, local noon). */
  const ticked = (prefs: Partial<Prefs>, ticks: Record<string, string>): ProgressState => ({
    ...state(prefs),
    done: Object.fromEntries(Object.entries(ticks).map(([id, day]) => [id, parseDay(day).getTime() + 12 * 3_600_000])),
  });
  const allTicks = (c: Course, track: Track, day: string) => Object.fromEntries(courseItems(c, "some", track).map((i) => [i.id, day]));

  it("brings the projected finish closer as items are ticked, with no start date set", () => {
    const p: Prefs = { ...defaultPrefs, start: "" };
    const none = timeline(p, now, state(p));
    assert.equal(todayKey(none.rows[0].start), "2026-12-15", "no progress: plan starts today");
    assert.equal(none.remainingHours, none.totalHours);

    const p0 = byId("p0");
    const half = courseItems(p0, "some", "sprint").filter((i) => i.counted && !i.optional);
    const some = ticked(p, Object.fromEntries(half.slice(0, Math.floor(half.length / 2)).map((i) => [i.id, "2026-12-10"])));
    const tl = timeline(p, now, some);
    assert.ok(tl.remainingHours < none.remainingHours, "less left to do");
    assert.ok(tl.end <= none.end, "finish no later");
    assert.equal(todayKey(tl.rows[0].start), "2026-12-10", "a started course begins at its first tick");
    assert.equal(todayKey(tl.from), "2026-12-10", "the chart starts at the first tick");

    const done = ticked(p, allTicks(p0, "sprint", "2026-12-12"));
    const tl2 = timeline(p, now, done);
    assert.equal(tl2.rows[0].remaining, 0);
    assert.equal(todayKey(tl2.rows[0].end), "2026-12-12", "a finished course ends at its last tick");
    assert.equal(tl2.remainingHours, none.totalHours - courseHours(p0, "some", "sprint").total);
    assert.equal(todayKey(tl2.rows[1].start), "2026-12-15", "the next course is planned from today");
  });

  it("plans remaining work from today when the start date has passed, and reports the slip", () => {
    const p: Prefs = { ...defaultPrefs, start: "2026-11-01" };
    const tl = timeline(p, now, state(p));
    assert.equal(todayKey(tl.start), "2026-11-01");
    assert.equal(todayKey(tl.rows[0].start), "2026-12-15");
    assert.equal(tl.slipDays, 44);
    assert.equal(slipLabel(tl.slipDays), "6 weeks behind your original plan");
    assert.equal(slipLabel(3), null);
    assert.equal(slipLabel(-14), "2 weeks ahead of your original plan");
  });

  it("waits for a future start date before planning remaining work", () => {
    const p: Prefs = { ...defaultPrefs, start: "2027-01-04" };
    const tl = timeline(p, now, state(p));
    assert.equal(todayKey(tl.rows[0].start), "2027-01-04");
    assert.equal(tl.slipDays, 0);
  });

  it("marks the track complete and ends on the last tick", () => {
    const p: Prefs = { ...defaultPrefs, fast: true };
    const ticks = Object.assign({}, ...courses.map((c, i) => allTicks(c, "sprint", `2026-12-${String(1 + i).padStart(2, "0")}`)));
    const tl = timeline(p, now, ticked(p, ticks));
    assert.ok(tl.complete);
    assert.equal(tl.remainingHours, 0);
    assert.equal(todayKey(tl.end), "2026-12-11");
  });

  it("never produces invalid dates, even with a broken pace", () => {
    for (const hpw of [0, -3, Number.NaN]) {
      const tl = timeline({ ...defaultPrefs, hpw });
      assert.ok(Number.isFinite(tl.end.getTime()) && Number.isFinite(tl.weeks), `hpw ${hpw}`);
    }
  });
});
