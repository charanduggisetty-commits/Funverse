"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useApp } from "../AppContext";
import { MUSIC_NOTES, checkPatternPrefix } from "@/lib/games";
import { playGentleTryAgain, playHappyChime, playTone } from "@/lib/audio";
import { pickRandomLine } from "@/i18n";

export function MusicPatternGame({ resetKey }: { resetKey: number }) {
  const { t, soundOn, awardStars } = useApp();
  const [target, setTarget] = useState<number[]>([]);
  const [entered, setEntered] = useState<number[]>([]);
  const [activePad, setActivePad] = useState<number | null>(null);
  const [status, setStatus] = useState<"idle" | "playing" | "turn" | "retry">("idle");
  const [round, setRound] = useState(0);

  useEffect(() => {
    setTarget([]);
    setEntered([]);
    setActivePad(null);
    setStatus("idle");
    setRound(0);
  }, [resetKey]);

  const flashPad = useCallback(
    (padId: number) => {
      setActivePad(padId);
      if (soundOn) playTone(MUSIC_NOTES[padId].freq, 0.35, "sine", 0.12);
      setTimeout(() => setActivePad(null), 360);
    },
    [soundOn]
  );

  const playSequence = useCallback(
    (seq: number[]) => {
      setStatus("playing");
      setEntered([]);
      seq.forEach((padId, i) => {
        setTimeout(() => flashPad(padId), 550 * (i + 1));
      });
      setTimeout(() => setStatus("turn"), 550 * (seq.length + 1) + 120);
    },
    [flashPad]
  );

  const startNext = () => {
    const nextPad = Math.floor(Math.random() * 4);
    const nextSeq = [...target, nextPad];
    setTarget(nextSeq);
    setRound(nextSeq.length);
    playSequence(nextSeq);
  };

  const handleTap = (padId: number) => {
    if (status !== "turn") return;
    flashPad(padId);
    const nextEntered = [...entered, padId];
    setEntered(nextEntered);
    const check = checkPatternPrefix(target, nextEntered);
    if (check === "mismatch") {
      setStatus("retry");
      if (soundOn) playGentleTryAgain();
      setTimeout(() => playSequence(target), 950);
    } else if (check === "match") {
      if (soundOn) playHappyChime();
      if (target.length >= 3) awardStars(1);
      setTimeout(() => startNext(), 700);
    }
  };

  return (
    <div className="space-y-5 text-center">
      <div className="flex flex-wrap justify-center gap-3">
        <span className="rounded-full border border-royal/20 bg-cream px-4 py-1 text-sm font-bold text-royal">
          {t.play.round}: {round}
        </span>
        <span className="rounded-full bg-sunflower/25 px-4 py-1 text-sm font-bold text-ink">
          {status === "playing"
            ? t.play.musicListen
            : status === "turn"
              ? t.play.musicYourTurn
              : status === "retry"
                ? pickRandomLine(t.chinnu.tryAgain, 0)
                : t.play.musicStart}
        </span>
      </div>

      <div className="mx-auto grid max-w-xs grid-cols-2 gap-4">
        {MUSIC_NOTES.map((note) => {
          const lit = activePad === note.id;
          return (
            <button
              key={note.id}
              type="button"
              onClick={() => handleTap(note.id)}
              style={{ backgroundColor: note.color }}
              className={`flex h-28 items-center justify-center rounded-3xl border-4 border-ink/20 text-2xl font-extrabold text-cream shadow-md transition-all active:scale-95 ${
                lit ? "scale-105 brightness-125 ring-4 ring-sunflower" : "opacity-85"
              }`}
            >
              {note.label}
            </button>
          );
        })}
      </div>

      {status === "idle" && (
        <button
          type="button"
          onClick={startNext}
          className="rounded-full bg-royal px-7 py-3 text-base font-extrabold text-cream shadow"
        >
          {t.play.musicStart}
        </button>
      )}
    </div>
  );
}
