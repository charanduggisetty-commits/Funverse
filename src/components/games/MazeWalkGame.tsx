"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useApp } from "../AppContext";
import { MAZE_LEVELS, tryMazeMove } from "@/lib/games";
import { AmmuluMascot } from "../AmmuluMascot";
import { playHappyChime, playTone } from "@/lib/audio";

export function MazeWalkGame({ resetKey }: { resetKey: number }) {
  const { t, ageGroup, soundOn, awardStars } = useApp();
  const level = MAZE_LEVELS[ageGroup];
  const [pos, setPos] = useState<[number, number]>(level.start);
  const [reached, setReached] = useState(false);

  useEffect(() => {
    setPos(level.start);
    setReached(false);
  }, [resetKey, level]);

  const move = useCallback(
    (dr: number, dc: number) => {
      if (reached) return;
      setPos((prev) => {
        const next = tryMazeMove(level.grid, prev, dr, dc);
        if (next[0] === prev[0] && next[1] === prev[1]) return prev;
        if (next[0] === level.goal[0] && next[1] === level.goal[1]) {
          setReached(true);
          awardStars(1);
          if (soundOn) playHappyChime();
        } else if (soundOn) {
          playTone(440, 0.06, "sine", 0.06);
        }
        return next;
      });
    },
    [level, reached, soundOn, awardStars]
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowUp") {
        e.preventDefault();
        move(-1, 0);
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        move(1, 0);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        move(0, -1);
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        move(0, 1);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [move]);

  const cols = level.grid[0].length;

  return (
    <div className="space-y-4 text-center">
      <div
        className="mx-auto grid max-w-sm gap-1 rounded-2xl border-4 border-leaf/40 bg-leaf/15 p-2"
        style={{ gridTemplateColumns: `repeat(${cols}, 1fr)` }}
      >
        {level.grid.map((row, r) =>
          row.map((cell, c) => {
            const isPlayer = pos[0] === r && pos[1] === c;
            const isGoal = level.goal[0] === r && level.goal[1] === c;
            return (
              <div
                key={`${r}-${c}`}
                className={`flex aspect-square items-center justify-center rounded-lg text-2xl ${
                  cell === 1
                    ? "bg-leaf"
                    : "bg-cream border border-ink/10"
                }`}
              >
                {isPlayer ? "🦜" : isGoal ? "🪺" : ""}
              </div>
            );
          })
        )}
      </div>

      {/* Touch/Mouse D-pad */}
      <div className="mx-auto grid w-44 grid-cols-3 gap-2">
        <div />
        <button
          type="button"
          aria-label="Move up"
          onClick={() => move(-1, 0)}
          className="h-12 rounded-xl bg-royal text-xl font-bold text-cream shadow active:scale-95"
        >
          ↑
        </button>
        <div />
        <button
          type="button"
          aria-label="Move left"
          onClick={() => move(0, -1)}
          className="h-12 rounded-xl bg-royal text-xl font-bold text-cream shadow active:scale-95"
        >
          ←
        </button>
        <button
          type="button"
          aria-label="Move down"
          onClick={() => move(1, 0)}
          className="h-12 rounded-xl bg-royal text-xl font-bold text-cream shadow active:scale-95"
        >
          ↓
        </button>
        <button
          type="button"
          aria-label="Move right"
          onClick={() => move(0, 1)}
          className="h-12 rounded-xl bg-royal text-xl font-bold text-cream shadow active:scale-95"
        >
          →
        </button>
      </div>

      {reached && (
        <div className="flex flex-col items-center gap-2">
          <AmmuluMascot mood="celebrating" size={84} />
          <p className="rounded-full bg-sunflower/25 px-5 py-2 font-extrabold text-ink">
            {t.play.mazeHome}
          </p>
        </div>
      )}
    </div>
  );
}
