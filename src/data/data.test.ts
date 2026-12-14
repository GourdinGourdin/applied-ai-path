import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { allQuestions } from "@/lib/curriculum";
import * as content from "./content";
import { courseById, courseBySlug, courses } from "./courses";
import { budget, costExample, framework, questionBank, rawCourses, studyWeek } from "./raw";
import { sprintLayers } from "./sprint";

const https = (u: string) => {
  try {
    const url = new URL(u);
    return url.protocol === "https:" && url.hostname.includes(".") && !/\s/.test(u);
  } catch {
    return false;
  }
};

describe("courses", () => {
  it("has unique ids and slugs that resolve back to the course", () => {
    assert.equal(new Set(courses.map((c) => c.id)).size, courses.length);
    assert.equal(new Set(courses.map((c) => c.slug)).size, courses.length);
    courses.forEach((c, i) => {
      assert.equal(c.id, `p${i}`, "ids follow the course order");
      assert.match(c.slug, /^[a-z0-9]+(-[a-z0-9]+)*$/);
      assert.equal(courseBySlug(c.slug), c);
      assert.equal(courseById(c.id), c);
    });
  });

  it("only appends sprint items, so the original item ids keep their meaning", () => {
    for (const raw of rawCourses) {
      const c = courseById(raw.id)!;
      const L = sprintLayers[raw.id];
      assert.equal(c.res.length, raw.res.length + (L?.addRes?.length ?? 0), raw.id);
      assert.equal(c.ex.length, raw.ex.length + (L?.addEx?.length ?? 0), raw.id);
      raw.ex.forEach((x, i) => assert.equal(c.ex[i], x));
      raw.res.forEach((r, i) => assert.equal(c.res[i].s, r.s, `${raw.id}-r${i}: a fix must not swap the resource`));
      for (const k of Object.keys(L?.fix ?? {})) assert.ok(Number(k) < raw.res.length, `${raw.id}: fix ${k} targets an existing resource`);
    }
    assert.deepEqual(Object.keys(sprintLayers).sort(), courses.map((c) => c.id).sort(), "every course has a sprint cut");
  });

  it("has sprint and full-skip indices in range and without repeats", () => {
    for (const c of courses) {
      const sp = c.sprint!;
      const check = (name: string, idx: number[], n: number) => {
        assert.equal(new Set(idx).size, idx.length, `${c.id} ${name} has repeats`);
        for (const i of idx) assert.ok(Number.isInteger(i) && i >= 0 && i < n, `${c.id} ${name} index ${i} (length ${n})`);
      };
      check("sprint.res", sp.res, c.res.length);
      check("sprint.ex", sp.ex, c.ex.length);
      check("sprint.exit", sp.exit, c.exit.length);
      if (sp.proj) {
        assert.ok(c.proj, `${c.id}: sprint project without a project`);
        check("sprint.proj.a", sp.proj.a, c.proj!.a.length);
        assert.ok(sp.proj.a.length > 0, `${c.id}: sprint project keeps at least one criterion`);
      }
      assert.ok(sp.exit.length > 0, `${c.id}: the sprint needs a self-test`);
      check("fullSkip.res", c.fullSkip?.res ?? [], c.res.length);
      check("fullSkip.ex", c.fullSkip?.ex ?? [], c.ex.length);
      for (const i of c.fullSkip?.res ?? []) assert.ok(sp.res.includes(i), `${c.id}-r${i} is hidden from both tracks`);
      for (const i of c.fullSkip?.ex ?? []) assert.ok(sp.ex.includes(i), `${c.id}-x${i} is hidden from both tracks`);
    }
  });

  it("has complete, well-formed resources", () => {
    for (const c of courses) {
      assert.ok(c.topics.length && c.exit.length && c.ex.length, `${c.id} has topics, exercises and a self-test`);
      c.res.forEach((r, i) => {
        const at = `${c.id}-r${i} (${r.t})`;
        assert.ok(https(r.u), `${at}: https URL, got ${r.u}`);
        assert.ok(r.t.trim() && r.s.trim(), `${at}: title and source`);
        assert.ok(r.h > 0 && r.h <= 60, `${at}: hours ${r.h}`);
        assert.ok(r.c === 0 || r.c === 1, `${at}: core flag`);
        assert.ok(r.w === undefined || r.w === "n" || r.w === "ns", `${at}: audience flag`);
        assert.ok(["Free", "Paid", "Freemium"].includes(r.k), `${at}: price kind`);
        for (const v of [r.t, r.s, r.n ?? ""]) assert.equal(v, v.trim(), `${at}: stray whitespace`);
      });
      const urls = c.res.map((r, i) => [r.u, i] as const).filter(([, i]) => !c.fullSkip?.res?.includes(i));
      assert.equal(new Set(urls.map(([u]) => u)).size, urls.length, `${c.id}: the same link twice in one track`);
    }
  });

  it("has no empty labels", () => {
    for (const c of courses)
      for (const s of [c.s, c.t, c.goal, c.why, ...c.topics, ...c.ex, ...c.exit, ...(c.proj ? [c.proj.t, c.proj.d, ...c.proj.a] : [])])
        assert.ok(s.trim().length > 0 && s === s.trim(), `${c.id}: "${s}"`);
  });
});

describe("question bank", () => {
  it("has unique categories and non-empty, unique questions and answers", () => {
    assert.equal(new Set(questionBank.map((g) => g.category)).size, questionBank.length);
    const seen = new Set<string>();
    for (const g of questionBank) {
      assert.ok(g.questions.length > 0, g.category);
      for (const q of g.questions) {
        assert.ok(q.q.trim().length > 10 && q.a.trim().length > 20, `${g.category}: ${q.q}`);
        assert.ok(!seen.has(q.q), `duplicate question: ${q.q}`);
        seen.add(q.q);
      }
    }
    assert.equal(new Set(allQuestions.map((q) => q.id)).size, allQuestions.length);
  });
});

describe("static content", () => {
  it("links only to https URLs", () => {
    const urls = [...content.programs.flatMap((t) => t.items.map((p) => p.url)), ...content.news.map((n) => n.url)];
    for (const u of urls) assert.ok(https(u), u);
  });

  it("points every portfolio project at a course with a project", () => {
    for (const p of content.portfolio) assert.ok(courseById(p.courseId)?.proj, p.name);
  });

  it("keeps the worked numbers consistent", () => {
    assert.equal(
      framework.reduce((a, [, min]) => a + min, 0),
      45,
      "the design framework fills 45 minutes",
    );
    assert.ok(Math.abs(studyWeek.reduce((a, [, share]) => a + share, 0) - 1) < 1e-9, "the study week shares add up to 1");
    const a = content.costAssumptions;
    const perMonth = (inPrice: number, outPrice: number, cached: boolean) => {
      const input = cached ? a.inputTokens - a.cachedPrefixTokens + a.cachedPrefixTokens * a.cachedDiscount : a.inputTokens;
      return ((input * inPrice + a.outputTokens * outPrice) / 1e6) * a.dailyUsers * a.conversationsPerUser * a.turnsPerConversation * 30;
    };
    const baseline = perMonth(a.large.input, a.large.output, false);
    const cached = perMonth(a.large.input, a.large.output, true);
    const routed = (1 - a.routedShare) * cached + a.routedShare * perMonth(a.small.input, a.small.output, true);
    assert.deepEqual(
      costExample.map(([, v]) => v),
      [baseline, cached, routed].map((v) => Math.round(v)),
    );
    assert.ok(budget.every(([label, v]) => label.trim() && v > 0));
  });
});
