"use client";

import React, { useEffect, useRef, useState } from "react";
import { useApp } from "@/components/AppContext";
import { ToySvg } from "@/components/ToySvgs";
import { playTone } from "@/lib/audio";
import { grantStickerGift } from "@/lib/stickers";

type StudioMode = "colour" | "draw";
type DrawTool = "brush" | "marker" | "spray" | "eraser";
type SheetKind = "blank" | "beige" | "grid" | "dots" | "lined";
type PictureId = "house" | "butterfly" | "train" | "rocket" | "boat";

const PALETTE = [
  { hex: "#7A1F3D", name: "Burgundy" },
  { hex: "#556B2F", name: "Olive Green" },
  { hex: "#4D6B4B", name: "Deep Sage" },
  { hex: "#D9A441", name: "Gold" },
  { hex: "#EDE0C8", name: "Beige" },
  { hex: "#FFF9EE", name: "Cream" },
  { hex: "#FFFFFF", name: "White" },
  { hex: "#E06D53", name: "Terracotta" },
  { hex: "#7A9A78", name: "Soft Sage" },
  { hex: "#DB4E96", name: "Rose Pink" },
  { hex: "#8B5CF6", name: "Plum" },
  { hex: "#222222", name: "Charcoal" },
];

const PICTURES: Array<{ id: PictureId; label: string; emoji: string }> = [
  { id: "house", label: "Garden House", emoji: "🏠" },
  { id: "butterfly", label: "Happy Butterfly", emoji: "🦋" },
  { id: "train", label: "Little Train", emoji: "🚂" },
  { id: "rocket", label: "Space Rocket", emoji: "🚀" },
  { id: "boat", label: "River Boat", emoji: "⛵" },
];

const SHEETS: Array<{ id: SheetKind; label: string }> = [
  { id: "blank", label: "White Sheet" },
  { id: "beige", label: "Beige Sketch" },
  { id: "grid", label: "Diagram Grid" },
  { id: "dots", label: "Dot Grid" },
  { id: "lined", label: "Lined Page" },
];

