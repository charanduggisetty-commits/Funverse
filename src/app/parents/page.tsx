"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useApp } from "@/components/AppContext";
import { ALL_MORAL_STORIES } from "@/data/stories/all";
import { BADGE_DEFS } from "@/lib/progress";
import { CRAZY_GAMES } from "@/components/games/CrazyArcadeGames";
import { BadgeGlyph, ShieldIcon } from "@/components/PictureIcons";
import { StickerVault } from "@/components/StickerVault";
import { clearStickers } from "@/lib/stickers";

interface QuizDashSnapshot {
  totalAnswered: number;
  totalCorrect: number;
  bestStreak: number;
  xp: number;
}

export default function ParentsActivityPage() {
  const { t, locale, progress, resetAllLocalData } = useApp();
  const [authChecked, setAuthChecked] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);
  const [needsSetup, setNeedsSetup] = useState(false);
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState<string | null>(null);
  const [authBusy, setAuthBusy] = useState(false);

  const [quizDash, setQuizDash] = useState<QuizDashSnapshot>({
    totalAnswered: 0,
    totalCorrect: 0,
    bestStreak: 0,
    xp: 0,
  });
  const [cleared, setCleared] = useState(false);

  useEffect(() => {
    const check = async () => {
      try {
        const res = await fetch("/api/parent/auth", { method: "GET" });
        const data = (await res.json()) as {
          authenticated?: boolean;
          needsSetup?: boolean;
        };
        setAuthenticated(Boolean(data.authenticated));
        setNeedsSetup(Boolean(data.needsSetup));
      } catch {
        setAuthError("Could not reach the security check. Please retry.");
      } finally {
        setAuthChecked(true);
      }
    };
    void check();
  }, []);

  useEffect(() => {
    if (!authenticated) return;
    try {
      const raw = localStorage.getItem("funverse_quiz_dash_v1");
      if (raw) {
        const p = JSON.parse(raw) as Partial<QuizDashSnapshot>;
        setQuizDash({
          totalAnswered: typeof p.totalAnswered === "number" ? p.totalAnswered : 0,
          totalCorrect: typeof p.totalCorrect === "number" ? p.totalCorrect : 0,
          bestStreak: typeof p.bestStreak === "number" ? p.bestStreak : 0,
          xp: typeof p.xp === "number" ? p.xp : 0,
        });
      }
    } catch {
      // ignore
    }
  }, [authenticated]);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    if (password.length < 8) {
      setAuthError("Please enter a password of at least 8 characters.");
      return;
    }
    setAuthBusy(true);
    try {
      const res = await fetch("/api/parent/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: needsSetup ? "setup" : "login",
          password,
        }),
      });
      const data = (await res.json()) as {
        authenticated?: boolean;
        error?: string;
        needsSetup?: boolean;
      };
      if (res.ok && data.authenticated) {
        setAuthenticated(true);
        setNeedsSetup(false);
        setPassword("");
      } else {
        setAuthError(data.error ?? "Sign in failed. Please check your password.");
        if (data.needsSetup) setNeedsSetup(true);
      }
    } catch {
      setAuthError("Network error while verifying password.");
    } finally {
      setAuthBusy(false);
    }
  };

  const handleLogout = async () => {
    try {
      await fetch("/api/parent/auth", { method: "DELETE" });
    } catch {
      // ignore
    }
    setAuthenticated(false);
    setPassword("");
  };

  const handleClear = () => {
    resetAllLocalData();
    clearStickers();
    try {
      localStorage.removeItem("funverse_quiz_dash_v1");
    } catch {
      // ignore
    }
    setQuizDash({ totalAnswered: 0, totalCorrect: 0, bestStreak: 0, xp: 0 });
    setCleared(true);
    setTimeout(() => setCleared(false), 3000);
  };

  if (!authChecked) {
    return (
      <div className="mx-auto max-w-md py-14 text-center font-bold text-[#6B4F3A]">
        🔐 Checking secure parent lock...
      </div>
    );
  }

  if (!authenticated) {
    return (
      <div className="mx-auto max-w-md space-y-5 py-6">
        <div className="cb-card border-4 border-[#C79A3B] bg-white p-7 text-center shadow-xl">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#FFF3B0] text-3xl border-2 border-[#C79A3B]">
            🔐
          </div>
          <h1 className="mt-3 text-2xl font-extrabold text-[#2F261D]">
            {needsSetup ? "Set Up Parent Corner Lock" : "Parents Corner Sign-In"}
          </h1>
          <p className="mt-1.5 text-sm font-medium text-[#5A4B3C]">
            {needsSetup
              ? "Create a secure password (8+ characters) to protect your children's activity dashboard."
              : "Enter your parent password to view all stories, games, quizzes, stickers & badges."}
          </p>

          <form onSubmit={(e) => void handleAuthSubmit(e)} className="mt-5 space-y-3">
            <input
              type="password"
              minLength={8}
              maxLength={128}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Parent password (8+ characters)"
              className="w-full rounded-full border-2 border-[#DECDB0] bg-[#FAF6ED] px-4 py-2.5 text-center text-sm font-bold text-[#2F261D] focus:border-[#6B4F3A] focus:outline-none"
              autoComplete={needsSetup ? "new-password" : "current-password"}
            />
            {authError && (
              <p className="rounded-xl bg-[#FCE8EE] px-3 py-2 text-xs font-extrabold text-[#9E2A3B]">
                {authError}
              </p>
            )}
            <button
              type="submit"
              disabled={authBusy}
              className="cb-btn-orange w-full rounded-full py-2.5 text-sm font-extrabold disabled:opacity-50"
            >
              {authBusy
                ? "Checking..."
                : needsSetup
                  ? "🔒 Save Password & Unlock"
                  : "🔓 Unlock Parents Corner"}
            </button>
          </form>

          <p className="mt-4 text-[11px] font-semibold text-[#6B4F3A]">
            Protected with server-side scrypt hashing, HttpOnly secure cookies, rate limiting &amp; lockout after repeated failed attempts.
          </p>
          <div className="mt-4">
            <Link href="/" className="text-xs font-bold text-[#6B4F3A] underline">
              ← Back to Funverse Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const accuracy =
    quizDash.totalAnswered > 0
      ? Math.round((quizDash.totalCorrect / quizDash.totalAnswered) * 100)
      : 0;

  const storiesList = progress.storiesRead.map((id) => {
    const found = ALL_MORAL_STORIES.find((s) => s.id === id);
    return found ? `${found.title[locale]} (${found.category})` : id;
  });

  const gamesList = progress.gamesPlayed.map((id) => {
    const crazy = CRAZY_GAMES.find((g) => g.id === id);
    if (crazy) return `${crazy.emoji} ${crazy.name}`;
    const classic = t.play.games[id as keyof typeof t.play.games];
    return classic ? classic.name : id;
  });

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="inline-block rounded-full bg-[#2E6B40] px-3 py-0.5 text-xs font-extrabold uppercase text-white">
            🔒 Secured Parent Corner · Verified Session
          </span>
          <h1 className="mt-1 text-3xl font-extrabold text-[#2F261D]">
            Children&apos;s Activity &amp; Sticker Report
          </h1>
          <p className="mt-1 text-sm font-medium text-[#5A4B3C]">
            Everything your children played on this device — stories, games, quizzes, stickers &amp; badges.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => void handleLogout()}
            className="rounded-full border-2 border-[#6B4F3A] bg-white px-4 py-2 text-xs font-extrabold text-[#6B4F3A] hover:bg-[#FAF6ED]"
          >
            🔒 Lock &amp; Sign Out
          </button>
          <Link
            href="/"
            className="cb-btn-yellow rounded-full px-5 py-2 text-xs font-extrabold"
          >
            ← Home
          </Link>
        </div>
      </div>

      {/* Overview Stats */}
      <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="cb-card cb-3d border-2 border-[#C79A3B] bg-[#FFF8E6] p-4 text-center">
          <div className="text-3xl font-extrabold text-[#F47A38]">{progress.stars} ★</div>
          <div className="mt-1 text-xs font-extrabold text-[#6B4F3A]">Total Stars Earned</div>
        </div>
        <div className="cb-card cb-3d border-2 border-[#4F8A5B]/50 bg-[#EBF5E6] p-4 text-center">
          <div className="text-3xl font-extrabold text-[#2E6B40]">
            {progress.storiesRead.length} / {ALL_MORAL_STORIES.length}
          </div>
          <div className="mt-1 text-xs font-extrabold text-[#2E6B40]">Stories Watched</div>
        </div>
        <div className="cb-card cb-3d border-2 border-[#C9B38F] bg-white p-4 text-center">
          <div className="text-3xl font-extrabold text-[#6B4F3A]">
            {progress.gamesPlayed.length} / 32
          </div>
          <div className="mt-1 text-xs font-extrabold text-[#6B4F3A]">Games Played</div>
        </div>
        <div className="cb-card cb-3d border-2 border-[#9E2A3B]/40 bg-[#FFF5F7] p-4 text-center">
          <div className="text-3xl font-extrabold text-[#9E2A3B]">
            {progress.quizzesCompleted} ({accuracy}%)
          </div>
          <div className="mt-1 text-xs font-extrabold text-[#9E2A3B]">Quizzes &amp; Accuracy</div>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <section className="cb-card border-2 border-[#C9B38F] bg-white p-5 shadow-md">
          <h2 className="text-lg font-extrabold text-[#2F261D]">
            🎬 Stories Watched ({storiesList.length})
          </h2>
          {storiesList.length === 0 ? (
            <p className="mt-3 text-sm font-medium text-[#6B4F3A]">No stories completed yet.</p>
          ) : (
            <ul className="mt-3 max-h-56 space-y-1.5 overflow-y-auto pr-1 text-sm font-semibold text-[#2F261D]">
              {storiesList.map((title, i) => (
                <li key={i} className="rounded-xl bg-[#FAF6ED] px-3 py-1.5">
                  ✓ {title}
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="cb-card border-2 border-[#C9B38F] bg-white p-5 shadow-md">
          <h2 className="text-lg font-extrabold text-[#2F261D]">
            🎮 Games Played ({gamesList.length})
          </h2>
          {gamesList.length === 0 ? (
            <p className="mt-3 text-sm font-medium text-[#6B4F3A]">No games played yet.</p>
          ) : (
            <div className="mt-3 flex max-h-56 flex-wrap gap-2 overflow-y-auto pr-1">
              {gamesList.map((name, i) => (
                <span
                  key={i}
                  className="rounded-full border border-[#DECDB0] bg-[#FAF6ED] px-3 py-1 text-xs font-extrabold text-[#2F261D]"
                >
                  {name}
                </span>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Collected Animal, Plant, Flower & Gadget Stickers */}
      <StickerVault compact />

      {/* Quiz Progress + Badges */}
      <section className="cb-card border-2 border-[#C9B38F] bg-white p-5 shadow-md space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-extrabold text-[#2F261D]">
            🧠 Quiz Progress &amp; Badges
          </h2>
          <span className="rounded-full bg-[#FFF3B0] px-3 py-0.5 text-xs font-extrabold text-[#2F261D]">
            {quizDash.xp} XP · Best Streak: {quizDash.bestStreak} 🔥 · {quizDash.totalCorrect}/{quizDash.totalAnswered} right
          </span>
        </div>
        <div className="flex flex-wrap gap-2">
          {BADGE_DEFS.map((b) => {
            const unlocked = progress.badges.includes(b.id);
            const badgeName = t.badges[b.id as keyof typeof t.badges] ?? b.id;
            return (
              <div
                key={b.id}
                className={`flex items-center gap-2 rounded-full border-2 px-3 py-1 text-xs font-bold ${
                  unlocked
                    ? "border-[#C79A3B] bg-[#FFF3B0] text-[#2F261D]"
                    : "border-[#E3D4B9] bg-[#FAF6ED] text-[#8B7D6B] grayscale"
                }`}
              >
                <BadgeGlyph icon={b.icon} size={20} />
                <span>{badgeName}</span>
              </div>
            );
          })}
        </div>
      </section>

      {/* Privacy & One-Click Data Reset */}
      <section className="cb-card flex flex-wrap items-center justify-between gap-4 border-2 border-[#4F8A5B]/40 bg-[#F1F7E9] p-5">
        <div className="flex items-center gap-3">
          <ShieldIcon size={28} />
          <div>
            <div className="text-sm font-extrabold text-[#1F4A2E]">
              DPDP Act 2023 Friendly — Stored Only on This Device
            </div>
            <div className="text-xs font-medium text-[#3A5A3A]">
              No names, photos, locations, voice recordings, or chat logs are ever collected.
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={handleClear}
          className="rounded-full border-2 border-[#9E2A3B] bg-white px-4 py-2 text-xs font-extrabold text-[#9E2A3B] transition hover:bg-[#9E2A3B] hover:text-white"
        >
          🗑️ Clear Local Activity
        </button>
      </section>

      {cleared && (
        <div className="rounded-2xl bg-[#EBF5E6] border border-[#4F8A5B] px-4 py-2 text-center text-sm font-extrabold text-[#1F4A2E]">
          ✓ All local activity and stickers on this device have been cleared!
        </div>
      )}
    </div>
  );
}
