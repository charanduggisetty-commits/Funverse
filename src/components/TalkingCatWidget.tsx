"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useApp } from "./AppContext";
import { AmmuluMascot } from "./AmmuluMascot";
import { playHappyChime } from "@/lib/audio";
import { resolvePackedAudio } from "@/lib/audioPacks";
import { assessSafety, containsLikelyPii } from "@/lib/safety";
import type { LocaleCode } from "@/types";

const FOX_LANGS: Array<{ code: LocaleCode; label: string }> = [
  { code: "te", label: "తెలుగు" },
  { code: "hi", label: "हिन्दी" },
  { code: "en", label: "EN" },
  { code: "ta", label: "தமிழ்" },
  { code: "ml", label: "മലയാളം" },
];

const FOX_GREET_BY_LANG: Record<LocaleCode, string> = {
  te: "హాయ్ మిత్రమా! నేను ఫాక్సీని! కథలు, జోక్స్, పొడుపుకథలు అడగండి!",
  hi: "नमस्ते दोस्त! मैं फ़ॉक्सी हूँ! कहानी, जोक या पहेली पूछो!",
  en: "Hi friend! I'm Foxy, your friendly jungle fox! Ask me for jokes, stories, riddles, fun facts, or tap Dance Beat!",
  ta: "வணக்கம் நண்பா! நான் ஃபாக்ஸி! கதை, விடுகதை அல்லது நகைச்சுவை கேளுங்கள்!",
  ml: "നമസ്കാരം കൂട്ടുകാരാ! ഞാൻ ഫോക്സി! കഥ, കടങ്കഥ അല്ലെങ്കിൽ തമാശ ചോദിക്കൂ!",
};

interface FoxMsg {
  id: number;
  role: "child" | "fox";
  text: string;
  safetyFlag?: "safe" | "sensitive" | "danger" | "injection";
}

const FOX_JOKES = [
  "Why did the fox jump into the music class? To find the best tail-beat! 😄",
  "Why was the math book smiling? Because it solved all its puzzles! 📚",
  "What do you call a sleeping dinosaur? A dino-snore! 🦖",
  "Why did the banana go to the doctor? Because it wasn't peeling well! 🍌",
  "Why did the squirrel bring a ladder? To reach the high-nuts! 🐿️",
  "What do you call a bear with no teeth? A gummy bear! 🐻",
];

const FOX_STORIES = [
  "📖 Deep in the sunlit jungle, a little fox heard a cricket singing off-key. Instead of giggling, Foxy clapped along and soon the whole forest danced! Moral: Kindness turns tiny songs into big joy. 🌿",
  "📖 One starry night, a sleepy owl forgot where he put his soft blanket. Rabbit and Foxy brought dry warm leaves and smiled, 'Sharing feels cozy!' Moral: Small kindness feels like a big hug! 🌙",
  "📖 A tiny paper boat floated down a forest stream. When a playful frog splashed a wave, Foxy cheered, 'Keep going!' and the boat sailed right to the sunny shore! ⛵",
];

const FOX_RIDDLES = [
  "🧩 Riddle: I have keys that open no locks, and you can play happy songs on me. What am I? Answer: A piano! 🎹",
  "🧩 Riddle: I follow you in the golden sun, yet hide when night arrives. What am I? Answer: Your shadow! ☀️",
  "🧩 Riddle: The more you dry yourself with me, the wetter I get! What am I? Answer: A towel! 🛁",
];

const FOX_FACTS = [
  "🌟 Fun Fact: Real foxes have super sharp ears — they can hear a tiny watch ticking under soft grass! 🦊",
  "🌟 Fun Fact: Butterflies taste flowers with their tiny feet! 🦋",
  "🌟 Fun Fact: Sea otters hold hands while sleeping so they stay close to their friends! 🦦",
  "🌟 Fun Fact: Honey never spoils — even very old jars stay sweet! 🍯",
];

type VoiceGender = "female" | "male";

interface VoicePreset {
  id: string;
  label: string;
  pitch: number;
  rate: number;
}

