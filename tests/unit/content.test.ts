import { describe, it, expect } from "vitest";
import { QUIZ_BANK } from "@/data/quizzes";
import { STORIES } from "@/data/stories";
import { verifyQuizMathQuestion } from "@/lib/mathCheck";
import { addStarsToProgress, createInitialProgress, BADGE_DEFS } from "@/lib/progress";
import { PAINT_DIAGRAMS } from "@/data/paintDiagrams";

const ALL_LANGS = ["te", "hi", "en", "ta", "ml"] as const;
const ALL_AGES = ["5-7", "8-11", "12-15"] as const;

describe("Quiz bank accuracy & sourcing", () => {
  it("contains questions for every age group and every subject", () => {
    for (const age of ALL_AGES) {
      for (const subject of ["gk", "maths", "science", "logic"] as const) {
        const matches = QUIZ_BANK.filter(
          (q) => q.ageGroup === age && q.subject === subject
        );
        expect(matches.length, `Missing ${age} / ${subject}`).toBeGreaterThan(0);
      }
    }
  });

  it("verifies EVERY maths and mathCheck answer key programmatically", () => {
    const mathQs = QUIZ_BANK.filter((q) => q.subject === "maths" || q.mathCheck);
    expect(mathQs.length).toBeGreaterThan(0);
    for (const q of mathQs) {
      const check = verifyQuizMathQuestion(q);
      expect(check.valid, `${q.id}: ${check.reason}`).toBe(true);
    }
  });

  it("records a reliable source citation for EVERY GK and science question", () => {
    const factual = QUIZ_BANK.filter(
      (q) => q.subject === "gk" || q.subject === "science"
    );
    expect(factual.length).toBeGreaterThan(0);
    for (const q of factual) {
      expect(q.source?.title, `${q.id} missing source title`).toBeTruthy();
      expect(q.source?.publisher, `${q.id} missing source publisher`).toBeTruthy();
      expect(q.source?.reference, `${q.id} missing source reference`).toBeTruthy();
    }
  });

  it("has all 5 languages filled and marked unreviewed on every question", () => {
    for (const q of QUIZ_BANK) {
      expect(q.reviewStatus).toBe("unreviewed");
      for (const lang of ALL_LANGS) {
        expect(q.question[lang].trim().length).toBeGreaterThan(0);
        expect(q.hint[lang].trim().length).toBeGreaterThan(0);
        expect(q.explanation[lang].trim().length).toBeGreaterThan(0);
        for (const opt of q.options) {
          expect(opt[lang].trim().length).toBeGreaterThan(0);
        }
      }
    }
  });
});

describe("Moral stories", () => {
  it("has 3 stories adapted for all 3 age groups and 5 languages", () => {
    expect(STORIES.length).toBeGreaterThanOrEqual(3);
    for (const story of STORIES) {
      expect(story.reviewStatus).toBe("unreviewed");
      expect(story.scenes.length).toBeGreaterThanOrEqual(3);
      for (const lang of ALL_LANGS) {
        expect(story.title[lang].trim().length).toBeGreaterThan(0);
        expect(story.moral[lang].trim().length).toBeGreaterThan(0);
      }
      for (const age of ALL_AGES) {
        expect(story.quiz[age].length).toBeGreaterThan(0);
        for (const scene of story.scenes) {
          for (const lang of ALL_LANGS) {
            expect(scene.text[age][lang].trim().length).toBeGreaterThan(0);
          }
        }
      }
    }
  });
});

describe("Stars & badges scoring", () => {
  it("unlocks badges as stars accumulate", () => {
    let p = createInitialProgress();
    p = addStarsToProgress(p, 1);
    expect(p.stars).toBe(1);
    expect(p.badges).toContain("firstStar");
    p = addStarsToProgress(p, 11);
    expect(p.stars).toBe(12);
    expect(p.badges).toContain("musicStar");
    p = addStarsToProgress(p, 20);
    expect(p.badges.length).toBe(BADGE_DEFS.length);
  });
});

describe("Paint studio 100+ diagrams", () => {
  it("contains 108 unique diagrams split evenly across Easy, Medium, and Hard", () => {
    expect(PAINT_DIAGRAMS.length).toBeGreaterThanOrEqual(100);
    expect(PAINT_DIAGRAMS.length).toBe(108);
    const ids = new Set(PAINT_DIAGRAMS.map((d) => d.id));
    expect(ids.size).toBe(PAINT_DIAGRAMS.length);
    for (const diff of ["Easy", "Medium", "Hard"] as const) {
      expect(PAINT_DIAGRAMS.filter((d) => d.difficulty === diff).length).toBe(36);
    }
    for (const d of PAINT_DIAGRAMS) {
      expect(d.shapes.length).toBeGreaterThanOrEqual(5);
      const shapeIds = new Set(d.shapes.map((s) => s.id));
      expect(shapeIds.size, `Duplicate shape id in ${d.id}`).toBe(d.shapes.length);
    }
  });
});
