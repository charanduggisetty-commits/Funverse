"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import { useApp } from "@/components/AppContext";
import { AmmuluMascot } from "@/components/AmmuluMascot";
import { FriendsCorner } from "@/components/FriendsCorner";
import { StickerVault } from "@/components/StickerVault";
import {
  BadgeGlyph,
  BotanicalCorner,
  FiligreeDivider,
  FunverseCrest,
  PortalEmblem,
  StarIcon,
  type PortalWorldKey,
} from "@/components/PictureIcons";
import { BADGE_DEFS } from "@/lib/progress";
import { ALL_MORAL_STORIES } from "@/data/stories/all";
import { playTone } from "@/lib/audio";
import type { AgeGroup } from "@/types";

const AGE_LIST: AgeGroup[] = ["5-7", "8-11", "12-15"];

const AGE_CREST_META: Record<AgeGroup, { roman: string }> = {
  "5-7": { roman: "I" },
  "8-11": { roman: "II" },
  "12-15": { roman: "III" },
};

function updateFoilCoords(e: React.MouseEvent<HTMLElement>) {
  const rect = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty("--mx", `${((e.clientX - rect.left) / rect.width) * 100}%`);
  e.currentTarget.style.setProperty("--my", `${((e.clientY - rect.top) / rect.height) * 100}%`);
}

interface PortalDef {
  href: string;
  key: PortalWorldKey;
  title: string;
  badge: string;
  desc: string;
  cta: string;
  progressPct: number;
  chime: number;
}

