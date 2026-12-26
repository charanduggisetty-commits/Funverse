import type { LocaleCode } from "@/types";

export interface WrongAnswerReport {
  id: string;
  questionId: string;
  locale: LocaleCode;
  note: string;
  createdAt: string;
}

let reports: WrongAnswerReport[] = [];

export function addWrongAnswerReport(input: {
  questionId: string;
  locale: LocaleCode;
  note: string;
}): WrongAnswerReport {
  const entry: WrongAnswerReport = {
    id: `rpt_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    questionId: input.questionId,
    locale: input.locale,
    note: input.note.slice(0, 200),
    createdAt: new Date().toISOString(),
  };
  reports = [entry, ...reports].slice(0, 100);
  return entry;
}

export function listWrongAnswerReports(): WrongAnswerReport[] {
  return [...reports];
}

export function clearWrongAnswerReports(): void {
  reports = [];
}
