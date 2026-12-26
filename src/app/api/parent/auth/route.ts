import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  CSRF_COOKIE_NAME,
  SESSION_COOKIE_NAME,
  checkLockout,
  clearAuthFailures,
  createSessionToken,
  generateCsrfToken,
  getStoredPasswordHash,
  isParentAuthenticated,
  recordAuthFailure,
  setRuntimeParentPassword,
  verifyPassword,
} from "@/lib/server/parentAuth";
import { checkRateLimit, getClientIp, verifySameOrigin } from "@/lib/server/security";

const AuthBodySchema = z.object({
  action: z.enum(["login", "setup"]),
  password: z.string().min(8).max(128),
});

const isProd = process.env.NODE_ENV === "production";

function isHttpsRequest(req: NextRequest): boolean {
  const proto = req.headers.get("x-forwarded-proto") ?? req.nextUrl.protocol.replace(":", "");
  return isProd && proto === "https";
}

function attachSessionAndCsrf(res: NextResponse, secureCookie: boolean): void {
  res.cookies.set(SESSION_COOKIE_NAME, createSessionToken(), {
    httpOnly: true,
    secure: secureCookie,
    sameSite: "strict",
    path: "/",
    maxAge: 60 * 60 * 2,
  });
  res.cookies.set(CSRF_COOKIE_NAME, generateCsrfToken(), {
    httpOnly: false, // readable by same-origin JS for double-submit header
    secure: secureCookie,
    sameSite: "strict",
    path: "/",
    maxAge: 60 * 60 * 2,
  });
}

export async function GET(req: NextRequest) {
  const authenticated = isParentAuthenticated(req);
  const needsSetup = getStoredPasswordHash() === null;
  const res = NextResponse.json({ authenticated, needsSetup });
  if (!req.cookies.get(CSRF_COOKIE_NAME)?.value) {
    res.cookies.set(CSRF_COOKIE_NAME, generateCsrfToken(), {
      httpOnly: false,
      secure: isHttpsRequest(req),
      sameSite: "strict",
      path: "/",
      maxAge: 60 * 60 * 2,
    });
  }
  return res;
}

export async function POST(req: NextRequest) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
  }

  const ip = getClientIp(req);
  const rl = checkRateLimit(`parent-auth:${ip}`, 15, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many requests" },
      { status: 429, headers: { "Retry-After": String(rl.retryAfterSec) } }
    );
  }

  const lock = checkLockout(ip);
  if (lock.locked) {
    return NextResponse.json(
      { error: "Account temporarily locked due to repeated failed attempts.", lockedOut: true },
      { status: 429, headers: { "Retry-After": String(lock.retryAfterSec) } }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = AuthBodySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Password must be 8–128 characters." },
      { status: 400 }
    );
  }

  const existingHash = getStoredPasswordHash();

  if (parsed.data.action === "setup") {
    if (existingHash !== null) {
      return NextResponse.json(
        { error: "Parent password is already configured." },
        { status: 409 }
      );
    }
    setRuntimeParentPassword(parsed.data.password);
    clearAuthFailures(ip);
    const res = NextResponse.json({ ok: true, authenticated: true });
    attachSessionAndCsrf(res, isHttpsRequest(req));
    return res;
  }

  // login flow
  if (!existingHash) {
    return NextResponse.json(
      { error: "Parent password not configured yet.", needsSetup: true },
      { status: 400 }
    );
  }

  const ok = verifyPassword(parsed.data.password, existingHash);
  if (!ok) {
    const failure = recordAuthFailure(ip);
    const locked = failure.lockedUntil > Date.now();
    return NextResponse.json(
      {
        error: locked
          ? "Too many failed attempts. Locked for 15 minutes."
          : "Incorrect password.",
        lockedOut: locked,
      },
      { status: locked ? 429 : 401 }
    );
  }

  clearAuthFailures(ip);
  const res = NextResponse.json({ ok: true, authenticated: true });
  attachSessionAndCsrf(res, isHttpsRequest(req));
  return res;
}

export async function DELETE(req: NextRequest) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
  }
  const res = NextResponse.json({ ok: true, authenticated: false });
  res.cookies.delete(SESSION_COOKIE_NAME);
  return res;
}
