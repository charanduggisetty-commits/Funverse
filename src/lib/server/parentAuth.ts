import crypto from "crypto";
import { NextRequest } from "next/server";

export const SESSION_COOKIE_NAME = "cb_parent_session";
export const CSRF_COOKIE_NAME = "cb_csrf_token";
export const MAX_FAILED_ATTEMPTS = 5;
export const LOCKOUT_MS = 15 * 60 * 1000; // 15 minutes
const SESSION_TTL_MS = 2 * 60 * 60 * 1000; // 2 hours

let ephemeralSecret: string | null = null;

function getSessionSecret(): string {
  const fromEnv = process.env.SESSION_SECRET;
  if (fromEnv && fromEnv.length >= 16) return fromEnv;
  if (!ephemeralSecret) {
    ephemeralSecret = crypto.randomBytes(32).toString("hex");
  }
  return ephemeralSecret;
}

// Runtime password hash if set during first-time setup (dev/single-instance)
let runtimePasswordHash: string | null = null;
let runtimeDailyLimitMinutes = 60;

export function getStoredPasswordHash(): string | null {
  const envHash = process.env.PARENT_PASSWORD_HASH;
  if (envHash && envHash.includes(":")) return envHash;
  return runtimePasswordHash;
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(":");
  if (parts.length !== 2) return false;
  const [salt, expectedHex] = parts;
  if (!salt || !expectedHex) return false;
  try {
    const derived = crypto.scryptSync(password, salt, 64);
    const expected = Buffer.from(expectedHex, "hex");
    if (derived.length !== expected.length) return false;
    return crypto.timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}

export function setRuntimeParentPassword(password: string): string {
  const hash = hashPassword(password);
  runtimePasswordHash = hash;
  return hash;
}

export function getServerDailyLimit(): number {
  return runtimeDailyLimitMinutes;
}

export function setServerDailyLimit(mins: number): number {
  runtimeDailyLimitMinutes = Math.max(5, Math.min(240, Math.round(mins)));
  return runtimeDailyLimitMinutes;
}

// --- Lockout state after repeated failures -----------------------------------
interface LockoutEntry {
  failures: number;
  lockedUntil: number;
}

const lockoutMap = new Map<string, LockoutEntry>();

export function checkLockout(clientKey: string, nowMs = Date.now()): {
  locked: boolean;
  retryAfterSec: number;
} {
  const entry = lockoutMap.get(clientKey);
  if (!entry) return { locked: false, retryAfterSec: 0 };
  if (entry.lockedUntil > nowMs) {
    return {
      locked: true,
      retryAfterSec: Math.ceil((entry.lockedUntil - nowMs) / 1000),
    };
  }
  if (entry.lockedUntil > 0 && entry.lockedUntil <= nowMs) {
    lockoutMap.delete(clientKey);
  }
  return { locked: false, retryAfterSec: 0 };
}

export function recordAuthFailure(clientKey: string, nowMs = Date.now()): LockoutEntry {
  const existing = lockoutMap.get(clientKey) ?? { failures: 0, lockedUntil: 0 };
  const failures = existing.failures + 1;
  const lockedUntil = failures >= MAX_FAILED_ATTEMPTS ? nowMs + LOCKOUT_MS : 0;
  const next = { failures, lockedUntil };
  lockoutMap.set(clientKey, next);
  return next;
}

export function clearAuthFailures(clientKey: string): void {
  lockoutMap.delete(clientKey);
}

export function resetParentAuthForTest(): void {
  runtimePasswordHash = null;
  runtimeDailyLimitMinutes = 60;
  lockoutMap.clear();
}

// --- Signed session token ----------------------------------------------------
export function createSessionToken(nowMs = Date.now()): string {
  const nonce = crypto.randomBytes(12).toString("hex");
  const exp = nowMs + SESSION_TTL_MS;
  const payload = `${exp}.${nonce}`;
  const sig = crypto
    .createHmac("sha256", getSessionSecret())
    .update(payload)
    .digest("hex");
  return `${payload}.${sig}`;
}

export function verifySessionToken(token: string | undefined, nowMs = Date.now()): boolean {
  if (!token) return false;
  const parts = token.split(".");
  if (parts.length !== 3) return false;
  const [expStr, nonce, sig] = parts;
  const exp = Number(expStr);
  if (!Number.isFinite(exp) || exp < nowMs || !nonce || !sig) return false;
  if (!/^[0-9a-f]{64}$/i.test(sig)) return false;
  const payload = `${expStr}.${nonce}`;
  const expectedSig = crypto
    .createHmac("sha256", getSessionSecret())
    .update(payload)
    .digest("hex");
  try {
    const a = Buffer.from(sig, "hex");
    const b = Buffer.from(expectedSig, "hex");
    return a.length === b.length && crypto.timingSafeEqual(a, b);
  } catch {
    return false;
  }
}

export function generateCsrfToken(): string {
  return crypto.randomBytes(24).toString("hex");
}

export function verifyCsrfToken(req: NextRequest): boolean {
  const cookieToken = req.cookies.get(CSRF_COOKIE_NAME)?.value;
  const headerToken = req.headers.get("x-csrf-token");
  if (!cookieToken || !headerToken) return false;
  try {
    const a = Buffer.from(cookieToken);
    const b = Buffer.from(headerToken);
    return a.length === b.length && crypto.timingSafeEqual(a, b);
  } catch {
    return false;
  }
}

export function isParentAuthenticated(req: NextRequest): boolean {
  const token = req.cookies.get(SESSION_COOKIE_NAME)?.value;
  return verifySessionToken(token);
}
