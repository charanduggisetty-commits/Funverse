"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useApp } from "@/components/AppContext";
import { QUIZ_BANK } from "@/data/quizzes";
import { AmmuluMascot } from "@/components/AmmuluMascot";
import { StarIcon } from "@/components/PictureIcons";
import { ToySvg } from "@/components/ToySvgs";
import { playGentleTryAgain, playHappyChime, playTone, stopSpeaking } from "@/lib/audio";
import { resolvePackedAudio } from "@/lib/audioPacks";
import { grantStickerGift } from "@/lib/stickers";
import { pickRandomLine } from "@/i18n";
import type { AgeGroup, QuizSubject } from "@/types";

const SUBJECTS: Array<"all" | QuizSubject> = ["all", "gk", "maths", "science", "logic"];

const WIN_CLIPS = [
  "/audio/quiz/win/win_adiri.mp3",
  "/audio/quiz/win/win_develop.mp3",
  "/audio/quiz/win/win_inkosari.mp3",
  "/audio/quiz/win/win_fire.mp3",
  "/audio/cheer.mp3",
];

const RETRY_CLIPS = [
  "/audio/quiz/retry/retry_theda.mp3",
  "/audio/quiz/retry/retry_are.mp3",
];

const ALL_QUIZ_CLIPS = [
  { label: "Win 1 · Adiri!", src: "/audio/quiz/win/win_adiri.mp3", kind: "win" as const },
  { label: "Win 2 · Develop!", src: "/audio/quiz/win/win_develop.mp3", kind: "win" as const },
  { label: "Win 3 · Inkosari!", src: "/audio/quiz/win/win_inkosari.mp3", kind: "win" as const },
  { label: "Win 4 · Fire!", src: "/audio/quiz/win/win_fire.mp3", kind: "win" as const },
  { label: "Win 5 · Cheer!", src: "/audio/cheer.mp3", kind: "win" as const },
  { label: "Try 1 · Theda!", src: "/audio/quiz/retry/retry_theda.mp3", kind: "retry" as const },
  { label: "Try 2 · Are!", src: "/audio/quiz/retry/retry_are.mp3", kind: "retry" as const },
];

interface QuizLevel {
  id: 1 | 2 | 3 | 4;
  name: string;
  badge: string;
  ageTarget: AgeGroup | "mix";
  maxQuestions: number;
  bonusStars: number;
  accent: string;
}

const QUIZ_LEVELS: QuizLevel[] = [
  { id: 1, name: "Level 1: Easy", badge: "🌱 Easy", ageTarget: "5-7", maxQuestions: 4, bonusStars: 1, accent: "from-[#E8F5E4] to-white border-[#4F8A5B]" },
  { id: 2, name: "Level 2: Medium", badge: "✨ Medium", ageTarget: "8-11", maxQuestions: 5, bonusStars: 2, accent: "from-[#FFF8E1] to-white border-[#C79A3B]" },
  { id: 3, name: "Level 3: Hard", badge: "🔥 Hard", ageTarget: "12-15", maxQuestions: 6, bonusStars: 3, accent: "from-[#FFE9DA] to-white border-[#F47A38]" },
  { id: 4, name: "Level 4: Expert", badge: "🏆 Expert", ageTarget: "mix", maxQuestions: 8, bonusStars: 5, accent: "from-[#FBE6EA] to-white border-[#9E2A3B]" },
];

interface QuizStats {
  totalAnswered: number;
  totalCorrect: number;
  bestStreak: number;
  currentStreak: number;
  xp: number;
  unlockedLevels: number[];
}

const DEFAULT_STATS: QuizStats = {
  totalAnswered: 0,
  totalCorrect: 0,
  bestStreak: 0,
  currentStreak: 0,
  xp: 0,
  unlockedLevels: [1, 2, 3, 4],
};

const DASH_KEY = "funverse_quiz_dash_v1";

