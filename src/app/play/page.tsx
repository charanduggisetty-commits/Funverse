"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useApp } from "@/components/AppContext";
import { playHappyChime, playTone } from "@/lib/audio";
import { resolvePackedAudio } from "@/lib/audioPacks";
import { GameFrame } from "@/components/games/GameFrame";
import { ToySvg } from "@/components/ToySvgs";
import { XoGame } from "@/components/games/XoGame";
import { HamsterGame } from "@/components/games/HamsterGame";
import { ColourCalmGame } from "@/components/games/ColourCalmGame";
import { BubblePopGame } from "@/components/games/BubblePopGame";
import { MemoryMatchGame } from "@/components/games/MemoryMatchGame";
import { JigsawGame } from "@/components/games/JigsawGame";
import { MazeWalkGame } from "@/components/games/MazeWalkGame";
import { ColouringBookGame } from "@/components/games/ColouringBookGame";
import { BalloonBreathingGame } from "@/components/games/BalloonBreathingGame";
import { MusicPatternGame } from "@/components/games/MusicPatternGame";
import {
  CRAZY_GAMES,
  CrazyGameView,
  type CrazyGameId,
} from "@/components/games/CrazyArcadeGames";

type ClassicGameId =
  | "xo"
  | "hamster"
  | "colourCalm"
  | "bubblePop"
  | "memory"
  | "jigsaw"
  | "maze"
  | "colouring"
  | "breathing"
  | "musicPattern";

type GameId = ClassicGameId | CrazyGameId;
type GameCategory = "All" | "Action" | "Fishing & Craft" | "Brain" | "Calm" | "Music";

const CLASSIC_META: Array<{ id: ClassicGameId; emoji: string; category: Exclude<GameCategory, "All">; accent: string }> = [
  { id: "xo", emoji: "⭕", category: "Brain", accent: "from-ivory to-beige border-brown/35" },
  { id: "hamster", emoji: "🐹", category: "Brain", accent: "from-butter/50 to-white border-brown/40" },
  { id: "colourCalm", emoji: "🎨", category: "Calm", accent: "from-sage-soft to-white border-sage/60" },
  { id: "bubblePop", emoji: "🫧", category: "Calm", accent: "from-sky-card to-white border-sky-border/40" },
  { id: "memory", emoji: "🃏", category: "Brain", accent: "from-sage-soft to-white border-sage/50" },
  { id: "jigsaw", emoji: "🧩", category: "Brain", accent: "from-butter/50 to-white border-brown/40" },
  { id: "maze", emoji: "🪺", category: "Brain", accent: "from-sage-soft to-white border-sage/50" },
  { id: "colouring", emoji: "🖍️", category: "Calm", accent: "from-ivory to-beige border-brown/40" },
  { id: "breathing", emoji: "🎈", category: "Calm", accent: "from-sky-card to-white border-sky-border/40" },
  { id: "musicPattern", emoji: "🎵", category: "Music", accent: "from-butter/60 to-white border-brown/45" },
];

const CATEGORIES: GameCategory[] = ["All", "Action", "Fishing & Craft", "Brain", "Calm", "Music"];

const CHEER_MESSAGES = [
  "🎉 Yay! You are playing super awesome!",
  "⭐ Amazing focus! Keep going champ!",
  "🦊 Foxy is cheering for you — Woo-hoo!",
  "🔥 What a brilliant move! Have fun!",
  "🌈 You're a Funverse superstar!",
];

const CHEER_CLIPS = [
  "/audio/cheer.mp3",
  "/audio/quiz/win/win_adiri.mp3",
  "/audio/quiz/win/win_develop.mp3",
  "/audio/story_sfx/cartoon_dance.mp3",
];

const BGM_NOTES = [261.63, 329.63, 392.0, 523.25, 392.0, 329.63, 293.66, 349.23];

