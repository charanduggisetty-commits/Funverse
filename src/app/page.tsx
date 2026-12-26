"use client";

import React from "react";
import Link from "next/link";
import { useApp } from "@/components/AppContext";
import { AmmuluMascot } from "@/components/AmmuluMascot";
import { BoltRobot, CherryFriend, GajaElephant, TaraAstronaut } from "@/components/Characters";
import { FriendsCorner } from "@/components/FriendsCorner";
import { StickerVault } from "@/components/StickerVault";
import { ToySvg } from "@/components/ToySvgs";
import { AskIcon, BadgeGlyph, PlayIcon, QuizIcon, StarIcon, StoryIcon } from "@/components/PictureIcons";
import { BADGE_DEFS } from "@/lib/progress";
import { ALL_MORAL_STORIES } from "@/data/stories/all";
import type { AgeGroup } from "@/types";

const AGE_LIST: AgeGroup[] = ["5-7", "8-11", "12-15"];

export default function HomePage() {
  const { t, ageGroup, setAgeGroup, progress } = useApp();
  const isTeen = ageGroup === "12-15";
  const isYoung = ageGroup === "5-7";

  const level = Math.floor(progress.stars / 5) + 1;
  const levelPct = Math.min(100, ((progress.stars % 5) / 5) * 100);

  return (
    <div className="space-y-7 sm:space-y-9">
      {/* Lush Sunlit Jungle Hero — Trees, Bushes & All Friendly Animals */}
      <section className="cb-card relative overflow-hidden border-4 border-[#F2B93B]/80 bg-gradient-to-br from-[#1F4A2E] via-[#327345] to-[#5B8746] p-6 text-white shadow-2xl sm:p-10">
        {/* Soft jungle tree & animal backdrop illustrations */}
        <div className="pointer-events-none absolute -right-4 -bottom-6 opacity-[0.16] rotate-12" aria-hidden="true">
          <TaraAstronaut size={210} />
        </div>
        <div className="pointer-events-none absolute right-24 top-4 text-7xl opacity-[0.2]" aria-hidden="true">
          🌴
        </div>
        <div className="pointer-events-none absolute left-4 bottom-2 text-6xl opacity-[0.2]" aria-hidden="true">
          🌳
        </div>

        <div className="relative z-10 flex flex-col items-center gap-7 lg:flex-row lg:justify-between">
          <div className="flex-1 text-center lg:text-left">
            <div className="flex flex-wrap items-center justify-center gap-2 lg:justify-start">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/60 bg-white/15 px-4 py-1 text-xs font-extrabold uppercase tracking-wider text-white">
                ✨ {t.brand.subtitle}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-[#E5E7EB] px-3.5 py-1 text-xs font-extrabold text-[#36393F] shadow-sm">
                Level {level} · {t.ageGroups[ageGroup].name}
              </span>
            </div>

            <h1
              className={`mt-4 font-extrabold leading-tight text-white drop-shadow-sm ${
                isTeen ? "text-3xl sm:text-5xl tracking-tight" : "text-4xl sm:text-6xl"
              }`}
            >
              Funverse
            </h1>
            <p className="mt-1 text-lg font-bold text-[#F3F4F6] sm:text-2xl">
              {t.brand.subtitle}
            </p>
            <p className="mt-3 max-w-xl text-sm font-medium text-pearl/90 sm:text-base">
              {t.brand.tagline} Enjoy {ALL_MORAL_STORIES.length} fun stories, 32 crazy games, music world, paint fun, space stories, and level quizzes in 5 languages!
            </p>

            {/* Quick Stat Pills */}
            <div className="mt-4 flex flex-wrap justify-center gap-2 lg:justify-start">
              <span className="rounded-full bg-white/10 border border-white/15 px-3 py-1 text-xs font-bold text-ivory">
                🎬 {ALL_MORAL_STORIES.length} Stories
              </span>
              <span className="rounded-full bg-white/10 border border-white/15 px-3 py-1 text-xs font-bold text-ivory">
                🎮 32 Games
              </span>
              <span className="rounded-full bg-white/10 border border-white/15 px-3 py-1 text-xs font-bold text-ivory">
                🎵 Music World
              </span>
              <span className="rounded-full bg-white/10 border border-white/15 px-3 py-1 text-xs font-bold text-ivory">
                🚀 Space Stories
              </span>
            </div>

            {/* XP / Star Progress Bar */}
            <div className="mx-auto mt-5 max-w-md rounded-2xl border border-white/20 bg-white/10 p-3 backdrop-blur-sm lg:mx-0">
              <div className="mb-1.5 flex items-center justify-between text-xs font-extrabold">
                <span className="flex items-center gap-1 text-butter">
                  <StarIcon size={15} /> {progress.stars} {t.home.starsLabel}
                </span>
                <span className="text-pearl/90">
                  {5 - (progress.stars % 5)} ★ to Level {level + 1}
                </span>
              </div>
              <div className="h-3 w-full overflow-hidden rounded-full bg-charcoal/70">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-sage via-butter to-white transition-all duration-500"
                  style={{ width: `${Math.max(8, levelPct)}%` }}
                />
              </div>
            </div>

            {/* Crisp CTA Buttons */}
            <div className="mt-6 flex flex-wrap justify-center gap-3 lg:justify-start">
              <Link
                href="/foxy"
                className="cb-btn-orange rounded-full px-6 py-3 text-sm font-extrabold shadow-lg sm:text-base"
              >
                🦊 Talk to 3D Foxy
              </Link>
              <Link
                href="/stories"
                className="cb-btn-yellow rounded-full px-6 py-3 text-sm font-extrabold shadow-lg sm:text-base"
              >
                🎬 Watch Stories
              </Link>
              <Link
                href="/play"
                className="cb-btn-olive rounded-full px-6 py-3 text-sm font-extrabold shadow-lg sm:text-base"
              >
                🎮 Play 32 Games
              </Link>
              <Link
                href="/music"
                className="rounded-full border-2 border-white/60 bg-white/15 px-5 py-3 text-sm font-extrabold text-white shadow-lg transition hover:bg-white/25 sm:text-base"
              >
                🎵 Music World
              </Link>
            </div>
          </div>

          {/* Right Welcome Showcase — Interactive Jungle Fox */}
          <div className="flex flex-col items-center">
            <Link
              href="/foxy"
              className="group relative flex flex-col items-center rounded-[2rem] border-4 border-[#F2B93B] bg-gradient-to-b from-[#FFF9EB] to-[#E6F2DC] p-5 shadow-2xl transition hover:scale-105"
            >
              <AmmuluMascot
                mood={isTeen ? "happy" : "waving"}
                size={isYoung ? 172 : 154}
                label="Cheerful jungle fox guide"
              />
              <span className="mt-1 rounded-full bg-[#2E6B40] px-4 py-1 text-xs font-extrabold text-white shadow">
                🦊 Tap to Meet 3D Foxy!
              </span>
            </Link>
            <div className="mt-3 flex flex-wrap items-center justify-center gap-2 text-2xl">
              <span>🌳</span>
              <span>🐘</span>
              <span>🦁</span>
              <span>🦒</span>
              <span>🐒</span>
              <span>🐇</span>
              <span>🌿</span>
            </div>
          </div>
        </div>
      </section>

      {/* Jungle Animal Friends Banner */}
      <section className="cb-card border-2 border-[#4F8A5B]/45 bg-gradient-to-r from-[#E4F2DA] via-[#FFFDF2] to-[#DCEFD3] p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-center gap-3 text-center">
          <span className="text-sm font-extrabold text-[#1F4A2E]">
            🌴 Welcome to Foxy&apos;s Jungle Friends:
          </span>
          <div className="flex flex-wrap justify-center gap-2 text-2xl sm:text-3xl">
            <span title="Fox">🦊</span>
            <span title="Elephant">🐘</span>
            <span title="Lion">🦁</span>
            <span title="Giraffe">🦒</span>
            <span title="Monkey">🐒</span>
            <span title="Deer">🦌</span>
            <span title="Panda">🐼</span>
            <span title="Tiger">🐯</span>
            <span title="Zebra">🦓</span>
            <span title="Rabbit">🐇</span>
            <span title="Turtle">🐢</span>
            <span title="Peacock">🦚</span>
            <span title="Butterfly">🦋</span>
          </div>
        </div>
      </section>

      {/* All-In-One Live Funverse Dashboard (Unlimited Play!) */}
      <section className="cb-card cb-3d border-2 border-[#C79A3B]/60 bg-gradient-to-r from-[#FFFDF5] via-[#F5EBD8] to-[#FFFDF5] p-5 shadow-md">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-extrabold text-[#2F261D]">
            ⚡ Your Funverse Explorer Hub — Unlimited Play!
          </h2>
          <span className="rounded-full bg-[#F47A38] px-3 py-0.5 text-xs font-extrabold text-white">
            All 10 Worlds Unlocked · No Limits
          </span>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-2xl border border-[#C79A3B]/40 bg-white p-3 text-center shadow-sm">
            <div className="text-2xl font-extrabold text-[#F47A38]">{progress.stars} ★</div>
            <div className="text-xs font-bold text-[#6B4F3A]">Reward Stars</div>
          </div>
          <div className="rounded-2xl border border-[#C79A3B]/40 bg-white p-3 text-center shadow-sm">
            <div className="text-2xl font-extrabold text-[#2E6B40]">
              {progress.storiesRead.length} / {ALL_MORAL_STORIES.length}
            </div>
            <div className="text-xs font-bold text-[#6B4F3A]">Stories Watched</div>
          </div>
          <div className="rounded-2xl border border-[#C79A3B]/40 bg-white p-3 text-center shadow-sm">
            <div className="text-2xl font-extrabold text-[#6B4F3A]">
              {progress.gamesPlayed.length} / 32
            </div>
            <div className="text-xs font-bold text-[#6B4F3A]">Games Played</div>
          </div>
          <div className="rounded-2xl border border-[#C79A3B]/40 bg-white p-3 text-center shadow-sm">
            <div className="text-2xl font-extrabold text-[#9E2A3B]">{progress.quizzesCompleted}</div>
            <div className="text-xs font-bold text-[#6B4F3A]">Quizzes Finished</div>
          </div>
        </div>
      </section>

      {/* Featured 3D Talking Fox World Banner */}
      <Link
        href="/foxy"
        className="cb-card cb-3d group relative flex flex-wrap items-center justify-between gap-4 overflow-hidden border-4 border-[#F2B93B] bg-gradient-to-r from-[#244B32] via-[#3B7B4D] to-[#6B472C] p-5 text-white shadow-xl"
      >
        <div className="relative z-10 flex items-center gap-4">
          <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border-2 border-[#F2B93B] bg-[#FFF5E4] text-4xl shadow">
            🦊
          </span>
          <div>
            <span className="inline-block rounded-full bg-[#F47A38] px-2.5 py-0.5 text-[10px] font-extrabold uppercase text-white">
              3D Live Forest · Interactive
            </span>
            <h3 className="mt-0.5 text-2xl font-extrabold text-white">
              3D Talking Fox — Foxy&apos;s Sunlit Clearing
            </h3>
            <p className="text-sm font-semibold text-[#F5ECD9]">
              Speak or type to Foxy! Watch 3D bunny, turtle, butterfly, fireflies, Dance Beat &amp; Wake-Up clip!
            </p>
          </div>
        </div>
        <span className="cb-btn-orange relative z-10 rounded-full px-5 py-2.5 text-sm font-extrabold">
          Enter 3D Forest →
        </span>
      </Link>

      {/* Quick All-Parts Directory Strip (Shows Every Single Section of Funverse) */}
      <section className="cb-card border-2 border-[#C9B38F] bg-white p-4 shadow-sm">
        <div className="mb-2.5 flex items-center justify-between">
          <h2 className="text-base font-extrabold text-[#2F261D]">
            🗺️ All Parts of Funverse (Tap Any World)
          </h2>
          <span className="text-xs font-bold text-[#6B4F3A]">10 Sections</span>
        </div>
        <div className="flex flex-wrap gap-2">
          {[
            { href: "/foxy", label: "🦊 3D Talking Fox" },
            { href: "/stories", label: `🎬 All ${ALL_MORAL_STORIES.length} Stories` },
            { href: "/play", label: "🎮 32 Play Zone Games" },
            { href: "/quizzes", label: "🧠 Quizzes (Levels 1–4)" },
            { href: "/music", label: "🎵 Musical World" },
            { href: "/space", label: "🚀 Space Explorer" },
            { href: "/paint", label: "🎨 Paint & Draw" },
            { href: "/tools", label: "🧮 Casio Translator" },
            { href: "/ask", label: "💬 Ask Helper" },
            { href: "/parents", label: "👪 Parents Corner" },
            { href: "/privacy", label: "🛡️ Safety & Privacy" },
          ].map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="rounded-full border-2 border-[#DECDB0] bg-[#FAF6ED] px-3.5 py-1.5 text-xs font-extrabold text-[#2F261D] transition hover:scale-105 hover:border-[#C79A3B] hover:bg-[#FFF3B0]"
            >
              {link.label}
            </Link>
          ))}
        </div>
      </section>

      {/* Age Group Selector */}
      <section aria-label={t.home.chooseAge}>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-extrabold text-navy sm:text-xl">
            {t.home.chooseAge}
          </h2>
          <span className="rounded-full bg-sage-soft border border-sage/30 px-3 py-0.5 text-xs font-bold text-charcoal">
            Switch anytime
          </span>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {AGE_LIST.map((g) => {
            const selected = g === ageGroup;
            return (
              <button
                key={g}
                type="button"
                onClick={() => setAgeGroup(g)}
                aria-pressed={selected}
                className={`cb-card border-2 p-4 text-left transition hover:-translate-y-0.5 ${
                  selected
                    ? "border-brown bg-butter text-charcoal shadow-md"
                    : "border-soft-grey bg-pearl text-charcoal hover:border-navy"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-lg font-extrabold">
                    {t.ageGroups[g].label}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-extrabold ${
                      selected ? "bg-brown text-white" : "bg-beige text-charcoal"
                    }`}
                  >
                    {t.ageGroups[g].name}
                  </span>
                </div>
                <p className="mt-1 text-sm font-medium text-charcoal/80">
                  {t.ageGroups[g].desc}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Adventure Cards with 3D effects & colour pairs */}
      <section className="cb-3d-stage grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
        {/* 1. Stories — Ivory + Beige */}
        <Link
          href="/stories"
          className="cb-card cb-3d group relative flex flex-col justify-between overflow-hidden border-2 border-brown/40 bg-gradient-to-br from-ivory to-beige p-6 text-charcoal shadow-md transition hover:shadow-xl"
        >
          <div className="pointer-events-none absolute -right-4 -bottom-5 bw-painted-shade opacity-[0.14] -rotate-12" aria-hidden="true">
            <ToySvg kind="lorry" size={160} />
          </div>
          <div className="relative z-10 flex items-start justify-between">
            <div className="relative">
              <div className="absolute -inset-2 rounded-full bg-charcoal/10 blur-sm" aria-hidden="true" />
              <StoryIcon size={48} className="relative" />
            </div>
            <span className="rounded-full bg-brown px-3 py-0.5 text-[11px] font-extrabold uppercase text-white">
              {ALL_MORAL_STORIES.length} Stories
            </span>
          </div>
          <div className="relative z-10 mt-5">
            <h3 className="text-2xl font-extrabold text-charcoal">{t.home.cards.stories.title}</h3>
            <p className="mt-1.5 text-sm font-semibold text-charcoal/80">
              Watch and listen to cute stories in 5 languages with speed control (0.5x, 1.0x, 1.5x)!
            </p>
          </div>
          <div className="relative z-10 mt-4 text-sm font-extrabold text-brown group-hover:translate-x-1 transition">
            Watch &amp; Listen →
          </div>
        </Link>

        {/* 2. Play Zone — White + Sage */}
        <Link
          href="/play"
          className="cb-card cb-3d group relative flex flex-col justify-between overflow-hidden border-2 border-sage bg-gradient-to-br from-white to-sage-soft p-6 text-charcoal shadow-md transition hover:shadow-xl"
        >
          <div className="pointer-events-none absolute -right-4 -bottom-5 bw-painted-shade opacity-[0.14] -rotate-6" aria-hidden="true">
            <CherryFriend size={150} />
          </div>
          <div className="relative z-10 flex items-start justify-between">
            <div className="relative">
              <div className="absolute -inset-2 rounded-full bg-charcoal/10 blur-sm" aria-hidden="true" />
              <PlayIcon size={48} className="relative" />
            </div>
            <span className="rounded-full bg-sage px-3 py-0.5 text-[11px] font-extrabold uppercase text-white">
              32 Games
            </span>
          </div>
          <div className="relative z-10 mt-5">
            <h3 className="text-2xl font-extrabold text-charcoal">{t.home.cards.play.title}</h3>
            <p className="mt-1.5 text-sm font-semibold text-charcoal/80">
              Star Blaster, Happy Fishing, Block Craft, Dino Jump, puzzles &amp; calm games!
            </p>
          </div>
          <div className="relative z-10 mt-4 text-sm font-extrabold text-sage group-hover:translate-x-1 transition">
            Play 32 Games →
          </div>
        </Link>

        {/* 3. Quizzes — Crimson + Grey + White */}
        <Link
          href="/quizzes"
          className="cb-card cb-3d group relative flex flex-col justify-between overflow-hidden border-2 border-[#9E2A3B]/50 bg-gradient-to-br from-[#F3F4F6] to-white p-6 text-[#36393F] shadow-md transition hover:shadow-xl"
        >
          <div className="pointer-events-none absolute -right-4 -bottom-5 bw-painted-shade opacity-[0.14] rotate-6" aria-hidden="true">
            <GajaElephant size={155} />
          </div>
          <div className="relative z-10 flex items-start justify-between">
            <div className="relative">
              <div className="absolute -inset-2 rounded-full bg-charcoal/10 blur-sm" aria-hidden="true" />
              <QuizIcon size={48} className="relative" />
            </div>
            <span className="rounded-full bg-[#9E2A3B] px-3 py-0.5 text-[11px] font-extrabold uppercase text-white">
              Levels + Board
            </span>
          </div>
          <div className="relative z-10 mt-5">
            <h3 className="text-2xl font-extrabold text-[#9E2A3B]">{t.home.cards.quizzes.title}</h3>
            <p className="mt-1.5 text-sm font-semibold text-charcoal/80">
              Play Level 1 to Level 4! See your score, stars &amp; best streak on your board.
            </p>
          </div>
          <div className="relative z-10 mt-4 text-sm font-extrabold text-[#9E2A3B] group-hover:translate-x-1 transition">
            Start Quiz →
          </div>
        </Link>

        {/* 4. Musical World — Butter Yellow + White + Brown */}
        <Link
          href="/music"
          className="cb-card cb-3d group relative flex flex-col justify-between overflow-hidden border-2 border-brown bg-gradient-to-br from-butter via-white to-beige p-6 text-charcoal shadow-md transition hover:shadow-xl"
        >
          <div className="pointer-events-none absolute -right-4 -bottom-5 bw-painted-shade opacity-[0.14] rotate-12" aria-hidden="true">
            <ToySvg kind="top" size={145} />
          </div>
          <div className="relative z-10 flex items-start justify-between">
            <div className="relative flex h-12 w-12 items-center justify-center rounded-2xl bg-charcoal/10 text-4xl">
              🎵
            </div>
            <span className="rounded-full bg-brown px-3 py-0.5 text-[11px] font-extrabold uppercase text-white">
              New · Beats
            </span>
          </div>
          <div className="relative z-10 mt-5">
            <h3 className="text-2xl font-extrabold text-charcoal">Musical World</h3>
            <p className="mt-1.5 text-sm font-semibold text-charcoal/80">
              Play piano, drums, and xylophone! Record your beat and play happy songs.
            </p>
          </div>
          <div className="relative z-10 mt-4 text-sm font-extrabold text-brown group-hover:translate-x-1 transition">
            Make Music →
          </div>
        </Link>

        {/* 5. Space Explorer — Pearl White + Charcoal Grey */}
        <Link
          href="/space"
          className="cb-card cb-3d group relative flex flex-col justify-between overflow-hidden border-2 border-charcoal bg-gradient-to-br from-pearl to-soft-grey p-6 text-charcoal shadow-md transition hover:shadow-xl"
        >
          <div className="pointer-events-none absolute -right-4 -bottom-5 bw-painted-shade opacity-[0.14] -rotate-12" aria-hidden="true">
            <TaraAstronaut size={155} />
          </div>
          <div className="relative z-10 flex items-start justify-between">
            <div className="relative flex h-12 w-12 items-center justify-center rounded-2xl bg-charcoal/10 text-4xl">
              🚀
            </div>
            <span className="rounded-full bg-charcoal px-3 py-0.5 text-[11px] font-extrabold uppercase text-pearl">
              Space Stories
            </span>
          </div>
          <div className="relative z-10 mt-5">
            <h3 className="text-2xl font-extrabold text-charcoal">Space Explorer</h3>
            <p className="mt-1.5 text-sm font-semibold text-charcoal/80">
              Tap the Sun, Moon, and 8 planets to hear Tara&apos;s cool stories and win stars!
            </p>
          </div>
          <div className="relative z-10 mt-4 text-sm font-extrabold text-charcoal group-hover:translate-x-1 transition">
            Fly to Space →
          </div>
        </Link>

        {/* 6. Paint & Draw Studio — Ivory + White + Sage */}
        <Link
          href="/paint"
          className="cb-card cb-3d group relative flex flex-col justify-between overflow-hidden border-2 border-brown/60 bg-gradient-to-br from-sage-soft via-white to-butter/50 p-6 text-charcoal shadow-md transition hover:shadow-xl"
        >
          <div className="pointer-events-none absolute -right-4 -bottom-5 bw-painted-shade opacity-[0.14] rotate-12" aria-hidden="true">
            <ToySvg kind="car" size={155} />
          </div>
          <div className="relative z-10 flex items-start justify-between">
            <div className="relative flex h-12 w-12 items-center justify-center rounded-2xl bg-charcoal/10 text-4xl">
              🎨
            </div>
            <span className="rounded-full bg-brown px-3 py-0.5 text-[11px] font-extrabold uppercase text-white">
              Art Fun
            </span>
          </div>
          <div className="relative z-10 mt-5">
            <h3 className="text-2xl font-extrabold text-charcoal">Paint &amp; Draw</h3>
            <p className="mt-1.5 text-sm font-semibold text-charcoal/80">
              Colour cute pictures or draw with brush, marker, spray, and eraser!
            </p>
          </div>
          <div className="relative z-10 mt-4 text-sm font-extrabold text-brown group-hover:translate-x-1 transition">
            Open Paint →
          </div>
        </Link>
      </section>

      {/* Ask Helper Compact Strip */}
      <Link
        href="/ask"
        className="cb-card cb-3d group relative flex flex-wrap items-center justify-between gap-4 overflow-hidden border-2 border-charcoal/30 bg-gradient-to-r from-sage-soft via-white to-pearl p-5 shadow-md transition hover:shadow-xl"
      >
        <div className="pointer-events-none absolute right-20 -bottom-6 bw-painted-shade opacity-[0.1] rotate-6" aria-hidden="true">
          <BoltRobot size={120} />
        </div>
        <div className="relative z-10 flex items-center gap-4">
          <AskIcon size={46} />
          <div>
            <span className="inline-block rounded-full bg-charcoal px-2.5 py-0.5 text-[10px] font-extrabold uppercase text-white">
              Safe Helper
            </span>
            <h3 className="mt-0.5 text-xl font-extrabold text-charcoal">
              Ask a Question
            </h3>
            <p className="text-sm font-semibold text-charcoal/75">
              Type or ask a homework doubt — get easy step-by-step help!
            </p>
          </div>
        </div>
        <span className="cb-btn-olive relative z-10 rounded-full px-5 py-2.5 text-sm font-extrabold">
          Ask Now →
        </span>
      </Link>

      {/* Featured Casio Word Translator & Calculator Banner */}
      <Link
        href="/tools"
        className="cb-card group relative flex flex-wrap items-center justify-between gap-4 overflow-hidden border-2 border-[#9E2A3B]/40 bg-gradient-to-r from-[#F3F4F6] via-white to-[#E8DCC8] p-5 shadow-md transition hover:-translate-y-1 hover:shadow-xl"
      >
        <div className="pointer-events-none absolute right-24 -bottom-6 bw-painted-shade opacity-[0.1] rotate-6" aria-hidden="true">
          <ToySvg kind="top" size={120} />
        </div>
        <div className="relative z-10 flex items-center gap-4">
          <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border-2 border-[#36393F]/30 bg-[#D7E3CE] text-3xl shadow-inner">
            🧮
          </span>
          <div>
            <span className="inline-block rounded-full bg-[#9E2A3B] px-2.5 py-0.5 text-[10px] font-extrabold uppercase text-white">
              Casio Corner · New
            </span>
            <h3 className="mt-0.5 text-2xl font-extrabold text-[#36393F]">
              Word Translator &amp; Casio Calculator
            </h3>
            <p className="text-sm font-semibold text-[#5A606B]">
              Translate {40} illustrated words across 5 languages &amp; solve sums on a cheerful Casio-style calculator!
            </p>
          </div>
        </div>
        <span className="cb-btn-orange relative z-10 rounded-full px-5 py-2.5 text-sm font-extrabold">
          Open Tools →
        </span>
      </Link>

      {/* Meet Original Characters (Cherry, Gaja, Tara, Bolt) */}
      <FriendsCorner />

      {/* 24 Collectible Animal, Plant, Flower & Gadget Stickers / Gifts */}
      <StickerVault />

      {/* Achievement Badges — Pearl White + Charcoal + Butter Yellow */}
      <section className="cb-card border-2 border-beige bg-pearl p-5 shadow-sm">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-extrabold text-charcoal">
            🏆 {t.quizzes.badgesTitle}
          </h2>
          <span className="rounded-full bg-butter border border-brown/40 px-3 py-1 text-xs font-extrabold text-charcoal">
            {progress.badges.length} / {BADGE_DEFS.length} Unlocked
          </span>
        </div>
        <div className="flex flex-wrap gap-2.5">
          {BADGE_DEFS.map((b) => {
            const unlocked = progress.badges.includes(b.id);
            const badgeName = t.badges[b.id as keyof typeof t.badges] ?? b.id;
            return (
              <div
                key={b.id}
                className={`flex items-center gap-2 rounded-full border-2 px-3.5 py-1.5 text-xs font-bold sm:text-sm ${
                  unlocked
                    ? "border-brown bg-butter text-charcoal shadow-sm"
                    : "border-soft-grey bg-white text-charcoal/45 grayscale"
                }`}
              >
                <BadgeGlyph icon={b.icon} size={22} />
                <span>{badgeName}</span>
                {!unlocked && (
                  <span className="text-[11px] font-semibold">
                    ({b.requirementStars}★)
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