const FEMALE_PRESETS: VoicePreset[] = [
  { id: "f-sweet", label: "Clear Fox", pitch: 1.1, rate: 0.96 },
  { id: "f-bubbly", label: "Cheerful", pitch: 1.16, rate: 1.02 },
  { id: "f-story", label: "Storyteller", pitch: 1.06, rate: 0.9 },
];

const MALE_PRESETS: VoicePreset[] = [
  { id: "m-friendly", label: "Friendly Fox", pitch: 0.94, rate: 0.96 },
  { id: "m-playful", label: "Playful", pitch: 1.02, rate: 1.02 },
  { id: "m-calm", label: "Calm", pitch: 0.88, rate: 0.9 },
];

function speakFoxVoice(
  text: string,
  lang: string,
  gender: VoiceGender,
  preset: VoicePreset,
  voiceOffset: number,
  speedMultiplier: number,
  onEnd?: () => void
): void {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) {
    onEnd?.();
    return;
  }
  window.speechSynthesis.cancel();
  const clean = text.replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, "").slice(0, 420);
  const utter = new SpeechSynthesisUtterance(clean);

  const voices = window.speechSynthesis.getVoices();
  const isFemale = (name: string) =>
    /female|woman|shruti|swara|neerja|pallavi|sobhana|heera|kalpana|veena|samantha|aria|jenny|zira|priya|kavya/i.test(
      name
    );
  const isMale = (name: string) =>
    /male|man|ravi|prabhat|madhur|mohan|valluvar|midhun|david|mark|guy|daniel|james|george|alex|rishi/i.test(
      name
    );
  const matcher = gender === "female" ? isFemale : isMale;
  const prefix = lang.split("-")[0].toLowerCase();

  const exactGender = voices.filter(
    (v) => v.lang.toLowerCase() === lang.toLowerCase() && matcher(v.name)
  );
  const prefixGender = voices.filter(
    (v) => v.lang.toLowerCase().startsWith(prefix) && matcher(v.name)
  );
  const anyGender = voices.filter((v) => matcher(v.name));
  const anyPrefix = voices.filter((v) => v.lang.toLowerCase().startsWith(prefix));

  const pool =
    exactGender.length > 0
      ? exactGender
      : prefixGender.length > 0
        ? prefixGender
        : anyGender.length > 0
          ? anyGender
          : anyPrefix;

  const picked = pool.length > 0 ? pool[voiceOffset % pool.length] : null;
  if (picked) {
    utter.voice = picked;
    utter.lang = picked.lang;
  } else {
    utter.lang = lang;
  }

  utter.pitch = preset.pitch;
  utter.rate = Math.max(0.5, Math.min(1.75, preset.rate * speedMultiplier));
  utter.volume = 0.96;
  utter.onend = () => onEnd?.();
  utter.onerror = () => onEnd?.();
  window.speechSynthesis.speak(utter);
}

const FOX_CHIPS = [
  { label: "😄 Joke", prompt: "Tell me a funny joke" },
  { label: "📖 Mini Story", prompt: "Tell me a sweet short story" },
  { label: "🧩 Riddle", prompt: "Give me a fun riddle" },
  { label: "🌟 Fun Fact", prompt: "Share a cool fun fact" },
  { label: "💖 Cheer Up", prompt: "I feel a little sad, cheer me up" },
  { label: "👋 Say Hi", prompt: "Hello Foxy!" },
];

/**
 * Floating Talking Jungle Fox ("Foxy") widget at the bottom of every Funverse page.
 * Replaces Sweet Cat / Meowti completely.
 */
