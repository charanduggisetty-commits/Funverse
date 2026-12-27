"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useApp } from "@/components/AppContext";
import { ToySvg } from "@/components/ToySvgs";
import { playTone } from "@/lib/audio";
import { grantStickerGift } from "@/lib/stickers";
import {
  PAINT_CATEGORIES,
  PAINT_DIAGRAMS,
  PAINT_DIFFICULTIES,
  type PaintCategory,
  type PaintDiagram,
  type PaintDifficulty,
  type PaintShape,
} from "@/data/paintDiagrams";

type StudioMode = "colour" | "draw";
type DrawTool = "brush" | "marker" | "spray" | "eraser";
type SheetKind = "blank" | "beige" | "grid" | "dots" | "lined";

const PALETTE = [
  // Classic & Warm
  { hex: "#7A1F3D", name: "Burgundy" },
  { hex: "#D9384E", name: "Ruby Red" },
  { hex: "#E06D53", name: "Terracotta" },
  { hex: "#F28C38", name: "Tangerine" },
  { hex: "#F2B93B", name: "Sunflower" },
  { hex: "#FFE47A", name: "Butter Yellow" },
  // Jungle & Nature
  { hex: "#556B2F", name: "Olive Green" },
  { hex: "#4D6B4B", name: "Deep Sage" },
  { hex: "#4F8A5B", name: "Leaf Green" },
  { hex: "#7A9A78", name: "Soft Sage" },
  { hex: "#94D2BD", name: "Seafoam" },
  { hex: "#0A9396", name: "Jungle Teal" },
  // Sky & Royal
  { hex: "#38BDF8", name: "Sky Blue" },
  { hex: "#2D4B8E", name: "Royal Blue" },
  { hex: "#4F46E5", name: "Indigo" },
  { hex: "#8B5CF6", name: "Plum" },
  { hex: "#DB4E96", name: "Rose Pink" },
  { hex: "#F9A8D4", name: "Blossom Pink" },
  // Neutrals & Creams
  { hex: "#8B5A2B", name: "Warm Bark" },
  { hex: "#C69C6D", name: "Sandstone" },
  { hex: "#EDE0C8", name: "Beige" },
  { hex: "#FFF9EE", name: "Cream" },
  { hex: "#FFFFFF", name: "White" },
  { hex: "#222222", name: "Charcoal" },
];

const SHEETS: Array<{ id: SheetKind; label: string }> = [
  { id: "blank", label: "White Sheet" },
  { id: "beige", label: "Beige Sketch" },
  { id: "grid", label: "Diagram Grid" },
  { id: "dots", label: "Dot Grid" },
  { id: "lined", label: "Lined Page" },
];

const DIFF_BADGE: Record<PaintDifficulty, string> = {
  Easy: "bg-emerald-100 text-emerald-800 border-emerald-300",
  Medium: "bg-amber-100 text-amber-800 border-amber-300",
  Hard: "bg-rose-100 text-rose-800 border-rose-300",
};

function renderShape(
  s: PaintShape,
  fill: string,
  onTap?: (id: string) => void,
  isThumb = false
) {
  const locked = Boolean(s.locked);
  const actualFill = locked ? s.defaultFill ?? "#1E1C1A" : fill;
  const stroke = (s.strokeWidth ?? 3) === 0 ? "none" : "#1E1C1A";
  const sw = isThumb ? Math.max(1.6, (s.strokeWidth ?? 3) * 0.75) : s.strokeWidth ?? 3;
  const interactive = !locked && Boolean(onTap);
  const common = {
    fill: actualFill,
    stroke,
    strokeWidth: sw,
    strokeLinejoin: "round" as const,
    strokeLinecap: "round" as const,
    className: interactive ? "cursor-pointer transition-[fill] duration-150 hover:opacity-95" : undefined,
    onClick: interactive ? () => onTap?.(s.id) : undefined,
  };

  if (s.type === "rect") {
    return <rect key={s.id} x={s.x} y={s.y} width={s.width} height={s.height} rx={s.rx ?? 0} {...common} />;
  }
  if (s.type === "circle") {
    return <circle key={s.id} cx={s.cx} cy={s.cy} r={s.r} {...common} />;
  }
  if (s.type === "ellipse") {
    return <ellipse key={s.id} cx={s.cx} cy={s.cy} rx={s.rx} ry={s.ry} transform={s.transform} {...common} />;
  }
  if (s.type === "polygon") {
    return <polygon key={s.id} points={s.points} {...common} />;
  }
  return <path key={s.id} d={s.d} {...common} />;
}

