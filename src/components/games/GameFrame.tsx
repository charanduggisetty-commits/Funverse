"use client";

import React from "react";
import { useApp } from "../AppContext";

interface GameFrameProps {
  title: string;
  instructions: string;
  onBack: () => void;
  onRestart: () => void;
  children: React.ReactNode;
}

export function GameFrame({
  title,
  instructions,
  onBack,
  onRestart,
  children,
}: GameFrameProps) {
  const { t, soundOn, setSoundOn } = useApp();

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={onBack}
          className="rounded-full border-2 border-royal/30 bg-white px-4 py-1.5 text-sm font-bold text-royal hover:bg-royal/10"
        >
          ← {t.play.allGames}
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setSoundOn(!soundOn)}
            className="rounded-full border-2 border-leaf/40 bg-white px-3.5 py-1.5 text-xs font-bold text-ink"
          >
            {soundOn ? `🔊 ${t.nav.soundOn}` : `🔇 ${t.nav.soundOff}`}
          </button>
          <button
            type="button"
            onClick={onRestart}
            className="rounded-full bg-sunflower px-4 py-1.5 text-xs font-extrabold text-ink shadow-sm hover:opacity-95"
          >
            ↻ {t.nav.restart}
          </button>
        </div>
      </div>

      <div className="cb-card border-2 border-royal/20 bg-white p-4 shadow-md sm:p-6">
        <h2 className="text-2xl font-extrabold text-royal">{title}</h2>
        <p className="mt-1 text-sm font-medium text-ink/75">
          <strong>{t.play.howToPlay}:</strong> {instructions}
        </p>

        <div className="mt-5">{children}</div>
      </div>
    </div>
  );
}