export function TalkingCatWidget() {
  const { locale, setLocale, speechLocale, ageGroup, soundOn, voiceSpeed, setVoiceSpeed, awardStars } = useApp();
  const [open, setOpen] = useState(false);
  const [talking, setTalking] = useState(false);
  const [loading, setLoading] = useState(false);
  const [input, setInput] = useState("");
  const [voiceGender, setVoiceGender] = useState<VoiceGender>("female");
  const [presetIdx, setPresetIdx] = useState(0);
  const [voiceOffset, setVoiceOffset] = useState(0);
  const sfxRef = useRef<HTMLAudioElement | null>(null);

  const jokeIdxRef = useRef(0);
  const storyIdxRef = useRef(0);
  const riddleIdxRef = useRef(0);
  const factIdxRef = useRef(0);
  const cheerIdxRef = useRef(0);

  const [messages, setMessages] = useState<FoxMsg[]>([
    {
      id: 1,
      role: "fox",
      text: "Hi friend! I'm Foxy, your friendly jungle fox! Ask me for jokes, stories, riddles, fun facts, or tap Dance Beat! 🦊",
      safetyFlag: "safe",
    },
  ]);
  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, open]);

  useEffect(() => {
    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
      sfxRef.current?.pause();
    };
  }, []);

  const activePresets = voiceGender === "female" ? FEMALE_PRESETS : MALE_PRESETS;
  const activePreset = activePresets[presetIdx % activePresets.length];

  const playClip = (src: string, line: string) => {
    if (sfxRef.current) sfxRef.current.pause();
    setMessages((prev) => [...prev, { id: Date.now() + 1, role: "fox", text: line, safetyFlag: "safe" }]);
    if (!soundOn) return;
    try {
      const audio = new Audio();
      audio.volume = 0.9;
      sfxRef.current = audio;
      setTalking(true);
      audio.onended = () => setTalking(false);
      audio.onerror = () => setTalking(false);
      void resolvePackedAudio(src).then((url) => {
        audio.src = url;
        void audio.play().catch(() => {
          setTalking(false);
          playHappyChime();
        });
      });
    } catch {
      setTalking(false);
    }
  };

  const replyWithFox = (text: string, safetyFlag: FoxMsg["safetyFlag"] = "safe") => {
    setMessages((prev) => [...prev, { id: Date.now() + 1, role: "fox", text, safetyFlag }]);
    if (soundOn) {
      setTalking(true);
      speakFoxVoice(text, speechLocale, voiceGender, activePreset, voiceOffset, voiceSpeed, () =>
        setTalking(false)
      );
    }
  };

  const previewVoice = (nextGender: VoiceGender, nextPresetIdx: number, nextOffset: number) => {
    if (!soundOn) return;
    if (sfxRef.current) sfxRef.current.pause();
    const mp3 = `/audio/foxy_voices/${locale}/${nextGender}/greet.mp3`;
    try {
      const a = new Audio();
      a.playbackRate = voiceSpeed;
      a.volume = 0.96;
      sfxRef.current = a;
      setTalking(true);
      a.onended = () => setTalking(false);
      a.onerror = () => {
        const preset = (nextGender === "female" ? FEMALE_PRESETS : MALE_PRESETS)[nextPresetIdx % 3];
        speakFoxVoice(FOX_GREET_BY_LANG[locale], speechLocale, nextGender, preset, nextOffset, voiceSpeed, () =>
          setTalking(false)
        );
      };
      void resolvePackedAudio(mp3).then((url) => {
        a.src = url;
        void a.play().catch(() => {
          setTalking(false);
        });
      });
    } catch {
      setTalking(false);
    }
  };

  const getInstantFoxReply = (text: string): string | null => {
    const lower = text.toLowerCase();
    if (/\b(joke|funny|laugh|comedy|haha)\b/.test(lower)) {
      const reply = FOX_JOKES[jokeIdxRef.current % FOX_JOKES.length];
      jokeIdxRef.current += 1;
      return `Hee-hee! Here is a fun fox joke: ${reply}`;
    }
    if (/\b(story|tale|bedtime|moral)\b/.test(lower)) {
      const reply = FOX_STORIES[storyIdxRef.current % FOX_STORIES.length];
      storyIdxRef.current += 1;
      return `${reply} (Visit Stories for all 52 stories!)`;
    }
    if (/\b(riddle|puzzle|brain teaser)\b/.test(lower)) {
      const reply = FOX_RIDDLES[riddleIdxRef.current % FOX_RIDDLES.length];
      riddleIdxRef.current += 1;
      return reply;
    }
    if (/\b(fact|did you know|amazing)\b/.test(lower)) {
      const reply = FOX_FACTS[factIdxRef.current % FOX_FACTS.length];
      factIdxRef.current += 1;
      return reply;
    }
    if (/\b(how are you|who are you|your name)\b/.test(lower)) {
      return "I'm Foxy, your friendly talking jungle fox in Funverse! My fluffy tail wags whenever we chat! 🦊";
    }
    if (/\b(sad|upset|bored|tired|lonely|cry|cheer me up)\b/.test(lower)) {
      return "Aww, big fluffy fox hug! Take one calm happy breath — want a joke, a story, or my silly Dance Beat? 💖";
    }
    if (/\b(hi|hello|hey|namaste|vanakkam|namaskaram)\b/.test(lower)) {
      return "Hi sweet friend! Welcome to the jungle! Want a joke, a story, or a cool fact? 🦊";
    }
    if (/\b(bye|goodbye|see you)\b/.test(lower)) {
      return "Bye-bye friend! Come visit me in the sunlit jungle anytime! 🌿";
    }
    return null;
  };

  const sendToFox = async (raw: string) => {
    const clean = raw.trim().slice(0, 400);
    if (!clean || loading) return;

    setMessages((prev) => [...prev, { id: Date.now(), role: "child", text: clean }]);
    setInput("");

    const safety = assessSafety(clean);
    if (safety.category === "safe" && locale === "en") {
      const instant = getInstantFoxReply(clean);
      if (instant) {
        if (Math.random() > 0.72) awardStars(1);
        const piiWarn = containsLikelyPii(clean)
          ? " (Please never share phone numbers or emails!)"
          : "";
        replyWithFox(instant + piiWarn, "safe");
        return;
      }
    }

    setLoading(true);
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: clean, locale, ageGroup }),
      });
      const data = (await res.json()) as {
        reply?: string;
        safetyFlag?: FoxMsg["safetyFlag"];
      };
      replyWithFox(
        data.reply ?? "I'm not sure about that one, let's ask a teacher — or tap Joke or Mini Story!",
        data.safetyFlag ?? "safe"
      );
    } catch {
      replyWithFox(
        "Let's ask a teacher about that — or tap Joke or Dance Beat right now!",
        "safe"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col items-end gap-2">
      {open && (
        <div className="w-[348px] max-w-[calc(100vw-2rem)] overflow-hidden rounded-3xl border-4 border-[#C79A3B] bg-white shadow-2xl">
          {/* Header — Warm Beige + Fox Orange */}
          <div className="flex items-center justify-between bg-gradient-to-r from-[#E3D4B9] via-[#F2E9D8] to-[#DECDB0] px-4 py-2.5 text-[#2F261D] border-b-2 border-[#C79A3B]">
            <div className="flex items-center gap-2">
              <AmmuluMascot mood={talking ? "talking" : "happy"} size={48} label="Foxy talking fox" />
              <div className="leading-tight">
                <div className="text-sm font-extrabold">Foxy Talking Fox</div>
                <div className="text-[10px] font-bold text-[#6B4F3A]">
                  Jokes · Stories · Dance Beat
                </div>
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              <Link
                href="/foxy"
                className="rounded-full bg-[#F47A38] px-2.5 py-1 text-[10px] font-extrabold text-white shadow-sm"
              >
                3D View
              </Link>
              <button
                type="button"
                aria-label="Close talking fox"
                onClick={() => setOpen(false)}
                className="rounded-full bg-[#6B4F3A]/15 px-2.5 py-1 text-xs font-extrabold hover:bg-[#6B4F3A]/25"
              >
                ✕
              </button>
            </div>
          </div>

          {/* 5-Language Switcher Bar */}
          <div className="flex flex-wrap items-center justify-center gap-1 border-b border-[#E3D4B9] bg-[#FFF8E6] px-2 py-1.5">
            {FOX_LANGS.map((fl) => (
              <button
                key={fl.code}
                type="button"
                onClick={() => {
                  setLocale(fl.code);
                  setMessages((prev) => [
                    ...prev,
                    { id: Date.now() + 1, role: "fox", text: FOX_GREET_BY_LANG[fl.code], safetyFlag: "safe" },
                  ]);
                  if (soundOn) {
                    if (sfxRef.current) sfxRef.current.pause();
                    const a = new Audio();
                    a.playbackRate = voiceSpeed;
                    a.volume = 0.96;
                    sfxRef.current = a;
                    setTalking(true);
                    a.onended = () => setTalking(false);
                    a.onerror = () => setTalking(false);
                    void resolvePackedAudio(`/audio/foxy_voices/${fl.code}/${voiceGender}/greet.mp3`).then((url) => {
                      a.src = url;
                      void a.play().catch(() => setTalking(false));
                    });
                  }
                }}
                className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold transition ${
                  locale === fl.code
                    ? "bg-[#2E6B40] text-white"
                    : "border border-[#DECDB0] bg-white text-[#2F261D]"
                }`}
              >
                {fl.label}
              </button>
            ))}
          </div>

          {/* Female / Male Voice Switcher */}
          <div className="flex flex-wrap items-center justify-between gap-1.5 border-b border-[#E3D4B9] bg-[#FAF6ED] px-3 py-2">
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => {
                  setVoiceGender("female");
                  setPresetIdx(0);
                  previewVoice("female", 0, voiceOffset);
                }}
                className={`rounded-full px-2.5 py-0.5 text-[11px] font-extrabold transition ${
                  voiceGender === "female"
                    ? "bg-[#F47A38] text-white"
                    : "border border-[#C9B38F] bg-white text-[#2F261D]"
                }`}
              >
                ♀ Female
              </button>
              <button
                type="button"
                onClick={() => {
                  setVoiceGender("male");
                  setPresetIdx(0);
                  previewVoice("male", 0, voiceOffset);
                }}
                className={`rounded-full px-2.5 py-0.5 text-[11px] font-extrabold transition ${
                  voiceGender === "male"
                    ? "bg-[#6B4F3A] text-white"
                    : "border border-[#C9B38F] bg-white text-[#2F261D]"
                }`}
              >
                ♂ Male
              </button>
            </div>
            <button
              type="button"
              onClick={() => {
                const nextP = (presetIdx + 1) % activePresets.length;
                const nextO = voiceOffset + 1;
                setPresetIdx(nextP);
                setVoiceOffset(nextO);
                previewVoice(voiceGender, nextP, nextO);
              }}
              className="rounded-full border border-[#C79A3B] bg-[#FFF3B0] px-2.5 py-0.5 text-[10px] font-extrabold text-[#2F261D]"
            >
              🎤 {activePreset.label} ↻
            </button>
          </div>

          {/* Speed + Fun Clips Bar */}
          <div className="flex flex-wrap items-center justify-between gap-1 border-b border-[#E3D4B9] bg-white px-3 py-1.5 text-[10px] font-extrabold text-[#2F261D]">
            <div className="flex items-center gap-1">
              <span>Speed:</span>
              {([0.5, 1, 1.5] as const).map((sp) => (
                <button
                  key={sp}
                  type="button"
                  onClick={() => setVoiceSpeed(sp)}
                  className={`rounded-full px-2 py-0.5 ${
                    voiceSpeed === sp ? "bg-[#6B4F3A] text-white" : "border border-[#DECDB0]"
                  }`}
                >
                  {sp === 1 ? "1.0x" : `${sp}x`}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => playClip("/audio/story_sfx/cartoon_dance.mp3", "💃 Aha! Hoy! Let's dance!")}
                className="rounded-full bg-[#F47A38] px-2 py-0.5 text-white"
              >
                🎵 Dance
              </button>
              <button
                type="button"
                onClick={() => {
                  const clips = [
                    { src: "/audio/cheer.mp3", msg: "🎉 Woo-hoo! Keep smiling!" },
                    { src: "/audio/quiz/win/win_adiri.mp3", msg: "🔥 Adiri! Awesome!" },
                    { src: "/audio/quiz/win/win_develop.mp3", msg: "⭐ You're a star!" },
                    { src: "/audio/quiz/win/win_inkosari.mp3", msg: "😄 Inkosari! Yay!" },
                  ];
                  const c = clips[cheerIdxRef.current % clips.length];
                  cheerIdxRef.current += 1;
                  playClip(c.src, c.msg);
                }}
                className="rounded-full bg-[#E85D75] px-2 py-0.5 text-white"
              >
                😂 Cheer
              </button>
              <button
                type="button"
                onClick={() => playClip("/audio/foxy/wake_up.mp3", "🔔 Wake Up Foxy clip!")}
                className="rounded-full bg-[#C79A3B] px-2 py-0.5 text-white"
              >
                🔔 Wake
              </button>
            </div>
          </div>

          {/* Messages */}
          <div className="max-h-52 space-y-2 overflow-y-auto bg-[#FBF8F1] p-3">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex ${m.role === "child" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[86%] rounded-2xl px-3.5 py-2 text-xs font-semibold leading-relaxed whitespace-pre-wrap ${
                    m.role === "child"
                      ? "bg-[#6B4F3A] text-white"
                      : m.safetyFlag === "danger"
                        ? "border-2 border-[#9E2A3B] bg-[#F6E4E9] text-[#2F261D]"
                        : "border border-[#E3D4B9] bg-white text-[#2F261D]"
                  }`}
                >
                  {m.text}
                </div>
              </div>
            ))}
            {loading && (
              <p className="text-xs font-bold text-[#6B4F3A]">Foxy is wiggling ears &amp; thinking...</p>
            )}
            <div ref={endRef} />
          </div>

          {/* Quick Chips */}
          <div className="flex flex-wrap gap-1.5 border-t border-[#E3D4B9] bg-[#FAF6ED] px-3 py-2">
            {FOX_CHIPS.map((chip) => (
              <button
                key={chip.label}
                type="button"
                onClick={() => void sendToFox(chip.prompt)}
                className="rounded-full border border-[#C9B38F] bg-white px-2.5 py-1 text-[11px] font-bold text-[#2F261D] hover:bg-[#FFF3B0]"
              >
                {chip.label}
              </button>
            ))}
          </div>

          {/* Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void sendToFox(input);
            }}
            className="flex items-center gap-1.5 border-t border-[#E3D4B9] bg-white p-2.5"
          >
            <input
              type="text"
              maxLength={400}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Talk to Foxy..."
              className="flex-1 rounded-full border border-[#C9B38F] bg-[#FBF8F1] px-3.5 py-1.5 text-xs font-semibold text-[#2F261D] focus:border-[#F47A38] focus:outline-none"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="rounded-full bg-[#F47A38] px-3.5 py-1.5 text-xs font-extrabold text-white disabled:opacity-50"
            >
              Send
            </button>
          </form>
        </div>
      )}

      {/* Floating Fox Button */}
      <button
        type="button"
        onClick={() => {
          const next = !open;
          setOpen(next);
          if (next && soundOn) playHappyChime();
        }}
        className="group flex items-center gap-2 rounded-full border-4 border-[#C79A3B] bg-gradient-to-r from-[#FFF3D1] via-[#FFFFFF] to-[#F2E9D8] px-3 py-1 pr-4 shadow-xl transition hover:scale-105"
      >
        <AmmuluMascot mood={talking || open ? "waving" : "happy"} size={52} label="Foxy talking fox button" />
        <div className="text-left leading-tight">
          <div className="text-xs font-extrabold text-[#2F261D]">Talking Fox</div>
          <div className="text-[10px] font-bold text-[#F47A38]">Jokes · Stories · Dance</div>
        </div>
      </button>
    </div>
  );
}
