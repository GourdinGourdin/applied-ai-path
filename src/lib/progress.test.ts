import assert from "node:assert/strict";
import { before, beforeEach, describe, it } from "node:test";
import { todayKey } from "./curriculum";
import type { ProgressState } from "./progress";

// progress.ts reads localStorage and listens to window "storage" events when it loads, so give it a
// browser-like window first, with a stored state that is partly corrupt.
const KEY = "aap-progress-v1";
const store = new Map<string, string>();
let failWrites = false;
const storage = {
  getItem: (k: string) => store.get(k) ?? null,
  setItem: (k: string, v: string) => {
    if (failWrites) throw new DOMException("Quota exceeded", "QuotaExceededError");
    store.set(k, v);
  },
  removeItem: (k: string) => void store.delete(k),
  clear: () => store.clear(),
};
const win = new EventTarget();
Object.defineProperty(globalThis, "window", { value: win, configurable: true, writable: true });
Object.defineProperty(globalThis, "localStorage", { value: storage, configurable: true, writable: true });
const storageEvent = (key: string | null) => win.dispatchEvent(Object.assign(new Event("storage"), { key }));

store.set(
  KEY,
  JSON.stringify({
    v: 1,
    done: { "p0-r0": 1_765_000_000_000, "p0-r1": "yes", "p0-r2": -1, "p99-x0": 1_765_000_000_000 },
    practice: null,
    xpLog: { "2026-12-01": 50, "not-a-day": 3, "2026-12-02": -4, "2026-02-30": 10 },
    prefs: { hpw: 0, bg: "pro", start: "2026-02-30", dailyGoal: "lots", track: "full", fast: "yes", extra: 1 },
  }),
);

type Mod = typeof import("./progress");
let m: Mod;
const snap = () => m.progressStore.getSnapshot();
const exportOf = (s: Partial<ProgressState>) => JSON.stringify({ v: 1, done: {}, practice: {}, xpLog: {}, prefs: {}, ...s });

before(async () => {
  m = await import("./progress");
});

describe("loading stored progress", () => {
  it("repairs a corrupt stored state instead of crashing", () => {
    const s = snap();
    assert.deepEqual(s.practice, {}, "practice: null becomes an empty object");
    // Ticks with a bad timestamp are dropped; unknown but well-formed ids stay (a newer build may have added them).
    assert.deepEqual(s.done, { "p0-r0": 1_765_000_000_000, "p99-x0": 1_765_000_000_000 });
    assert.deepEqual(s.xpLog, { "2026-12-01": 50 });
    assert.deepEqual(s.prefs, { bg: "some", hpw: 5, start: "", fast: false, dailyGoal: 100, track: "full" });
  });

  it("falls back to an empty state for missing, unparseable or other-version data", () => {
    for (const raw of [null, "{not json", JSON.stringify({ v: 2, done: {} }), JSON.stringify([]), JSON.stringify({ v: 1, done: null }), JSON.stringify({ v: 1, done: [] })]) {
      if (raw === null) store.delete(KEY);
      else store.set(KEY, raw);
      storageEvent(KEY);
      assert.deepEqual(snap().done, {}, String(raw));
      assert.deepEqual(snap().prefs, m.defaultPrefs, String(raw));
    }
  });

  it("fills prefs saved before newer fields existed with the defaults", () => {
    store.set(KEY, JSON.stringify({ v: 1, done: {}, prefs: { bg: "dev", hpw: 20 } }));
    storageEvent(KEY);
    assert.deepEqual(snap().prefs, { ...m.defaultPrefs, bg: "dev", hpw: 20 });
    assert.deepEqual(snap().practice, {});
    assert.deepEqual(snap().xpLog, {});
  });
});

