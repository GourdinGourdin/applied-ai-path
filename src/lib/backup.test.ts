import assert from "node:assert/strict";
import { before, beforeEach, describe, it } from "node:test";

const store = new Map<string, string>();
Object.defineProperty(globalThis, "window", { value: new EventTarget(), configurable: true, writable: true });
Object.defineProperty(globalThis, "localStorage", {
  value: { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, v) },
  configurable: true,
  writable: true,
});

const report = (url: string) => ({
  criteria: { "p1-a0": [{ label: "Has tests", ok: true, evidence: { text: "tests/", url }, fix: "Add tests." }] },
  passed: ["p1-a0"],
  warnings: [],
});

let backup: typeof import("./backup");
let progress: typeof import("./progress");
let player: typeof import("./player");
let repos: typeof import("./repo/store");

before(async () => {
  backup = await import("./backup");
  progress = await import("./progress");
  player = await import("./player");
  repos = await import("./repo/store");
});

const fill = () => {
  progress.progressActions.toggle("p1-t0", true);
  player.playerActions.setPlace("p1", { ch: "c2", step: 3 });
  player.playerActions.recordScore("p1:c1", 0.9);
  repos.repoActions.save("p1", { url: "https://github.com/me/app", checkedAt: 1, sha: "abc", report: report("https://github.com/me/app/tree/main/tests") });
};
const reset = () => {
  progress.progressActions.reset();
  player.playerActions.reset();
  repos.repoActions.reset();
};

describe("backup", () => {
  beforeEach(reset);

  it("round-trips progress, course places, quiz scores and linked repositories", () => {
    fill();
    const json = backup.exportBackup();
    reset();
    assert.deepEqual(backup.importBackup(json), { items: 1, dropped: 0 });
    assert.equal(backup.exportBackup(), json);
    assert.deepEqual(player.playerActions.snapshot(), { place: { p1: { ch: "c2", step: 3 } }, best: { "p1:c1": 0.9 } });
    assert.deepEqual(repos.repoActions.snapshot().p1.report?.passed, ["p1-a0"]);
  });

  it("imports an older export and leaves places, scores and repositories alone", () => {
    fill();
    backup.importBackup(JSON.stringify({ v: 1, done: { "p0-t0": 1_765_000_000_000 }, practice: {}, xpLog: {}, prefs: {} }));
    assert.deepEqual(Object.keys(progress.progressStore.getSnapshot().done), ["p0-t0"]);
    assert.equal(player.playerActions.snapshot().best["p1:c1"], 0.9);
    assert.ok(repos.repoActions.snapshot().p1);
  });

  it("changes nothing when the file isn't a backup", () => {
    fill();
    const before = backup.exportBackup();
    for (const bad of ["", "{}", '{"player":{},"repos":{}}']) assert.throws(() => backup.importBackup(bad), /Not a progress file/);
    assert.equal(backup.exportBackup(), before);
  });

  it("drops unknown courses, malformed entries and reports with unsafe links", () => {
    backup.importBackup(
      JSON.stringify({
        v: 1,
        done: {},
        player: { place: { p1: { ch: "c1", step: -1 }, p99: { ch: "c1", step: 0 } }, best: { "p1:c1": 7, "p99:c1": 1, "p2:exam": 1 } },
        repos: {
          p1: { url: "https://github.com/me/app", checkedAt: 1, report: report("javascript:alert(1)") },
          p99: { url: "x" },
          p2: "nope",
        },
      }),
    );
    assert.deepEqual(player.playerActions.snapshot(), { place: {}, best: { "p2:exam": 1 } });
    assert.deepEqual(repos.repoActions.snapshot(), { p1: { url: "https://github.com/me/app" } });
  });
});