export default function PlayZonePage() {
  const { t, soundOn, markGamePlayed, awardStars } = useApp();
  const [activeGame, setActiveGame] = useState<GameId | null>(null);
  const [resetKey, setResetKey] = useState(0);
  const [category, setCategory] = useState<GameCategory>("All");
  const [search, setSearch] = useState("");
  const [bgmOn, setBgmOn] = useState(false);
  const [cheerMsg, setCheerMsg] = useState<string | null>(null);
  const bgmStepRef = useRef(0);
  const cheerAudioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    if (!bgmOn || !soundOn) return;
    const id = setInterval(() => {
      const freq = BGM_NOTES[bgmStepRef.current % BGM_NOTES.length];
      bgmStepRef.current += 1;
      playTone(freq, 0.24, "sine", 0.032);
    }, 360);
    return () => clearInterval(id);
  }, [bgmOn, soundOn]);

  useEffect(() => {
    return () => {
      cheerAudioRef.current?.pause();
    };
  }, []);

  const triggerCheerUp = () => {
    const msg = CHEER_MESSAGES[Math.floor(Math.random() * CHEER_MESSAGES.length)];
    setCheerMsg(msg);
    setTimeout(() => setCheerMsg(null), 2600);
    if (!soundOn) return;
    if (cheerAudioRef.current) cheerAudioRef.current.pause();
    const src = CHEER_CLIPS[Math.floor(Math.random() * CHEER_CLIPS.length)];
    try {
      const a = new Audio();
      a.volume = 0.78;
      cheerAudioRef.current = a;
      void resolvePackedAudio(src).then((url) => {
        a.src = url;
        void a.play().catch(() => playHappyChime());
      });
    } catch {
      playHappyChime();
    }
  };

  const allCards = useMemo(() => {
    const classics = CLASSIC_META.map((c) => ({
      id: c.id as GameId,
      name: t.play.games[c.id].name,
      desc: t.play.games[c.id].desc,
      instructions: t.play.games[c.id].instructions,
      emoji: c.emoji,
      category: c.category,
      accent: c.accent,
      isCrazy: false,
    }));
    const crazies = CRAZY_GAMES.map((g) => ({
      id: g.id as GameId,
      name: g.name,
      desc: g.desc,
      instructions: g.instructions,
      emoji: g.emoji,
      category: g.category,
      accent: g.accent,
      isCrazy: true,
    }));
    return [...crazies, ...classics];
  }, [t]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allCards.filter((g) => {
      if (category !== "All" && g.category !== category) return false;
      if (!q) return true;
      return g.name.toLowerCase().includes(q) || g.desc.toLowerCase().includes(q) || g.category.toLowerCase().includes(q);
    });
  }, [allCards, category, search]);

  const openGame = (id: GameId) => {
    setActiveGame(id);
    setResetKey((k) => k + 1);
    markGamePlayed(id);
    awardStars(1);
    triggerCheerUp();
  };

  if (activeGame) {
    const card = allCards.find((g) => g.id === activeGame);
    return (
      <div className="space-y-3">
        {/* Background Score + Cheer-Up Bar while playing */}
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-full border-2 border-[#C79A3B] bg-[#FFF8E6] px-4 py-2 shadow-sm">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setBgmOn((v) => !v)}
              className={`rounded-full px-3.5 py-1 text-xs font-extrabold transition ${
                bgmOn ? "bg-[#2E6B40] text-white" : "border border-[#C9B38F] bg-white text-[#2F261D]"
              }`}
            >
              {bgmOn ? "🎶 BG Music ON" : "🎵 BG Music OFF"}
            </button>
            <button
              type="button"
              onClick={triggerCheerUp}
              className="rounded-full bg-[#F47A38] px-3.5 py-1 text-xs font-extrabold text-white transition hover:scale-105"
            >
              📣 Cheer Me Up!
            </button>
          </div>
          {cheerMsg && (
            <span className="text-xs font-extrabold text-[#6B4F3A]">{cheerMsg}</span>
          )}
        </div>
        <GameFrame
        title={card?.name ?? "Fun Game"}
        instructions={card?.instructions ?? "Have fun playing!"}
        onBack={() => setActiveGame(null)}
        onRestart={() => setResetKey((k) => k + 1)}
      >
        {activeGame === "xo" && <XoGame resetKey={resetKey} />}
        {activeGame === "hamster" && <HamsterGame resetKey={resetKey} />}
        {activeGame === "colourCalm" && <ColourCalmGame resetKey={resetKey} />}
        {activeGame === "bubblePop" && <BubblePopGame resetKey={resetKey} />}
        {activeGame === "memory" && <MemoryMatchGame resetKey={resetKey} />}
        {activeGame === "jigsaw" && <JigsawGame resetKey={resetKey} />}
        {activeGame === "maze" && <MazeWalkGame resetKey={resetKey} />}
        {activeGame === "colouring" && <ColouringBookGame resetKey={resetKey} />}
        {activeGame === "breathing" && <BalloonBreathingGame resetKey={resetKey} />}
        {activeGame === "musicPattern" && <MusicPatternGame resetKey={resetKey} />}
        {card?.isCrazy && <CrazyGameView id={activeGame as CrazyGameId} resetKey={resetKey} />}
      </GameFrame>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="inline-block rounded-full bg-sage px-3 py-0.5 text-xs font-extrabold uppercase text-white">
            Funverse Arcade · {allCards.length} Crazy &amp; Calm Games
          </span>
          <h1 className="mt-1 text-3xl font-extrabold text-nav">{t.play.title}</h1>
          <p className="mt-1 text-sm font-medium text-ink/80">
            Play Star Blaster, Happy Fishing, Block Craft, Dino Jump, puzzles, music &amp; relaxing games!
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setBgmOn((v) => !v)}
            className={`rounded-full px-4 py-2 text-xs font-extrabold shadow transition ${
              bgmOn ? "bg-[#2E6B40] text-white" : "border-2 border-[#C9B38F] bg-white text-[#2F261D]"
            }`}
          >
            {bgmOn ? "🎶 BG Music ON" : "🎵 Turn On BG Music"}
          </button>
          <button
            type="button"
            onClick={triggerCheerUp}
            className="cb-btn-orange rounded-full px-4 py-2 text-xs font-extrabold"
          >
            📣 Cheer Me Up!
          </button>
          <ToySvg kind="cycle" size={68} />
        </div>
      </div>

      {cheerMsg && (
        <div className="rounded-2xl border-2 border-[#C79A3B] bg-[#FFF3B0] px-4 py-2.5 text-center text-sm font-extrabold text-[#2F261D] shadow-sm">
          {cheerMsg}
        </div>
      )}

      {/* Search & Filter */}
      <div className="cb-card space-y-3 border-2 border-beige bg-white p-4 shadow-sm">
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={`Search ${allCards.length} fun games...`}
          className="w-full rounded-full border-2 border-brown/25 bg-ivory px-5 py-2 text-sm font-semibold text-charcoal focus:border-sage focus:outline-none"
        />
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`rounded-full border-2 px-3.5 py-1 text-xs font-extrabold transition ${
                category === cat
                  ? "border-[#9E2A3B] bg-[#9E2A3B] text-white"
                  : "border-brown/20 bg-ivory text-charcoal hover:border-[#9E2A3B]"
              }`}
            >
              {cat === "All" ? `All (${allCards.length})` : cat}
            </button>
          ))}
        </div>
      </div>

      <div className="cb-3d-stage grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((g) => (
          <button
            key={g.id}
            type="button"
            onClick={() => openGame(g.id)}
            className={`cb-card cb-3d flex items-start gap-4 border-2 bg-gradient-to-br p-5 text-left shadow-sm transition hover:shadow-xl ${g.accent}`}
          >
            <span className="text-4xl" aria-hidden="true">
              {g.emoji}
            </span>
            <div className="flex-1">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-lg font-extrabold text-charcoal">{g.name}</h2>
                <span className="rounded-full bg-white/80 px-2 py-0.5 text-[10px] font-bold text-charcoal/70">
                  {g.category}
                </span>
              </div>
              <p className="mt-1 text-xs font-semibold text-charcoal/75 sm:text-sm">{g.desc}</p>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