export default function HomePage() {
  const { t, ageGroup, setAgeGroup, progress, soundOn } = useApp();
  const [sparkleKey, setSparkleKey] = useState<string | null>(null);
  const chimeLockRef = useRef(0);

  const level = Math.floor(progress.stars / 5) + 1;
  const levelPct = Math.min(100, ((progress.stars % 5) / 5) * 100);

  const playPortalChime = (freq: number, key: string) => {
    setSparkleKey(key);
    const now = Date.now();
    if (soundOn && now - chimeLockRef.current > 260) {
      chimeLockRef.current = now;
      playTone(freq, 0.14, "sine", 0.03);
    }
  };

  const portals: PortalDef[] = [
    {
      href: "/foxy",
      key: "foxy",
      title: "3D Talking Fox — Ammulu",
      badge: "3D Sanctuary",
      desc: "Meet our realistic 3D Red Fox wearing a sage velvet vest & gold crown, with multilingual direct Q&A.",
      cta: "Enter Sanctuary",
      progressPct: Math.min(100, Math.max(12, progress.stars * 4)),
      chime: 587.33,
    },
    {
      href: "/stories",
      key: "stories",
      title: `${ALL_MORAL_STORIES.length} Storybook Tales`,
      badge: "5 Languages",
      desc: "Illustrated moral tales with clear female narration, subtitles & 0.5x–1.5x speed control.",
      cta: "Read & Listen",
      progressPct: Math.round((progress.storiesRead.length / ALL_MORAL_STORIES.length) * 100) || 6,
      chime: 523.25,
    },
    {
      href: "/play",
      key: "play",
      title: "32 Play Zone Games",
      badge: "Calm & Arcade",
      desc: "Relaxing classics and joyful arcade games with gentle audio and zero harsh loss screens.",
      cta: "Enter Play Zone",
      progressPct: Math.round((progress.gamesPlayed.length / 32) * 100) || 8,
      chime: 659.25,
    },
    {
      href: "/quizzes",
      key: "quizzes",
      title: "Quizzes (Levels 1–4)",
      badge: "Stars & Streaks",
      desc: "Verified Maths, Science, GK & Logic questions from Level 1 to Level 4 with progress tracking.",
      cta: "Start Quizzes",
      progressPct: Math.min(100, Math.max(8, progress.quizzesCompleted * 12)),
      chime: 698.46,
    },
    {
      href: "/music",
      key: "music",
      title: "Musical World",
      badge: "50 Rhymes",
      desc: "Melodious 2–5 minute rhymes, studio female voices, piano, xylophone, drums & beat recorder.",
      cta: "Play Music",
      progressPct: 16,
      chime: 783.99,
    },
    {
      href: "/space",
      key: "space",
      title: "Space Explorer",
      badge: "NASA & ISRO",
      desc: "Tap the Sun, Moon, and 8 planets for peaceful narrated stories and verified astronomy facts.",
      cta: "Launch Voyage",
      progressPct: 14,
      chime: 493.88,
    },
    {
      href: "/paint",
      key: "paint",
      title: "Paint & Draw Studio",
      badge: "108 Diagrams",
      desc: "Colour 108 Easy, Medium & Hard original SVG artworks or free-draw on sketch & grid sheets.",
      cta: "Open Studio",
      progressPct: 12,
      chime: 554.37,
    },
    {
      href: "/tools",
      key: "tools",
      title: "Casio Translator & Calculator",
      badge: "Dictionary",
      desc: "Translate words across all 5 languages with live dictionary meanings and a safe calculator.",
      cta: "Open Tools",
      progressPct: 18,
      chime: 622.25,
    },
    {
      href: "/ask",
      key: "ask",
      title: "Ask Helper",
      badge: "Step-by-Step",
      desc: "Safe homework guide that explains every step gently with automatic safety filtering.",
      cta: "Ask a Doubt",
      progressPct: 10,
      chime: 523.25,
    },
    {
      href: "/parents",
      key: "parents",
      title: "Parents & Safety Corner",
      badge: "Privacy Shield",
      desc: "Review daily activity, stories watched, quiz accuracy, wax-seal stickers & privacy controls.",
      cta: "Open Corner",
      progressPct: 100,
      chime: 440,
    },
  ];

  return (
    <div className="space-y-10 sm:space-y-12">
      {/* Luxury Editorial Hero — Warm Alabaster, Mist Sage & Champagne Gold */}
      <section
        onMouseMove={updateFoilCoords}
        className="royal-frame royal-foil relative overflow-hidden rounded-[2.25rem] bg-gradient-to-br from-[#FFFFFF] via-[#FAF8F5] to-[#EFF3F0] p-7 sm:p-11"
      >
        <BotanicalCorner className="pointer-events-none absolute left-0 top-0" />
        <BotanicalCorner className="pointer-events-none absolute right-0 top-0 -scale-x-100" />
        <div
          className="pointer-events-none absolute -right-20 -bottom-24 h-72 w-72 rounded-full bg-[#C5A059]/12 blur-3xl"
          aria-hidden="true"
        />

        <div className="relative z-10 flex flex-col items-center gap-8 lg:flex-row lg:justify-between">
          <div className="flex-1 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#C5A059]/60 bg-[#EFF3F0] px-4 py-1 text-[11px] font-extrabold uppercase tracking-[0.16em] text-[#2C3E35]">
              <span>Level {level}</span>
              <span className="h-1 w-1 rounded-full bg-[#C5A059]" />
              <span>{t.ageGroups[ageGroup].name}</span>
            </div>

            <h1 className="font-storybook mt-4 text-4xl font-bold leading-tight text-[#2C3E35] sm:text-6xl">
              Funverse
            </h1>
            <p className="font-storybook mt-1 text-lg font-semibold text-[#7C9082] sm:text-2xl">
              {t.brand.subtitle}
            </p>
            <p className="mt-3 max-w-xl text-sm font-medium leading-relaxed text-[#334155] sm:text-base">
              A calm, luxury storybook sanctuary crafted for curious minds — home to realistic 3D Foxy (Ammulu), {ALL_MORAL_STORIES.length} narrated tales, 32 games, 108 painting diagrams, music, space, and multilingual learning tools.
            </p>

            {/* Champagne Gold Progress Ribbon */}
            <div className="mx-auto mt-6 max-w-md rounded-2xl border border-[#C5A059]/45 bg-white p-3.5 shadow-sm lg:mx-0">
              <div className="mb-1.5 flex items-center justify-between text-xs font-extrabold">
                <span className="flex items-center gap-1.5 text-[#2C3E35]">
                  <StarIcon size={15} /> {progress.stars} {t.home.starsLabel}
                </span>
                <span className="text-[#7C9082]">
                  {5 - (progress.stars % 5)} stars to Level {level + 1}
                </span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#EFF3F0]">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#7C9082] via-[#C5A059] to-[#DFC384] transition-all duration-700"
                  style={{ width: `${Math.max(8, levelPct)}%` }}
                />
              </div>
            </div>

            <div className="mt-7 flex flex-wrap justify-center gap-3 lg:justify-start">
              <Link
                href="/foxy"
                className="cb-btn-orange rounded-full px-6 py-3 text-sm font-extrabold sm:text-base"
              >
                Meet 3D Foxy — Ammulu
              </Link>
              <Link
                href="/stories"
                className="cb-btn-yellow rounded-full px-6 py-3 text-sm font-extrabold sm:text-base"
              >
                Explore {ALL_MORAL_STORIES.length} Stories
              </Link>
            </div>
          </div>

          {/* Arched Alabaster-and-Gold Botanical Window Portrait */}
          <Link
            href="/foxy"
            className="botanical-arch group relative flex flex-col items-center bg-gradient-to-b from-[#EFF3F0] via-[#FAF8F5] to-[#E6EFE9] px-7 pb-6 pt-8 transition-transform duration-500 hover:-translate-y-1.5 hover:scale-[1.02]"
          >
            <div className="absolute -top-4 left-1/2 -translate-x-1/2">
              <FunverseCrest size={34} />
            </div>
            <AmmuluMascot
              mood={ageGroup === "12-15" ? "happy" : "waving"}
              size={ageGroup === "5-7" ? 174 : 158}
              label="Ammulu — 3D Foxy royal sanctuary guide"
            />
            <span className="mt-3 rounded-full border border-[#C5A059] bg-[#2C3E35] px-4 py-1 text-xs font-extrabold tracking-wide text-[#FAF8F5] shadow-sm">
              Enter 3D Botanical Arch
            </span>
          </Link>
        </div>

        {/* Crisp Porcelain Metrics Strip */}
        <div className="relative z-10 mt-9 grid grid-cols-2 gap-3 border-t border-[#C5A059]/35 pt-6 sm:grid-cols-4">
          {[
            { val: `${progress.stars}`, label: "Reward Stars" },
            { val: `${progress.storiesRead.length} / ${ALL_MORAL_STORIES.length}`, label: "Stories Watched" },
            { val: `${progress.gamesPlayed.length} / 32`, label: "Games Played" },
            { val: `${progress.quizzesCompleted}`, label: "Quizzes Finished" },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-2xl border border-[#C5A059]/35 bg-white px-4 py-2.5 text-center shadow-sm"
            >
              <div className="font-storybook text-xl font-bold text-[#2C3E35] sm:text-2xl">
                {stat.val}
              </div>
              <div className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#7C9082]">
                {stat.label}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Tactile 3D Explorer Age Shields (Ivory & Sage Heraldic Shields) */}
      <section aria-label={t.home.chooseAge} className="space-y-4">
        <div className="text-center">
          <span className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#7C9082]">
            Tailored Experience
          </span>
          <h2 className="font-storybook text-2xl font-bold text-[#2C3E35] sm:text-3xl">
            {t.home.chooseAge}
          </h2>
        </div>

        <div className="cb-3d-stage grid grid-cols-1 gap-4 sm:grid-cols-3">
          {AGE_LIST.map((g) => {
            const selected = g === ageGroup;
            return (
              <button
                key={g}
                type="button"
                onClick={() => {
                  setAgeGroup(g);
                  if (soundOn) playTone(selected ? 440 : 587.33, 0.12, "triangle", 0.035);
                }}
                onMouseMove={updateFoilCoords}
                aria-pressed={selected}
                className={`royal-foil cb-3d royal-frame relative flex flex-col items-center rounded-[1.75rem] p-5 text-center ${
                  selected
                    ? "royal-halo bg-gradient-to-b from-[#EFF3F0] to-[#FFFFFF]"
                    : "bg-white hover:bg-[#FAF8F5]"
                }`}
              >
                <span
                  className={`flex h-12 w-12 items-center justify-center rounded-full border-2 font-storybook text-lg font-bold shadow-sm ${
                    selected
                      ? "border-[#C5A059] bg-[#2C3E35] text-[#FAF8F5]"
                      : "border-[#C5A059]/60 bg-[#EFF3F0] text-[#2C3E35]"
                  }`}
                >
                  {AGE_CREST_META[g].roman}
                </span>
                <span className="font-storybook mt-3 text-xl font-bold text-[#2C3E35]">
                  {t.ageGroups[g].label}
                </span>
                <span className="mt-0.5 rounded-full border border-[#C5A059]/45 bg-[#EFF3F0] px-3 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[#2C3E35]">
                  {t.ageGroups[g].name}
                </span>
                <p className="mt-2 text-xs font-medium text-[#334155] sm:text-sm">
                  {t.ageGroups[g].desc}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      <FiligreeDivider />

      {/* Unified 10-World Porcelain Portal Grid */}
      <section className="space-y-5">
        <div className="text-center">
          <span className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#7C9082]">
            Curated Library
          </span>
          <h2 className="font-storybook text-2xl font-bold text-[#2C3E35] sm:text-3xl">
            Ten Enchanted Worlds of Funverse
          </h2>
        </div>

        <div className="cb-3d-stage grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {portals.map((p) => (
            <Link
              key={p.key}
              href={p.href}
              onMouseMove={updateFoilCoords}
              onMouseEnter={() => playPortalChime(p.chime, p.key)}
              onMouseLeave={() => setSparkleKey((cur) => (cur === p.key ? null : cur))}
              className={`royal-frame royal-foil cb-3d group relative flex flex-col justify-between rounded-[1.85rem] bg-white p-6 ${
                p.key === "parents" ? "lg:col-span-3 lg:flex-row lg:items-center lg:gap-6 bg-gradient-to-r from-[#FFFFFF] via-[#FAF8F5] to-[#EFF3F0]" : ""
              }`}
            >
              {/* Delicate sage botanical corner flourish */}
              <BotanicalCorner className="pointer-events-none absolute right-0 top-0 -scale-x-100 opacity-75" />

              {sparkleKey === p.key && (
                <div className="pointer-events-none absolute right-6 top-6" aria-hidden="true">
                  <span className="absolute -left-2 -top-1 h-2 w-2 rounded-full bg-[#C5A059] animate-sparkle-pop" />
                  <span className="absolute left-2 -top-3 h-1.5 w-1.5 rounded-full bg-[#7C9082] animate-sparkle-pop" style={{ animationDelay: "0.08s" }} />
                </div>
              )}

              <div className={`relative z-10 flex items-start justify-between gap-3 ${p.key === "parents" ? "lg:items-center" : ""}`}>
                <PortalEmblem
                  world={p.key}
                  size={58}
                  className="shrink-0 transition-transform duration-300 group-hover:scale-105 group-hover:-rotate-2"
                />
                <span className="rounded-full border border-[#C5A059]/55 bg-[#EFF3F0] px-3 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[#2C3E35]">
                  {p.badge}
                </span>
              </div>

              <div className={`relative z-10 ${p.key === "parents" ? "mt-4 flex-1 lg:mt-0" : "mt-5"}`}>
                <h3 className="font-storybook text-xl font-bold text-[#2C3E35] sm:text-2xl">
                  {p.title}
                </h3>
                <p className="mt-1.5 text-sm font-medium leading-relaxed text-[#334155]">
                  {p.desc}
                </p>

                {/* Delicate champagne-gold progress ribbon */}
                {p.key !== "parents" && (
                  <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-[#EFF3F0]">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#7C9082] to-[#C5A059] transition-all duration-700"
                      style={{ width: `${p.progressPct}%` }}
                    />
                  </div>
                )}
              </div>

              <div
                className={`relative z-10 inline-flex items-center gap-1.5 text-sm font-extrabold text-[#2C3E35] transition-transform duration-300 group-hover:translate-x-1 ${
                  p.key === "parents" ? "mt-4 shrink-0 lg:mt-0" : "mt-4"
                }`}
              >
                <span>{p.cta}</span>
                <span className="text-[#C5A059]" aria-hidden="true">→</span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <FiligreeDivider />

      {/* Botanical Echo Voice Sanctuary */}
      <FriendsCorner />

      {/* 24 Collectible Wax-Seal Sticker Album */}
      <StickerVault />

      {/* 8 Achievement Badges */}
      <section className="royal-frame rounded-[2rem] bg-white p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-[#7C9082]">
              Honor Crests
            </span>
            <h2 className="font-storybook text-xl font-bold text-[#2C3E35] sm:text-2xl">
              {t.quizzes.badgesTitle}
            </h2>
          </div>
          <span className="rounded-full border border-[#C5A059] bg-[#EFF3F0] px-3.5 py-1 text-xs font-extrabold text-[#2C3E35]">
            {progress.badges.length} / {BADGE_DEFS.length} Unlocked
          </span>
        </div>

        <div className="flex flex-wrap gap-3">
          {BADGE_DEFS.map((b) => {
            const unlocked = progress.badges.includes(b.id);
            const badgeName = t.badges[b.id as keyof typeof t.badges] ?? b.id;
            return (
              <div
                key={b.id}
                className={`flex items-center gap-2.5 rounded-full border px-4 py-2 text-xs font-extrabold transition sm:text-sm ${
                  unlocked
                    ? "border-[#C5A059] bg-gradient-to-r from-[#FAF8F5] to-[#EFF3F0] text-[#2C3E35] shadow-sm"
                    : "border-[#E2DDD4] bg-[#FAF8F5] text-[#64748B] opacity-65 grayscale"
                }`}
              >
                <BadgeGlyph icon={b.icon} size={24} />
                <span>{badgeName}</span>
                {!unlocked && (
                  <span className="text-[11px] font-bold">({b.requirementStars} stars)</span>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
