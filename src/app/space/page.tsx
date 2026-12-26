"use client";

import React, { useEffect, useRef, useState } from "react";
import { useApp } from "@/components/AppContext";
import { SPACE_BODIES, type SpaceBody } from "@/data/space";
import { TaraAstronaut } from "@/components/Characters";
import { ToySvg } from "@/components/ToySvgs";
import { playGentleTryAgain, playHappyChime, playTone, speakText, stopSpeaking } from "@/lib/audio";
import { resolvePackedAudio } from "@/lib/audioPacks";
import { grantStickerGift } from "@/lib/stickers";

const SPACE_BGM_NOTES = [293.66, 349.23, 440.0, 523.25, 440.0, 392.0, 329.63, 261.63];

export default function SpaceExplorerPage() {
  const { t, locale, speechLocale, soundOn, voiceSpeed, setVoiceSpeed, awardStars } = useApp();
  const [selected, setSelected] = useState<SpaceBody>(SPACE_BODIES[0]);
  const [speaking, setSpeaking] = useState(false);
  const [voiceWarning, setVoiceWarning] = useState<string | null>(null);
  const [answerIdx, setAnswerIdx] = useState<number | null>(null);
  const [earnedIds, setEarnedIds] = useState<string[]>([]);
  const [spaceMusicOn, setSpaceMusicOn] = useState(false);
  const [cheerNote, setCheerNote] = useState<string | null>(null);
  const noteStepRef = useRef(0);
  const cheerRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    if (!spaceMusicOn || !soundOn || speaking) return;
    const id = setInterval(() => {
      playTone(SPACE_BGM_NOTES[noteStepRef.current % SPACE_BGM_NOTES.length], 0.36, "sine", 0.028);
      noteStepRef.current += 1;
    }, 520);
    return () => clearInterval(id);
  }, [spaceMusicOn, soundOn, speaking]);

  useEffect(() => {
    return () => {
      stopSpeaking();
      cheerRef.current?.pause();
    };
  }, []);

  const playSpaceCheer = () => {
    setCheerNote("🚀 Blast off! Awesome space exploring!");
    setTimeout(() => setCheerNote(null), 2600);
    if (!soundOn) return;
    stopSpeaking();
    setSpeaking(false);
    if (cheerRef.current) cheerRef.current.pause();
    try {
      const a = new Audio();
      a.volume = 0.85;
      cheerRef.current = a;
      void resolvePackedAudio("/audio/cheer.mp3").then((url) => {
        a.src = url;
        void a.play().catch(() => playHappyChime());
      });
    } catch {
      playHappyChime();
    }
  };

  const pickBody = (body: SpaceBody) => {
    stopSpeaking();
    setSpeaking(false);
    setVoiceWarning(null);
    setAnswerIdx(null);
    setSelected(body);
  };

  const handleListen = async () => {
    if (speaking) {
      stopSpeaking();
      setSpeaking(false);
      return;
    }
    setVoiceWarning(null);
    setSpeaking(true);
    // Peaceful, clear narration combining story + General Knowledge explanation!
    const fullNarration = `${selected.story[locale]}  ${selected.fact[locale]}`;
    const res = await speakText(
      fullNarration,
      speechLocale,
      () => setSpeaking(false),
      { rate: Math.max(0.5, voiceSpeed * 0.86), pitch: 1.04, gender: "female" }
    );
    if (!res.spoke) {
      setSpeaking(false);
      setVoiceWarning(t.stories.voiceUnavailable);
    }
  };

  const submitQuiz = (idx: number) => {
    setAnswerIdx(idx);
    if (idx === selected.correctIndex) {
      if (!earnedIds.includes(selected.id)) {
        setEarnedIds((prev) => [...prev, selected.id]);
        awardStars(1);
        grantStickerGift("Space");
      } else if (soundOn) {
        playHappyChime();
      }
    } else if (soundOn) {
      playGentleTryAgain();
    }
  };

  return (
    <div className="space-y-6">
      {/* Header with Tara & Kite toy */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <TaraAstronaut size={78} speaking={speaking} />
          <div>
            <h1 className="text-3xl font-extrabold text-nav">Space Explorer</h1>
            <p className="text-sm font-medium text-ink/80">
              Tap the Sun, Moon, or any planet — Tara tells a short story and asks a question!
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSpaceMusicOn((v) => !v)}
            className={`rounded-full px-3.5 py-1.5 text-xs font-extrabold shadow transition ${
              spaceMusicOn ? "bg-[#2E6B40] text-white" : "border-2 border-[#C9B38F] bg-white text-[#2F261D]"
            }`}
          >
            {spaceMusicOn ? "🎶 Space Music ON" : "🎵 Space Music OFF"}
          </button>
          <button
            type="button"
            onClick={playSpaceCheer}
            className="cb-btn-orange rounded-full px-3.5 py-1.5 text-xs font-extrabold"
          >
            📣 Space Cheer!
          </button>
          <ToySvg kind="kite" size={64} />
        </div>
      </div>

      {cheerNote && (
        <div className="rounded-2xl border-2 border-[#C79A3B] bg-[#FFF3B0] px-4 py-2 text-center text-sm font-extrabold text-[#2F261D]">
          {cheerNote}
        </div>
      )}

      {/* Interactive Solar System Selector */}
      <div className="cb-card overflow-hidden border-2 border-purple-border bg-[#3E523D] p-4 shadow-lg sm:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
          {SPACE_BODIES.map((b) => {
            const active = selected.id === b.id;
            const visited = earnedIds.includes(b.id);
            return (
              <button
                key={b.id}
                type="button"
                onClick={() => pickBody(b)}
                className={`group flex flex-col items-center gap-1 rounded-2xl border-2 px-3 py-2 transition hover:-translate-y-1 ${
                  active
                    ? "border-btn-yellow bg-white/20 ring-2 ring-btn-yellow"
                    : "border-white/15 bg-white/5 hover:border-sky-card"
                }`}
              >
                <span className="relative flex h-12 w-12 items-center justify-center">
                  <span
                    className="rounded-full shadow-md transition group-hover:scale-110"
                    style={{
                      width: Math.min(44, Math.max(20, b.sizePx * 0.85)),
                      height: Math.min(44, Math.max(20, b.sizePx * 0.85)),
                      backgroundColor: b.color,
                      boxShadow: b.kind === "star" ? "0 0 18px #FFD23F" : `inset -5px -4px 0 ${b.accent}`,
                    }}
                  />
                  {b.hasRing && (
                    <span className="pointer-events-none absolute h-3.5 w-12 rounded-full border-2 border-btn-yellow/90 rotate-[-14deg]" />
                  )}
                </span>
                <span className="text-xs font-bold text-white">
                  {b.name[locale]} {visited ? "★" : ""}
                </span>
              </button>
            );
          })}
        </div>

        {/* Gentle orbiting visual strip */}
        <div className="relative mx-auto flex h-36 max-w-md items-center justify-center overflow-hidden rounded-2xl border border-white/10 bg-[#2F3F2E]">
          <span className="absolute left-8 top-5 h-2 w-2 rounded-full bg-white animate-star-twinkle" />
          <span className="absolute right-12 top-8 h-2.5 w-2.5 rounded-full bg-btn-yellow animate-star-twinkle" />
          <span className="absolute bottom-6 left-16 h-1.5 w-1.5 rounded-full bg-sky-card animate-star-twinkle" />
          <div className="absolute h-28 w-28 rounded-full border border-dashed border-white/30" />
          <div
            className="h-12 w-12 rounded-full"
            style={{ backgroundColor: "#FFD23F", boxShadow: "0 0 24px #FF8C32" }}
          />
          <div className="animate-orbit absolute h-28 w-28">
            <span
              className="absolute -top-2.5 left-1/2 h-5 w-5 -translate-x-1/2 rounded-full border border-white/60"
              style={{ backgroundColor: selected.kind === "star" ? "#7A9A78" : selected.color }}
            />
          </div>
        </div>
      </div>

      {/* Tara's Story Card */}
      <div className="cb-card border-2 border-sky-border bg-sky-card p-5 shadow-md sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
          <TaraAstronaut size={96} speaking={speaking} className="shrink-0" />
          <div className="flex-1 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-2xl font-extrabold text-ink">
                {selected.name[locale]}
              </h2>
              <div className="flex flex-wrap items-center gap-2">
                <div className="flex items-center gap-0.5 rounded-full border border-charcoal/20 bg-white/80 p-0.5">
                  {([0.5, 1, 1.5] as const).map((sp) => (
                    <button
                      key={sp}
                      type="button"
                      onClick={() => setVoiceSpeed(sp)}
                      className={`rounded-full px-2 py-0.5 text-[11px] font-extrabold ${
                        voiceSpeed === sp ? "bg-[#9E2A3B] text-white" : "text-charcoal"
                      }`}
                    >
                      {sp === 1 ? "1.0x" : `${sp}x`}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => void handleListen()}
                  className="cb-btn-orange rounded-full px-4 py-1.5 text-sm font-extrabold"
                >
                  {speaking ? `⏸ ${t.stories.pause}` : `🌌 Listen Peacefully (Story + GK)`}
                </button>
              </div>
            </div>

            <div className="rounded-2xl border border-[#C9B38F] bg-white/95 p-4 shadow-sm space-y-2">
              <div className="flex flex-wrap items-center gap-2 text-xs font-extrabold uppercase text-[#6B4F3A]">
                <span className="rounded-full bg-[#FFF3B0] px-2.5 py-0.5 text-[#2F261D]">
                  Type: {selected.kind === "star" ? "⭐ Star" : selected.kind === "moon" ? "🌙 Moon" : "🪐 Planet"}
                </span>
                <span className="rounded-full bg-[#EBF5E6] px-2.5 py-0.5 text-[#2E6B40]">
                  Peaceful Story Narration
                </span>
              </div>
              <p className="text-base font-semibold leading-relaxed text-[#2F261D]">
                {selected.story[locale]}
              </p>
            </div>
            <div className="rounded-2xl border-2 border-[#4F8A5B]/35 bg-[#F1F7E9] px-4 py-3 text-sm font-bold text-[#1F4A2E]">
              <span className="block text-[11px] font-extrabold uppercase tracking-wide text-[#2E6B40]">
                💡 General Knowledge Fact
              </span>
              {selected.fact[locale]}
            </div>

            {voiceWarning && (
              <p className="rounded-xl bg-pink-card px-3 py-2 text-xs font-bold text-ink">
                {voiceWarning}
              </p>
            )}

            <p className="text-xs font-semibold text-ink/75">
              <strong>{t.quizzes.sourceLabel}:</strong> {selected.source.title} — {selected.source.publisher} ({selected.source.reference})
            </p>
          </div>
        </div>

        {/* Simple question */}
        <div className="mt-5 rounded-2xl border-2 border-sky-border/40 bg-white p-4">
          <h3 className="text-base font-extrabold text-nav">
            {selected.question[locale]}
          </h3>
          <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-3">
            {selected.options.map((opt, idx) => {
              const chosen = answerIdx === idx;
              const ok = idx === selected.correctIndex;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => submitQuiz(idx)}
                  className={`rounded-xl border-2 px-4 py-2.5 text-sm font-bold transition ${
                    chosen
                      ? ok
                        ? "border-green-border bg-green-card text-ink"
                        : "border-pink-border bg-pink-card text-ink"
                      : "border-sky-border/40 bg-cream hover:border-nav"
                  }`}
                >
                  {opt[locale]}
                </button>
              );
            })}
          </div>
          {answerIdx !== null && (
            <p className="mt-3 text-sm font-extrabold text-ink">
              {answerIdx === selected.correctIndex
                ? `🌟 ${t.chinnu.win[0]}`
                : t.chinnu.tryAgain[0]}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