describe("store snapshots", () => {
  beforeEach(() => m.progressActions.reset());

  it("returns stable references, so useSyncExternalStore doesn't loop", () => {
    const { getSnapshot, getServerSnapshot } = m.progressStore;
    assert.equal(getServerSnapshot(), getServerSnapshot());
    assert.equal(getSnapshot(), getSnapshot());
    const before = getSnapshot();
    m.progressActions.toggle("p0-r0");
    assert.notEqual(getSnapshot(), before);
    assert.equal(getSnapshot(), getSnapshot());
    assert.deepEqual(getServerSnapshot().done, {}, "the server snapshot never changes");
  });

  it("does nothing (and keeps the same snapshot) when a toggle doesn't change anything", () => {
    const s0 = snap();
    m.progressActions.toggle("p0-r0", false);
    assert.equal(snap(), s0);
  });

  it("notifies subscribers once per change and stops after unsubscribe", () => {
    let calls = 0;
    const off = m.progressStore.subscribe(() => calls++);
    m.progressActions.toggle("p0-r0");
    m.progressActions.setPrefs({ hpw: 20 });
    assert.equal(calls, 2);
    off();
    m.progressActions.toggle("p0-r0");
    assert.equal(calls, 2);
  });
});

describe("toggle and XP log", () => {
  beforeEach(() => m.progressActions.reset());

  it("adds an item's XP to today's log and saves", () => {
    m.progressActions.toggle("p0-x0");
    const today = todayKey();
    assert.equal(snap().xpLog[today], 50);
    assert.ok(snap().done["p0-x0"] > 0);
    assert.deepEqual(JSON.parse(store.get(KEY)!).done, snap().done);
    m.progressActions.toggle("p0-x0", true);
    assert.equal(snap().xpLog[today], 50, "ticking twice doesn't double the XP");
    m.progressActions.toggle("p0-x0");
    assert.equal(snap().xpLog[today], 0);
    assert.equal(snap().done["p0-x0"], undefined);
  });

  it("takes XP back from the day the item was ticked, not from today", () => {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yKey = todayKey(yesterday);
    m.progressActions.importJson(exportOf({ done: { "p0-x0": yesterday.getTime() }, xpLog: { [yKey]: 50 } }));
    m.progressActions.toggle("p0-r0");
    m.progressActions.toggle("p0-x0");
    assert.equal(snap().xpLog[todayKey()], 25, "today's goal keeps its XP");
    assert.equal(snap().xpLog[yKey], 0);
  });

  it("never lets a day's XP go negative", () => {
    m.progressActions.importJson(exportOf({ done: { "p0-a0": Date.now() } }));
    m.progressActions.toggle("p0-a0");
    assert.ok(Object.values(snap().xpLog).every((x) => x >= 0));
  });
});

describe("prefs", () => {
  beforeEach(() => m.progressActions.reset());

  it("merges partial updates", () => {
    m.progressActions.setPrefs({ hpw: 20 });
    m.progressActions.setPrefs({ track: "full", start: "2027-01-04" });
    assert.deepEqual(snap().prefs, { ...m.defaultPrefs, hpw: 20, track: "full", start: "2027-01-04" });
  });

  it("clamps or rejects values the UI can't produce", () => {
    m.progressActions.setPrefs({ hpw: 1000, dailyGoal: -5, start: "2026-13-40" });
    assert.equal(snap().prefs.hpw, m.HPW_MAX);
    assert.equal(snap().prefs.dailyGoal, m.defaultPrefs.dailyGoal);
    assert.equal(snap().prefs.start, "");
    m.progressActions.setPrefs({ hpw: Number.NaN, bg: undefined });
    assert.equal(snap().prefs.hpw, m.defaultPrefs.hpw);
    assert.equal(snap().prefs.bg, m.defaultPrefs.bg);
  });

  it("keeps any date a date input can produce, so typing a year isn't interrupted", () => {
    m.progressActions.setPrefs({ start: "0002-01-15" });
    assert.equal(snap().prefs.start, "0002-01-15");
  });
});