export default function QuizzesPage() {
  const { t, locale, ageGroup, soundOn, progress, awardStars, markQuizCompleted } = useApp();
  const [levelId, setLevelId] = useState<1 | 2 | 3 | 4>(1);
  const [subject, setSubject] = useState<"all" | QuizSubject>("all");
  const [index, setIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);
  const [stats, setStats] = useState<QuizStats>(DEFAULT_STATS);
  const [quizMusicOn, setQuizMusicOn] = useState(false);
  const clipAudioRef = useRef<HTMLAudioElement | null>(null);
  const quizStepRef = useRef(0);

  useEffect(() => {
    if (!quizMusicOn || !soundOn) return;
    const notes = [261.63, 329.63, 392.0, 440.0, 392.0, 329.63];
    const id = setInterval(() => {
      playTone(notes[quizStepRef.current % notes.length], 0.28, "sine", 0.025);
      quizStepRef.current += 1;
    }, 480);
    return () => clearInterval(id);
  }, [quizMusicOn, soundOn]);

  const [reportOpen, setReportOpen] = useState(false);
  const [reportNote, setReportNote] = useState("");
  const [reportSentFor, setReportSentFor] = useState<string | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(DASH_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<QuizStats>;
        setStats({
          totalAnswered: typeof parsed.totalAnswered === "number" ? parsed.totalAnswered : 0,
          totalCorrect: typeof parsed.totalCorrect === "number" ? parsed.totalCorrect : 0,
          bestStreak: typeof parsed.bestStreak === "number" ? parsed.bestStreak : 0,
          currentStreak: typeof parsed.currentStreak === "number" ? parsed.currentStreak : 0,
          xp: typeof parsed.xp === "number" ? parsed.xp : 0,
          unlockedLevels: [1, 2, 3, 4],
        });
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const persistStats = (next: QuizStats) => {
    setStats(next);
    try {
      localStorage.setItem(DASH_KEY, JSON.stringify(next));
    } catch {
      // ignore storage errors
    }
  };

  const activeLevel = QUIZ_LEVELS.find((l) => l.id === levelId) ?? QUIZ_LEVELS[0];

  const questions = useMemo(() => {
    const byAge =
      activeLevel.ageTarget === "mix"
        ? QUIZ_BANK
        : QUIZ_BANK.filter((q) => q.ageGroup === activeLevel.ageTarget);
    const bySubject =
      subject === "all" ? byAge : byAge.filter((q) => q.subject === subject);
    const pool = bySubject.length > 0 ? bySubject : QUIZ_BANK.filter((q) => q.ageGroup === ageGroup);
    return pool.slice(0, activeLevel.maxQuestions);
  }, [activeLevel, subject, ageGroup]);

  const safeIndex = Math.min(index, Math.max(0, questions.length - 1));
  const current = questions[safeIndex];
  const accuracy =
    stats.totalAnswered > 0 ? Math.round((stats.totalCorrect / stats.totalAnswered) * 100) : 0;
  const dashLevel = Math.floor(stats.xp / 100) + 1;
  const dashPct = Math.min(100, stats.xp % 100);

  const playFunnyClip = (kind: "win" | "retry") => {
    if (!soundOn) return;
    stopSpeaking();
    if (clipAudioRef.current) {
      clipAudioRef.current.pause();
      clipAudioRef.current.currentTime = 0;
      clipAudioRef.current = null;
    }
    const pool = kind === "win" ? WIN_CLIPS : RETRY_CLIPS;
    const src = pool[Math.floor(Math.random() * pool.length)];
    try {
      const audio = new Audio();
      audio.volume = 0.85;
      clipAudioRef.current = audio;
      void resolvePackedAudio(src).then((url) => {
        audio.src = url;
        void audio.play().catch(() => {
          if (kind === "win") playHappyChime();
          else playGentleTryAgain();
        });
      });
    } catch {
      if (kind === "win") playHappyChime();
      else playGentleTryAgain();
    }
  };

  const resetRound = (nextSubject?: "all" | QuizSubject, nextLevel?: 1 | 2 | 3 | 4) => {
    if (nextSubject) setSubject(nextSubject);
    if (nextLevel) setLevelId(nextLevel);
    if (clipAudioRef.current) clipAudioRef.current.pause();
    setIndex(0);
    setSelectedOption(null);
    setShowHint(false);
    setScore(0);
    setFinished(false);
    setReportOpen(false);
    setReportNote("");
  };

  const handleSelect = (optIdx: number) => {
    if (!current || selectedOption !== null) return;
    setSelectedOption(optIdx);
    const correct = optIdx === current.correctIndex;
    const nextStreak = correct ? stats.currentStreak + 1 : 0;
    persistStats({
      ...stats,
      totalAnswered: stats.totalAnswered + 1,
      totalCorrect: stats.totalCorrect + (correct ? 1 : 0),
      currentStreak: nextStreak,
      bestStreak: Math.max(stats.bestStreak, nextStreak),
      xp: stats.xp + (correct ? 20 : 5),
    });

    if (correct) {
      setScore((s) => s + 1);
      playFunnyClip("win");
    } else {
      playFunnyClip("retry");
    }
  };

  const handleNext = () => {
    setReportOpen(false);
    setReportNote("");
    if (safeIndex + 1 >= questions.length) {
      setFinished(true);
      markQuizCompleted();
      const won = score >= Math.ceil(questions.length / 2);
      if (score > 0) {
        awardStars(Math.min(8, score + (won ? activeLevel.bonusStars : 0)));
      }
      if (won) grantStickerGift("Quizzes");
      playFunnyClip(won ? "win" : "retry");
    } else {
      setIndex(safeIndex + 1);
      setSelectedOption(null);
      setShowHint(false);
    }
  };

  const handleReportSubmit = async () => {
    if (!current) return;
    try {
      await fetch("/api/report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          questionId: current.id,
          locale,
          note: reportNote.slice(0, 200),
        }),
      });
    } catch {
      // Offline friendly notice
    }
    setReportSentFor(current.id);
    setReportOpen(false);
    setReportNote("");
  };

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="inline-block rounded-full bg-[#9E2A3B] px-3 py-0.5 text-xs font-extrabold uppercase text-white">
            Funverse Quiz Zone · Level {dashLevel}
          </span>
          <h1 className="mt-1 text-3xl font-extrabold text-nav">{t.quizzes.title}</h1>
          <p className="mt-1 text-sm font-medium text-ink/80">
            Climb from Level 1 to Level 4, win bonus stars, and hear funny voice clips!
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setQuizMusicOn((v) => !v)}
            className={`rounded-full px-3.5 py-1.5 text-xs font-extrabold shadow transition ${
              quizMusicOn ? "bg-[#2E6B40] text-white" : "border-2 border-[#C9B38F] bg-white text-[#2F261D]"
            }`}
          >
            {quizMusicOn ? "🎶 Quiz Music ON" : "🎵 Quiz Music OFF"}
          </button>
          <ToySvg kind="car" size={64} />
        </div>
      </div>

      {/* Quiz Dashboard */}
      <section
        aria-label="Quiz Dashboard"
        className="cb-card cb-3d border-2 border-[#9E2A3B]/40 bg-gradient-to-br from-white via-[#FAF9F6] to-beige p-5 shadow-md"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <h2 className="text-lg font-extrabold text-charcoal">
            📊 Your Quiz Dashboard
          </h2>
          <span className="rounded-full bg-butter px-3 py-0.5 text-xs font-extrabold text-charcoal border border-brown/30">
            {stats.xp} XP · Rank Level {dashLevel}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-2xl border border-brown/25 bg-white p-3 text-center shadow-sm">
            <div className="text-2xl font-extrabold text-[#9E2A3B]">{progress.stars} ★</div>
            <div className="text-xs font-bold text-ink/70">Reward Stars</div>
          </div>
          <div className="rounded-2xl border border-sage/35 bg-white p-3 text-center shadow-sm">
            <div className="text-2xl font-extrabold text-sage">{accuracy}%</div>
            <div className="text-xs font-bold text-ink/70">Right Answers</div>
          </div>
          <div className="rounded-2xl border border-brown/25 bg-white p-3 text-center shadow-sm">
            <div className="text-2xl font-extrabold text-brown">{stats.bestStreak} 🔥</div>
            <div className="text-xs font-bold text-ink/70">Best Streak</div>
          </div>
          <div className="rounded-2xl border border-charcoal/20 bg-white p-3 text-center shadow-sm">
            <div className="text-2xl font-extrabold text-charcoal">{progress.quizzesCompleted}</div>
            <div className="text-xs font-bold text-ink/70">Rounds Done</div>
          </div>
        </div>

        <div className="mt-3">
          <div className="mb-1 flex justify-between text-[11px] font-extrabold text-charcoal/75">
            <span>Next Rank Progress</span>
            <span>{100 - dashPct} XP to Level {dashLevel + 1}</span>
          </div>
          <div className="h-3 w-full overflow-hidden rounded-full bg-soft-grey">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#9E2A3B] via-gold to-sage transition-all duration-500"
              style={{ width: `${Math.max(8, dashPct)}%` }}
            />
          </div>
        </div>
      </section>

      {/* Level-by-Level Selector */}
      <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {QUIZ_LEVELS.map((lvl) => {
          const active = lvl.id === levelId;
          return (
            <button
              key={lvl.id}
              type="button"
              onClick={() => resetRound(undefined, lvl.id)}
              className={`cb-card cb-3d border-2 bg-gradient-to-br p-3.5 text-left transition ${lvl.accent} ${
                active ? "ring-4 ring-gold/70 shadow-lg" : "opacity-85 hover:opacity-100"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-charcoal/75">{lvl.badge}</span>
                {active && <span className="text-xs font-extrabold text-[#9E2A3B]">Active</span>}
              </div>
              <div className="mt-1 text-sm font-extrabold text-charcoal">{lvl.name}</div>
              <div className="mt-0.5 text-[11px] font-semibold text-charcoal/70">
                {lvl.maxQuestions} Qs · +{lvl.bonusStars}★ Bonus
              </div>
            </button>
          );
        })}
      </section>

      {/* Subject filter pills */}
      <div className="flex flex-wrap gap-2">
        {SUBJECTS.map((s) => {
          const active = s === subject;
          return (
            <button
              key={s}
              type="button"
              onClick={() => resetRound(s)}
              className={`rounded-full border-2 px-4 py-1.5 text-sm font-bold transition ${
                active
                  ? "border-navy bg-navy text-white"
                  : "border-navy/25 bg-white text-charcoal hover:border-navy"
              }`}
            >
              {t.quizzes.subjects[s]}
            </button>
          );
        })}
      </div>

      <p className="text-xs font-semibold text-ink/65">{t.quizzes.reviewedNote}</p>

      {/* Playable Soundboard for ALL 7 Safe Quiz Voice Clips */}
      <section className="cb-card border-2 border-[#4F8A5B]/35 bg-[#F1F7E9] p-4 shadow-sm space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-extrabold text-[#1F4A2E]">
            🎵 All 7 Safe Quiz Voice Clips (Tap to Listen!)
          </h2>
          <span className="text-[11px] font-semibold text-[#3A5A3A]">
            5 Win clips + 2 Try-Again clips
          </span>
        </div>
        <div className="flex flex-wrap gap-2">
          {ALL_QUIZ_CLIPS.map((clip) => (
            <button
              key={clip.src}
              type="button"
              onClick={() => {
                if (clipAudioRef.current) clipAudioRef.current.pause();
                const a = new Audio();
                a.volume = 0.9;
                clipAudioRef.current = a;
                void resolvePackedAudio(clip.src).then((url) => {
                  a.src = url;
                  void a.play().catch(() => {});
                });
              }}
              className={`rounded-full border-2 px-3 py-1 text-xs font-extrabold transition hover:scale-105 ${
                clip.kind === "win"
                  ? "border-[#2E6B40] bg-white text-[#2E6B40] hover:bg-[#D7EED2]"
                  : "border-[#F47A38] bg-white text-[#B24B16] hover:bg-[#FFE9DA]"
              }`}
            >
              ▶ {clip.label}
            </button>
          ))}
        </div>
        <p className="text-[11px] font-medium text-ink/70">
          Note: 6 earlier uploaded clips had teasing or harsh lines (not safe for young kids), so only these 7 cheerful clips are kept here.
        </p>
      </section>

      {questions.length === 0 ? (
        <div className="cb-card border-2 border-navy/15 bg-white p-8 text-center text-ink/75">
          {t.quizzes.noQuestions}
        </div>
      ) : finished ? (
        <div className="cb-card border-2 border-brown bg-white p-7 text-center shadow-md">
          <AmmuluMascot
            mood={score >= Math.ceil(questions.length / 2) ? "celebrating" : "comforting"}
            size={140}
            className="mx-auto"
          />
          <h2 className="mt-3 text-3xl font-extrabold text-navy">
            {score >= Math.ceil(questions.length / 2)
              ? pickRandomLine(t.chinnu.win, score)
              : pickRandomLine(t.chinnu.tryAgain, score)}
          </h2>
          <p className="mt-2 inline-flex items-center gap-2 rounded-full bg-butter border border-brown/40 px-5 py-2 text-xl font-extrabold text-charcoal">
            <StarIcon size={22} /> {t.quizzes.scoreLabel}: {score} / {questions.length}
          </p>
          <p className="mt-2 text-sm font-bold text-sage">
            {score >= Math.ceil(questions.length / 2)
              ? `Awesome! You earned +${activeLevel.bonusStars} bonus stars on ${activeLevel.name}!`
              : "Nice try! Play again to grab more stars."}
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => playFunnyClip(score >= Math.ceil(questions.length / 2) ? "win" : "retry")}
              className="cb-btn-yellow rounded-full px-5 py-2.5 text-sm font-extrabold"
            >
              🔊 Play Reaction Clip!
            </button>
            <button
              type="button"
              onClick={() => resetRound()}
              className="cb-btn-burgundy rounded-full px-6 py-2.5 text-base font-extrabold shadow"
            >
              {t.quizzes.tryAgainButton}
            </button>
            {levelId < 4 && (
              <button
                type="button"
                onClick={() => resetRound(undefined, (levelId + 1) as 1 | 2 | 3 | 4)}
                className="cb-btn-olive rounded-full px-6 py-2.5 text-base font-extrabold shadow"
              >
                Next Level →
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="cb-card border-2 border-navy/20 bg-white p-5 shadow-md sm:p-7">
          <div className="mb-4 flex items-center justify-between text-xs font-extrabold uppercase tracking-wide text-navy">
            <span>
              {activeLevel.name} · {t.quizzes.subjects[current.subject]}
            </span>
            <span>
              {safeIndex + 1} / {questions.length}
            </span>
          </div>

          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <AmmuluMascot
              mood={
                selectedOption === null
                  ? "thinking"
                  : selectedOption === current.correctIndex
                    ? "celebrating"
                    : "comforting"
              }
              size={90}
            />
            <h2 className="flex-1 text-xl font-extrabold leading-snug text-charcoal sm:text-2xl">
              {current.question[locale]}
            </h2>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {current.options.map((opt, i) => {
              const isSelected = selectedOption === i;
              const isCorrect = i === current.correctIndex;
              let style = "border-navy/25 bg-ivory hover:border-brown";
              if (selectedOption !== null) {
                if (isCorrect) style = "border-sage bg-sage text-white";
                else if (isSelected) style = "border-brown bg-beige text-charcoal";
                else style = "border-ink/10 bg-ivory/60 text-ink/60";
              }
              return (
                <button
                  key={i}
                  type="button"
                  disabled={selectedOption !== null}
                  onClick={() => handleSelect(i)}
                  className={`rounded-2xl border-2 px-4 py-3.5 text-left text-base font-bold transition ${style}`}
                >
                  {opt[locale]}
                </button>
              );
            })}
          </div>

          {selectedOption === null && (
            <div className="mt-4">
              {!showHint ? (
                <button
                  type="button"
                  onClick={() => setShowHint(true)}
                  className="cb-btn-orange rounded-full px-4 py-1.5 text-sm font-bold"
                >
                  💡 {t.quizzes.showHint}
                </button>
              ) : (
                <div className="rounded-2xl border border-brown/40 bg-butter/40 px-4 py-3 text-sm font-bold text-charcoal">
                  {pickRandomLine(t.chinnu.hint, safeIndex)} {current.hint[locale]}
                </div>
              )}
            </div>
          )}

          {selectedOption !== null && (
            <div className="mt-5 space-y-3">
              <div
                className={`rounded-2xl p-4 text-sm font-bold sm:text-base ${
                  selectedOption === current.correctIndex
                    ? "bg-sage-soft text-charcoal"
                    : "bg-beige text-charcoal"
                }`}
              >
                {selectedOption === current.correctIndex
                  ? pickRandomLine(t.chinnu.win, safeIndex)
                  : pickRandomLine(t.chinnu.tryAgain, safeIndex)}{" "}
                <span className="font-semibold">{current.explanation[locale]}</span>
              </div>

              {current.source && (
                <div className="rounded-xl border border-navy/15 bg-ivory px-4 py-2.5 text-xs font-medium text-charcoal/80">
                  <strong>{t.quizzes.sourceLabel}:</strong> {current.source.title} —{" "}
                  {current.source.publisher} ({current.source.reference})
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => setReportOpen((o) => !o)}
                  className="text-xs font-bold text-charcoal/70 underline underline-offset-4 hover:text-brown"
                >
                  ⚑ {t.quizzes.reportWrong}
                </button>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      playFunnyClip(selectedOption === current.correctIndex ? "win" : "retry")
                    }
                    className="cb-btn-yellow rounded-full px-4 py-2 text-xs font-extrabold"
                  >
                    🔊 Replay Clip
                  </button>
                  <button
                    type="button"
                    onClick={handleNext}
                    className="cb-btn-burgundy rounded-full px-6 py-2.5 text-sm font-extrabold shadow"
                  >
                    {safeIndex + 1 >= questions.length
                      ? t.quizzes.finishQuiz
                      : `${t.quizzes.nextQuestion} →`}
                  </button>
                </div>
              </div>
            </div>
          )}

          {reportSentFor === current.id && (
            <div className="mt-3 rounded-xl bg-sage-soft px-4 py-2 text-xs font-bold text-sage">
              ✓ {t.quizzes.reportedThanks}
            </div>
          )}

          {reportOpen && (
            <div className="mt-3 space-y-2 rounded-2xl border-2 border-brown/30 bg-ivory p-4">
              <input
                type="text"
                maxLength={200}
                value={reportNote}
                onChange={(e) => setReportNote(e.target.value)}
                placeholder={t.quizzes.reportNotePlaceholder}
                className="w-full rounded-xl border border-ink/20 bg-white px-3 py-2 text-sm text-ink focus:border-navy focus:outline-none"
              />
              <button
                type="button"
                onClick={handleReportSubmit}
                className="cb-btn-burgundy rounded-full px-4 py-1.5 text-xs font-bold"
              >
                {t.quizzes.submitReport}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
