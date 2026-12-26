"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useApp } from "./AppContext";
import { LOCALE_LIST } from "@/i18n";
import { AmmuluMascot } from "./AmmuluMascot";
import { JungleBackdrop } from "./JungleBackdrop";
import { BoltRobot, CherryFriend, GajaElephant, TaraAstronaut } from "./Characters";
import { ToySvg } from "./ToySvgs";
import { TalkingCatWidget } from "./TalkingCatWidget";
import { StickerToast } from "./StickerVault";
import { ShieldIcon, StarIcon } from "./PictureIcons";
import type { AgeGroup, LocaleCode } from "@/types";

const AGE_GROUPS: AgeGroup[] = ["5-7", "8-11", "12-15"];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const {
    t,
    locale,
    setLocale,
    ageGroup,
    setAgeGroup,
    soundOn,
    setSoundOn,
    reduceMotion,
    setReduceMotion,
    darkMode,
    setDarkMode,
    voiceSpeed,
    setVoiceSpeed,
    progress,
  } = useApp();

  const isTeen = ageGroup === "12-15";

  return (
    <div className="relative min-h-screen flex flex-col overflow-x-hidden bg-cream text-ink">
      {/* Lush sunlit jungle trees, bushes, ferns, vines & friendly jungle animals */}
      <JungleBackdrop />

      {/* Subtle twinkling jungle firefly accents */}
      {!reduceMotion && (
        <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
          <span className="absolute left-[3%] top-32 text-2xl text-gold/80 animate-star-twinkle">✦</span>
          <span className="absolute right-[4%] top-40 text-xl text-[#F47A38]/60 animate-star-twinkle" style={{ animationDelay: "1.1s" }}>★</span>
          <span className="absolute left-[6%] bottom-24 text-xl text-[#4F8A5B]/55 animate-star-twinkle" style={{ animationDelay: "2s" }}>✦</span>
          <span className="absolute right-[5%] bottom-32 text-2xl text-gold/70 animate-star-twinkle" style={{ animationDelay: "0.7s" }}>★</span>
        </div>
      )}

      {/* Warm Beige + Ivory + Soft Gold Navbar (Zero Green in Taskbar!) */}
      <header className="sticky top-0 z-40 border-b-4 border-[#C79A3B] bg-gradient-to-r from-[#E3D4B9] via-[#F2E9D8] to-[#DECDB0] text-[#2F261D] shadow-lg">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-3 py-2.5 sm:px-5">
          <Link
            href="/"
            className="flex items-center gap-3 rounded-2xl pr-2 transition hover:opacity-95 focus-visible:outline-2 focus-visible:outline-[#6B4F3A]"
          >
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl border-2 border-[#C79A3B] bg-[#F47A38] text-2xl font-extrabold text-white shadow">
              🦊
            </span>
            <div className="leading-tight">
              <div className={`font-extrabold text-[#2F261D] ${isTeen ? "text-lg tracking-tight" : "text-xl"}`}>
                {t.brand.name}
              </div>
              <div className="text-[11px] font-bold tracking-wide text-[#6B4F3A]">
                {t.brand.subtitle}
              </div>
            </div>
          </Link>

          {/* Compact Header Controls */}
          <div className="flex flex-wrap items-center gap-2">
            <div
              className="flex items-center gap-1 rounded-full border-2 border-[#C79A3B] bg-white px-3 py-1 text-sm font-extrabold text-[#2F261D] shadow-sm"
              title={t.home.starsLabel}
            >
              <StarIcon size={16} />
              <span>{progress.stars}</span>
            </div>

            <label className="sr-only" htmlFor="age-select">
              {t.nav.ageLabel}
            </label>
            <select
              id="age-select"
              value={ageGroup}
              onChange={(e) => setAgeGroup(e.target.value as AgeGroup)}
              className="cursor-pointer rounded-full border-2 border-[#BFA882] bg-white px-3 py-1.5 text-xs font-bold text-[#2F261D] shadow-sm focus:outline-none sm:text-sm"
            >
              {AGE_GROUPS.map((g) => (
                <option key={g} value={g}>
                  {t.ageGroups[g].label}
                </option>
              ))}
            </select>

            <label className="sr-only" htmlFor="locale-select">
              Language
            </label>
            <select
              id="locale-select"
              value={locale}
              onChange={(e) => setLocale(e.target.value as LocaleCode)}
              className="cursor-pointer rounded-full border-2 border-[#BFA882] bg-white px-3 py-1.5 text-xs font-bold text-[#2F261D] shadow-sm focus:outline-none sm:text-sm"
            >
              {LOCALE_LIST.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.nativeName}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => setSoundOn(!soundOn)}
              aria-pressed={soundOn}
              className={`rounded-full px-3 py-1.5 text-xs font-extrabold transition sm:text-sm ${
                soundOn
                  ? "border-2 border-[#6B4F3A] bg-[#F47A38] text-white shadow-sm"
                  : "border-2 border-[#BFA882] bg-white text-[#2F261D]"
              }`}
            >
              {soundOn ? `🔊 ${t.nav.soundOn}` : `🔇 ${t.nav.soundOff}`}
            </button>

            <div
              className="flex items-center gap-0.5 rounded-full border-2 border-[#BFA882] bg-white p-0.5 shadow-sm"
              title="Voice speed"
              role="group"
              aria-label="Voice speed"
            >
              {([0.5, 1, 1.5] as const).map((sp) => (
                <button
                  key={sp}
                  type="button"
                  onClick={() => setVoiceSpeed(sp)}
                  className={`rounded-full px-2 py-0.5 text-[11px] font-extrabold transition ${
                    voiceSpeed === sp
                      ? "bg-[#6B4F3A] text-white shadow-sm"
                      : "text-[#2F261D] hover:bg-[#EFE4CF]"
                  }`}
                >
                  {sp === 1 ? "1.0x" : `${sp}x`}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setDarkMode(!darkMode)}
              aria-pressed={darkMode}
              title="Switch light or dark mode"
              className={`rounded-full border-2 px-3 py-1.5 text-xs font-extrabold transition ${
                darkMode
                  ? "border-[#C79A3B] bg-[#2F261D] text-[#FFE082]"
                  : "border-[#BFA882] bg-white text-[#2F261D] hover:bg-[#EFE4CF]"
              }`}
            >
              {darkMode ? "🌙 Dark" : "☀️ Light"}
            </button>

            <button
              type="button"
              onClick={() => setReduceMotion(!reduceMotion)}
              aria-pressed={reduceMotion}
              title="Toggle animations"
              className={`rounded-full border-2 px-3 py-1.5 text-xs font-extrabold transition ${
                reduceMotion
                  ? "border-[#C79A3B] bg-[#FFF3B0] text-[#2F261D]"
                  : "border-[#BFA882] bg-white text-[#2F261D] hover:bg-[#EFE4CF]"
              }`}
            >
              {reduceMotion ? "✨ Calm" : "✨ 3D"}
            </button>
          </div>
        </div>

        {/* Sub-nav bar — Beige + Espresso + Warm Fox Accent */}
        <nav
          aria-label="Primary"
          className="mx-auto flex max-w-6xl items-center gap-1.5 overflow-x-auto px-3 pb-2.5 sm:px-5"
        >
          {[
            { href: "/", label: t.nav.home },
            { href: "/foxy", label: "🦊 3D Foxy" },
            { href: "/stories", label: `🎬 ${t.nav.stories}` },
            { href: "/play", label: `🎮 ${t.nav.play}` },
            { href: "/quizzes", label: `🧠 ${t.nav.quizzes}` },
            { href: "/music", label: "🎵 Music World" },
            { href: "/space", label: "🚀 Space" },
            { href: "/paint", label: "🎨 Paint" },
            { href: "/tools", label: "🧮 Tools" },
            { href: "/ask", label: "💬 Helper" },
          ].map((item) => {
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`whitespace-nowrap px-3.5 py-1.5 text-xs font-extrabold transition sm:text-sm ${
                  isTeen ? "rounded-lg" : "rounded-full"
                } ${
                  active
                    ? "border-2 border-[#C79A3B] bg-[#6B4F3A] text-white shadow-sm"
                    : "border border-[#C9B38F] bg-white/80 text-[#2F261D] hover:bg-[#FFF3B0]"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
      </header>

      {/* Main Content — Unlimited Access to All Funverse Worlds */}
      <main className="relative z-10 mx-auto w-full max-w-6xl flex-1 px-3 py-5 sm:px-5 sm:py-7">
        {children}
      </main>

      {/* Footer — Warm Beige + Bark + Soft Gold */}
      <footer className="relative z-10 mt-10 border-t-4 border-[#C79A3B] bg-gradient-to-r from-[#DECDB0] via-[#F2E9D8] to-[#E3D4B9] text-[#2F261D]">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-4 text-xs font-medium sm:text-sm">
          <div className="flex items-center gap-2">
            <ShieldIcon size={20} />
            <span>{t.home.translationNotice}</span>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/parents" className="font-bold text-[#6B4F3A] underline-offset-4 hover:underline">
              👪 Parents Activity
            </Link>
            <Link href="/privacy" className="font-bold text-[#6B4F3A] underline-offset-4 hover:underline">
              {t.nav.privacy}
            </Link>
            <span className="rounded-full bg-[#6B4F3A] px-3 py-0.5 text-xs font-extrabold text-white border border-[#C79A3B]/60">
              Childline 1098
            </span>
          </div>
        </div>
      </footer>

      {/* Global Sticker & Gift Celebration Toast */}
      <StickerToast />

      {/* Friendly Original Talking Fox Widget at the bottom of every page except full-screen /foxy */}
      {!pathname.startsWith("/foxy") && <TalkingCatWidget />}
    </div>
  );
}
