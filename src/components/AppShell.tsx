"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useApp } from "./AppContext";
import { LOCALE_LIST } from "@/i18n";
import { JungleBackdrop } from "./JungleBackdrop";
import { TalkingCatWidget } from "./TalkingCatWidget";
import { StickerToast } from "./StickerVault";
import { FunverseCrest, ShieldIcon, StarIcon } from "./PictureIcons";
import { ALL_MORAL_STORIES } from "@/data/stories/all";
import { BADGE_DEFS } from "@/lib/progress";
import type { LocaleCode } from "@/types";

const SHORT_LANG: Record<LocaleCode, string> = {
  te: "తెలుగు",
  hi: "हिन्दी",
  en: "EN",
  ta: "தமிழ்",
  ml: "മലയാളം",
};

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const {
    t,
    locale,
    setLocale,
    soundOn,
    setSoundOn,
    reduceMotion,
    darkMode,
    setDarkMode,
    progress,
  } = useApp();

  const [showParentsModal, setShowParentsModal] = useState(false);

  return (
    <div className="relative flex min-h-screen flex-col overflow-x-hidden text-ink">
      {/* Subtle sunlit botanical depth backdrop */}
      <JungleBackdrop />

      {/* Delicate floating golden pollen motes */}
      {!reduceMotion && (
        <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
          <span className="absolute left-[4%] top-28 h-2 w-2 rounded-full bg-[#C5A059]/60 blur-[0.5px] animate-star-twinkle" />
          <span className="absolute right-[6%] top-36 h-1.5 w-1.5 rounded-full bg-[#7C9082]/50 animate-star-twinkle" style={{ animationDelay: "1.3s" }} />
          <span className="absolute left-[9%] bottom-28 h-2 w-2 rounded-full bg-[#E07A5F]/40 animate-star-twinkle" style={{ animationDelay: "2.2s" }} />
          <span className="absolute right-[8%] bottom-36 h-2 w-2 rounded-full bg-[#C5A059]/55 animate-star-twinkle" style={{ animationDelay: "0.8s" }} />
        </div>
      )}

      {/* Clean Luxury Top Bar: Crest, 5-Language Pills, Sound On/Off, Parents Shield */}
      <header className="sticky top-0 z-40 border-b border-[#C5A059]/50 bg-[#FAF8F5]/92 backdrop-blur-md shadow-[0_8px_28px_-18px_rgba(44,62,53,0.18)]">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2.5 px-4 py-2.5 sm:px-6">
          <Link
            href="/"
            className="group flex items-center gap-3 rounded-2xl pr-2 transition focus-visible:outline-2 focus-visible:outline-[#C5A059]"
          >
            <FunverseCrest
              size={42}
              className="shrink-0 drop-shadow-sm transition-transform duration-300 group-hover:scale-105 group-hover:-rotate-2"
            />
            <div className="leading-tight">
              <div className="font-storybook text-xl font-bold tracking-tight text-[#2C3E35] sm:text-2xl">
                Funverse
              </div>
              <div className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#7C9082]">
                {t.brand.subtitle}
              </div>
            </div>
          </Link>

          <div className="flex flex-wrap items-center gap-2">
            {/* Sleek 5-Language Selector Pills */}
            <div
              className="flex items-center gap-0.5 rounded-full border border-[#C5A059]/60 bg-white p-0.5 shadow-sm"
              role="group"
              aria-label="Language selector"
            >
              {LOCALE_LIST.map((l) => {
                const active = locale === l.code;
                return (
                  <button
                    key={l.code}
                    type="button"
                    onClick={() => setLocale(l.code as LocaleCode)}
                    aria-pressed={active}
                    className={`rounded-full px-2 py-1 text-[11px] font-extrabold transition sm:px-2.5 ${
                      active
                        ? "bg-[#2C3E35] text-[#FAF8F5] shadow-sm"
                        : "text-[#334155] hover:bg-[#EFF3F0]"
                    }`}
                  >
                    {SHORT_LANG[l.code as LocaleCode] ?? l.nativeName}
                  </button>
                );
              })}
            </div>

            {/* Sound On / Off Toggle */}
            <button
              type="button"
              onClick={() => setSoundOn(!soundOn)}
              aria-pressed={soundOn}
              aria-label={soundOn ? "Mute sound" : "Unmute sound"}
              className={`inline-flex items-center gap-1 rounded-full border px-3 py-1.5 text-xs font-extrabold shadow-sm transition ${
                soundOn
                  ? "border-[#C5A059] bg-[#EFF3F0] text-[#2C3E35]"
                  : "border-[#E2DDD4] bg-white text-[#64748B]"
              }`}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M11 5L6 9H3v6h3l5 4V5z" fill={soundOn ? "#2C3E35" : "#94A3B8"} />
                {soundOn ? (
                  <path d="M15.5 8.5a5 5 0 010 7M18.5 5.5a9 9 0 010 13" stroke="#7C9082" strokeWidth="2" strokeLinecap="round" />
                ) : (
                  <path d="M16 9l5 6M21 9l-5 6" stroke="#94A3B8" strokeWidth="2" strokeLinecap="round" />
                )}
              </svg>
              <span className="hidden sm:inline">{soundOn ? "Sound" : "Muted"}</span>
            </button>

            {/* Daylight / Twilight Toggle */}
            <button
              type="button"
              onClick={() => setDarkMode(!darkMode)}
              aria-pressed={darkMode}
              title={darkMode ? "Switch to Daylight" : "Switch to Botanical Twilight"}
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#C5A059]/60 bg-white text-[#2C3E35] shadow-sm transition hover:bg-[#EFF3F0]"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                {darkMode ? (
                  <path d="M20 14.5A8.5 8.5 0 019.5 4a7 7 0 1010.5 10.5z" fill="#C5A059" />
                ) : (
                  <>
                    <circle cx="12" cy="12" r="4" fill="#C5A059" />
                    <path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M18.4 5.6L17 7M7 17l-1.4 1.4" stroke="#C5A059" strokeWidth="1.8" strokeLinecap="round" />
                  </>
                )}
              </svg>
            </button>

            {/* Elevated Parents Corner Shield Button (opens ParentsDashboardModal) */}
            <button
              type="button"
              onClick={() => setShowParentsModal(true)}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#C5A059] bg-[#2C3E35] px-3.5 py-1.5 text-xs font-extrabold text-[#FAF8F5] shadow-sm transition hover:bg-[#23322B] hover:scale-[1.02]"
            >
              <ShieldIcon size={14} />
              <span className="hidden md:inline">Parents Corner</span>
              <span className="md:hidden">Parents</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main
        key={pathname}
        className="curtain-reveal relative z-10 mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8"
      >
        {children}
      </main>

      {/* Serene Alabaster & Champagne Gold Parents Footer */}
      <footer className="relative z-10 mt-12 px-4 pb-8 pt-2 sm:px-6">
        <div className="royal-frame mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 rounded-3xl bg-white px-6 py-5 text-center sm:flex-row sm:text-left">
          <div className="flex items-center gap-3">
            <ShieldIcon size={26} className="shrink-0" />
            <div>
              <div className="font-storybook text-sm font-bold text-[#2C3E35]">
                Safe, Ad-Free Botanical Sanctuary
              </div>
              <p className="text-xs font-semibold text-[#64748B]">
                {t.home.translationNotice}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2.5 text-xs font-extrabold">
            <button
              type="button"
              onClick={() => setShowParentsModal(true)}
              className="rounded-full border border-[#C5A059]/70 bg-[#FAF8F5] px-4 py-1.5 text-[#2C3E35] transition hover:bg-[#EFF3F0]"
            >
              Safety Summary
            </button>
            <Link
              href="/parents"
              className="rounded-full border border-[#C5A059]/70 bg-[#EFF3F0] px-4 py-1.5 text-[#2C3E35] transition hover:bg-[#E2EAE4]"
            >
              Parents Activity
            </Link>
            <Link
              href="/privacy"
              className="rounded-full border border-[#C5A059]/70 bg-white px-4 py-1.5 text-[#7C9082] transition hover:bg-[#EFF3F0]"
            >
              Privacy Shield
            </Link>
            <span className="rounded-full border border-[#C5A059] bg-[#2C3E35] px-4 py-1.5 text-[#FAF8F5]">
              Childline 1098
            </span>
          </div>
        </div>
      </footer>

      {/* Parents Safety & Progress 3D Pop-Up Modal (ParentsDashboardModal) */}
      {showParentsModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#18221D]/55 p-4 backdrop-blur-sm"
          onClick={() => setShowParentsModal(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Parents Safety & Progress"
            onClick={(e) => e.stopPropagation()}
            className="royal-frame animate-modal-3d relative w-full max-w-lg rounded-[2rem] bg-white p-6 text-[#334155] sm:p-7"
          >
            <button
              type="button"
              onClick={() => setShowParentsModal(false)}
              aria-label="Close modal"
              className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-full border border-[#C5A059]/50 bg-[#FAF8F5] text-sm font-bold text-[#2C3E35] hover:bg-[#EFF3F0]"
            >
              ✕
            </button>

            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#C5A059] bg-[#EFF3F0]">
                <ShieldIcon size={26} />
              </div>
              <div>
                <span className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-[#7C9082]">
                  High-Trust Overview
                </span>
                <h2 className="font-storybook text-2xl font-bold text-[#2C3E35]">
                  Parents Safety &amp; Progress
                </h2>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                { val: progress.stars, label: "Stars", icon: true },
                { val: `${progress.storiesRead.length}/${ALL_MORAL_STORIES.length}`, label: "Stories" },
                { val: `${progress.gamesPlayed.length}/32`, label: "Games" },
                { val: `${progress.badges.length}/${BADGE_DEFS.length}`, label: "Badges" },
              ].map((s) => (
                <div
                  key={s.label}
                  className="rounded-2xl border border-[#C5A059]/45 bg-[#EFF3F0] p-3 text-center"
                >
                  <div className="font-storybook flex items-center justify-center gap-1 text-xl font-bold text-[#2C3E35]">
                    {s.icon && <StarIcon size={15} />}
                    <span>{s.val}</span>
                  </div>
                  <div className="text-[10px] font-bold uppercase tracking-wider text-[#7C9082]">
                    {s.label}
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-4 space-y-2 rounded-2xl border border-[#C5A059]/40 bg-[#FAF8F5] p-4 text-xs font-semibold text-[#334155]">
              <p className="font-bold text-[#2C3E35]">• Zero ads, zero outside links, zero user-to-user chat.</p>
              <p>• On-device echo voices stay strictly in memory — never saved or uploaded.</p>
              <p>• Automatic safety filtering with instant Childline <strong className="text-[#2C3E35]">1098</strong> escalation.</p>
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-end gap-2.5">
              <Link
                href="/privacy"
                onClick={() => setShowParentsModal(false)}
                className="cb-btn-yellow rounded-full px-4 py-2 text-xs font-extrabold"
              >
                Privacy Policy
              </Link>
              <Link
                href="/parents"
                onClick={() => setShowParentsModal(false)}
                className="cb-btn-orange rounded-full px-5 py-2 text-xs font-extrabold"
              >
                Open Full Parents Corner →
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Global Wax-Seal Sticker Unlock Toast */}
      <StickerToast />

      {/* Friendly Talking Fox Widget on sub-pages */}
      {!pathname.startsWith("/foxy") && <TalkingCatWidget />}
    </div>
  );
}