export default function PaintStudioPage() {
  const { soundOn } = useApp();
  const [mode, setMode] = useState<StudioMode>("colour");
  const [color, setColor] = useState("#7A1F3D");
  const [picture, setPicture] = useState<PictureId>("house");
  const [fills, setFills] = useState<Record<string, string>>({});
  const [fillHistory, setFillHistory] = useState<Array<Record<string, string>>>([]);

  // Drawing sheet state
  const [tool, setTool] = useState<DrawTool>("brush");
  const [brushSize, setBrushSize] = useState(10);
  const [sheet, setSheet] = useState<SheetKind>("blank");
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);
  const undoStackRef = useRef<string[]>([]);

  const drawSheetBackground = (ctx: CanvasRenderingContext2D, w: number, h: number, kind: SheetKind) => {
    ctx.fillStyle = kind === "beige" ? "#F5EBD6" : "#FFFFFF";
    ctx.fillRect(0, 0, w, h);

    if (kind === "grid") {
      ctx.strokeStyle = "rgba(27, 42, 74, 0.16)";
      ctx.lineWidth = 1;
      for (let x = 24; x < w; x += 24) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
      for (let y = 24; y < h; y += 24) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }
    } else if (kind === "dots") {
      ctx.fillStyle = "rgba(85, 107, 47, 0.35)";
      for (let x = 24; x < w; x += 24) {
        for (let y = 24; y < h; y += 24) {
          ctx.beginPath();
          ctx.arc(x, y, 2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    } else if (kind === "lined") {
      ctx.strokeStyle = "rgba(122, 31, 61, 0.2)";
      ctx.lineWidth = 1.2;
      for (let y = 36; y < h; y += 28) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }
      ctx.strokeStyle = "rgba(122, 31, 61, 0.38)";
      ctx.beginPath();
      ctx.moveTo(56, 0);
      ctx.lineTo(56, h);
      ctx.stroke();
    }
  };

  useEffect(() => {
    if (mode !== "draw" || !canvasRef.current) return;
    const ctx = canvasRef.current.getContext("2d");
    if (!ctx) return;
    drawSheetBackground(ctx, canvasRef.current.width, canvasRef.current.height, sheet);
    undoStackRef.current = [];
  }, [mode, sheet]);

  const fillShape = (shapeId: string) => {
    setFillHistory((h) => [...h.slice(-20), fills]);
    setFills((prev) => ({ ...prev, [`${picture}:${shapeId}`]: color }));
    if (soundOn) playTone(523.25, 0.08, "sine", 0.06);
  };

  const getFill = (shapeId: string) => fills[`${picture}:${shapeId}`] ?? "#FFFFFF";

  const undoFill = () => {
    setFillHistory((h) => {
      if (!h.length) return h;
      setFills(h[h.length - 1]);
      return h.slice(0, -1);
    });
  };

  const getCanvasPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  const onPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    undoStackRef.current = [...undoStackRef.current.slice(-15), canvas.toDataURL()];
    drawingRef.current = true;
    const p = getCanvasPoint(e);

    if (tool === "spray") {
      sprayAt(ctx, p.x, p.y);
      return;
    }

    ctx.save();
    ctx.globalAlpha = tool === "marker" ? 0.45 : 1;
    ctx.strokeStyle = tool === "eraser" ? (sheet === "beige" ? "#F5EBD6" : "#FFFFFF") : color;
    ctx.lineWidth = tool === "marker" ? brushSize * 1.8 : brushSize;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(p.x, p.y);
    ctx.lineTo(p.x + 0.1, p.y + 0.1);
    ctx.stroke();
  };

  const sprayAt = (ctx: CanvasRenderingContext2D, x: number, y: number) => {
    ctx.save();
    ctx.fillStyle = color;
    ctx.globalAlpha = 0.65;
    const radius = brushSize * 1.5;
    for (let i = 0; i < 18; i++) {
      const angle = Math.random() * Math.PI * 2;
      const dist = Math.random() * radius;
      ctx.beginPath();
      ctx.arc(x + Math.cos(angle) * dist, y + Math.sin(angle) * dist, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  };

  const onPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current || !canvasRef.current) return;
    const ctx = canvasRef.current.getContext("2d");
    if (!ctx) return;
    const p = getCanvasPoint(e);
    if (tool === "spray") {
      sprayAt(ctx, p.x, p.y);
      return;
    }
    ctx.lineTo(p.x, p.y);
    ctx.stroke();
  };

  const onPointerUp = () => {
    if (!drawingRef.current) return;
    drawingRef.current = false;
    const ctx = canvasRef.current?.getContext("2d");
    ctx?.restore();
  };

  const undoDraw = () => {
    const canvas = canvasRef.current;
    if (!canvas || !undoStackRef.current.length) return;
    const prevUrl = undoStackRef.current.pop()!;
    const img = new Image();
    img.onload = () => {
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0);
    };
    img.src = prevUrl;
  };

  const clearDraw = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    undoStackRef.current = [...undoStackRef.current.slice(-15), canvas.toDataURL()];
    drawSheetBackground(ctx, canvas.width, canvas.height, sheet);
  };

  const downloadPng = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement("a");
    link.download = `funverse-drawing-${Date.now()}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
    grantStickerGift("Paint");
  };

  return (
    <div className="mx-auto max-w-5xl space-y-5">
      {/* Studio Header */}
      <div className="cb-card flex flex-wrap items-center justify-between gap-4 border-3 border-burgundy bg-gradient-to-r from-navy to-burgundy p-5 text-white shadow-lg">
        <div>
          <span className="inline-block rounded-full bg-gold px-3 py-0.5 text-xs font-extrabold uppercase text-navy">
            🎨 Fun Book Art Studio
          </span>
          <h1 className="mt-1 text-3xl font-extrabold">Paint &amp; Drawing Studio</h1>
          <p className="text-sm font-medium text-cream/90">
            Colour cute pictures with one tap, or draw diagrams on sketch, grid &amp; dot sheets!
          </p>
        </div>
        <ToySvg kind="car" size={76} />
      </div>

      {/* Mode Switch Tabs */}
      <div className="flex flex-wrap justify-center gap-3">
        <button
          type="button"
          onClick={() => setMode("colour")}
          className={`rounded-full px-6 py-2.5 text-sm font-extrabold shadow sm:text-base ${
            mode === "colour" ? "cb-btn-burgundy" : "border-2 border-navy/25 bg-white text-navy"
          }`}
        >
          🖌️ Easy Picture Colouring
        </button>
        <button
          type="button"
          onClick={() => setMode("draw")}
          className={`rounded-full px-6 py-2.5 text-sm font-extrabold shadow sm:text-base ${
            mode === "draw" ? "cb-btn-olive" : "border-2 border-navy/25 bg-white text-navy"
          }`}
        >
          📐 Drawing &amp; Diagram Sheets
        </button>
      </div>

      {/* Shared Curated Paint Palette */}
      <div className="cb-card flex flex-wrap items-center justify-center gap-2.5 border-2 border-beige bg-white p-4 shadow-sm">
        {PALETTE.map((p) => (
          <button
            key={p.hex}
            type="button"
            title={p.name}
            aria-label={`Paint colour ${p.name}`}
            onClick={() => {
              setColor(p.hex);
              if (tool === "eraser") setTool("brush");
            }}
            style={{ backgroundColor: p.hex }}
            className={`h-10 w-10 rounded-full border-2 transition ${
              color === p.hex && tool !== "eraser"
                ? "scale-115 border-navy ring-4 ring-gold"
                : "border-ink/25 hover:scale-105"
            }`}
          />
        ))}
      </div>

      {mode === "colour" ? (
        <div className="cb-card space-y-4 border-2 border-burgundy/30 bg-white p-5 shadow-md">
          {/* Picture Selector */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-2">
              {PICTURES.map((pic) => (
                <button
                  key={pic.id}
                  type="button"
                  onClick={() => setPicture(pic.id)}
                  className={`rounded-full border-2 px-4 py-1.5 text-xs font-extrabold sm:text-sm ${
                    picture === pic.id
                      ? "border-burgundy bg-burgundy text-white"
                      : "border-navy/20 bg-cream text-navy hover:border-burgundy"
                  }`}
                >
                  {pic.emoji} {pic.label}
                </button>
              ))}
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={undoFill}
                className="rounded-full border-2 border-navy/25 bg-beige px-4 py-1.5 text-xs font-extrabold text-navy"
              >
                ↶ Undo
              </button>
              <button
                type="button"
                onClick={() => setFills({})}
                className="rounded-full border-2 border-burgundy/40 bg-pink-card px-4 py-1.5 text-xs font-extrabold text-burgundy"
              >
                Clear
              </button>
            </div>
          </div>

          {/* Tappable SVG Colouring Canvas */}
          <div className="mx-auto max-w-xl overflow-hidden rounded-3xl border-4 border-beige bg-white p-3 shadow-inner">
            <svg viewBox="0 0 420 300" className="w-full touch-manipulation">
              {/* Sky backdrop */}
              <rect
                x="0"
                y="0"
                width="420"
                height="300"
                fill={getFill("sky")}
                onClick={() => fillShape("sky")}
                className="cursor-pointer"
              />
              {picture === "house" && (
                <>
                  <circle cx="348" cy="58" r="34" fill={getFill("sun")} stroke="#1E1C1A" strokeWidth="3.5" onClick={() => fillShape("sun")} className="cursor-pointer" />
                  <path d="M0 228 Q210 182 420 228 L420 300 L0 300 Z" fill={getFill("hill")} stroke="#1E1C1A" strokeWidth="3.5" onClick={() => fillShape("hill")} className="cursor-pointer" />
                  <rect x="112" y="138" width="156" height="106" fill={getFill("wall")} stroke="#1E1C1A" strokeWidth="3.5" onClick={() => fillShape("wall")} className="cursor-pointer" />
                  <path d="M90 142 L190 74 L290 142 Z" fill={getFill("roof")} stroke="#1E1C1A" strokeWidth="3.5" strokeLinejoin="round" onClick={() => fillShape("roof")} className="cursor-pointer" />
                  <rect x="172" y="182" width="38" height="62" fill={getFill("door")} stroke="#1E1C1A" strokeWidth="3.5" onClick={() => fillShape("door")} className="cursor-pointer" />
                  <rect x="128" y="160" width="30" height="28" fill={getFill("win1")} stroke="#1E1C1A" strokeWidth="3" onClick={() => fillShape("win1")} className="cursor-pointer" />
                  <rect x="224" y="160" width="30" height="28" fill={getFill("win2")} stroke="#1E1C1A" strokeWidth="3" onClick={() => fillShape("win2")} className="cursor-pointer" />
                  <rect x="330" y="166" width="22" height="72" fill={getFill("trunk")} stroke="#1E1C1A" strokeWidth="3" onClick={() => fillShape("trunk")} className="cursor-pointer" />
                  <circle cx="341" cy="148" r="34" fill={getFill("leaves")} stroke="#1E1C1A" strokeWidth="3.5" onClick={() => fillShape("leaves")} className="cursor-pointer" />
                </>
              )}
              {picture === "butterfly" && (
                <>
                  <ellipse cx="145" cy="120" rx="68" ry="52" fill={getFill("wingTL")} stroke="#1E1C1A" strokeWidth="3.5" onClick={() => fillShape("wingTL")} className="cursor-pointer" />
                  <ellipse cx="275" cy="120" rx="68" ry="52" fill={getFill("wingTR")} stroke="#1E1C1A" strokeWidth="3.5" onClick={() => fillShape("wingTR")} className="cursor-pointer" />
                  <ellipse cx="155" cy="200" rx="52" ry="42" fill={getFill("wingBL")} stroke="#1E1C1A" strokeWidth="3.5" onClick={() => fillShape("wingBL")} className="cursor-pointer" />
                  <ellipse cx="265" cy="200" rx="52" ry="42" fill={getFill("wingBR")} stroke="#1E1C1A" strokeWidth="3.5" onClick={() => fillShape("wingBR")} className="cursor-pointer" />
                  <circle cx="135" cy="118" r="20" fill={getFill("spotL")} stroke="#1E1C1A" strokeWidth="3" onClick={() => fillShape("spotL")} className="cursor-pointer" />
                  <circle cx="285" cy="118" r="20" fill={getFill("spotR")} stroke="#1E1C1A" strokeWidth="3" onClick={() => fillShape("spotR")} className="cursor-pointer" />
                  <ellipse cx="210" cy="160" rx="18" ry="74" fill={getFill("body")} stroke="#1E1C1A" strokeWidth="3.5" onClick={() => fillShape("body")} className="cursor-pointer" />
                  <circle cx="210" cy="76" r="20" fill={getFill("head")} stroke="#1E1C1A" strokeWidth="3.5" onClick={() => fillShape("head")} className="cursor-pointer" />
                </>
              )}
              {picture === "train" && (
                <>
                  <rect x="0" y="246" width="420" height="54" fill={getFill("track")} stroke="#1E1C1A" strokeWidth="3.5" onClick={() => fillShape("track")} className="cursor-pointer" />
                  <rect x="86" y="138" width="136" height="84" rx="12" fill={getFill("engine")} stroke="#1E1C1A" strokeWidth="3.5" onClick={() => fillShape("engine")} className="cursor-pointer" />
                  <rect x="110" y="88" width="28" height="50" fill={getFill("chimney")} stroke="#1E1C1A" strokeWidth="3.5" onClick={() => fillShape("chimney")} className="cursor-pointer" />
                  <rect x="222" y="96" width="110" height="126" rx="10" fill={getFill("cabin")} stroke="#1E1C1A" strokeWidth="3.5" onClick={() => fillShape("cabin")} className="cursor-pointer" />
                  <rect x="246" y="122" width="60" height="44" rx="6" fill={getFill("window")} stroke="#1E1C1A" strokeWidth="3" onClick={() => fillShape("window")} className="cursor-pointer" />
                  <circle cx="128" cy="226" r="24" fill={getFill("wheel1")} stroke="#1E1C1A" strokeWidth="3.5" onClick={() => fillShape("wheel1")} className="cursor-pointer" />
                  <circle cx="192" cy="226" r="24" fill={getFill("wheel2")} stroke="#1E1C1A" strokeWidth="3.5" onClick={() => fillShape("wheel2")} className="cursor-pointer" />
                  <circle cx="290" cy="224" r="28" fill={getFill("wheel3")} stroke="#1E1C1A" strokeWidth="3.5" onClick={() => fillShape("wheel3")} className="cursor-pointer" />
                </>
              )}
              {picture === "rocket" && (
                <>
                  <path d="M210 34 C252 96 254 166 244 218 H176 C166 166 168 96 210 34 Z" fill={getFill("hull")} stroke="#1E1C1A" strokeWidth="3.5" onClick={() => fillShape("hull")} className="cursor-pointer" />
                  <circle cx="210" cy="128" r="26" fill={getFill("porthole")} stroke="#1E1C1A" strokeWidth="3.5" onClick={() => fillShape("porthole")} className="cursor-pointer" />
                  <path d="M172 178 L128 232 L176 218 Z" fill={getFill("finL")} stroke="#1E1C1A" strokeWidth="3.5" onClick={() => fillShape("finL")} className="cursor-pointer" />
                  <path d="M248 178 L292 232 L244 218 Z" fill={getFill("finR")} stroke="#1E1C1A" strokeWidth="3.5" onClick={() => fillShape("finR")} className="cursor-pointer" />
                  <path d="M188 218 L210 278 L232 218 Z" fill={getFill("flame")} stroke="#1E1C1A" strokeWidth="3.5" onClick={() => fillShape("flame")} className="cursor-pointer" />
                  <circle cx="96" cy="76" r="26" fill={getFill("planet")} stroke="#1E1C1A" strokeWidth="3.5" onClick={() => fillShape("planet")} className="cursor-pointer" />
                </>
              )}
              {picture === "boat" && (
                <>
                  <rect x="0" y="210" width="420" height="90" fill={getFill("water")} stroke="#1E1C1A" strokeWidth="3.5" onClick={() => fillShape("water")} className="cursor-pointer" />
                  <circle cx="342" cy="64" r="32" fill={getFill("sun")} stroke="#1E1C1A" strokeWidth="3.5" onClick={() => fillShape("sun")} className="cursor-pointer" />
                  <path d="M92 184 H328 L286 244 H134 Z" fill={getFill("hull")} stroke="#1E1C1A" strokeWidth="3.5" strokeLinejoin="round" onClick={() => fillShape("hull")} className="cursor-pointer" />
                  <rect x="204" y="64" width="12" height="120" fill={getFill("mast")} stroke="#1E1C1A" strokeWidth="3" onClick={() => fillShape("mast")} className="cursor-pointer" />
                  <path d="M204 72 L116 172 H204 Z" fill={getFill("sailL")} stroke="#1E1C1A" strokeWidth="3.5" strokeLinejoin="round" onClick={() => fillShape("sailL")} className="cursor-pointer" />
                  <path d="M216 72 L308 172 H216 Z" fill={getFill("sailR")} stroke="#1E1C1A" strokeWidth="3.5" strokeLinejoin="round" onClick={() => fillShape("sailR")} className="cursor-pointer" />
                </>
              )}
            </svg>
          </div>
          <p className="text-center text-xs font-bold text-ink/70">
            Pick a paint colour above and tap any part of the picture to fill it easily!
          </p>
        </div>
      ) : (
        <div className="cb-card space-y-4 border-2 border-olive/40 bg-white p-5 shadow-md">
          {/* Tools Row */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              {(
                [
                  ["brush", "🖌 Brush"],
                  ["marker", "🖍 Marker"],
                  ["spray", "💨 Spray"],
                  ["eraser", "🧽 Eraser"],
                ] as Array<[DrawTool, string]>
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setTool(id)}
                  className={`rounded-full border-2 px-4 py-1.5 text-xs font-extrabold sm:text-sm ${
                    tool === id
                      ? "border-navy bg-navy text-white"
                      : "border-navy/20 bg-cream text-navy"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2 text-xs font-bold text-navy">
              <span>Size: {brushSize}px</span>
              <input
                type="range"
                min={4}
                max={36}
                value={brushSize}
                onChange={(e) => setBrushSize(Number(e.target.value))}
                className="accent-burgundy"
              />
            </div>
          </div>

          {/* Drawing Sheet Type Selector + Actions */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5">
              {SHEETS.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setSheet(s.id)}
                  className={`rounded-full border px-3 py-1 text-xs font-bold ${
                    sheet === s.id
                      ? "border-olive bg-olive text-white"
                      : "border-olive/30 bg-olive-soft text-ink"
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={undoDraw}
                className="rounded-full border-2 border-navy/25 bg-beige px-3.5 py-1 text-xs font-extrabold text-navy"
              >
                ↶ Undo
              </button>
              <button
                type="button"
                onClick={clearDraw}
                className="rounded-full border-2 border-burgundy/40 bg-pink-card px-3.5 py-1 text-xs font-extrabold text-burgundy"
              >
                Clear
              </button>
              <button
                type="button"
                onClick={downloadPng}
                className="cb-btn-orange rounded-full px-4 py-1 text-xs font-extrabold"
              >
                ⬇ Save PNG
              </button>
            </div>
          </div>

          {/* Drawing Canvas */}
          <div className="overflow-hidden rounded-2xl border-4 border-beige shadow-inner">
            <canvas
              ref={canvasRef}
              width={760}
              height={460}
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={onPointerUp}
              onPointerLeave={onPointerUp}
              className="w-full cursor-crosshair touch-none bg-white"
            />
          </div>
          <p className="text-center text-xs font-bold text-ink/70">
            Works with finger/touch or mouse. Saved drawings go straight to your device — nothing is uploaded!
          </p>
        </div>
      )}
    </div>
  );
}