describe("export and import", () => {
  beforeEach(() => m.progressActions.reset());

  it("round-trips an export", () => {
    m.progressActions.toggle("p0-r0");
    m.progressActions.ratePractice("iq-0-0", "know");
    m.progressActions.setPrefs({ bg: "dev", track: "full" });
    const json = m.progressActions.exportJson();
    const before = snap();
    m.progressActions.reset();
    assert.deepEqual(m.progressActions.importJson(json), { items: 1, dropped: 0 });
    assert.deepEqual(snap(), before);
  });

  it("rejects anything that isn't a progress export, and leaves progress untouched", () => {
    m.progressActions.toggle("p0-r0");
    const before = snap();
    const bad = ["", "not json", "null", "[]", "42", '"text"', '{"v":2,"done":{}}', '{"v":1}', '{"v":1,"done":null}', '{"v":1,"done":[]}', '{"v":"1","done":{}}'];
    for (const json of bad) assert.throws(() => m.progressActions.importJson(json), /Not a progress file/, json);
    assert.equal(snap(), before);
  });

  it("drops unknown ids and wrongly typed entries, and reports how many ticks it dropped", () => {
    const res = m.progressActions.importJson(
      JSON.stringify({
        v: 1,
        done: { "p0-r0": 1_765_000_000_000, "p99-r0": 1, "p0-r999": 1, "p0-r01": 1, "iq-99-0": 1, "p0-x0": "yesterday", "p0-x1": null, "iq-0-1": 1_765_000_000_000 },
        practice: { "iq-0-0": "know", "iq-0-1": "maybe", "iq-99-0": "review", "p0-r0": "know" },
        xpLog: { "2026-12-01": 75, "2026-12-02": "a lot", yesterday: 10 },
        prefs: { track: "sprint", bg: "new", hpw: 12, dailyGoal: 200 },
      }),
    );
    assert.deepEqual(res, { items: 2, dropped: 6 });
    assert.deepEqual(Object.keys(snap().done).sort(), ["iq-0-1", "p0-r0"]);
    assert.deepEqual(snap().practice, { "iq-0-0": "know" });
    assert.deepEqual(snap().xpLog, { "2026-12-01": 75 });
    assert.deepEqual(snap().prefs, { ...m.defaultPrefs, track: "sprint", bg: "new", hpw: 12, dailyGoal: 200 });
  });

  it("treats null or array sections as empty instead of crashing later", () => {
    m.progressActions.importJson(exportOf({ practice: null, xpLog: [], prefs: null } as unknown as ProgressState));
    assert.deepEqual(snap().practice, {});
    assert.deepEqual(snap().xpLog, {});
    assert.deepEqual(snap().prefs, m.defaultPrefs);
  });
});

describe("other tabs and storage failures", () => {
  beforeEach(() => {
    failWrites = false;
    m.progressActions.reset();
  });

  it("reloads once when another tab writes progress, and ignores other keys", () => {
    let calls = 0;
    const off = m.progressStore.subscribe(() => calls++);
    const off2 = m.progressStore.subscribe(() => calls++);
    store.set(KEY, exportOf({ done: { "p1-r5": 1_765_000_000_000 } }));
    storageEvent("aap-theme");
    assert.deepEqual(snap().done, {});
    assert.equal(calls, 0);
    storageEvent(KEY);
    assert.deepEqual(snap().done, { "p1-r5": 1_765_000_000_000 });
    assert.equal(calls, 2, "each subscriber hears about it once");
    off();
    off2();
  });

  it("starts over when another tab clears storage", () => {
    m.progressActions.toggle("p0-r0");
    store.clear();
    storageEvent(null);
    assert.deepEqual(snap().done, {});
  });

  it("keeps working in memory when the browser refuses to save, and says so", () => {
    assert.equal(m.progressStore.storageOk(), true);
    failWrites = true;
    m.progressActions.toggle("p0-r0");
    assert.ok(snap().done["p0-r0"]);
    assert.equal(m.progressStore.storageOk(), false);
    failWrites = false;
    m.progressActions.toggle("p0-r1");
    assert.equal(m.progressStore.storageOk(), true);
  });
});
