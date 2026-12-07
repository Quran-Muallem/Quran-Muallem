import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { createRecitationStore } from "@/context/RecitationContext";
import { DEFAULT_SETTINGS, cleanSettings } from "@/lib/settings";

describe("v59 «Neu starten» deletes the colours of the whole page / passage", () => {
  it("clearVerses drops every word of those verses and keeps the others", () => {
    const store = createRecitationStore({ persist: false });
    store.commitWords([
      { key: "2:40:1", status: "ERROR", heard: "x" }, { key: "2:40:2", status: "WARNING", heard: "y" },
      { key: "2:41:1", status: "CORRECT", heard: "z" }, { key: "2:42:1", status: "ERROR", heard: "w" },
      { key: "3:1:1", status: "ERROR", heard: "v" },
    ], "MEMORIZATION_MODE", "mushaf");
    store.clearVerses(["2:40", "2:41", "2:42"]);
    expect([...store.colors.get().keys()]).toEqual(["3:1:1"]);
  });

  it("the Mushaf and Tasmīʿ reset use it (no colour is only hidden any more)", () => {
    for (const f of ["src/components/MushafReader.tsx", "src/routes/index.tsx"]) {
      const src = readFileSync(f, "utf8");
      expect(src).toMatch(/clearVerses\(/);
      expect(src).not.toMatch(/setCleared/);
    }
  });
});

describe("v59 immediate red, Sheikh interruption off by default", () => {
  it("instantCorrection (the Sheikh's interruption) is off on a fresh install", () => {
    expect(DEFAULT_SETTINGS.instantCorrection).toBe(false);
    expect(cleanSettings({} as Parameters<typeof cleanSettings>[0]).instantCorrection).toBe(false);
    expect(cleanSettings({ instantCorrection: true } as Parameters<typeof cleanSettings>[0]).instantCorrection).toBe(true);
  });

  it("live colours no longer depend on that setting", () => {
    const src = readFileSync("src/lib/useLiveJudgement.ts", "utf8");
    expect(src).not.toMatch(/deferLiveMistakes|instant:/);
  });
});
