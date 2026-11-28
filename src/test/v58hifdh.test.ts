import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { matchLivePhonemes, phonemeRefs, type PhonemeLexicon } from "@/lib/quranAlignment";
import { HIFDH_PAUSE_MS, HifdhCorrector, findGap, verseLayout } from "@/lib/hifdhCorrection";
import { HandsFreeTracker, DEFAULT_HANDSFREE } from "@/lib/HandsFreeHifdhService";
import { DEFAULT_SALAT_CONFIG, SalatPrayerTracker } from "@/lib/SalatPrayerTracker";

const phon = JSON.parse(readFileSync("public/models/quran_phonemes.json", "utf8")) as { surahs: string[][][] };
const mushaf = JSON.parse(readFileSync("public/mushaf/words.json", "utf8")) as { surahs: string[][][] };

/** A window of verses of one surah, judged with the real phoneme matcher. */
function windowOf(surah: number, ayat: number[]) {
  const targets = ayat.map((a) => mushaf.surahs[surah - 1]![a - 1]!.join(" "));
  // as in the views: one ref per flat token (a Mushaf word with a stop mark is two tokens, the 2nd null)
  const refs = ayat.flatMap((a) => phonemeRefs(phon as unknown as PhonemeLexicon, surah, a, mushaf.surahs[surah - 1]![a - 1]!));
  const perVerse = targets.map((t) => t.split(" ").length);
  return {
    layout: verseLayout(perVerse),
    perVerse,
    judge: (said: string) => matchLivePhonemes(said, targets, refs, { final: false }),
  };
}
const ph = (s: number, a: number) => phon.surahs[s - 1]![a - 1]!.join("");
const words = (s: number, a: number) => phon.surahs[s - 1]![a - 1]!;

describe("v58 Hifdh correction — defaults", () => {
  it("the Sheikh steps in after one second in both modes", () => {
    expect(HIFDH_PAUSE_MS).toBe(1000);
    expect(DEFAULT_HANDSFREE.silenceMs).toBe(1000);
    expect(DEFAULT_SALAT_CONFIG.silenceMs).toBe(1000);
  });
});

describe("v58 Hifdh correction — what is a memorisation mistake (al-Mulk 2–5, real phonemes)", () => {
  const w = windowOf(67, [2, 3, 4, 5]);

  it("fluent recitation: no gap", () => {
    expect(findGap(w.judge(ph(67, 2) + ph(67, 3)), w.layout)).toBeNull();
  });

  it("a forgotten word inside a verse → that whole verse", () => {
    const said = ph(67, 2) + words(67, 3).filter((_, i) => i !== 1).join("");
    expect(findGap(w.judge(said), w.layout)).toEqual({ verse: 1, reason: "missingWord" });
  });

  it("two forgotten words → the same verse", () => {
    const said = ph(67, 2) + words(67, 3).filter((_, i) => i !== 1 && i !== 2).join("");
    expect(findGap(w.judge(said), w.layout)).toEqual({ verse: 1, reason: "missingWord" });
  });

  it("a skipped verse → exactly that verse", () => {
    expect(findGap(w.judge(ph(67, 2) + ph(67, 4)), w.layout)).toEqual({ verse: 1, reason: "skippedAyah" });
  });

  it("starting later (after the Sheikh's verse, or without the first verse) is not a mistake", () => {
    expect(findGap(w.judge(ph(67, 3) + ph(67, 4)), w.layout)).toBeNull();
  });

  it("a word still being said is not yet missing", () => {
    const said = ph(67, 2) + words(67, 3).slice(0, 4).join("");
    expect(findGap(w.judge(said), w.layout)).toBeNull();
  });
});

