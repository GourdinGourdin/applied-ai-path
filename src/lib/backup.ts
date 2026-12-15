"use client";
/**
 * One file that holds everything this browser knows about the learner: progress, the place in each
 * course, best quiz scores and linked repositories. It is a progress export with two extra fields,
 * so older exports still import here.
 */
import { playerActions } from "./player";
import { progressActions, progressStore } from "./progress";
import { repoActions } from "./repo/store";

const isObj = (x: unknown): x is Record<string, unknown> => typeof x === "object" && x !== null && !Array.isArray(x);

export const exportBackup = () =>
  JSON.stringify({ ...progressStore.getSnapshot(), player: playerActions.snapshot(), repos: repoActions.snapshot() });

/**
 * Replace this browser's data with a backup. Throws, changing nothing, when it isn't one. An export
 * from before course places and repositories were included leaves those two as they are.
 */
export function importBackup(json: string) {
  const result = progressActions.importJson(json);
  const raw = JSON.parse(json) as Record<string, unknown>;
  if (isObj(raw.player)) playerActions.restore(raw.player);
  if (isObj(raw.repos)) repoActions.restore(raw.repos);
  return result;
}
