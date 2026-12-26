"use client";

import React, { useEffect, useState } from "react";
import { useApp } from "../AppContext";
import { nextBreathPhase, type BreathPhase } from "@/lib/games";
import { playTone } from "@/lib/audio";

export function BalloonBreathingGame({ resetKey }: { resetKey: number }) {
  const { t, soundOn } = useApp();
  const [running, setRunning] = useState(false);
  const [phase, setPhase] = useState<BreathPhase>("in");
  const [cycles, setCycles] = useState(0);

  useEffect(() => {
    setRunning(false);
    setPhase("in");
    setCycles(0);
  }, [resetKey]);

  useEffect(() => {
    if (!running) return;
    const duration = phase === "hold" ? 2500 : 4000;
    if (soundOn) {
      playTone(phase === "in" ? 261.63 : phase === "hold" ? 329.63 : 220, 0.5, "sine", 0.05);
    }
    const id = setTimeout(() => {
      const next = nextBreathPhase(phase);
      setPhase(next);
      if (next === "in") setCycles((c) => c + 1);
    }, duration);
    return () => clearTimeout(id);
  }, [running, phase, soundOn]);

  const label =
    phase === "in"
      ? t.play.breathIn
      : phase === "hold"
        ? t.play.breathHold
        : t.play.breathOut;

  const scaleClass =
    !running
      ? "scale-90"
      : phase === "in"
        ? "scale-125"
        : phase === "hold"
          ? "scale-125"
          : "scale-75";

  const color =
    phase === "in" ? "#4F8A5B" : phase === "hold" ? "#F2B93B" : "#6F8F6D";

  return (
    <div className="space-y-6 text-center">
      <div className="flex h-60 items-center justify-center">
        <div
          className={`flex flex-col items-center transition-transform duration-[3800ms] ease-in-out ${scaleClass}`}
        >
          <div
            className="flex h-36 w-32 items-center justify-center rounded-full border-4 border-ink/20 text-cream font-extrabold shadow-lg transition-colors duration-1000"
            style={{ backgroundColor: color }}
          >
            <span className="text-3xl">{cycles}</span>
          </div>
          <div className="h-10 w-0.5 bg-ink/40" />
        </div>
      </div>

      <p className="text-xl font-extrabold text-royal">{running ? label : t.play.breathIn}</p>

      <button
        type="button"
        onClick={() => setRunning((r) => !r)}
        className="rounded-full bg-leaf px-7 py-3 text-base font-extrabold text-cream shadow hover:opacity-95"
      >
        {running ? t.play.breathStop : t.play.breathStart}
      </button>
    </div>
  );
}