describe("v58 Hifdh correction — timing and the correction loop", () => {
  const w = windowOf(67, [2, 3, 4, 5]);

  it("stall inside a verse ≥ 1 s → the whole verse; at a verse end → the next verse", () => {
    const c = new HifdhCorrector();
    c.reset(0);
    const half = w.judge(ph(67, 2) + words(67, 3).slice(0, 4).join(""));
    c.heard(1000);
    expect(c.tick({ now: 1000, match: half, layout: w.layout, voiced: 1 })).toBeNull();
    expect(c.tick({ now: 1900, match: half, layout: w.layout, voiced: 0 })).toBeNull();
    expect(c.tick({ now: 2050, match: half, layout: w.layout, voiced: 0 })).toEqual({ verse: 1, reason: "stallInVerse" });

    const d = new HifdhCorrector();
    d.reset(0);
    const end = w.judge(ph(67, 2));
    d.heard(1000);
    d.tick({ now: 1000, match: end, layout: w.layout, voiced: 1 });
    expect(d.tick({ now: 2050, match: end, layout: w.layout, voiced: 0 })).toEqual({ verse: 1, reason: "stallNextAyah" });
  });

  it("a forgotten word interrupts at once (no pause needed)", () => {
    const c = new HifdhCorrector();
    c.reset(0);
    const m = w.judge(ph(67, 2) + words(67, 3).filter((_, i) => i !== 1).join(""));
    c.heard(500);
    expect(c.tick({ now: 500, match: m, layout: w.layout, voiced: 1.5 })).toEqual({ verse: 1, reason: "missingWord" });
  });

  it("the delay is configurable", () => {
    const c = new HifdhCorrector(3000);
    c.reset(0);
    const end = w.judge(ph(67, 2));
    c.heard(1000);
    c.tick({ now: 1000, match: end, layout: w.layout, voiced: 1 });
    expect(c.tick({ now: 2500, match: end, layout: w.layout, voiced: 0 })).toBeNull();
    expect(c.tick({ now: 4050, match: end, layout: w.layout, voiced: 0 })).toEqual({ verse: 1, reason: "stallNextAyah" });
  });

  it("hands-free: the Sheikh comes again and again until the verse sits", () => {
    const t = new HandsFreeTracker();
    t.start(0);
    t.onLocated({ surah: 67, ayah: 2 }, 0);
    const forgot = w.judge(ph(67, 2) + words(67, 3).filter((_, i) => i !== 1).join(""));
    t.heard(1000);
    expect(t.tick({ now: 1000, match: forgot, voiced: 1, tokensPerVerse: w.perVerse })).toEqual([{ type: "prompt", verse: 1, reason: "missingWord" }]);
    // The Sheikh recites; the view judges again from 67:3 with a fresh transcript.
    const w3 = windowOf(67, [3, 4, 5]);
    t.retry(9000);
    // Second attempt: the same word forgotten again → the Sheikh again.
    const again = w3.judge(words(67, 3).filter((_, i) => i !== 1).join(""));
    t.heard(10_000);
    expect(t.tick({ now: 10_000, match: again, voiced: 1, tokensPerVerse: w3.perVerse })).toEqual([{ type: "prompt", verse: 0, reason: "missingWord" }]);
    t.retry(18_000);
    // Third attempt: correct → no prompt, recitation goes on.
    const right = w3.judge(ph(67, 3) + words(67, 4).slice(0, 3).join(""));
    t.heard(19_000);
    expect(t.tick({ now: 19_000, match: right, voiced: 1, tokensPerVerse: w3.perVerse })).toEqual([]);
  });

  it("right after the Sheikh, silence alone never brings him again (the reader must try first)", () => {
    const t = new HandsFreeTracker();
    t.start(0);
    t.onLocated({ surah: 67, ayah: 2 }, 0);
    const end = w.judge(ph(67, 2));
    t.heard(1000);
    t.tick({ now: 1000, match: end, voiced: 1, tokensPerVerse: w.perVerse });
    expect(t.tick({ now: 2050, match: end, voiced: 0, tokensPerVerse: w.perVerse })).toHaveLength(1);
    t.retry(6000);
    const fresh = windowOf(67, [3, 4, 5]);
    expect(t.tick({ now: 9000, match: fresh.judge(""), voiced: 0, tokensPerVerse: fresh.perVerse })).toEqual([]);
  });
});

describe("v58 Salat companion: al-Fātiḥah is helped too", () => {
  const w = windowOf(1, [1, 2, 3, 4, 5, 6, 7]);

  it("a skipped verse of al-Fātiḥah → that verse, a stall → the next verse", () => {
    const t = new SalatPrayerTracker();
    t.start(0);
    const skipped = w.judge(ph(1, 1) + ph(1, 2) + ph(1, 4));
    t.onTranscript("phonemes", ph(1, 1) + ph(1, 2) + ph(1, 4), 1000);
    expect(t.tick({ now: 1000, match: skipped, voiced: 1, tokensPerVerse: w.perVerse })).toEqual([{ type: "prompt", verse: 2, reason: "skippedAyah" }]);

    const u = new SalatPrayerTracker();
    u.start(0);
    const stalled = w.judge(ph(1, 1) + ph(1, 2) + ph(1, 3));
    u.onTranscript("phonemes", ph(1, 1) + ph(1, 2) + ph(1, 3), 1000);
    u.tick({ now: 1000, match: stalled, voiced: 1, tokensPerVerse: w.perVerse });
    expect(u.tick({ now: 2050, match: stalled, voiced: 0, tokensPerVerse: w.perVerse })).toEqual([{ type: "prompt", verse: 3, reason: "stallNextAyah" }]);
  });

  it("no basmala said aloud is not a mistake", () => {
    expect(findGap(w.judge(ph(1, 2) + ph(1, 3) + ph(1, 4)), w.layout)).toBeNull();
  });

  it("never prompts in rukūʿ / sujūd", () => {
    const t = new SalatPrayerTracker();
    t.start(0);
    t.motionMute(500, 0);
    const m = w.judge(ph(1, 1) + ph(1, 2));
    expect(t.tick({ now: 5000, match: m, voiced: 0, tokensPerVerse: w.perVerse })).toEqual([]);
  });
});
