import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { instantLiveMistakes } from "@/lib/liveMistakes";
import { diagnoseWord } from "@/lib/tajweedAnalyzer";
import { parseTajweedVerse } from "@/lib/tajweedColors";
import { cleanSettings, DEFAULT_SETTINGS } from "@/lib/settings";
import { TAFSIRS } from "@/lib/quranContent";
import type { LiveStatus } from "@/lib/quranMatcher";

describe("v59 · mistakes show at once while reciting (no waiting for the verse end)", () => {
  const st: LiveStatus[] = ["CORRECT", "ERROR", "CORRECT", "WARNING", "ERROR", "PENDING", "PENDING", "PENDING"];
  it("a wrong word behind the cursor is red in the middle of the verse", () => {
    expect(instantLiveMistakes([...st], 4)).toEqual(["CORRECT", "ERROR", "CORRECT", "WARNING", "PENDING", "PENDING", "PENDING", "PENDING"]);
  });
  it("the word being said stays neutral until the reciter moves on", () => {
    expect(instantLiveMistakes([...st], 1)[1]).toBe("PENDING");
    expect(instantLiveMistakes([...st], 2)[1]).toBe("ERROR");
  });
  it("green shows at once", () => expect(instantLiveMistakes(["CORRECT", "CORRECT", "PENDING"], 1)).toEqual(["CORRECT", "CORRECT", "PENDING"]));
});

describe("v38 · what went wrong in a word (from the phonemes)", () => {
  it("skipped word", () => expect(diagnoseWord("لَاا", null)).toEqual(["missing"]));
  it("madd too short", () => expect(diagnoseWord("ررَحِۦۦۦۦم", "ررَحِۦۦم")).toContain("madd"));
  it("ghunnah missing", () => expect(diagnoseWord("ءِننننَ", "ءِنَ")).toContain("ghunnah"));
  it("ikhfa read clearly", () => expect(diagnoseWord("يُںںںفِقُۥۥۥۥن", "يُنفِقُۥۥۥۥن")).toContain("ikhfa"));
  it("qalqalah missing", () => expect(diagnoseWord("لفَلَقڇ", "لفَلَق")).toContain("qalqalah"));
  it("heavy letter read light", () => expect(diagnoseWord("صصِرَااطَ", "سسِرَااطَ")).toContain("tafkheem"));
  it("only vowels differ", () => expect(diagnoseWord("لَم", "لِم")).toEqual(["harakat"]));
  it("other letters", () => expect(diagnoseWord("كِتَاابُ", "مَسجِدُ")).toEqual(["letters"]));
});

describe("v38 · Tajweed colours", () => {
  it("splits Quran.com's tajweed text into the Mushaf's words (rule spanning two words, hizb mark, verse end)", () => {
    const v = parseTajweedVerse("ذ<tajweed class=madda_normal>َٲ</tajweed>لِكَ <tajweed class=ham_wasl>ٱ</tajweed>لْكِتَ<tajweed class=madda_normal>ـٰ</tajweed>بُ هُ<tajweed class=idgham_wo_ghunnah>دًى ل</tajweed>ِّلْمُتَّقِينَ <span class=end>٢</span>");
    expect(v).toHaveLength(4);
    expect(v[0]).toEqual([{ text: "ذ" }, { text: "َٲ", cls: "madda_normal" }, { text: "لِكَ" }]);
    expect(v[2]).toEqual([{ text: "هُ" }, { text: "دًى", cls: "idgham_wo_ghunnah" }]);
    expect(v[3]![0]).toEqual({ text: "ل", cls: "idgham_wo_ghunnah" });
    const h = parseTajweedVerse("۞ إِنَّ ٱللَّهَ <span class=end>٢٦</span>");
    expect(h).toHaveLength(2);
    expect(h[0]!.map((x) => x.text).join("")).toBe("۞ إِنَّ");
  });
  it("matches the Mushaf word counts of Al-Fatiha", () => {
    const words = (JSON.parse(readFileSync("public/mushaf/words.json", "utf8")) as { surahs: string[][][] }).surahs;
    const v = parseTajweedVerse("<tajweed class=ham_wasl>ٱ</tajweed>لْحَمْدُ لِلَّهِ رَبِّ <tajweed class=ham_wasl>ٱ</tajweed>لْعَـٰلَم<tajweed class=madda_permissible>ِي</tajweed>نَ <span class=end>٢</span>");
    expect(v.length).toBe(words[0]![1]!.length);
  });
});

describe("v38 · settings and German meanings", () => {
  it("defaults and cleaning", () => {
    expect(DEFAULT_SETTINGS.mushafStyle).toBe("madinah");
    expect(DEFAULT_SETTINGS.tajweedColors).toBe(false);
    const c = cleanSettings({ ...DEFAULT_SETTINGS, mushafStyle: "warsh" as never, quranFontSize: 99, tajweedColors: "yes" as never });
    expect(c.mushafStyle).toBe("madinah");
    expect(c.quranFontSize).toBe(28);
    expect(c.tajweedColors).toBe(false);
  });
  it("offers Bubenheim under German, marked as meanings (no copyrighted tafsir)", () => {
    const de = TAFSIRS.filter((t) => t.language === "de");
    expect(de.map((t) => t.id)).toEqual(["de-bubenheim-meanings"]);
    expect(de[0]!.meanings).toBe(true);
    expect(JSON.stringify(TAFSIRS)).not.toMatch(/ilm/i);
  });
});
