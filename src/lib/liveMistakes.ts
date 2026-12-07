/**
 * Live word colours while reciting.
 *
 * v59: every word is coloured as soon as the reciter has moved past it — green, orange or red in the middle
 * of the verse, no waiting for the verse end (the v38 «only once the verse is finished» rule is gone).
 * The word being said (at the cursor) stays neutral until the recognizer moves on from it.
 */
import type { LiveStatus } from "@/lib/quranMatcher";

const bad = (st: LiveStatus | undefined) => st === "ERROR" || st === "WARNING";

/**
 * A word turns red / orange as soon as the reciter has moved past it (index < cursor) — no waiting for
 * the end of the verse. Words at / after the cursor stay neutral (still being heard).
 */
export function instantLiveMistakes(statuses: readonly LiveStatus[], cursor: number): LiveStatus[] {
  return statuses.map((st, i) => (bad(st) && i >= cursor ? "PENDING" : st));
}
/** Index of the first confirmed red word not yet announced (keys = token index), or -1. */
export function firstNewError(statuses: readonly LiveStatus[], announced: ReadonlySet<number>): number {
  for (let i = 0; i < statuses.length; i++) if (statuses[i] === "ERROR" && !announced.has(i)) return i;
  return -1;
}
