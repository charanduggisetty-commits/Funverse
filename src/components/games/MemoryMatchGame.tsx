"use client";

import React, { useEffect, useState } from "react";
import { useApp } from "../AppContext";
import { createMemoryDeck, type MemoryCard } from "@/lib/games";
import { playHappyChime, playTone } from "@/lib/audio";
import { AmmuluMascot } from "../AmmuluMascot";
import { pickRandomLine } from "@/i18n";

const SYMBOL_EMOJI: Record<string, string> = {
  mango: "🥭",
  star: "⭐",
  leaf: "🍃",
  sun: "☀️",
  bird: "🦜",
  heart: "❤️",
  moon: "🌙",
  flower: "🌼",
};

export function MemoryMatchGame({ resetKey }: { resetKey: number }) {
  const { t, ageGroup, soundOn, awardStars } = useApp();
  const pairCount = ageGroup === "5-7" ? 4 : ageGroup === "8-11" ? 6 : 8;

  const [cards, setCards] = useState<MemoryCard[]>(() => createMemoryDeck(pairCount));
  const [picked, setPicked] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setCards(createMemoryDeck(pairCount));
    setPicked([]);
    setMoves(0);
    setBusy(false);
  }, [resetKey, pairCount]);

  const matchedPairs = cards.filter((c) => c.matched).length / 2;
  const allMatched = matchedPairs === pairCount;

  const flipCard = (idx: number) => {
    if (busy || cards[idx].flipped || cards[idx].matched) return;
    if (soundOn) playTone(480, 0.08, "sine", 0.07);

    const next = cards.map((c, i) => (i === idx ? { ...c, flipped: true } : c));
    const nextPicked = [...picked, idx];
    setCards(next);
    setPicked(nextPicked);

    if (nextPicked.length === 2) {
      setMoves((m) => m + 1);
      setBusy(true);
      const [a, b] = nextPicked;
      if (next[a].pairId === next[b].pairId) {
        setTimeout(() => {
          setCards((prev) =>
            prev.map((c, i) =>
              i === a || i === b ? { ...c, matched: true, flipped: true } : c
            )
          );
          setPicked([]);
          setBusy(false);
          if (soundOn) playTone(659.25, 0.16, "triangle", 0.09);
          if (matchedPairs + 1 === pairCount) awardStars(2);
        }, 320);
      } else {
        setTimeout(() => {
          setCards((prev) =>
            prev.map((c, i) =>
              i === a || i === b ? { ...c, flipped: false } : c
            )
          );
          setPicked([]);
          setBusy(false);
        }, 700);
      }
    }
  };

  return (
    <div className="space-y-4 text-center">
      <div className="flex flex-wrap justify-center gap-3 text-sm font-bold">
        <span className="rounded-full border border-royal/20 bg-cream px-4 py-1 text-royal">
          {t.play.memoryPairs}: {matchedPairs} / {pairCount}
        </span>
        <span className="rounded-full border border-ink/15 bg-cream px-4 py-1 text-ink">
          {t.play.moves}: {moves}
        </span>
      </div>

      <div
        className={`mx-auto grid max-w-md gap-3 ${
          pairCount === 4 ? "grid-cols-4" : "grid-cols-4"
        }`}
      >
        {cards.map((card, i) => {
          const showFace = card.flipped || card.matched;
          return (
            <button
              key={card.id}
              type="button"
              aria-label={showFace ? card.pairId : `Card ${i + 1}`}
              onClick={() => flipCard(i)}
              className={`flex aspect-square items-center justify-center rounded-2xl border-2 text-3xl font-bold shadow-sm transition-all active:scale-95 ${
                card.matched
                  ? "border-leaf bg-leaf/20"
                  : showFace
                    ? "border-sunflower bg-white"
                    : "border-royal bg-royal text-cream hover:opacity-95"
              }`}
            >
              {showFace ? SYMBOL_EMOJI[card.pairId] ?? "★" : "?"}
            </button>
          );
        })}
      </div>

      {allMatched && (
        <div className="flex flex-col items-center gap-2 pt-2">
          <AmmuluMascot mood="celebrating" size={88} />
          <p className="rounded-full bg-sunflower/25 px-5 py-2 font-extrabold text-ink">
            {pickRandomLine(t.chinnu.win, moves)}
          </p>
        </div>
      )}
    </div>
  );
}
