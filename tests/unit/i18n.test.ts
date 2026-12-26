import { describe, it, expect } from "vitest";
import { LOCALES, LOCALE_LIST, getSpeechLocale } from "@/i18n";

function flattenKeys(obj: Record<string, unknown>, prefix = ""): string[] {
  const keys: string[] = [];
  for (const [k, v] of Object.entries(obj)) {
    const path = prefix ? `${prefix}.${k}` : k;
    if (v && typeof v === "object" && !Array.isArray(v)) {
      keys.push(...flattenKeys(v as Record<string, unknown>, path));
    } else {
      keys.push(path);
    }
  }
  return keys.sort();
}

describe("i18n — all five languages (Ammulu & Cherry branding)", () => {
  const baseKeys = flattenKeys(LOCALES.en as unknown as Record<string, unknown>);

  it("includes exactly te, hi, en, ta, ml with correct speech locales", () => {
    expect(LOCALE_LIST.map((l) => l.code)).toEqual(["te", "hi", "en", "ta", "ml"]);
    expect(getSpeechLocale("te")).toBe("te-IN");
    expect(getSpeechLocale("hi")).toBe("hi-IN");
    expect(getSpeechLocale("en")).toBe("en-IN");
    expect(getSpeechLocale("ta")).toBe("ta-IN");
    expect(getSpeechLocale("ml")).toBe("ml-IN");
  });

  it("marks every translation pack as unreviewed until native speaker approves", () => {
    for (const entry of LOCALE_LIST) {
      expect(entry.reviewStatus).toBe("unreviewed");
    }
  });

  it("has 100% key parity across all 5 languages", () => {
    for (const code of ["te", "hi", "ta", "ml"] as const) {
      const keys = flattenKeys(LOCALES[code] as unknown as Record<string, unknown>);
      expect(keys).toEqual(baseKeys);
    }
  });

  it("uses Ammulu (zero visible occurrences of older mascot name) across all 5 locales", () => {
    const collectStrings = (obj: unknown): string[] => {
      if (typeof obj === "string") return [obj];
      if (Array.isArray(obj)) return obj.flatMap(collectStrings);
      if (obj && typeof obj === "object") return Object.values(obj).flatMap(collectStrings);
      return [];
    };
    for (const code of ["te", "hi", "en", "ta", "ml"] as const) {
      const joined = collectStrings(LOCALES[code]).join(" ");
      expect(joined.toLowerCase()).not.toContain("chinnu");
      expect(joined).not.toContain("చిన్నూ");
      expect(joined).not.toContain("चिन्नू");
      expect(joined).not.toContain("சின்னு");
      expect(joined).not.toContain("ചിന്നു");
    }
  });

  it("includes Funverse branding and Childline 1098 in every language", () => {
    expect(LOCALES.en.brand.name).toBe("Funverse");
    expect(LOCALES.en.brand.subtitle).toBe("The World of Entertainment");
    expect(LOCALES.te.brand.subtitle).toBe("సరదా వినోద లోకం");
    expect(LOCALES.te.chinnu.win[0]).toBe("సూపర్! అదరగొట్టేశావు!");
    expect(LOCALES.te.chinnu.tryAgain[0]).toBe("హ్మ్, ఎక్కడో చిన్న తేడా ఉంది. మళ్ళీ చూద్దామా?");
    expect(LOCALES.te.chinnu.upset[0]).toBe("ఎందుకమ్మా అంత దిగులు? నేనున్నాగా!");
    expect(LOCALES.te.chinnu.goodbye[0]).toBe("ఈ రోజు భలే ఆడాం. మళ్ళీ కలుద్దాం!");

    for (const code of ["te", "hi", "en", "ta", "ml"] as const) {
      expect(LOCALES[code].ask.childlineText).toContain("1098");
      expect(LOCALES[code].privacy.subtitle).toContain("DPDP");
    }
  });
});
