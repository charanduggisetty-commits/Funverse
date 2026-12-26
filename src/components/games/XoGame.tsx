"use client";

import React, { useEffect, useState } from "react";
import { useApp } from "../AppContext";
import { AmmuluMascot } from "../AmmuluMascot";
import { checkXoWinner, pickAmmuluXoMove, type XoCell } from "@/lib/games";
import { playHappyChime, playTone } from "@/lib/audio";
import { pickRandomLine } from "@/i18n";

type Mode = "friend" | "easy" | "medium";

export function XoGame({ resetKey }: { resetKey: number }) {
  const { t, soundOn, awardStars } = useApp();
  const [mode, setMode] = useState<Mode>("easy");
  const [board, setBoard] = useState<XoCell[]>(Array(9).fill(null));
  const [turn, setTurn] = useState<"X" | "O">("X");
  const [winner, setWinner] = useState<"X" | "O" | "draw" | null>(null);

  useEffect(() => {
    setBoard(Array(9).fill(null));
    setTurn("X");
    setWinner(null);
  }, [resetKey, mode]);

  useEffect(() => {
    if (winner || mode === "friend" || turn !== "O") return;
    const id = setTimeout(() => {
      const move = pickAmmuluXoMove(board, mode);
      if (move === -1) return;
      const next = [...board];
      next[move] = "O";
      setBoard(next);
      const res = checkXoWinner(next);
      if (res) {
        setWinner(res);
        if (soundOn) playHappyChime();
      } else {
        setTurn("X");
        if (soundOn) playTone(392, 0.1);
      }
    }, 450);
    return () => clearTimeout(id);
  }, [board, turn, winner, mode, soundOn]);

  const handleTap = (idx: number) => {
    if (winner || board[idx] !== null) return;
    if (mode !== "friend" && turn === "O") return;
    const next = [...board];
    next[idx] = turn;
    setBoard(next);
    const res = checkXoWinner(next);
    if (res) {
      setWinner(res);
      if (res === "X" || res === "draw") awardStars(1);
      else if (soundOn) playHappyChime();
    } else {
      setTurn(turn === "X" ? "O" : "X");
      if (soundOn) playTone(turn === "X" ? 523 : 440, 0.1);
    }
  };

  return (
    <div className="space-y-4 text-center">
      <div className="flex flex-wrap justify-center gap-2">
        {(
          [
            ["easy", t.play.xoModeEasy],
            ["medium", t.play.xoModeMedium],
            ["friend", t.play.xoModeFriend],
          ] as Array<[Mode, string]>
        ).map(([m, label]) => (
          <button
            key={m}
            type="button"
            onClick={() => setMode(m)}
            className={`rounded-full border-2 px-4 py-1.5 text-xs font-bold sm:text-sm ${
              mode === m
                ? "border-royal bg-royal text-cream"
                : "border-royal/25 bg-cream text-ink"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="mx-auto grid max-w-[300px] grid-cols-3 gap-2.5">
        {board.map((cell, i) => (
          <button
            key={i}
            type="button"
            aria-label={`Cell ${i + 1}`}
            onClick={() => handleTap(i)}
            className="flex h-24 w-full items-center justify-center rounded-2xl border-2 border-royal/30 bg-cream text-4xl font-extrabold shadow-sm transition hover:border-royal active:scale-95"
          >
            <span className={cell === "X" ? "text-royal" : "text-coral"}>
              {cell ?? ""}
            </span>
          </button>
        ))}
      </div>

      <div className="flex flex-col items-center gap-2">
        {winner ? (
          <>
            <AmmuluMascot mood={winner === "X" ? "celebrating" : "happy"} size={84} />
            <p className="rounded-full bg-sunflower/25 px-5 py-2 text-base font-extrabold text-ink">
              {winner === "draw"
                ? t.play.xoDraw
                : winner === "X"
                  ? pickRandomLine(t.chinnu.win, 0)
                  : `${pickRandomLine(t.chinnu.win, 1)} (O)`}
            </p>
          </>
        ) : (
          <p className="text-sm font-extrabold text-royal">
            {t.play.xoTurn}: {turn}
          </p>
        )}
      </div>
    </div>
  );
}
