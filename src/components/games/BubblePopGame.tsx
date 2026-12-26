"use client";

import React, { useEffect, useState } from "react";
import { useApp } from "../AppContext";
import { createBubble, type BubbleItem } from "@/lib/games";
import { playPopSound } from "@/lib/audio";

export function BubblePopGame({ resetKey }: { resetKey: number }) {
  const { t, soundOn } = useApp();
  const [bubbles, setBubbles] = useState<BubbleItem[]>([]);
  const [popped, setPopped] = useState(0);

  useEffect(() => {
    setPopped(0);
    setBubbles(Array.from({ length: 8 }, (_, i) => createBubble(i)));
  }, [resetKey]);

  const popBubble = (id: number) => {
    if (soundOn) playPopSound();
    setPopped((p) => p + 1);
    setBubbles((prev) =>
      prev.map((b) => (b.id === id ? createBubble(Date.now() + id) : b))
    );
  };

  return (
    <div className="space-y-4 text-center">
      <p className="inline-block rounded-full border border-royal/20 bg-cream px-4 py-1 text-sm font-bold text-royal">
        {t.play.bubblePopped}: {popped}
      </p>

      <div className="relative h-80 w-full overflow-hidden rounded-3xl border-2 border-royal/15 bg-gradient-to-b from-[#E8F1FC] to-[#FFF8E7]">
        {bubbles.map((b) => (
          <button
            key={b.id}
            type="button"
            aria-label="Pop bubble"
            onClick={() => popBubble(b.id)}
            style={{
              left: `${b.xPct}%`,
              bottom: "-60px",
              width: b.size,
              height: b.size,
              backgroundColor: b.color,
              animation: `bubbleRise ${b.durationSec}s linear infinite`,
              opacity: 0.78,
            }}
            className="absolute -translate-x-1/2 rounded-full border-2 border-white/80 shadow-md transition-transform active:scale-125"
          >
            <span className="absolute left-2.5 top-2 h-2.5 w-2.5 rounded-full bg-white/80" />
          </button>
        ))}
      </div>
    </div>
  );
}
