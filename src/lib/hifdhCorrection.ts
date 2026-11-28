/**
 * v58 Hifdh correction — what «المراجعة الحرة» (hands-free review) and «رفيق الصلاة» (Salat companion) react to.
 * These two modes check MEMORISATION, not tilāwah detail (tajweed, a slightly mispronounced word): the Sheikh
 * steps in only when the reciter forgot something, and then always recites a WHOLE verse.
 *
 *   forgotten word inside a verse (the matcher: ERROR with nothing heard, the reader went on) → that verse
 *   a skipped verse (every word of it missing, the reader recites the next one)              → that verse
 *   a run of wrong words (slipped into a similar verse — mutashābihāt)                         → that verse
 *   stall inside a verse  (silence ≥ the threshold, verse begun)                               → that verse, from its start
 *   stall at a verse end  (silence ≥ the threshold, next verse not begun)                      → the next verse
 *
 * After the Sheikh, listening starts again at once and the verse is judged afresh (`retry`): forgetting the
 * same place again brings the Sheikh again, as often as needed — until the verse sits.
 *
 * Pure logic (no React, no audio). Shared by `HandsFreeTracker` and `SalatPrayerTracker`.
 */
import type { LiveMatch, LiveStatus } from "@/lib/quranMatcher";

/** Default reaction time: the Sheikh steps in after one second without progress. */
export const HIFDH_PAUSE_MS = 1000;
/** Range of the «delay before the Sheikh helps» setting. */
export const HIFDH_PAUSE_RANGE_MS = [1000, 6000] as const;
/** Wrong (heard but different) words in a row that count as having slipped into another verse. */
export const WRONG_RUN = 2;
/** Recited words after a gap that confirm the reader went on (the gap is not just still being said). */
const CONFIRM_AFTER_GAP = 2;
/** Share of a verse's words that are missing for it to count as skipped (the rest: matcher noise). */
const SKIPPED_SHARE = 0.6;

export type HifdhReason = "missingWord" | "skippedAyah" | "wrongWords" | "stallInVerse" | "stallNextAyah";

/** The Sheikh recites verse number `verse` (index into the current window) in full. */
export type HifdhPrompt = { verse: number; reason: HifdhReason };

/** Verse index (into the window) of each flat token, and each verse's first token. */
export type VerseLayout = { tokenVerse: readonly number[]; verseStart: readonly number[] };

export function verseLayout(tokensPerVerse: readonly number[]): VerseLayout {
  const tokenVerse: number[] = [], verseStart: number[] = [];
  tokensPerVerse.forEach((n, v) => { verseStart.push(tokenVerse.length); for (let i = 0; i < n; i++) tokenVerse.push(v); });
  return { tokenVerse, verseStart };
}

const recitedAt = (m: Pick<LiveMatch, "statuses" | "heard">, i: number) =>
  (m.statuses[i] === "CORRECT" || m.statuses[i] === "WARNING");
const missingAt = (m: Pick<LiveMatch, "statuses" | "heard">, i: number) => m.statuses[i] === "ERROR" && m.heard[i] == null;

/**
 * A forgotten word / skipped verse behind the cursor: missing words (ERROR, nothing heard) followed by
 * recited words. A gap before anything of the window was recited is not one (the reader simply started
 * later, e.g. without the basmala, or went on after the Sheikh's verse).
 */
export function findGap(m: Pick<LiveMatch, "statuses" | "heard" | "cursor">, layout: VerseLayout): HifdhPrompt | null {
  const end = Math.min(m.cursor, m.statuses.length);
  const heardOk = (k: number) => recitedAt(m, k) && m.heard[k] != null;
  let started = false;
  for (let i = 0; i < end; i++) {
    if (heardOk(i)) { started = true; continue; }
    if (!started || !missingAt(m, i)) continue;
    // the gap and what follows it
    let j = i;
    while (j < end && !heardOk(j)) j++;
    let after = 0;
    for (let k = j; k < end && after < CONFIRM_AFTER_GAP; k++) if (recitedAt(m, k)) after++; else break;
    if (after < CONFIRM_AFTER_GAP) return null; // still being said
    const v = layout.tokenVerse[i]!;
    const from = layout.verseStart[v]!, to = layout.verseStart[v + 1] ?? m.statuses.length;
    let missing = 0;
    for (let k = from; k < to; k++) if (missingAt(m, k) || (m.heard[k] == null && !recitedAt(m, k))) missing++;
    const mostlyMissing = missing / (to - from) >= SKIPPED_SHARE;
    if (mostlyMissing) {
      // Nothing recited in an earlier verse: the reader started at a later verse (or two verses begin
      // alike, e.g. 67:2 / 67:3 «الذي خلق») — not a mistake.
      let before = false;
      for (let k = 0; k < from; k++) if (heardOk(k)) { before = true; break; }
      if (!before) { started = false; i = to - 1; continue; }
      return { verse: v, reason: "skippedAyah" };
    }
    return { verse: v, reason: "missingWord" };
  }
  return null;
}

