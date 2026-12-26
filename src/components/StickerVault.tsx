"use client";

import React, { useEffect, useState } from "react";
import {
  STICKER_CATEGORIES,
  STICKER_EVENT,
  STICKERS,
  getUnlockedStickerIds,
  type StickerCategory,
  type StickerDef,
} from "@/lib/stickers";

/**
 * Floating celebration toast whenever a child earns a new Animal, Plant, Flower or Gadget gift!
 */
export function StickerToast() {
  const [gift, setGift] = useState<StickerDef | null>(null);

  useEffect(() => {
    const handler = (ev: Event) => {
      const detail = (ev as CustomEvent<StickerDef>).detail;
      if (!detail) return;
      setGift(detail);
      setTimeout(() => setGift((cur) => (cur?.id === detail.id ? null : cur)), 3800);
    };
    window.addEventListener(STICKER_EVENT, handler);
    return () => window.removeEventListener(STICKER_EVENT, handler);
  }, []);

  if (!gift) return null;

  return (
    <div
      role="status"
      className="fixed left-1/2 top-20 z-50 flex -translate-x-1/2 items-center gap-3 rounded-full border-4 border-[#C79A3B] bg-gradient-to-r from-[#FFF3B0] via-white to-[#FFE8D6] px-5 py-2.5 shadow-2xl animate-chinnu-bounce"
    >
      <span className="text-4xl">{gift.emoji}</span>
      <div className="leading-tight">
        <div className="text-[11px] font-extrabold uppercase text-[#9E2A3B]">
          🎁 New {gift.category.slice(0, -1)} Gift Unlocked!
        </div>
        <div className="text-sm font-extrabold text-[#2F261D]">
          {gift.name} ({gift.sourceWorld})
        </div>
      </div>
    </div>
  );
}

/**
 * Interactive Sticker & Gift Collection Shelf shown on Home & Parents Corner.
 */
export function StickerVault({ compact = false }: { compact?: boolean }) {
  const [owned, setOwned] = useState<string[]>([]);
  const [cat, setCat] = useState<"All" | StickerCategory>("All");

  useEffect(() => {
    const refresh = () => setOwned(getUnlockedStickerIds());
    refresh();
    window.addEventListener(STICKER_EVENT, refresh);
    return () => window.removeEventListener(STICKER_EVENT, refresh);
  }, []);

  const visible = STICKERS.filter((s) => cat === "All" || s.category === cat);

  return (
    <section className="cb-card border-2 border-[#C79A3B]/60 bg-gradient-to-br from-[#FFFDF5] via-white to-[#F5EBD8] p-5 shadow-md space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-xl font-extrabold text-[#2F261D]">
            🎁 Beautiful Gifts &amp; Sticker Book
          </h2>
          <p className="text-xs font-medium text-[#5A4B3C]">
            Earn Animals, Plants, Flowers &amp; Gadgets in Quizzes, 3D Fox, Music, Space, Paint &amp; Tools!
          </p>
        </div>
        <span className="rounded-full bg-[#F47A38] px-3 py-1 text-xs font-extrabold text-white">
          {owned.length} / {STICKERS.length} Collected
        </span>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {STICKER_CATEGORIES.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setCat(c)}
            className={`rounded-full border-2 px-3 py-1 text-xs font-extrabold transition ${
              cat === c
                ? "border-[#6B4F3A] bg-[#6B4F3A] text-white"
                : "border-[#DECDB0] bg-white text-[#2F261D] hover:border-[#C79A3B]"
            }`}
          >
            {c === "All" ? `All (${STICKERS.length})` : c}
          </button>
        ))}
      </div>

      <div
        className={`grid gap-2.5 ${
          compact
            ? "grid-cols-3 sm:grid-cols-4 md:grid-cols-6"
            : "grid-cols-2 sm:grid-cols-4 md:grid-cols-6"
        }`}
      >
        {visible.map((s) => {
          const unlocked = owned.includes(s.id);
          return (
            <div
              key={s.id}
              className={`cb-card flex flex-col items-center justify-center rounded-2xl border-2 bg-gradient-to-br p-3 text-center transition ${
                unlocked
                  ? `${s.bg} shadow-sm hover:scale-105`
                  : "border-[#E3D4B9] from-[#F6F4EF] to-[#ECE8E0] opacity-55 grayscale"
              }`}
              title={unlocked ? `${s.name} — Earned in ${s.sourceWorld}` : `Play ${s.sourceWorld} to unlock!`}
            >
              <span className="text-3xl sm:text-4xl">{s.emoji}</span>
              <span className="mt-1 text-[11px] font-extrabold leading-tight text-[#2F261D]">
                {unlocked ? s.name : "Locked"}
              </span>
              <span className="mt-0.5 text-[9px] font-bold text-[#6B4F3A]">
                {s.sourceWorld}
              </span>
            </div>
          );
        })}
      </div>
    </section>
  );
}
