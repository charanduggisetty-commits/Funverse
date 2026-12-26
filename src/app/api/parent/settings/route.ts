import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  SESSION_COOKIE_NAME,
  getServerDailyLimit,
  isParentAuthenticated,
  setServerDailyLimit,
  verifyCsrfToken,
} from "@/lib/server/parentAuth";
import { clearWrongAnswerReports, listWrongAnswerReports } from "@/lib/server/reports";
import { LOCALE_LIST } from "@/i18n";
import { checkRateLimit, getClientIp, verifySameOrigin } from "@/lib/server/security";

const SettingsSchema = z.object({
  dailyLimitMinutes: z.number().int().min(5).max(240),
});

export async function GET(req: NextRequest) {
  if (!isParentAuthenticated(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const rl = checkRateLimit(`parent-get:${getClientIp(req)}`, 30, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ error: "Rate limit exceeded" }, { status: 429 });
  }

  return NextResponse.json({
    dailyLimitMinutes: getServerDailyLimit(),
    reports: listWrongAnswerReports(),
    translations: LOCALE_LIST.map((l) => ({
      code: l.code,
      nativeName: l.nativeName,
      englishName: l.englishName,
      reviewStatus: l.reviewStatus,
      reviewerNote: l.reviewerNote,
    })),
  });
}

export async function POST(req: NextRequest) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
  }
  if (!isParentAuthenticated(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!verifyCsrfToken(req)) {
    return NextResponse.json({ error: "Invalid CSRF token" }, { status: 403 });
  }
  const rl = checkRateLimit(`parent-post:${getClientIp(req)}`, 20, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ error: "Rate limit exceeded" }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = SettingsSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Daily limit must be between 5 and 240 minutes." },
      { status: 400 }
    );
  }

  const saved = setServerDailyLimit(parsed.data.dailyLimitMinutes);
  return NextResponse.json({ ok: true, dailyLimitMinutes: saved });
}

export async function DELETE(req: NextRequest) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
  }
  if (!isParentAuthenticated(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!verifyCsrfToken(req)) {
    return NextResponse.json({ error: "Invalid CSRF token" }, { status: 403 });
  }

  clearWrongAnswerReports();
  const res = NextResponse.json({ ok: true, deleted: true });
  res.cookies.delete(SESSION_COOKIE_NAME);
  return res;
}
