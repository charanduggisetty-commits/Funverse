"use client";

import React, { useEffect, useState } from "react";
import { useApp } from "../AppContext";
import { swapCupPositions } from "@/lib/games";
import { playGentleTryAgain, playHappyChime, playTone } from "@/lib/audio";
import { pickRandomLine } from "@/i18n";

type Phase = "ready" | "shuffling" | "pick" | "revealed";

export function HamsterGame({ resetKey }: { resetKey: number }) {
  const { t, ageGroup, soundOn, awardStars } = useApp();
  const [hamsterCup, setHamsterCup] = useState<number>(1);
  const [positions, setPositions] = useState<[number, number, number]>([0, 1, 2]);
  const [phase, setPhase] = useState<Phase>("ready");
  const [pickedCup, setPickedCup] = useState<number | null>(null);
  const [streak, setStreak] = useState(0);

  useEffect(() => {
    setHamsterCup(1);
    setPositions([0, 1, 2]);
    setPhase("ready");
    setPickedCup(null);
    setStreak(0);
  }, [resetKey]);

  const startShuffle = () => {
    const nextHamster = Math.floor(Math.random() * 3);
    setHamsterCup(nextHamster);
    setPickedCup(null);
    setPhase("shuffling");

    const totalSwaps = ageGroup === "5-7" ? 4 : ageGroup === "8-11" ? 6 : 8;
    const speedMs = ageGroup === "5-7" ? 620 : ageGroup === "8-11" ? 460 : 340;
    let count = 0;

    const timer = setInterval(() => {
      const a = Math.floor(Math.random() * 3);
      let b = Math.floor(Math.random() * 3);
      while (b === a) b = Math.floor(Math.random() * 3);
      setPositions((prev) => swapCupPositions(prev, a, b));
      if (soundOn) playTone(320 + count * 25, 0.08, "triangle", 0.07);
      count += 1;
      if (count >= totalSwaps) {
        clearInterval(timer);
        setPhase("pick");
      }
    }, speedMs);
  };

  const pickCup = (cupId: number) => {
    if (phase !== "pick") return;
    setPickedCup(cupId);
    setPhase("revealed");
    if (cupId === hamsterCup) {
      setStreak((s) => s + 1);
      awardStars(1);
      if (soundOn) playHappyChime();
    } else {
      if (soundOn) playGentleTryAgain();
    }
  };

  return (
    <div className="space-y-6 text-center">
      <div className="flex justify-center">
        <span className="rounded-full bg-cream border border-royal/20 px-4 py-1 text-sm font-bold text-royal">
          {t.play.score}: {streak}
        </span>
      </div>

      {/* Cup stage */}
      <div className="relative mx-auto h-48 max-w-md rounded-3xl border-2 border-royal/15 bg-cream p-4">
        {[0, 1, 2].map((cupId) => {
          const slot = positions[cupId];
          const lifted = phase === "ready" || phase === "revealed";
          const hasHamster = cupId === hamsterCup;
          const leftPct = 16 + slot * 34;

          return (
            <button
              key={cupId}
              type="button"
              onClick={() => pickCup(cupId)}
              aria-label={`Cup ${slot + 1}`}
              style={{ left: `${leftPct}%` }}
              className="absolute bottom-7 -translate-x-1/2 transition-all duration-300 ease-in-out focus-visible:outline-2 focus-visible:outline-royal"
            >
              {/* Hamster underneath */}
              {hasHamster && (
                <div className="absolute bottom-0 left-1/2 -translate-x-1/2 text-4xl" aria-label="Hamster">
                  🐹
                </div>
              )}
              {/* Cup SVG */}
              <div
                className={`relative z-10 transition-transform duration-300 ${
                  lifted ? "-translate-y-12" : "translate-y-0"
                }`}
              >
                <svg width="78" height="82" viewBox="0 0 80 84" fill="none">
                  <path
                    d="M14 14 H66 L74 74 Q40 82 6 74 Z"
                    fill={cupId === 0 ? "#6F8F6D" : cupId === 1 ? "#E8735A" : "#4F8A5B"}
                    stroke="#2B2B2B"
                    strokeWidth="3.5"
                    strokeLinejoin="round"
                  />
                  <ellipse cx="40" cy="14" rx="26" ry="7" fill="#F2B93B" stroke="#2B2B2B" strokeWidth="3" />
                </svg>
              </div>
            </button>
          );
        })}
      </div>

      <div className="space-y-3">
        {phase === "ready" && (
          <button
            type="button"
            onClick={startShuffle}
            className="rounded-full bg-royal px-6 py-3 text-base font-extrabold text-cream shadow"
          >
            {t.play.hamsterStart}
          </button>
        )}
        {phase === "shuffling" && (
          <p className="text-base font-extrabold text-royal">{t.play.hamsterWatch}</p>
        )}
        {phase === "pick" && (
          <p className="text-base font-extrabold text-coral">{t.play.hamsterPick}</p>
        )}
        {phase === "revealed" && (
          <div className="space-y-3">
            <p className="rounded-full bg-sunflower/25 inline-block px-5 py-2 text-base font-extrabold text-ink">
              {pickedCup === hamsterCup
                ? pickRandomLine(t.chinnu.win, streak)
                : pickRandomLine(t.chinnu.tryAgain, 0)}
            </p>
            <div>
              <button
                type="button"
                onClick={startShuffle}
                className="rounded-full bg-royal px-6 py-2.5 text-sm font-extrabold text-cream shadow"
              >
                {t.play.playAgain}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
