import en from "./locales/en.json";
import te from "./locales/te.json";
import hi from "./locales/hi.json";
import ta from "./locales/ta.json";
import ml from "./locales/ml.json";
import type { LocaleCode, ReviewStatus, SpeechLocale } from "@/types";

export type TranslationDict = typeof en;

export const LOCALES: Record<LocaleCode, TranslationDict> = {
  te,
  hi,
  en,
  ta,
  ml,
};

export const LOCALE_LIST: Array<{
  code: LocaleCode;
  nativeName: string;
  englishName: string;
  speechLocale: SpeechLocale;
  reviewStatus: ReviewStatus;
  reviewerNote: string;
}> = [
  {
    code: "te",
    nativeName: "తెలుగు",
    englishName: "Telugu",
    speechLocale: "te-IN",
    reviewStatus: te._reviewStatus as ReviewStatus,
    reviewerNote: te._reviewerNote,
  },
  {
    code: "hi",
    nativeName: "हिन्दी",
    englishName: "Hindi",
    speechLocale: "hi-IN",
    reviewStatus: hi._reviewStatus as ReviewStatus,
    reviewerNote: hi._reviewerNote,
  },
  {
    code: "en",
    nativeName: "English",
    englishName: "English",
    speechLocale: "en-IN",
    reviewStatus: en._reviewStatus as ReviewStatus,
    reviewerNote: en._reviewerNote,
  },
  {
    code: "ta",
    nativeName: "தமிழ்",
    englishName: "Tamil",
    speechLocale: "ta-IN",
    reviewStatus: ta._reviewStatus as ReviewStatus,
    reviewerNote: ta._reviewerNote,
  },
  {
    code: "ml",
    nativeName: "മലയാളം",
    englishName: "Malayalam",
    speechLocale: "ml-IN",
    reviewStatus: ml._reviewStatus as ReviewStatus,
    reviewerNote: ml._reviewerNote,
  },
];

export function isLocaleCode(value: unknown): value is LocaleCode {
  return typeof value === "string" && value in LOCALES;
}

export function getSpeechLocale(code: LocaleCode): SpeechLocale {
  return (LOCALES[code]._speechLocale as SpeechLocale) ?? "en-IN";
}

export function pickRandomLine(lines: string[], seed?: number): string {
  if (!lines.length) return "";
  if (typeof seed === "number") {
    return lines[Math.abs(seed) % lines.length];
  }
  return lines[Math.floor(Math.random() * lines.length)];
}
