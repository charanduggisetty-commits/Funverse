"use client";

import React, { useEffect, useState } from "react";
import { useApp } from "../AppContext";
import {
  JIGSAW_SIZES,
  createJigsawOrder,
  isJigsawSolved,
  swapJigsawTiles,
} from "@/lib/games";
import { AmmuluMascot } from "../AmmuluMascot";
import { playHappyChime, playTone } from "@/lib/audio";
import { pickRandomLine } from "@/i18n";

/** Generates a crisp local storybook SVG data-URI so zero external images are needed. */
const PUZZLE_DATA_URI =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 360">
      <rect width="360" height="360" fill="#DDEAF7"/>
      <circle cx="285" cy="75" r="46" fill="#F2B93B"/>
      <path d="M0 245 Q90 190 180 240 T360 230 L360 360 L0 360 Z" fill="#8CC084"/>
      <path d="M0 290 Q120 250 240 295 T360 280 L360 360 L0 360 Z" fill="#4F8A5B"/>
      <rect x="64" y="160" width="22" height="120" rx="6" fill="#7D5432"/>
      <circle cx="75" cy="145" r="48" fill="#4F8A5B"/>
      <circle cx="60" cy="135" r="10" fill="#F2B93B"/>
      <circle cx="92" cy="150" r="10" fill="#E8735A"/>
      <circle cx="215" cy="210" r="46" fill="#4F8A5B" stroke="#2B2B2B" stroke-width="5"/>
      <ellipse cx="215" cy="222" rx="26" ry="30" fill="#FFF8E7"/>
      <circle cx="215" cy="160" r="34" fill="#4F8A5B" stroke="#2B2B2B" stroke-width="5"/>
      <circle cx="203" cy="156" r="6" fill="#2B2B2B"/>
      <circle cx="227" cy="156" r="6" fill="#2B2B2B"/>
      <path d="M206 168 Q215 162 226 170 Q222 184 215 186 Q207 182 206 168 Z" fill="#F2B93B" stroke="#2B2B2B" stroke-width="3"/>
      <path d="M174 202 C148 202 146 238 172 246 Z" fill="#6F8F6D" stroke="#2B2B2B" stroke-width="4"/>
      <path d="M256 202 C282 202 284 238 258 246 Z" fill="#6F8F6D" stroke="#2B2B2B" stroke-width="4"/>
      <circle cx="290" cy="316" r="11" fill="#E8735A"/>
      <circle cx="290" cy="316" r="4" fill="#F2B93B"/>
      <circle cx="110" cy="322" r="10" fill="#FFF8E7"/>
      <circle cx="110" cy="322" r="4" fill="#F2B93B"/>
    </svg>`
  );

export function JigsawGame({ resetKey }: { resetKey: number }) {
  const { t, ageGroup, soundOn, awardStars } = useApp();
  const defaultGrid = ageGroup === "5-7" ? 2 : ageGroup === "8-11" ? 3 : 4;
  const [gridSize, setGridSize] = useState<number>(defaultGrid);
  const [order, setOrder] = useState<number[]>(() => createJigsawOrder(defaultGrid));
  const [selected, setSelected] = useState<number | null>(null);
  const [moves, setMoves] = useState(0);
  const [solvedAwarded, setSolvedAwarded] = useState(false);

  useEffect(() => {
    setOrder(createJigsawOrder(gridSize));
    setSelected(null);
    setMoves(0);
    setSolvedAwarded(false);
  }, [resetKey, gridSize]);

  const solved = isJigsawSolved(order);

  const handleTileTap = (posIdx: number) => {
    if (solved) return;
    if (selected === null) {
      setSelected(posIdx);
      if (soundOn) playTone(440, 0.06, "sine", 0.06);
      return;
    }
    if (selected === posIdx) {
      setSelected(null);
      return;
    }
    const next = swapJigsawTiles(order, selected, posIdx);
    setOrder(next);
    setSelected(null);
    setMoves((m) => m + 1);
    if (isJigsawSolved(next)) {
      if (!solvedAwarded) {
        setSolvedAwarded(true);
        awardStars(gridSize >= 4 ? 3 : 2);
      } else if (soundOn) {
        playHappyChime();
      }
    } else if (soundOn) {
      playTone(523.25, 0.08, "triangle", 0.06);
    }
  };

  return (
    <div className="space-y-4 text-center">
      <div className="flex flex-wrap justify-center gap-2">
        {JIGSAW_SIZES.map((sz) => (
          <button
            key={sz}
            type="button"
            onClick={() => setGridSize(sz)}
            className={`rounded-full border-2 px-3.5 py-1 text-xs font-bold sm:text-sm ${
              gridSize === sz
                ? "border-royal bg-royal text-cream"
                : "border-royal/25 bg-cream text-ink"
            }`}
          >
            {sz * sz} {t.play.jigsawPieces}
          </button>
        ))}
        <span className="rounded-full border border-ink/15 bg-white px-3 py-1 text-xs font-bold text-ink sm:text-sm">
          {t.play.moves}: {moves}
        </span>
      </div>

      <div
        className="mx-auto grid aspect-square max-w-[360px] gap-1 rounded-2xl border-4 border-royal/30 bg-cream p-1.5 shadow-inner"
        style={{ gridTemplateColumns: `repeat(${gridSize}, 1fr)` }}
      >
        {order.map((pieceId, posIdx) => {
          const row = Math.floor(pieceId / gridSize);
          const col = pieceId % gridSize;
          const isSelected = selected === posIdx;
          const denom = Math.max(1, gridSize - 1);
          return (
            <button
              key={posIdx}
              type="button"
              aria-label={`Tile ${posIdx + 1}`}
              onClick={() => handleTileTap(posIdx)}
              className={`relative aspect-square overflow-hidden rounded-md border-2 transition ${
                isSelected
                  ? "border-coral ring-2 ring-coral scale-[0.96]"
                  : "border-white/90 hover:border-sunflower"
              }`}
              style={{
                backgroundImage: `url("${PUZZLE_DATA_URI}")`,
                backgroundSize: `${gridSize * 100}% ${gridSize * 100}%`,
                backgroundPosition: `${(col / denom) * 100}% ${(row / denom) * 100}%`,
              }}
            />
          );
        })}
      </div>

      {solved && (
        <div className="flex flex-col items-center gap-2">
          <AmmuluMascot mood="celebrating" size={88} />
          <p className="rounded-full bg-sunflower/25 px-5 py-2 font-extrabold text-ink">
            {pickRandomLine(t.chinnu.win, moves)}
          </p>
        </div>
      )}
    </div>
  );
}
