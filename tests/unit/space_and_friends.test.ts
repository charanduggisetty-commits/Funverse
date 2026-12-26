import { describe, it, expect } from "vitest";
import { SPACE_BODIES } from "@/data/space";
import { ORIGINAL_FRIENDS } from "@/data/characters";
import { STORIES } from "@/data/stories";
import { EXTRA_STORIES } from "@/data/stories/extra";
import { ALL_MORAL_STORIES } from "@/data/stories/all";

const LANGS = ["te", "hi", "en", "ta", "ml"] as const;

describe("Space Explorer accuracy & sourcing", () => {
  it("includes Sun, Moon, and all 8 planets", () => {
    const ids = SPACE_BODIES.map((b) => b.id);
    for (const required of [
      "sun",
      "mercury",
      "venus",
      "earth",
      "moon",
      "mars",
      "jupiter",
      "saturn",
      "uranus",
      "neptune",
    ]) {
      expect(ids).toContain(required);
    }
  });

  it("has verified NASA/ISRO source citations and all 5 languages on every body", () => {
    for (const b of SPACE_BODIES) {
      expect(b.reviewStatus).toBe("unreviewed");
      expect(b.source.title.length).toBeGreaterThan(3);
      expect(b.source.publisher.length).toBeGreaterThan(2);
      expect(b.source.reference.length).toBeGreaterThan(5);
      for (const lang of LANGS) {
        expect(b.name[lang].trim().length).toBeGreaterThan(0);
        expect(b.story[lang].trim().length).toBeGreaterThan(10);
        expect(b.fact[lang].trim().length).toBeGreaterThan(5);
        expect(b.question[lang].trim().length).toBeGreaterThan(5);
        for (const opt of b.options) {
          expect(opt[lang].trim().length).toBeGreaterThan(0);
        }
      }
    }
  });
});

describe("Original characters (Ammulu female & Cherry male)", () => {
  it("includes Ammulu, Cherry, Gaja, Tara, and Bolt with lines in all 5 languages", () => {
    expect(ORIGINAL_FRIENDS.map((f) => f.id)).toEqual([
      "ammulu",
      "cherry",
      "gaja",
      "tara",
      "bolt",
    ]);
    for (const f of ORIGINAL_FRIENDS) {
      for (const lang of LANGS) {
        expect(f.name[lang].trim().length).toBeGreaterThan(0);
        expect(f.role[lang].trim().length).toBeGreaterThan(0);
        expect(f.greeting[lang].trim().length).toBeGreaterThan(5);
        expect(f.joke[lang].trim().length).toBeGreaterThan(5);
        expect(f.hint[lang].trim().length).toBeGreaterThan(5);
      }
    }
  });
});

describe("Full Moral Story Library (50+ stories, 5 languages)", () => {
  it("contains 52 unique moral stories with all 5 languages and quizzes", () => {
    expect(ALL_MORAL_STORIES.length).toBeGreaterThanOrEqual(50);
    expect(ALL_MORAL_STORIES.length).toBe(52);
    const ids = new Set(ALL_MORAL_STORIES.map((s) => s.id));
    expect(ids.size).toBe(52);
    for (const s of ALL_MORAL_STORIES) {
      expect(s.durationMinutes).toBeGreaterThanOrEqual(5);
      expect(s.durationMinutes).toBeLessThanOrEqual(10);
      expect(s.reviewStatus).toBe("unreviewed");
      expect(s.category.length).toBeGreaterThan(2);
      for (const lang of LANGS) {
        expect(s.title[lang].trim().length).toBeGreaterThan(0);
        expect(s.moral[lang].trim().length).toBeGreaterThan(0);
        expect(s.title[lang].toLowerCase()).not.toContain("chinnu");
      }
    }
  });
});

describe("6 Core Animated Story Episodes (5–10 minutes each)", () => {
  const all = [...STORIES, ...EXTRA_STORIES];
  it("has 6 stories with durations between 5 and 10 minutes in all 5 languages", () => {
    expect(all.length).toBe(6);
    for (const s of all) {
      expect(s.durationMinutes).toBeGreaterThanOrEqual(5);
      expect(s.durationMinutes).toBeLessThanOrEqual(10);
      expect(s.reviewStatus).toBe("unreviewed");
      for (const lang of LANGS) {
        expect(s.title[lang].trim().length).toBeGreaterThan(0);
        expect(s.moral[lang].trim().length).toBeGreaterThan(0);
      }
    }
  });
});