/**
 * v49: the first word NOT yet recited. Normally the matcher's cursor; but when the reciter paused on a word
 * that was mostly heard (a stop drops its last vowel, so it is not "complete"), that word was said.
 */
export function continuationToken(match: Pick<LiveMatch, "cursor" | "inProgress" | "statuses">): number {
  const ip = match.inProgress;
  if (ip && ip.token === match.cursor && ip.coverage >= 0.5) return Math.min(match.statuses.length, match.cursor + 1);
  return match.cursor;
}

/** Wrong words in a row right before `cursor` (judged words only). */
export function trailingWrong(statuses: readonly LiveStatus[], cursor: number): number {
  let n = 0;
  for (let i = Math.min(cursor, statuses.length) - 1; i >= 0; i--) {
    if (statuses[i] === "ERROR") n++;
    else break;
  }
  return n;
}

/**
 * The decision of one clock tick. Keeps the timing state (last voice, last progress, last prompt) between
 * ticks; the trackers own one each and call `reset` when a passage / verse is (re)started.
 */
export class HifdhCorrector {
  pauseMs: number;
  private lastSpeechAt = 0;
  private progressAt = 0;
  private lastPromptAt = 0;
  private lastCursor = -1;
  private recited = false;
  /** Voice heard since the last prompt (a new attempt) — a stall prompt needs one. */
  private triedSincePrompt = true;

  constructor(pauseMs = HIFDH_PAUSE_MS) { this.pauseMs = pauseMs; }

  /** A passage / the verse after a prompt starts to be judged afresh. */
  reset(now: number) {
    this.lastSpeechAt = now; this.progressAt = now; this.lastCursor = -1; this.recited = false;
  }

  /** Voice heard (the transcript grew). */
  heard(now: number) { this.lastSpeechAt = now; if (now > this.lastPromptAt) this.triedSincePrompt = true; }

  /** The Sheikh is reciting / just finished: nothing counts until the reader speaks again. */
  prompted(now: number) { this.lastPromptAt = now; this.lastSpeechAt = now; this.triedSincePrompt = false; }

  /** Timestamp of the last voice / progress / prompt (for idle timers). */
  lastActivity() { return Math.max(this.lastSpeechAt, this.progressAt, this.lastPromptAt); }
  hasRecited() { return this.recited; }

  /**
   * One tick. `voiced`: seconds of voice in the last `pauseMs` (VAD), undefined when unknown. Returns the
   * verse the Sheikh should recite now, or null.
   */
  tick(o: { now: number; match: LiveMatch; layout: VerseLayout; voiced?: number | undefined }): HifdhPrompt | null {
    const { now, match, layout } = o;
    if (match.cursor !== this.lastCursor) {
      if ((this.lastCursor >= 0 && match.cursor > this.lastCursor) || match.recited > 0) this.recited = true;
      if (this.lastCursor >= 0 || match.recited > 0) this.progressAt = now;
      this.lastCursor = match.cursor;
    }
    if (!this.recited) return null;

    // 1. Forgotten word / skipped verse: the reader went on without it → interrupt at once.
    const gap = findGap(match, layout);
    if (gap) return gap;
    if (match.done) return null;

    const quiet = o.voiced == null || o.voiced < 0.35;
    const quietFor = now - this.lastActivity();
    if (!quiet || quietFor < this.pauseMs) return null;

    // 2. Slipped into another verse (a run of wrong words), then a pause → the expected verse.
    const run = trailingWrong(match.statuses, match.cursor);
    if (run >= WRONG_RUN) {
      const v = layout.tokenVerse[Math.max(0, match.cursor - run)];
      if (v != null) return { verse: v, reason: "wrongWords" };
    }

    // 3. Stalled: only after the reader's own recitation moved on (not right after the Sheikh, not noise).
    const lastWasRecitation = this.progressAt >= this.lastSpeechAt - 1500;
    if (!lastWasRecitation || !this.triedSincePrompt) return null;
    const token = Math.min(continuationToken(match), layout.tokenVerse.length - 1);
    const v = layout.tokenVerse[token];
    if (v == null) return null;
    const atVerseStart = layout.verseStart[v] === token;
    return { verse: v, reason: atVerseStart ? "stallNextAyah" : "stallInVerse" };
  }
}
