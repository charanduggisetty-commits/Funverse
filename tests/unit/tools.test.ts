import { describe, it, expect } from "vitest";
import { evaluateCalculatorExpression } from "@/lib/calculator";
import { WORD_DICTIONARY } from "@/data/dictionary";

const LANGS = ["te", "hi", "en", "ta", "ml"] as const;

describe("Safe Casio calculator evaluator (zero eval)", () => {
  it("evaluates basic arithmetic, order of operations, decimals, and parentheses", () => {
    expect(evaluateCalculatorExpression("4+3")).toBe(7);
    expect(evaluateCalculatorExpression("12×7")).toBe(84);
    expect(evaluateCalculatorExpression("20÷4")).toBe(5);
    expect(evaluateCalculatorExpression("2+3×4")).toBe(14);
    expect(evaluateCalculatorExpression("(2+3)×4")).toBe(20);
    expect(evaluateCalculatorExpression("0.1+0.2")).toBe(0.3);
    expect(evaluateCalculatorExpression("10−4.5")).toBe(5.5);
  });

  it("rejects division by zero, code injection, and malformed input safely", () => {
    expect(evaluateCalculatorExpression("5/0")).toBeNull();
    expect(evaluateCalculatorExpression("alert(1)")).toBeNull();
    expect(evaluateCalculatorExpression("process.exit()")).toBeNull();
    expect(evaluateCalculatorExpression("2+(3")).toBeNull();
    expect(evaluateCalculatorExpression("")).toBeNull();
  });
});

describe("5-language cartoon word translator dictionary", () => {
  it("contains 40 unique illustrated words in all 5 languages", () => {
    expect(WORD_DICTIONARY.length).toBeGreaterThanOrEqual(40);
    const ids = new Set(WORD_DICTIONARY.map((w) => w.id));
    expect(ids.size).toBe(WORD_DICTIONARY.length);
    for (const item of WORD_DICTIONARY) {
      expect(item.icon.length).toBeGreaterThan(0);
      for (const lang of LANGS) {
        expect(item.words[lang].trim().length).toBeGreaterThan(0);
      }
    }
  });
});
