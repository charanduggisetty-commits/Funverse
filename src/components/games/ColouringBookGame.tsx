"use client";

import React, { useEffect, useRef, useState } from "react";
import { useApp } from "../AppContext";
import { playTone } from "@/lib/audio";

const PALETTE = ["#E8735A", "#F2B93B", "#4F8A5B", "#6F8F6D", "#FFF8E7", "#A38BD4", "#F4A48A"];

export function ColouringBookGame({ resetKey }: { resetKey: number }) {
  const { t, soundOn } = useApp();
  const [mode, setMode] = useState<"fill" | "draw">("fill");
  const [color, setColor] = useState("#E8735A");
  const [fills, setFills] = useState<Record<string, string>>({});
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);

  useEffect(() => {
    setFills({});
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.fillStyle = "#FFF8E7";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }
    }
  }, [resetKey]);

  const fillShape = (id: string) => {
    setFills((prev) => ({ ...prev, [id]: color }));
    if (soundOn) playTone(523.25, 0.08, "sine", 0.06);
  };

  const getPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  const onDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    drawingRef.current = true;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const p = getPoint(e);
    ctx.strokeStyle = color;
    ctx.lineWidth = 8;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(p.x, p.y);
  };

  const onMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const p = getPoint(e);
    ctx.lineTo(p.x, p.y);
    ctx.stroke();
  };

  const onUp = () => {
    drawingRef.current = false;
  };

  const clearCanvas = () => {
    setFills({});
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.fillStyle = "#FFF8E7";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-center gap-2">
        <button
          type="button"
          onClick={() => setMode("fill")}
          className={`rounded-full border-2 px-4 py-1.5 text-sm font-bold ${
            mode === "fill"
              ? "border-royal bg-royal text-cream"
              : "border-royal/25 bg-cream text-ink"
          }`}
        >
          {t.play.colourFillMode}
        </button>
        <button
          type="button"
          onClick={() => setMode("draw")}
          className={`rounded-full border-2 px-4 py-1.5 text-sm font-bold ${
            mode === "draw"
              ? "border-royal bg-royal text-cream"
              : "border-royal/25 bg-cream text-ink"
          }`}
        >
          {t.play.colourDrawMode}
        </button>
        <button
          type="button"
          onClick={clearCanvas}
          className="rounded-full border-2 border-coral/40 bg-white px-4 py-1.5 text-sm font-bold text-ink"
        >
          {t.play.colourClear}
        </button>
      </div>

      {/* Palette */}
      <div className="flex flex-wrap justify-center gap-2.5">
        {PALETTE.map((hex) => (
          <button
            key={hex}
            type="button"
            aria-label={`Select colour ${hex}`}
            onClick={() => setColor(hex)}
            style={{ backgroundColor: hex }}
            className={`h-10 w-10 rounded-full border-3 transition ${
              color === hex
                ? "border-ink scale-110 ring-2 ring-sunflower"
                : "border-ink/25"
            }`}
          />
        ))}
      </div>

      {mode === "fill" ? (
        <div className="mx-auto max-w-md rounded-2xl border-2 border-ink/20 bg-white p-3">
          <svg viewBox="0 0 360 280" className="w-full touch-manipulation">
            <rect
              x="0"
              y="0"
              width="360"
              height="280"
              fill={fills.sky ?? "#FFFFFF"}
              onClick={() => fillShape("sky")}
              className="cursor-pointer"
            />
            <circle
              cx="290"
              cy="60"
              r="34"
              fill={fills.sun ?? "#FFFFFF"}
              stroke="#2B2B2B"
              strokeWidth="3"
              onClick={() => fillShape("sun")}
              className="cursor-pointer"
            />
            <path
              d="M0 210 Q180 165 360 210 L360 280 L0 280 Z"
              fill={fills.ground ?? "#FFFFFF"}
              stroke="#2B2B2B"
              strokeWidth="3"
              onClick={() => fillShape("ground")}
              className="cursor-pointer"
            />
            {/* House */}
            <rect
              x="90"
              y="135"
              width="120"
              height="90"
              fill={fills.house ?? "#FFFFFF"}
              stroke="#2B2B2B"
              strokeWidth="3.5"
              onClick={() => fillShape("house")}
              className="cursor-pointer"
            />
            <path
              d="M72 138 L150 82 L228 138 Z"
              fill={fills.roof ?? "#FFFFFF"}
              stroke="#2B2B2B"
              strokeWidth="3.5"
              onClick={() => fillShape("roof")}
              className="cursor-pointer"
            />
            <rect
              x="134"
              y="175"
              width="32"
              height="50"
              fill={fills.door ?? "#FFFFFF"}
              stroke="#2B2B2B"
              strokeWidth="3"
              onClick={() => fillShape("door")}
              className="cursor-pointer"
            />
            {/* Flower */}
            <circle
              cx="285"
              cy="206"
              r="22"
              fill={fills.petal ?? "#FFFFFF"}
              stroke="#2B2B2B"
              strokeWidth="3"
              onClick={() => fillShape("petal")}
              className="cursor-pointer"
            />
            <circle
              cx="285"
              cy="206"
              r="9"
              fill={fills.center ?? "#FFFFFF"}
              stroke="#2B2B2B"
              strokeWidth="2.5"
              onClick={() => fillShape("center")}
              className="cursor-pointer"
            />
          </svg>
        </div>
      ) : (
        <div className="mx-auto max-w-md overflow-hidden rounded-2xl border-2 border-ink/20 bg-cream">
          <canvas
            ref={canvasRef}
            width={420}
            height={300}
            onPointerDown={onDown}
            onPointerMove={onMove}
            onPointerUp={onUp}
            onPointerLeave={onUp}
            className="w-full cursor-crosshair touch-none"
          />
        </div>
      )}
    </div>
  );
}
