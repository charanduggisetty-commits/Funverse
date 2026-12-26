import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { checkRateLimit, getClientIp, verifySameOrigin } from "@/lib/server/security";
import { sanitizeInputText } from "@/lib/safety";

const TtsSchema = z.object({
  text: z.string().min(1).max(600),
  locale: z.enum(["te-IN", "hi-IN", "en-IN", "ta-IN", "ml-IN"]),
});

const AZURE_VOICES: Record<string, string> = {
  "te-IN": "te-IN-ShrutiNeural",
  "hi-IN": "hi-IN-SwaraNeural",
  "en-IN": "en-IN-NeerjaNeural",
  "ta-IN": "ta-IN-PallaviNeural",
  "ml-IN": "ml-IN-SobhanaNeural",
};

const SARVAM_LANGS: Record<string, string> = {
  "te-IN": "te-IN",
  "hi-IN": "hi-IN",
  "en-IN": "en-IN",
  "ta-IN": "ta-IN",
  "ml-IN": "ml-IN",
};

function escapeXml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export async function POST(req: NextRequest) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
  }

  const rl = checkRateLimit(`tts:${getClientIp(req)}`, 30, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { available: false, error: "Rate limit exceeded" },
      { status: 429, headers: { "Retry-After": String(rl.retryAfterSec) } }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = TtsSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid TTS payload (text 1-600 chars, valid IN locale)." },
      { status: 400 }
    );
  }

  const cleanText = sanitizeInputText(parsed.data.text, 600);
  const { locale } = parsed.data;
  const provider = (process.env.TTS_PROVIDER ?? "none").toLowerCase();

  // Azure Speech Neural TTS (recommended for all 5 Indian locales)
  if (provider === "azure") {
    const key = process.env.AZURE_SPEECH_KEY?.trim();
    const region = process.env.AZURE_SPEECH_REGION?.trim() || "centralindia";
    const voice = AZURE_VOICES[locale];
    if (!key || !voice) {
      return NextResponse.json(
        { available: false, locale, reason: `Azure voice not configured for ${locale}.` },
        { status: 503 }
      );
    }

    try {
      const ssml = `<speak version='1.0' xml:lang='${locale}'><voice xml:lang='${locale}' name='${voice}'>${escapeXml(cleanText)}</voice></speak>`;
      const res = await fetch(
        `https://${region}.tts.speech.microsoft.com/cognitiveservices/v1`,
        {
          method: "POST",
          headers: {
            "Ocp-Apim-Subscription-Key": key,
            "Content-Type": "application/ssml+xml",
            "X-Microsoft-OutputFormat": "audio-16khz-128kbitrate-mono-mp3",
          },
          body: ssml,
        }
      );
      if (!res.ok) {
        return NextResponse.json(
          { available: false, locale, reason: `TTS provider unavailable for ${locale}.` },
          { status: 502 }
        );
      }
      const audio = await res.arrayBuffer();
      return new NextResponse(audio, {
        status: 200,
        headers: {
          "Content-Type": "audio/mpeg",
          "Cache-Control": "no-store",
        },
      });
    } catch {
      return NextResponse.json(
        { available: false, locale, reason: `Unable to reach TTS provider for ${locale}.` },
        { status: 502 }
      );
    }
  }

  // Sarvam AI Bulbul TTS adapter
  if (provider === "sarvam") {
    const key = process.env.SARVAM_API_KEY?.trim();
    const targetLang = SARVAM_LANGS[locale];
    if (!key || !targetLang) {
      return NextResponse.json(
        { available: false, locale, reason: `Sarvam voice not configured for ${locale}.` },
        { status: 503 }
      );
    }
    try {
      const res = await fetch("https://api.sarvam.ai/text-to-speech", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "api-subscription-key": key,
        },
        body: JSON.stringify({
          inputs: [cleanText],
          target_language_code: targetLang,
          speaker: "anushka",
          model: "bulbul:v2",
        }),
      });
      if (!res.ok) {
        return NextResponse.json(
          { available: false, locale, reason: `Sarvam TTS unavailable for ${locale}.` },
          { status: 502 }
        );
      }
      const data = (await res.json()) as { audios?: string[] };
      const b64 = data.audios?.[0];
      if (!b64) {
        return NextResponse.json(
          { available: false, locale, reason: `No audio returned for ${locale}.` },
          { status: 502 }
        );
      }
      const buf = Buffer.from(b64, "base64");
      return new NextResponse(buf, {
        status: 200,
        headers: { "Content-Type": "audio/wav", "Cache-Control": "no-store" },
      });
    } catch {
      return NextResponse.json(
        { available: false, locale, reason: `Unable to reach Sarvam TTS for ${locale}.` },
        { status: 502 }
      );
    }
  }

  // Google Cloud TTS adapter
  if (provider === "google") {
    const key = process.env.GOOGLE_TTS_API_KEY?.trim();
    if (!key) {
      return NextResponse.json(
        { available: false, locale, reason: `Google TTS key not configured for ${locale}.` },
        { status: 503 }
      );
    }
    try {
      const res = await fetch(
        `https://texttospeech.googleapis.com/v1/text:synthesize?key=${encodeURIComponent(key)}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            input: { text: cleanText },
            voice: { languageCode: locale, ssmlGender: "FEMALE" },
            audioConfig: { audioEncoding: "MP3" },
          }),
        }
      );
      if (!res.ok) {
        return NextResponse.json(
          { available: false, locale, reason: `Google TTS unavailable for ${locale}.` },
          { status: 502 }
        );
      }
      const data = (await res.json()) as { audioContent?: string };
      if (!data.audioContent) {
        return NextResponse.json(
          { available: false, locale, reason: `No audio returned for ${locale}.` },
          { status: 502 }
        );
      }
      return new NextResponse(Buffer.from(data.audioContent, "base64"), {
        status: 200,
        headers: { "Content-Type": "audio/mpeg", "Cache-Control": "no-store" },
      });
    } catch {
      return NextResponse.json(
        { available: false, locale, reason: `Unable to reach Google TTS for ${locale}.` },
        { status: 502 }
      );
    }
  }

  // Explicitly report unavailable server voice so client falls back gracefully & notifies user
  return NextResponse.json(
    {
      available: false,
      locale,
      reason: `Server TTS provider is not configured for ${locale}. Falling back to device voice.`,
    },
    { status: 503 }
  );
}
