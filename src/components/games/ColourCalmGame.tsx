"use client";

import React, { useEffect, useState } from "react";
import { useApp } from "../AppContext";
import { blendHexColors } from "@/lib/games";
import { playTone } from "@/lib/audio";

const PADS = [
  { hex: "#6F8F6D", freq: 261.63, label: "Royal Blue" },
  { hex: "#4F8A5B", freq: 293.66, label: "Leaf Green" },
  { hex: "#F2B93B", freq: 329.63, label: "Sunflower" },
  { hex: "#E8735A", freq: 392.0, label: "Coral" },
  { hex: "#FFF8E7", freq: 440.0, label: "Cream" },
  { hex: "#8FA8D8", freq: 523.25, label: "Soft Sky" },
];

export function ColourCalmGame({ resetKey }: { resetKey: number }) {
  const { soundOn } = useApp();
  const [canvasColor, setCanvasColor] = useState("#FFF8E7");
  const [rippleColor, setRippleColor] = useState("#F2B93B");
  const [taps, setTaps] = useState(0);

  useEffect(() => {
    setCanvasColor("#FFF8E7");
    setRippleColor("#F2B93B");
    setTaps(0);
  }, [resetKey]);

  const handlePad = (hex: string, freq: number) => {
    setCanvasColor((prev) => blendHexColors(prev, hex));
    setRippleColor(hex);
    setTaps((n) => n + 1);
    if (soundOn) {
      playTone(freq, 0.55, "sine", 0.09);
      playTone(freq * 1.25, 0.65, "triangle", 0.04);
    }
  };

  return (
    <div className="space-y-5 text-center">
      <div
        className="mx-auto flex h-56 max-w-lg items-center justify-center rounded-3xl border-2 border-ink/15 shadow-inner transition-colors duration-700"
        style={{ backgroundColor: canvasColor }}
      >
        <div
          key={taps}
          className="h-28 w-28 rounded-full opacity-55 transition-all duration-700"
          style={{
            backgroundColor: rippleColor,
            boxShadow: `0 0 50px 20px ${rippleColor}`,
          }}
        />
      </div>

      <p className="text-xs font-bold text-ink/70">{canvasColor}</p>

      <div className="grid grid-cols-3 gap-3 sm:grid-cols-6">
        {PADS.map((p) => (
          <button
            key={p.hex}
            type="button"
            aria-label={p.label}
            onClick={() => handlePad(p.hex, p.freq)}
            className="h-16 rounded-2xl border-2 border-ink/20 shadow-sm transition hover:scale-105 active:scale-95"
            style={{ backgroundColor: p.hex }}
          />
        ))}
      </div>
    </div>
  );
}
