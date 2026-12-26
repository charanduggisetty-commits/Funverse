import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { WORD_DICTIONARY } from "@/data/dictionary";
import { sanitizeAiReply, sanitizeInputText } from "@/lib/safety";
import { checkRateLimit, getClientIp, verifySameOrigin } from "@/lib/server/security";
import type { LocaleCode } from "@/types";

const TranslateSchema = z.object({
  text: z.string().min(1).max(120),
  from: z.enum(["en", "te", "hi", "ta", "ml"]).default("en"),
});

const ALL_LANGS: LocaleCode[] = ["te", "hi", "en", "ta", "ml"];

async function fetchMyMemory(text: string, from: LocaleCode, to: LocaleCode): Promise<string | null> {
  if (from === to) return text;
  try {
    const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=${from}|${to}`;
    const res = await fetch(url, { signal: AbortSignal.timeout(5500) });
    if (!res.ok) return null;
    const data = (await res.json()) as {
      responseData?: { translatedText?: string };
      responseStatus?: number;
    };
    const out = data.responseData?.translatedText?.trim();
    if (!out || data.responseStatus === 403 || data.responseStatus === 429) return null;
    return sanitizeAiReply(out).slice(0, 180);
  } catch {
    return null;
  }
}

async function fetchEnglishDefinition(word: string): Promise<{
  partOfSpeech: string;
  definition: string;
  example?: string;
} | null> {
  if (!/^[A-Za-z][A-Za-z\s'-]{0,40}$/.test(word)) return null;
  try {
    const clean = word.trim().split(/\s+/)[0].toLowerCase();
    const res = await fetch(
      `https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(clean)}`,
      { signal: AbortSignal.timeout(4500) }
    );
    if (!res.ok) return null;
    const data = (await res.json()) as Array<{
      meanings?: Array<{
        partOfSpeech?: string;
        definitions?: Array<{ definition?: string; example?: string }>;
      }>;
    }>;
    const firstMeaning = data?.[0]?.meanings?.[0];
    const firstDef = firstMeaning?.definitions?.[0];
    if (!firstDef?.definition) return null;
    return {
      partOfSpeech: sanitizeAiReply(firstMeaning?.partOfSpeech ?? "word"),
      definition: sanitizeAiReply(firstDef.definition).slice(0, 260),
      example: firstDef.example ? sanitizeAiReply(firstDef.example).slice(0, 180) : undefined,
    };
  } catch {
    return null;
  }
}

/**
 * Unlimited 5-language dictionary & word translator endpoint.
 * 1) Instant check against local curated WORD_DICTIONARY.
 * 2) Live translation across te, hi, en, ta, ml via MyMemory + English dictionary definition via dictionaryapi.dev.
 * 3) Safe rate limiting, input length limit, zero logging of user input.
 */
export async function POST(req: NextRequest) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
  }

  const ip = getClientIp(req);
  const rl = checkRateLimit(`translate:${ip}`, 40, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many lookups right now. Please pause for a moment." },
      { status: 429, headers: { "Retry-After": String(rl.retryAfterSec) } }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = TranslateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please enter a word or short phrase (1–120 characters)." },
      { status: 400 }
    );
  }

  const text = sanitizeInputText(parsed.data.text, 120);
  const from = parsed.data.from;
  const lower = text.toLowerCase();

  // 1. Instant local reviewed dictionary match
  const localMatch = WORD_DICTIONARY.find((entry) =>
    Object.values(entry.words).some((w) => w.toLowerCase() === lower)
  );
  if (localMatch) {
    const def = await fetchEnglishDefinition(localMatch.words.en);
    return NextResponse.json({
      query: text,
      from,
      translations: localMatch.words,
      definition: def,
      source: "local-dictionary",
    });
  }

  // 2. Live unlimited translation across all 5 languages in parallel
  const pairs = await Promise.all(
    ALL_LANGS.map(async (to) => {
      const translated = await fetchMyMemory(text, from, to);
      return [to, translated] as const;
    })
  );

  const translations: Record<LocaleCode, string> = {
    te: text,
    hi: text,
    en: text,
    ta: text,
    ml: text,
  };
  let anyLive = false;
  for (const [lang, val] of pairs) {
    if (val) {
      translations[lang] = val;
      if (lang !== from) anyLive = true;
    }
  }

  const englishWord = from === "en" ? text : translations.en;
  const def = await fetchEnglishDefinition(englishWord);

  return NextResponse.json({
    query: text,
    from,
    translations,
    definition: def,
    source: anyLive ? "live-dictionary" : "offline-fallback",
  });
}
