"use client";

import type { SpeechLocale } from "@/types";

let sharedCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!Ctx) return null;
  if (!sharedCtx) {
    sharedCtx = new Ctx();
  }
  if (sharedCtx.state === "suspended") {
    void sharedCtx.resume().catch(() => {});
  }
  return sharedCtx;
}

export function playTone(
  frequency: number,
  durationSec = 0.18,
  type: OscillatorType = "sine",
  volume = 0.12
): void {
  const ctx = getAudioContext();
  if (!ctx) return;
  try {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(frequency, ctx.currentTime);
    gain.gain.setValueAtTime(0.0001, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(volume, ctx.currentTime + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + durationSec);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + durationSec + 0.02);
  } catch {
    // Ignore autoplay errors silently
  }
}

export function playHappyChime(): void {
  playTone(523.25, 0.14, "sine", 0.1);
  setTimeout(() => playTone(659.25, 0.14, "sine", 0.1), 90);
  setTimeout(() => playTone(783.99, 0.24, "triangle", 0.11), 180);
}

export function playGentleTryAgain(): void {
  playTone(392.0, 0.18, "sine", 0.08);
  setTimeout(() => playTone(349.23, 0.22, "sine", 0.07), 120);
}

export function playPopSound(): void {
  const ctx = getAudioContext();
  if (!ctx) return;
  try {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(300, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(680, ctx.currentTime + 0.08);
    gain.gain.setValueAtTime(0.11, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.1);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.11);
  } catch {
    // Ignore
  }
}

export interface SpeakResult {
  spoke: boolean;
  source: "server" | "browser" | "unavailable";
  message?: string;
}

let activeAudio: HTMLAudioElement | null = null;

export function stopSpeaking(): void {
  if (activeAudio) {
    activeAudio.pause();
    activeAudio.currentTime = 0;
    activeAudio = null;
  }
  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    window.speechSynthesis.cancel();
  }
}

function findBrowserVoice(
  locale: SpeechLocale,
  gender: "female" | "male" = "female"
): SpeechSynthesisVoice | null {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) {
    return null;
  }
  const voices = window.speechSynthesis.getVoices();
  const isFemaleName = (name: string) =>
    /female|woman|shruti|swara|neerja|pallavi|sobhana|lekha|veena|heera|kalpana|ananya|meera|aditi|kavya|priya|samantha|zira|aria|jenny|karen|moira|tessa|natasha|google.*(hindi|telugu|tamil|malayalam)/i.test(
      name
    );
  const isMaleName = (name: string) =>
    /male|man|ravi|prabhat|madhur|mohan|valluvar|midhun|david|mark|guy|daniel|james|george|alex|rishi/i.test(
      name
    );
  const matcher = gender === "female" ? isFemaleName : isMaleName;
  const langPrefix = locale.split("-")[0].toLowerCase();

  const exactGender = voices.find(
    (v) => v.lang.toLowerCase() === locale.toLowerCase() && matcher(v.name)
  );
  if (exactGender) return exactGender;

  const exact = voices.find(
    (v) => v.lang.toLowerCase() === locale.toLowerCase()
  );
  if (exact) return exact;

  const prefixGender = voices.find(
    (v) => v.lang.toLowerCase().startsWith(langPrefix) && matcher(v.name)
  );
  if (prefixGender) return prefixGender;

  const prefixAny = voices.find((v) =>
    v.lang.toLowerCase().startsWith(langPrefix)
  );
  if (prefixAny) return prefixAny;

  // Last resort: clearest matching gender voice in English
  return voices.find((v) => matcher(v.name)) ?? null;
}

export interface SpeakOptions {
  rate?: number;
  pitch?: number;
  gender?: "female" | "male";
}

/**
 * Attempts server TTS (/api/tts) first, then falls back to crystal-clear browser speechSynthesis.
 * Always stops prior playback to prevent overlapping echo/resound.
 */
export async function speakText(
  text: string,
  locale: SpeechLocale,
  onEnd?: () => void,
  options?: SpeakOptions
): Promise<SpeakResult> {
  stopSpeaking();
  const clean = text
    .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 650);
  const gender = options?.gender ?? "female";
  const rate = Math.max(0.5, Math.min(1.5, options?.rate ?? 1));
  const naturalPitch = gender === "female" ? 1.08 : 0.92;
  const pitch = Math.max(0.8, Math.min(1.22, options?.pitch ?? naturalPitch));
  if (!clean) {
    onEnd?.();
    return { spoke: false, source: "unavailable", message: "Empty text" };
  }

  // 1. Try server TTS endpoint (configured for natural female voices in te/hi/ta/ml/en)
  if (gender === "female") {
    try {
      const res = await fetch("/api/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: clean, locale }),
      });
      if (res.ok) {
        const contentType = res.headers.get("content-type") ?? "";
        if (contentType.startsWith("audio/")) {
          const blob = await res.blob();
          const url = URL.createObjectURL(blob);
          const audio = new Audio(url);
          audio.playbackRate = rate;
          audio.volume = 0.98;
          activeAudio = audio;
          audio.onended = () => {
            URL.revokeObjectURL(url);
            activeAudio = null;
            onEnd?.();
          };
          audio.onerror = () => {
            URL.revokeObjectURL(url);
            activeAudio = null;
            onEnd?.();
          };
          await audio.play();
          return { spoke: true, source: "server" };
        }
      }
    } catch {
      // Fall through cleanly to browser speechSynthesis
    }
  }

  // 2. Fallback to browser speechSynthesis with clear, natural pitch (zero resound/distortion)
  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    const voice = findBrowserVoice(locale, gender);
    const utter = new SpeechSynthesisUtterance(clean);
    if (voice) {
      utter.voice = voice;
      utter.lang = voice.lang;
    } else {
      utter.lang = locale;
    }
    utter.rate = Math.max(0.5, Math.min(1.5, rate * 0.95));
    utter.pitch = pitch;
    utter.volume = 1.0;
    utter.onend = () => onEnd?.();
    utter.onerror = () => onEnd?.();
    window.speechSynthesis.speak(utter);
    return { spoke: true, source: voice ? "browser" : "browser" };
  }

  onEnd?.();
  return {
    spoke: false,
    source: "unavailable",
    message: `Voice for ${locale} is unavailable on this server/device.`,
  };
}