export default function PaintStudioPage() {
  const { soundOn } = useApp();
  const [mode, setMode] = useState<StudioMode>("colour");
  const [color, setColor] = useState("#7A1F3D");

  // 108-Diagram browser state
  const [difficultyFilter, setDifficultyFilter] = useState<PaintDifficulty | "All">("All");
  const [categoryFilter, setCategoryFilter] = useState<PaintCategory | "All">("All");
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState<string>(PAINT_DIAGRAMS[0].id);
  const [fills, setFills] = useState<Record<string, string>>({});
  const [fillHistory, setFillHistory] = useState<Array<Record<string, string>>>([]);
  const [paintedCountMsg, setPaintedCountMsg] = useState<string | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);

  // Drawing sheet state
  const [tool, setTool] = useState<DrawTool>("brush");
  const [brushSize, setBrushSize] = useState(10);
  const [sheet, setSheet] = useState<SheetKind>("blank");
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);
  const undoStackRef = useRef<string[]>([]);

  const countsByDifficulty = useMemo(() => {
    const map: Record<PaintDifficulty, number> = { Easy: 0, Medium: 0, Hard: 0 };
    for (const d of PAINT_DIAGRAMS) map[d.difficulty]++;
    return map;
  }, []);

  const filteredDiagrams = useMemo(() => {
    const q = search.trim().toLowerCase();
    return PAINT_DIAGRAMS.filter((d) => {
      if (difficultyFilter !== "All" && d.difficulty !== difficultyFilter) return false;
      if (categoryFilter !== "All" && d.category !== categoryFilter) return false;
      if (q && !d.name.toLowerCase().includes(q) && !d.category.toLowerCase().includes(q) && !d.difficulty.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [difficultyFilter, categoryFilter, search]);

  const activeDiagram: PaintDiagram = useMemo(
    () => PAINT_DIAGRAMS.find((d) => d.id === selectedId) ?? PAINT_DIAGRAMS[0],
    [selectedId]
  );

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

  const getFill = (diagramId: string, shapeId: string, fallback?: string) =>
    fills[`${diagramId}:${shapeId}`] ?? fallback ?? "#FFFFFF";

  const fillShape = (shapeId: string) => {
    setFillHistory((h) => [...h.slice(-25), fills]);
    setFills((prev) => ({ ...prev, [`${activeDiagram.id}:${shapeId}`]: color }));
    if (soundOn) playTone(523.25, 0.08, "sine", 0.05);
  };

  const undoFill = () => {
    setFillHistory((h) => {
      if (!h.length) return h;
      setFills(h[h.length - 1]);
      return h.slice(0, -1);
    });
  };

  const clearCurrentDiagram = () => {
    setFillHistory((h) => [...h.slice(-25), fills]);
    setFills((prev) => {
      const next: Record<string, string> = {};
      const prefix = `${activeDiagram.id}:`;
      for (const [k, v] of Object.entries(prev)) {
        if (!k.startsWith(prefix)) next[k] = v;
      }
      return next;
    });
  };

  const magicPaletteFill = () => {
    setFillHistory((h) => [...h.slice(-25), fills]);
    const brightChoices = PALETTE.filter((p) => p.hex !== "#FFFFFF" && p.hex !== "#222222").map((p) => p.hex);
    setFills((prev) => {
      const next = { ...prev };
      activeDiagram.shapes.forEach((s, idx) => {
        if (s.locked) return;
        if (s.id === "bg") {
          next[`${activeDiagram.id}:bg`] = "#FFF9EE";
          return;
        }
        next[`${activeDiagram.id}:${s.id}`] = brightChoices[(idx * 3 + Math.floor(Math.random() * 5)) % brightChoices.length];
      });
      return next;
    });
    if (soundOn) playTone(659.25, 0.14, "triangle", 0.07);
    grantStickerGift("Paint");
    setPaintedCountMsg("Magic colours applied! You can still tap any piece to customize it.");
    setTimeout(() => setPaintedCountMsg(null), 3000);
  };

  const saveSvgAsPng = () => {
    const svg = svgRef.current;
    if (!svg) return;
    const serializer = new XMLSerializer();
    const source = serializer.serializeToString(svg);
    const svgBlob = new Blob([source], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(svgBlob);
    const img = new Image();
    img.onload = () => {
      const out = document.createElement("canvas");
      out.width = 840;
      out.height = 600;
      const ctx = out.getContext("2d");
      if (ctx) {
        ctx.fillStyle = "#FFFFFF";
        ctx.fillRect(0, 0, out.width, out.height);
        ctx.drawImage(img, 0, 0, out.width, out.height);
        const link = document.createElement("a");
        link.download = `funverse-${activeDiagram.id}.png`;
        link.href = out.toDataURL("image/png");
        link.click();
        grantStickerGift("Paint");
        setPaintedCountMsg(`Saved "${activeDiagram.name}" to your device!`);
        setTimeout(() => setPaintedCountMsg(null), 3000);
      }
      URL.revokeObjectURL(url);
    };
    img.src = url;
  };

  const selectAdjacent = (delta: number) => {
    const pool = filteredDiagrams.length ? filteredDiagrams : PAINT_DIAGRAMS;
    const idx = Math.max(0, pool.findIndex((d) => d.id === activeDiagram.id));
    const next = pool[(idx + delta + pool.length) % pool.length];
    setSelectedId(next.id);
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
    <div className="mx-auto max-w-6xl space-y-5">
      {/* Studio Header */}
      <div className="cb-card flex flex-wrap items-center justify-between gap-4 border-3 border-burgundy bg-gradient-to-r from-[#5a3b22] via-burgundy to-[#6a4c2d] p-5 text-white shadow-lg">
        <div>
          <span className="inline-block rounded-full bg-gold px-3 py-0.5 text-xs font-extrabold uppercase text-[#3b2613]">
            🎨 Funverse Art Studio · {PAINT_DIAGRAMS.length} Diagrams
          </span>
          <h1 className="mt-1 text-3xl font-extrabold">Paint &amp; Drawing Studio</h1>
          <p className="text-sm font-medium text-cream/95">
            Paint {PAINT_DIAGRAMS.length} original diagrams from Easy ({countsByDifficulty.Easy}) to Medium ({countsByDifficulty.Medium}) to Hard ({countsByDifficulty.Hard}), or free-draw on sketch sheets!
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
            mode === "colour" ? "cb-btn-burgundy" : "border-2 border-ink/15 bg-white text-ink"
          }`}
        >
          🖌️ Colouring Book ({PAINT_DIAGRAMS.length})
        </button>
        <button
          type="button"
          onClick={() => setMode("draw")}
          className={`rounded-full px-6 py-2.5 text-sm font-extrabold shadow sm:text-base ${
            mode === "draw" ? "cb-btn-olive" : "border-2 border-ink/15 bg-white text-ink"
          }`}
        >
          📐 Drawing &amp; Diagram Sheets
        </button>
      </div>

      {/* Shared 24-Colour Curated Paint Palette */}
      <div className="cb-card border-2 border-beige bg-white p-3.5 shadow-sm">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-xs font-extrabold text-ink/75">
          <span>🎨 24-Colour Palette — Selected: {PALETTE.find((p) => p.hex === color)?.name ?? color}</span>
          {paintedCountMsg && <span className="rounded-full bg-amber-100 px-3 py-0.5 text-amber-900">{paintedCountMsg}</span>}
        </div>
        <div className="flex flex-wrap items-center justify-center gap-2">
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
              className={`h-8 w-8 rounded-full border-2 transition sm:h-9 sm:w-9 ${
                color === p.hex && tool !== "eraser"
                  ? "scale-115 border-ink ring-3 ring-gold"
                  : "border-ink/25 hover:scale-105"
              }`}
            />
          ))}
        </div>
      </div>

      {mode === "colour" ? (
        <div className="grid gap-5 lg:grid-cols-[1.25fr_0.95fr]">
          {/* Active Colouring Canvas Panel */}
          <div className="cb-card space-y-4 border-2 border-burgundy/30 bg-white p-4 shadow-md sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="text-2xl">{activeDiagram.emoji}</span>
                <div>
                  <h2 className="text-lg font-extrabold text-ink sm:text-xl">{activeDiagram.name}</h2>
                  <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-bold">
                    <span className={`rounded-full border px-2 py-0.5 ${DIFF_BADGE[activeDiagram.difficulty]}`}>
                      {activeDiagram.difficulty}
                    </span>
                    <span className="rounded-full bg-cream px-2 py-0.5 text-ink/75">{activeDiagram.category}</span>
                    <span className="text-ink/55">
                      {activeDiagram.shapes.filter((s) => !s.locked).length} paintable parts
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => selectAdjacent(-1)}
                  className="rounded-full border border-ink/20 bg-cream px-3 py-1 text-xs font-extrabold text-ink hover:bg-beige"
                >
                  ← Prev
                </button>
                <button
                  type="button"
                  onClick={() => selectAdjacent(1)}
                  className="rounded-full border border-ink/20 bg-cream px-3 py-1 text-xs font-extrabold text-ink hover:bg-beige"
                >
                  Next →
                </button>
              </div>
            </div>

            {/* Tappable SVG Colouring Canvas */}
            <div className="overflow-hidden rounded-3xl border-4 border-beige bg-white p-2 shadow-inner sm:p-3">
              <svg
                ref={svgRef}
                viewBox="0 0 420 300"
                className="w-full touch-manipulation select-none"
                role="img"
                aria-label={`${activeDiagram.name} colouring diagram`}
              >
                {activeDiagram.shapes.map((s) =>
                  renderShape(s, getFill(activeDiagram.id, s.id, s.defaultFill), fillShape, false)
                )}
              </svg>
            </div>

            {/* Actions */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-bold text-ink/70">💡 {activeDiagram.tip}</p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={undoFill}
                  className="rounded-full border-2 border-ink/20 bg-beige px-3.5 py-1.5 text-xs font-extrabold text-ink"
                >
                  ↶ Undo
                </button>
                <button
                  type="button"
                  onClick={magicPaletteFill}
                  className="rounded-full bg-gradient-to-r from-amber-400 to-orange-400 px-3.5 py-1.5 text-xs font-extrabold text-[#3b2613] shadow-sm"
                >
                  ✨ Magic Fill
                </button>
                <button
                  type="button"
                  onClick={clearCurrentDiagram}
                  className="rounded-full border-2 border-burgundy/40 bg-pink-card px-3.5 py-1.5 text-xs font-extrabold text-burgundy"
                >
                  Clear
                </button>
                <button
                  type="button"
                  onClick={saveSvgAsPng}
                  className="cb-btn-orange rounded-full px-4 py-1.5 text-xs font-extrabold"
                >
                  ⬇ Save PNG
                </button>
              </div>
            </div>
          </div>

          {/* 108-Diagram Library Browser */}
          <div className="cb-card flex flex-col gap-3 border-2 border-beige bg-white p-4 shadow-md">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-base font-extrabold text-ink">
                📚 Diagram Library ({filteredDiagrams.length} / {PAINT_DIAGRAMS.length})
              </h3>
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search cat, mandala, rocket..."
                className="w-full rounded-full border-2 border-beige bg-cream/60 px-3 py-1.5 text-xs font-bold text-ink outline-none focus:border-burgundy sm:w-52"
              />
            </div>

            {/* Difficulty Filter Pills */}
            <div className="flex flex-wrap gap-1.5">
              {(["All", ...PAINT_DIFFICULTIES] as const).map((diff) => {
                const count = diff === "All" ? PAINT_DIAGRAMS.length : countsByDifficulty[diff];
                const active = difficultyFilter === diff;
                return (
                  <button
                    key={diff}
                    type="button"
                    onClick={() => setDifficultyFilter(diff)}
                    className={`rounded-full border px-3 py-1 text-xs font-extrabold transition ${
                      active
                        ? "border-burgundy bg-burgundy text-white shadow-sm"
                        : "border-ink/15 bg-cream text-ink hover:border-burgundy"
                    }`}
                  >
                    {diff === "Easy" ? "🌱 " : diff === "Medium" ? "🌟 " : diff === "Hard" ? "👑 " : "✨ "}
                    {diff} ({count})
                  </button>
                );
              })}
            </div>

            {/* Category Filter Pills */}
            <div className="flex flex-wrap gap-1.5">
              {(["All", ...PAINT_CATEGORIES] as const).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategoryFilter(cat)}
                  className={`rounded-full px-2.5 py-1 text-[11px] font-bold transition ${
                    categoryFilter === cat
                      ? "bg-[#5a3b22] text-white"
                      : "bg-beige/70 text-ink/80 hover:bg-beige"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* Scrollable Thumbnail Grid */}
            <div className="grid max-h-[460px] grid-cols-2 gap-2.5 overflow-y-auto pr-1 sm:grid-cols-3">
              {filteredDiagrams.map((d) => {
                const active = d.id === activeDiagram.id;
                return (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => {
                      setSelectedId(d.id);
                      if (soundOn) playTone(440, 0.06, "sine", 0.04);
                    }}
                    className={`group flex flex-col items-center gap-1 rounded-2xl border-2 p-2 text-left transition ${
                      active
                        ? "border-burgundy bg-amber-50 shadow-md ring-2 ring-gold"
                        : "border-beige bg-white hover:border-burgundy/50 hover:bg-cream/50"
                    }`}
                  >
                    <svg viewBox="0 0 420 300" className="h-20 w-full rounded-xl bg-white shadow-inner">
                      {d.shapes.map((s) => renderShape(s, getFill(d.id, s.id, s.defaultFill), undefined, true))}
                    </svg>
                    <div className="w-full">
                      <div className="truncate text-[11px] font-extrabold text-ink">
                        {d.emoji} {d.name}
                      </div>
                      <div className="mt-0.5 flex items-center justify-between text-[10px] font-bold">
                        <span className={`rounded-full border px-1.5 ${DIFF_BADGE[d.difficulty]}`}>
                          {d.difficulty}
                        </span>
                        <span className="truncate text-ink/50">{d.category}</span>
                      </div>
                    </div>
                  </button>
                );
              })}
              {filteredDiagrams.length === 0 && (
                <div className="col-span-full rounded-2xl bg-cream p-6 text-center text-xs font-bold text-ink/60">
                  No diagrams match your search. Try clearing filters!
                </div>
              )}
            </div>
          </div>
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
                      ? "border-[#5a3b22] bg-[#5a3b22] text-white"
                      : "border-ink/20 bg-cream text-ink"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2 text-xs font-bold text-ink">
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
                className="rounded-full border-2 border-ink/25 bg-beige px-3.5 py-1 text-xs font-extrabold text-ink"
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
