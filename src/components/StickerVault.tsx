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
import { BotanicalCorner, WaxSealIcon } from "./PictureIcons";

/**
 * Floating 3D Pop-Up Celebration Modal ("StickerWaxSealUnlockModal")
 * featuring a spinning champagne-gold wax seal, botanical petals & golden sparkles.
 */
export function StickerToast() {
  const [gift, setGift] = useState<StickerDef | null>(null);

  useEffect(() => {
    const handler = (ev: Event) => {
      const detail = (ev as CustomEvent<StickerDef>).detail;
      if (!detail) return;
      setGift(detail);
    };
    window.addEventListener(STICKER_EVENT, handler);
    return () => window.removeEventListener(STICKER_EVENT, handler);
  }, []);

  if (!gift) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#18221D]/45 p-4 backdrop-blur-sm"
      onClick={() => setGift(null)}
    >
      <div
        role="dialog"
        aria-modal="true"
        onClick={(e) => e.stopPropagation()}
        className="royal-frame animate-modal-3d relative w-full max-w-sm overflow-hidden rounded-[2rem] bg-gradient-to-b from-[#FAF8F5] to-white p-7 text-center"
      >
        <BotanicalCorner className="pointer-events-none absolute left-0 top-0" />
        <BotanicalCorner className="pointer-events-none absolute right-0 top-0 -scale-x-100" />

        {/* Floating botanical petals & golden sparkles */}
        <div className="pointer-events-none absolute inset-x-0 top-16 flex justify-around" aria-hidden="true">
          <span className="h-2.5 w-2.5 rounded-full bg-[#C5A059] animate-petal-float" />
          <span className="h-3 w-2 rounded-full bg-[#7C9082]/70 animate-petal-float" style={{ animationDelay: "0.3s" }} />
          <span className="h-2 w-2 rounded-full bg-[#E07A5F]/80 animate-petal-float" style={{ animationDelay: "0.55s" }} />
          <span className="h-2.5 w-2.5 rounded-full bg-[#C5A059] animate-petal-float" style={{ animationDelay: "0.8s" }} />
        </div>

        <span className="inline-block rounded-full border border-[#C5A059]/60 bg-[#EFF3F0] px-3.5 py-0.5 text-[10px] font-extrabold uppercase tracking-[0.18em] text-[#2C3E35]">
          Wax Seal Unsealed
        </span>

        <div className="mx-auto my-4 flex h-24 w-24 items-center justify-center rounded-full border-2 border-[#C5A059] bg-[#EFF3F0] shadow-inner animate-wax-flip">
          <span className="text-5xl">{gift.emoji}</span>
        </div>

        <h3 className="font-storybook text-2xl font-bold text-[#2C3E35]">
          {gift.name}
        </h3>
        <p className="mt-1 text-xs font-semibold text-[#7C9082]">
          {gift.category.slice(0, -1)} Gift · Unlocked in {gift.sourceWorld}
        </p>

        <button
          type="button"
          onClick={() => setGift(null)}
          className="cb-btn-orange mt-5 rounded-full px-6 py-2 text-xs font-extrabold"
        >
          Keep in My Album
        </button>
      </div>
    </div>
  );
}

/**
 * 24-Sticker Porcelain & Champagne Gold Wax-Seal Album.
 * Click any sticker to inspect it inside a 3D Alabaster & Gold pop-up card!
 */
