import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { QUIZ_BANK } from "@/data/quizzes";
import { sanitizeInputText } from "@/lib/safety";
import { checkRateLimit, getClientIp, verifySameOrigin } from "@/lib/server/security";
import { addWrongAnswerReport } from "@/lib/server/reports";

const ReportSchema = z.object({
  questionId: z.string().min(1).max(40),
  locale: z.enum(["te", "hi", "en", "ta", "ml"]),
  note: z.string().max(200).optional(),
});

export async function POST(req: NextRequest) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
  }

  const rl = checkRateLimit(`report:${getClientIp(req)}`, 15, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many reports submitted. Please try later." },
      { status: 429, headers: { "Retry-After": String(rl.retryAfterSec) } }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = ReportSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid report payload" }, { status: 400 });
  }

  const exists = QUIZ_BANK.some((q) => q.id === parsed.data.questionId);
  if (!exists) {
    return NextResponse.json({ error: "Unknown question ID" }, { status: 404 });
  }

  const cleanNote = sanitizeInputText(parsed.data.note ?? "", 200);
  const entry = addWrongAnswerReport({
    questionId: parsed.data.questionId,
    locale: parsed.data.locale,
    note: cleanNote,
  });

  return NextResponse.json({ ok: true, id: entry.id }, { status: 201 });
}
