import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { courses } from "@/data/courses";
import { lessonsByCourse, type QuizQuestion } from "@/data/lessons";

/** Set ONLY=p5 to check one course while writing it. */
const only = process.env.ONLY;

function checkQuiz(where: string, qs: QuizQuestion[], min: number, max: number) {
  assert.ok(qs.length >= min && qs.length <= max, `${where}: ${qs.length} questions, want ${min}-${max}`);
  for (const [i, q] of qs.entries()) {
    const at = `${where} q${i + 1}`;
    assert.ok(q.q.trim().length > 10, `${at}: question text`);
    assert.ok(q.options.length >= 3 && q.options.length <= 4, `${at}: 3-4 options`);
    assert.ok(Number.isInteger(q.answer) && q.answer >= 0 && q.answer < q.options.length, `${at}: answer index`);
    assert.equal(new Set(q.options).size, q.options.length, `${at}: duplicate options`);
    assert.ok(q.explain.trim().length > 20, `${at}: explanation`);
  }
}

describe("course lessons", () => {
  for (const c of courses) {
    if (only && c.id !== only) continue;
    const L = lessonsByCourse[c.id];
    it(`${c.id} has lessons`, () => {
      assert.ok(L, `${c.id}: missing from lessonsByCourse`);
      assert.equal(L.courseId, c.id);
      assert.ok(L.chapters.length >= 3, `${c.id}: needs at least 3 chapters`);
    });
    if (!L || L.chapters.length === 0) continue;

    it(`${c.id} covers every topic, resource and exercise exactly once`, () => {
      const topics = L.chapters.flatMap((ch) => ch.topics);
      const res = L.chapters.flatMap((ch) => ch.steps.flatMap((s) => ((s.kind === "video" || s.kind === "read") && s.res !== undefined ? [s.res] : [])));
      const ex = L.chapters.flatMap((ch) => ch.steps.flatMap((s) => (s.kind === "practice" ? [s.ex] : [])));
      const want = (n: number) => Array.from({ length: n }, (_, i) => i);
      const sorted = (a: number[]) => [...a].sort((x, y) => x - y);
      assert.deepEqual(sorted(topics), want(c.topics.length), `${c.id}: topics ${JSON.stringify(sorted(topics))}`);
      assert.deepEqual(sorted(res), want(c.res.length), `${c.id}: resources ${JSON.stringify(sorted(res))} of ${c.res.length}`);
      assert.deepEqual(sorted(ex), want(c.ex.length), `${c.id}: exercises ${JSON.stringify(sorted(ex))} of ${c.ex.length}`);
    });

    it(`${c.id} steps are well formed`, () => {
      const ids = L.chapters.map((ch) => ch.id);
      assert.deepEqual(ids, ids.map((_, i) => `c${i + 1}`), `${c.id}: chapter ids`);
      for (const ch of L.chapters) {
        const at = `${c.id} ${ch.id}`;
        assert.ok(ch.title && ch.summary && ch.outcomes.length >= 2, `${at}: title, summary, 2+ outcomes`);
        assert.ok(ch.steps.some((s) => s.kind === "lesson"), `${at}: at least one written lesson`);
        for (const s of ch.steps) {
          assert.ok(s.kind === "practice" || s.minutes > 0, `${at} ${s.title}: minutes`);
          if (s.kind === "video") {
            assert.match(s.youtubeId, /^[A-Za-z0-9_-]{11}$/, `${at} ${s.title}: youtube id`);
            if (s.res !== undefined) assert.match(c.res[s.res].u, /youtu/, `${at} ${s.title}: res ${s.res} is not a YouTube resource`);
          }
          if (s.kind === "read") assert.match(s.url, /^https:\/\//, `${at} ${s.title}: https url`);
          if (s.kind === "lesson") assert.ok(s.body.length >= 3, `${at} ${s.title}: lesson too short`);
          if (s.kind === "practice") {
            assert.ok(s.steps.length >= 2, `${at} ${s.title}: steps`);
            checkQuiz(`${at} ${s.title} check`, s.check, 2, 3);
          }
        }
        checkQuiz(`${at} quiz`, ch.quiz, 5, 8);
      }
      checkQuiz(`${c.id} exam`, L.exam, 8, 12);
    });

    it(`${c.id} can't be passed by picking the longest or shortest option`, () => {
      const all = [...L.chapters.flatMap((ch) => [...ch.quiz, ...ch.steps.flatMap((s) => (s.kind === "practice" ? s.check : []))]), ...L.exam];
      const share = (pick: (...n: number[]) => number) =>
        all.filter((q) => {
          const len = q.options.map((o) => o.length);
          return len[q.answer] === pick(...len) && len.filter((n) => n === len[q.answer]).length === 1;
        }).length / all.length;
      const longest = share(Math.max);
      const shortest = share(Math.min);
      assert.ok(longest <= 0.4, `${c.id}: the correct option is the longest in ${Math.round(longest * 100)}% of questions (max 40%)`);
      assert.ok(shortest <= 0.4, `${c.id}: the correct option is the shortest in ${Math.round(shortest * 100)}% of questions (max 40%)`);
    });

    it(`${c.id} spreads correct answers across positions`, () => {
      const all = [...L.chapters.flatMap((ch) => [...ch.quiz, ...ch.steps.flatMap((s) => (s.kind === "practice" ? s.check : []))]), ...L.exam];
      const counts = [0, 0, 0, 0];
      for (const q of all) counts[q.answer] += 1;
      assert.ok(Math.max(...counts) / all.length <= 0.4, `${c.id}: answer positions ${JSON.stringify(counts)}`);
    });
  }
});