export function StickerVault({ compact = false }: { compact?: boolean }) {
  const [owned, setOwned] = useState<string[]>([]);
  const [cat, setCat] = useState<"All" | StickerCategory>("All");
  const [preview, setPreview] = useState<StickerDef | null>(null);

  useEffect(() => {
    const refresh = () => setOwned(getUnlockedStickerIds());
    refresh();
    window.addEventListener(STICKER_EVENT, refresh);
    return () => window.removeEventListener(STICKER_EVENT, refresh);
  }, []);

  const visible = STICKERS.filter((s) => cat === "All" || s.category === cat);

  return (
    <section className="royal-frame relative overflow-hidden rounded-[2rem] bg-white p-6 space-y-4">
      <BotanicalCorner className="pointer-events-none absolute right-0 top-0 -scale-x-100 opacity-75" />

      <div className="relative z-10 flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-[#7C9082]">
            Collectible Keepsakes
          </span>
          <h2 className="font-storybook text-2xl font-bold text-[#2C3E35]">
            Champagne Wax-Seal Sticker Album
          </h2>
          <p className="text-xs font-medium text-[#334155]/80 sm:text-sm">
            Break open 24 embossed gold wax seals across Quizzes, 3D Foxy, Music, Space, Paint &amp; Tools.
          </p>
        </div>
        <span className="rounded-full border border-[#C5A059] bg-[#2C3E35] px-4 py-1 text-xs font-extrabold text-[#FAF8F5]">
          {owned.length} / {STICKERS.length} Unsealed
        </span>
      </div>

      <div className="relative z-10 flex flex-wrap gap-2">
        {STICKER_CATEGORIES.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setCat(c)}
            className={`rounded-full border px-3.5 py-1 text-xs font-extrabold transition ${
              cat === c
                ? "border-[#C5A059] bg-[#2C3E35] text-[#FAF8F5]"
                : "border-[#C5A059]/45 bg-[#EFF3F0] text-[#2C3E35] hover:bg-[#E2EAE4]"
            }`}
          >
            {c === "All" ? `All (${STICKERS.length})` : c}
          </button>
        ))}
      </div>

      <div
        className={`cb-3d-stage relative z-10 grid gap-3 ${
          compact
            ? "grid-cols-3 sm:grid-cols-4 md:grid-cols-6"
            : "grid-cols-2 sm:grid-cols-4 md:grid-cols-6"
        }`}
      >
        {visible.map((s) => {
          const unlocked = owned.includes(s.id);
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => setPreview(s)}
              className={`group flex flex-col items-center justify-center rounded-2xl border p-3.5 text-center transition-all duration-300 ${
                unlocked
                  ? "border-[#C5A059] bg-gradient-to-b from-[#FAF8F5] to-[#F3ECDC] shadow-sm hover:-translate-y-1"
                  : "border-[#E2DDD4] bg-[#EFF3F0]/75 hover:border-[#C5A059]"
              }`}
            >
              {unlocked ? (
                <>
                  <span className="text-4xl drop-shadow-sm transition-transform group-hover:scale-110">{s.emoji}</span>
                  <span className="font-storybook mt-1.5 text-xs font-bold leading-tight text-[#2C3E35]">
                    {s.name}
                  </span>
                </>
              ) : (
                <>
                  <WaxSealIcon size={44} className="transition-transform duration-300 group-hover:scale-105 group-hover:rotate-6" />
                  <span className="mt-1.5 text-[11px] font-extrabold text-[#7C9082]">
                    Sealed
                  </span>
                </>
              )}
              <span className="mt-0.5 text-[9px] font-bold uppercase tracking-wider text-[#64748B]">
                {s.sourceWorld}
              </span>
            </button>
          );
        })}
      </div>

      {/* Inspect Sticker / Seal 3D Pop-Up Card */}
      {preview && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#18221D]/45 p-4 backdrop-blur-sm"
          onClick={() => setPreview(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            onClick={(e) => e.stopPropagation()}
            className="royal-frame animate-modal-3d relative w-full max-w-xs rounded-[2rem] bg-[#FAF8F5] p-6 text-center"
          >
            {owned.includes(preview.id) ? (
              <>
                <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full border-2 border-[#C5A059] bg-white shadow-inner">
                  <span className="text-5xl">{preview.emoji}</span>
                </div>
                <h3 className="font-storybook mt-3 text-xl font-bold text-[#2C3E35]">{preview.name}</h3>
                <p className="mt-1 text-xs font-semibold text-[#7C9082]">
                  Earned in {preview.sourceWorld}
                </p>
              </>
            ) : (
              <>
                <div className="mx-auto flex justify-center animate-wax-flip">
                  <WaxSealIcon size={82} />
                </div>
                <h3 className="font-storybook mt-3 text-xl font-bold text-[#2C3E35]">Royal Seal Locked</h3>
                <p className="mt-1 text-xs font-semibold text-[#334155]">
                  Explore <strong>{preview.sourceWorld}</strong> to break open this champagne-gold wax seal!
                </p>
              </>
            )}
            <button
              type="button"
              onClick={() => setPreview(null)}
              className="cb-btn-orange mt-4 rounded-full px-5 py-2 text-xs font-extrabold"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
