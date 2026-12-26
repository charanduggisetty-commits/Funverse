"use client";

import React, { useEffect, useRef, useState } from "react";
import { useApp } from "@/components/AppContext";
import { playHappyChime, playPopSound, playTone } from "@/lib/audio";

export type CrazyGameId =
  | "starBlaster"
  | "happyFishing"
  | "blockCraft"
  | "whackMole"
  | "fruitCatch"
  | "targetPop"
  | "skyFlappy"
  | "snakeMunch"
  | "brickBreaker"
  | "dinoJump"
  | "spaceDodge"
  | "racingLanes"
  | "candyDrop"
  | "simonLights"
  | "coinCollector"
  | "wordScramble"
  | "fastMathPop"
  | "oddOneOut"
  | "balloonArcher"
  | "cloudHop"
  | "drumBeatPad"
  | "paintSplatter";

interface CrazyGameDef {
  id: CrazyGameId;
  name: string;
  emoji: string;
  category: "Action" | "Fishing & Craft" | "Brain" | "Music" | "Calm";
  desc: string;
  instructions: string;
  accent: string;
}

export const CRAZY_GAMES: CrazyGameDef[] = [
  { id: "starBlaster", name: "Star Blaster", emoji: "🚀", category: "Action", desc: "Pop bright space stars for mega points!", instructions: "Tap or click the glowing stars and comets before they zoom away.", accent: "from-[#F3F4F6] to-white border-[#9E2A3B]/40" },
  { id: "happyFishing", name: "Happy Fishing", emoji: "🎣", category: "Fishing & Craft", desc: "Catch colourful fish & golden stars!", instructions: "Tap any swimming fish or star in the pond to reel it in!", accent: "from-sky-card to-white border-sky-border/50" },
  { id: "blockCraft", name: "Block Craft", emoji: "🧱", category: "Fishing & Craft", desc: "Build your own block world!", instructions: "Pick a block (Grass, Wood, Stone, Water, Gold) and tap squares to build.", accent: "from-sage-soft to-white border-sage" },
  { id: "whackMole", name: "Whack-a-Mole", emoji: "🐹", category: "Action", desc: "Tap happy garden moles fast!", instructions: "Tap the smiling mole whenever it pops up from a burrow.", accent: "from-butter/60 to-white border-brown/50" },
  { id: "fruitCatch", name: "Fruit Catch", emoji: "🍎", category: "Action", desc: "Catch falling sweet fruits!", instructions: "Move the basket left or right to catch falling fruits.", accent: "from-ivory to-beige border-brown/40" },
  { id: "targetPop", name: "Target Pop", emoji: "🎯", category: "Action", desc: "Tap rings for bullseye stars!", instructions: "Click the centre of the moving target to score big.", accent: "from-[#F3F4F6] to-white border-[#9E2A3B]/40" },
  { id: "skyFlappy", name: "Sky Bird Hop", emoji: "🐦", category: "Action", desc: "Flap past soft white clouds!", instructions: "Tap Flap to help the bird fly between cloud gaps.", accent: "from-sky-card to-white border-sky-border/40" },
  { id: "snakeMunch", name: "Berry Snake", emoji: "🐍", category: "Action", desc: "Eat berries & grow your snake!", instructions: "Use the arrow buttons or keyboard arrows to collect berries.", accent: "from-sage-soft to-white border-sage" },
  { id: "brickBreaker", name: "Rainbow Bricks", emoji: "🧱", category: "Action", desc: "Bounce ball to pop bright bricks!", instructions: "Slide the paddle left or right to keep the ball bouncing.", accent: "from-butter/60 to-white border-brown/40" },
  { id: "dinoJump", name: "Dino Jump", emoji: "🦕", category: "Action", desc: "Jump cute Dino over cacti!", instructions: "Tap Jump whenever a little cactus rolls toward Dino.", accent: "from-sage-soft to-white border-sage" },
  { id: "spaceDodge", name: "Comet Dodge", emoji: "🛸", category: "Action", desc: "Slide rocket & grab stars!", instructions: "Tap Left or Right to dodge slow rocks and catch gold stars.", accent: "from-pearl to-soft-grey border-charcoal/30" },
  { id: "racingLanes", name: "Happy Car Race", emoji: "🏎️", category: "Action", desc: "Switch lanes & grab coins!", instructions: "Move your red car between 3 lanes to grab coins and dodge cones.", accent: "from-[#F3F4F6] to-white border-[#9E2A3B]/40" },
  { id: "candyDrop", name: "Candy Drop", emoji: "🍬", category: "Brain", desc: "Tap matching sweet candies!", instructions: "Tap any candy to pop it and score sweet combos.", accent: "from-butter/50 to-white border-brown/40" },
  { id: "simonLights", name: "Simon Lights", emoji: "💡", category: "Brain", desc: "Repeat the glowing pattern!", instructions: "Watch the colours flash, then tap them in the same order.", accent: "from-ivory to-beige border-brown/40" },
  { id: "coinCollector", name: "Coin Rush", emoji: "🪙", category: "Action", desc: "Grab shiny gold coins & gems!", instructions: "Tap the coins and gems popping around the board!", accent: "from-butter/70 to-white border-brown/50" },
  { id: "wordScramble", name: "Word Scramble", emoji: "🔤", category: "Brain", desc: "Fix jumbled simple words!", instructions: "Read the mixed-up letters and tap the right word.", accent: "from-ivory to-beige border-brown/40" },
  { id: "fastMathPop", name: "Fast Math Pop", emoji: "➕", category: "Brain", desc: "Pop the right sum bubble!", instructions: "Solve the easy sum and tap the matching bubble.", accent: "from-sage-soft to-white border-sage" },
  { id: "oddOneOut", name: "Odd One Out", emoji: "🔎", category: "Brain", desc: "Spot the different picture!", instructions: "Find the one picture that looks different from the rest.", accent: "from-pearl to-soft-grey border-charcoal/25" },
  { id: "balloonArcher", name: "Balloon Pop Shot", emoji: "🎈", category: "Action", desc: "Pop drifting sky balloons!", instructions: "Tap any balloon to make it pop with a happy sound!", accent: "from-[#F3F4F6] to-white border-[#9E2A3B]/35" },
  { id: "cloudHop", name: "Cloud Hop", emoji: "☁️", category: "Calm", desc: "Hop onto soft golden clouds!", instructions: "Tap the lit cloud to hop higher and collect sky stars.", accent: "from-sky-card to-white border-sky-border/40" },
  { id: "drumBeatPad", name: "Drum Beat Pad", emoji: "🥁", category: "Music", desc: "Tap fun drum pads & groove!", instructions: "Tap any pad to play kick, snare, clap, bell, tom, or chime.", accent: "from-butter/60 to-white border-brown/40" },
  { id: "paintSplatter", name: "Paint Splatter", emoji: "💥", category: "Calm", desc: "Splash bright paint drops!", instructions: "Tap anywhere on the canvas to splash happy rainbow colours!", accent: "from-sage-soft to-white border-sage" },
];

export function CrazyGameView({ id, resetKey }: { id: CrazyGameId; resetKey: number }) {
  switch (id) {
    case "starBlaster": return <PopTargetArena key={resetKey} bg="from-[#242836] to-[#3B304F]" targets={["⭐", "🌟", "☄️", "🛸"]} label="Stars Blasted" speedMs={820} />;
    case "happyFishing": return <HappyFishingGame key={resetKey} />;
    case "blockCraft": return <BlockCraftGame key={resetKey} />;
    case "whackMole": return <WhackMoleGame key={resetKey} />;
    case "fruitCatch": return <CatchOrDodgeGame key={resetKey} mode="catch" items={["🍎", "🥭", "🍊", "🍓", "🍌"]} player="🧺" bg="from-sky-card to-sage-soft" />;
    case "targetPop": return <PopTargetArena key={resetKey} bg="from-[#FAF9F6] to-[#E8DCC8]" targets={["🎯", "⭕", "🏆", "⭐"]} label="Bullseyes" speedMs={900} />;
    case "skyFlappy": return <SkyFlappyGame key={resetKey} />;
    case "snakeMunch": return <BerrySnakeGame key={resetKey} />;
    case "brickBreaker": return <BrickBreakerGame key={resetKey} />;
    case "dinoJump": return <DinoJumpGame key={resetKey} />;
    case "spaceDodge": return <CatchOrDodgeGame key={resetKey} mode="dodge" items={["🪨", "☄️"]} bonus="⭐" player="🚀" bg="from-[#222533] to-[#3A2F4A]" />;
    case "racingLanes": return <RacingLanesGame key={resetKey} />;
    case "candyDrop": return <PopTargetArena key={resetKey} bg="from-butter/40 to-ivory" targets={["🍬", "🍭", "🧁", "🍩"]} label="Candies Popped" speedMs={950} />;
    case "simonLights": return <SimonLightsGame key={resetKey} />;
    case "coinCollector": return <PopTargetArena key={resetKey} bg="from-[#E8DCC8] to-white" targets={["🪙", "💎", "👑", "⭐"]} label="Coins Grabbed" speedMs={780} />;
    case "wordScramble": return <WordScrambleGame key={resetKey} />;
    case "fastMathPop": return <FastMathPopGame key={resetKey} />;
    case "oddOneOut": return <OddOneOutGame key={resetKey} />;
    case "balloonArcher": return <PopTargetArena key={resetKey} bg="from-sky-card to-white" targets={["🎈", "🔴", "🟡", "🟢"]} label="Balloons Popped" speedMs={920} />;
    case "cloudHop": return <CloudHopGame key={resetKey} />;
    case "drumBeatPad": return <DrumBeatPadGame key={resetKey} />;
    case "paintSplatter": return <PaintSplatterGame key={resetKey} />;
  }
}

/* 1. Shared fast-action target arena (Star Blaster, Target Pop, Candy Drop, Coin Rush, Balloon Pop) */
function PopTargetArena({ bg, targets, label, speedMs }: { bg: string; targets: string[]; label: string; speedMs: number }) {
  const { soundOn, awardStars } = useApp();
  const [score, setScore] = useState(0);
  const [items, setItems] = useState<Array<{ id: number; x: number; y: number; icon: string }>>([]);

  useEffect(() => {
    const id = setInterval(() => {
      setItems((prev) => {
        const next = prev.slice(-7);
        next.push({
          id: Date.now() + Math.random(),
          x: 8 + Math.random() * 80,
          y: 12 + Math.random() * 72,
          icon: targets[Math.floor(Math.random() * targets.length)],
        });
        return next;
      });
    }, speedMs);
    return () => clearInterval(id);
  }, [speedMs, targets]);

  const hit = (itemId: number) => {
    setItems((prev) => prev.filter((it) => it.id !== itemId));
    setScore((s) => {
      const next = s + 1;
      if (next % 10 === 0) awardStars(1);
      return next;
    });
    if (soundOn) playPopSound();
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between text-sm font-extrabold text-charcoal">
        <span>{label}: {score}</span>
        <span className="rounded-full bg-butter px-3 py-0.5 text-xs">Every 10 = +1 ★</span>
      </div>
      <div className={`relative h-80 w-full overflow-hidden rounded-3xl border-4 border-brown/30 bg-gradient-to-br ${bg} shadow-inner select-none`}>
        {items.map((it) => (
          <button
            key={it.id}
            type="button"
            onClick={() => hit(it.id)}
            style={{ left: `${it.x}%`, top: `${it.y}%` }}
            className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/15 p-2 text-4xl transition hover:scale-125 active:scale-90"
          >
            {it.icon}
          </button>
        ))}
        {items.length === 0 && (
          <div className="flex h-full items-center justify-center text-sm font-bold text-charcoal/70">
            Get ready — tap fast!
          </div>
        )}
      </div>
    </div>
  );
}

/* 2. Happy Fishing */
function HappyFishingGame() {
  const { soundOn, awardStars } = useApp();
  const [caught, setCaught] = useState(0);
  const [fishes, setFishes] = useState<Array<{ id: number; x: number; y: number; icon: string; pts: number; dir: 1 | -1 }>>([
    { id: 1, x: 15, y: 30, icon: "🐠", pts: 1, dir: 1 },
    { id: 2, x: 75, y: 55, icon: "🐟", pts: 1, dir: -1 },
    { id: 3, x: 40, y: 74, icon: "🐡", pts: 2, dir: 1 },
    { id: 4, x: 60, y: 20, icon: "⭐", pts: 3, dir: -1 },
  ]);

  useEffect(() => {
    const t = setInterval(() => {
      setFishes((prev) =>
        prev.map((f) => {
          let nx = f.x + f.dir * 2.5;
          let nd = f.dir;
          if (nx > 92) nd = -1;
          if (nx < 8) nd = 1;
          return { ...f, x: nx, dir: nd };
        })
      );
    }, 100);
    return () => clearInterval(t);
  }, []);

  const reel = (id: number, pts: number) => {
    if (soundOn) playHappyChime();
    setCaught((c) => {
      const next = c + pts;
      if (Math.floor(next / 10) > Math.floor(c / 10)) awardStars(1);
      return next;
    });
    const pool = [
      { icon: "🐠", pts: 1 },
      { icon: "🐟", pts: 1 },
      { icon: "🐡", pts: 2 },
      { icon: "🐙", pts: 2 },
      { icon: "⭐", pts: 3 },
    ];
    const pick = pool[Math.floor(Math.random() * pool.length)];
    setFishes((prev) =>
      prev.map((f) =>
        f.id === id
          ? { ...f, x: Math.random() > 0.5 ? 10 : 88, y: 18 + Math.random() * 68, icon: pick.icon, pts: pick.pts }
          : f
      )
    );
  };

  return (
    <div className="space-y-3">
      <div className="flex justify-between text-sm font-extrabold text-charcoal">
        <span>Fish Score: {caught}</span>
        <span className="text-xs text-sage">Tap swimming fish &amp; golden stars!</span>
      </div>
      <div className="relative h-80 overflow-hidden rounded-3xl border-4 border-sky-border bg-gradient-to-b from-[#9ED7F5] via-[#4EA7D9] to-[#266D9C] select-none">
        <div className="absolute left-1/2 top-0 h-16 w-1 -translate-x-1/2 bg-white/70" />
        <span className="absolute left-1/2 top-14 -translate-x-1/2 text-2xl">🪝</span>
        {fishes.map((f) => (
          <button
            key={f.id}
            type="button"
            onClick={() => reel(f.id, f.pts)}
            style={{ left: `${f.x}%`, top: `${f.y}%`, transform: `translate(-50%, -50%) scaleX(${f.dir})` }}
            className="absolute text-4xl transition hover:scale-125"
          >
            {f.icon}
          </button>
        ))}
      </div>
    </div>
  );
}

/* 3. Block Craft (Minecraft-inspired peaceful builder) */
const BLOCKS = [
  { id: "grass", label: "Grass", color: "#5FA04E", icon: "🟩" },
  { id: "wood", label: "Wood", color: "#8E5D38", icon: "🟫" },
  { id: "stone", label: "Stone", color: "#8B919A", icon: "🪨" },
  { id: "water", label: "Water", color: "#4BA3E3", icon: "💧" },
  { id: "brick", label: "Brick", color: "#B84A39", icon: "🧱" },
  { id: "gold", label: "Gold", color: "#F2B93B", icon: "🟨" },
  { id: "flower", label: "Flower", color: "#F7A1C4", icon: "🌸" },
  { id: "sky", label: "Erase", color: "#CBEBFF", icon: "⬜" },
];

function BlockCraftGame() {
  const { soundOn, awardStars } = useApp();
  const cols = 10;
  const rows = 7;
  const [brush, setBrush] = useState(BLOCKS[0]);
  const [placed, setPlaced] = useState(0);
  const [grid, setGrid] = useState<string[]>(() =>
    Array.from({ length: cols * rows }, (_, i) => (i >= cols * (rows - 1) ? "grass" : "sky"))
  );

  const paint = (idx: number) => {
    setGrid((prev) => {
      const next = [...prev];
      next[idx] = brush.id;
      return next;
    });
    setPlaced((p) => {
      const next = p + 1;
      if (next === 15) awardStars(1);
      return next;
    });
    if (soundOn) playTone(brush.id === "sky" ? 260 : 420 + (idx % 7) * 40, 0.06, "triangle", 0.06);
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-1.5">
        {BLOCKS.map((b) => (
          <button
            key={b.id}
            type="button"
            onClick={() => setBrush(b)}
            className={`rounded-full border-2 px-3 py-1 text-xs font-extrabold transition ${
              brush.id === b.id ? "border-charcoal bg-butter text-charcoal scale-105" : "border-brown/25 bg-white text-charcoal"
            }`}
          >
            {b.icon} {b.label}
          </button>
        ))}
      </div>
      <div className="grid gap-1 rounded-2xl border-4 border-brown/40 bg-[#9DD2F8] p-2" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
        {grid.map((cell, i) => {
          const def = BLOCKS.find((b) => b.id === cell) ?? BLOCKS[7];
          return (
            <button
              key={i}
              type="button"
              onClick={() => paint(i)}
              style={{ backgroundColor: def.color }}
              className="aspect-square rounded-md border border-white/40 text-sm transition hover:brightness-110 active:scale-95"
              aria-label={`Block ${i + 1}`}
            >
              {cell === "flower" ? "🌸" : cell === "gold" ? "✨" : cell === "water" ? "≈" : ""}
            </button>
          );
        })}
      </div>
      <p className="text-xs font-bold text-ink/70">Blocks placed: {placed} — build a house, garden, or castle!</p>
    </div>
  );
}

/* 4. Whack-a-Mole */
function WhackMoleGame() {
  const { soundOn, awardStars } = useApp();
  const [moleIdx, setMoleIdx] = useState<number>(4);
  const [score, setScore] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setMoleIdx(Math.floor(Math.random() * 9));
    }, 900);
    return () => clearInterval(id);
  }, []);

  const tap = (i: number) => {
    if (i === moleIdx) {
      if (soundOn) playPopSound();
      setScore((s) => {
        const next = s + 1;
        if (next % 8 === 0) awardStars(1);
        return next;
      });
      setMoleIdx(Math.floor(Math.random() * 9));
    }
  };

  return (
    <div className="space-y-3">
      <div className="text-sm font-extrabold text-charcoal">Moles Tapped: {score}</div>
      <div className="mx-auto grid max-w-sm grid-cols-3 gap-3 rounded-3xl border-4 border-sage bg-sage-soft p-4">
        {Array.from({ length: 9 }).map((_, i) => (
          <button
            key={i}
            type="button"
            onClick={() => tap(i)}
            className="flex h-20 items-center justify-center rounded-2xl border-2 border-brown/40 bg-[#6B4F3A] text-4xl shadow-inner transition active:scale-95"
          >
            {moleIdx === i ? "🐹" : "🕳️"}
          </button>
        ))}
      </div>
    </div>
  );
}

/* 5 & 11. Catch Fruit / Space Dodge */
function CatchOrDodgeGame({ mode, items, bonus, player, bg }: { mode: "catch" | "dodge"; items: string[]; bonus?: string; player: string; bg: string }) {
  const { soundOn, awardStars } = useApp();
  const [lane, setLane] = useState(2); // 0..4
  const [score, setScore] = useState(0);
  const [drops, setDrops] = useState<Array<{ id: number; lane: number; y: number; icon: string; isBonus?: boolean }>>([]);

  useEffect(() => {
    const spawn = setInterval(() => {
      const isBonus = mode === "dodge" && Boolean(bonus) && Math.random() > 0.45;
      setDrops((prev) => [
        ...prev.slice(-6),
        {
          id: Date.now() + Math.random(),
          lane: Math.floor(Math.random() * 5),
          y: 0,
          icon: isBonus && bonus ? bonus : items[Math.floor(Math.random() * items.length)],
          isBonus,
        },
      ]);
    }, 900);
    return () => clearInterval(spawn);
  }, [mode, items, bonus]);

  useEffect(() => {
    const tick = setInterval(() => {
      setDrops((prev) => {
        const next: typeof prev = [];
        for (const d of prev) {
          const ny = d.y + 9;
          if (ny >= 80 && ny <= 98 && d.lane === lane) {
            if (mode === "catch" || d.isBonus) {
              setScore((s) => {
                const ns = s + 1;
                if (ns % 8 === 0) awardStars(1);
                return ns;
              });
              if (soundOn) playHappyChime();
            } else if (soundOn) {
              playTone(220, 0.12, "sine", 0.06);
            }
            continue;
          }
          if (ny < 102) next.push({ ...d, y: ny });
        }
        return next;
      });
    }, 120);
    return () => clearInterval(tick);
  }, [lane, mode, soundOn, awardStars]);

  return (
    <div className="space-y-3">
      <div className="text-sm font-extrabold text-charcoal">Score: {score}</div>
      <div className={`relative h-72 overflow-hidden rounded-3xl border-4 border-brown/30 bg-gradient-to-b ${bg}`}>
        {drops.map((d) => (
          <span
            key={d.id}
            style={{ left: `${d.lane * 20 + 10}%`, top: `${d.y}%` }}
            className="absolute -translate-x-1/2 -translate-y-1/2 text-3xl"
          >
            {d.icon}
          </span>
        ))}
        <span
          style={{ left: `${lane * 20 + 10}%` }}
          className="absolute bottom-3 -translate-x-1/2 text-4xl transition-all duration-100"
        >
          {player}
        </span>
      </div>
      <div className="flex justify-center gap-4">
        <button type="button" onClick={() => setLane((l) => Math.max(0, l - 1))} className="cb-btn-orange rounded-full px-6 py-2.5 text-lg font-extrabold">← Left</button>
        <button type="button" onClick={() => setLane((l) => Math.min(4, l + 1))} className="cb-btn-yellow rounded-full px-6 py-2.5 text-lg font-extrabold">Right →</button>
      </div>
    </div>
  );
}

/* 7. Sky Bird Hop */
function SkyFlappyGame() {
  const { soundOn, awardStars } = useApp();
  const [y, setY] = useState(45);
  const [gateX, setGateX] = useState(95);
  const [gapY, setGapY] = useState(45);
  const [score, setScore] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setY((py) => Math.min(88, py + 3.2));
      setGateX((gx) => {
        if (gx < 5) {
          setGapY(25 + Math.random() * 45);
          setScore((s) => {
            const ns = s + 1;
            if (ns % 5 === 0) awardStars(1);
            return ns;
          });
          if (soundOn) playHappyChime();
          return 100;
        }
        return gx - 3.5;
      });
    }, 90);
    return () => clearInterval(id);
  }, [soundOn, awardStars]);

  const flap = () => {
    setY((py) => Math.max(6, py - 15));
    if (soundOn) playTone(520, 0.06, "sine", 0.06);
  };

  return (
    <div className="space-y-3">
      <div className="text-sm font-extrabold text-charcoal">Clouds Passed: {score}</div>
      <div onClick={flap} className="relative h-72 cursor-pointer overflow-hidden rounded-3xl border-4 border-sky-border bg-gradient-to-b from-[#9ED7F5] to-[#E9F7FF]">
        <div className="absolute w-12 rounded-xl bg-white/95 shadow" style={{ left: `${gateX}%`, top: 0, height: `${gapY - 16}%` }} />
        <div className="absolute w-12 rounded-xl bg-white/95 shadow" style={{ left: `${gateX}%`, top: `${gapY + 16}%`, bottom: 0 }} />
        <span className="absolute left-[22%] -translate-y-1/2 text-4xl transition-all duration-75" style={{ top: `${y}%` }}>🐦</span>
      </div>
      <div className="text-center">
        <button type="button" onClick={flap} className="cb-btn-orange rounded-full px-8 py-2.5 text-base font-extrabold">Tap to Flap! ↑</button>
      </div>
    </div>
  );
}

/* 8. Berry Snake */
function BerrySnakeGame() {
  const { soundOn, awardStars } = useApp();
  const size = 9;
  const [dir, setDir] = useState<[number, number]>([1, 0]);
  const [snake, setSnake] = useState<Array<[number, number]>>([[4, 4], [3, 4]]);
  const [berry, setBerry] = useState<[number, number]>([7, 4]);
  const [score, setScore] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setSnake((prev) => {
        const [hx, hy] = prev[0];
        const nx = (hx + dir[0] + size) % size;
        const ny = (hy + dir[1] + size) % size;
        const ate = nx === berry[0] && ny === berry[1];
        const next: Array<[number, number]> = [[nx, ny], ...prev];
        if (ate) {
          setScore((s) => {
            const ns = s + 1;
            if (ns % 5 === 0) awardStars(1);
            return ns;
          });
          setBerry([Math.floor(Math.random() * size), Math.floor(Math.random() * size)]);
          if (soundOn) playHappyChime();
        } else {
          next.pop();
        }
        return next;
      });
    }, 260);
    return () => clearInterval(id);
  }, [dir, berry, soundOn, awardStars]);

  return (
    <div className="space-y-3 text-center">
      <div className="text-sm font-extrabold text-charcoal">Berries Eaten: {score}</div>
      <div className="mx-auto grid max-w-xs gap-1 rounded-2xl border-4 border-sage bg-sage-soft p-2" style={{ gridTemplateColumns: `repeat(${size}, minmax(0, 1fr))` }}>
        {Array.from({ length: size * size }).map((_, i) => {
          const x = i % size;
          const y = Math.floor(i / size);
          const isHead = snake[0][0] === x && snake[0][1] === y;
          const isBody = snake.some(([sx, sy]) => sx === x && sy === y);
          const isBerry = berry[0] === x && berry[1] === y;
          return (
            <div key={i} className={`flex aspect-square items-center justify-center rounded-md text-xs ${isHead ? "bg-[#3A6B35]" : isBody ? "bg-sage" : "bg-white/75"}`}>
              {isHead ? "👀" : isBerry ? "🍓" : ""}
            </div>
          );
        })}
      </div>
      <div className="flex justify-center gap-2">
        <button type="button" onClick={() => setDir([0, -1])} className="cb-btn-yellow rounded-full px-4 py-1.5 font-extrabold">↑</button>
        <button type="button" onClick={() => setDir([-1, 0])} className="cb-btn-yellow rounded-full px-4 py-1.5 font-extrabold">←</button>
        <button type="button" onClick={() => setDir([0, 1])} className="cb-btn-yellow rounded-full px-4 py-1.5 font-extrabold">↓</button>
        <button type="button" onClick={() => setDir([1, 0])} className="cb-btn-yellow rounded-full px-4 py-1.5 font-extrabold">→</button>
      </div>
    </div>
  );
}

/* 9. Rainbow Bricks */
function BrickBreakerGame() {
  const { soundOn, awardStars } = useApp();
  const [bricks, setBricks] = useState<boolean[]>(Array(12).fill(true));
  const [paddleX, setPaddleX] = useState(50);
  const [ball, setBall] = useState({ x: 50, y: 65, dx: 2.2, dy: -2.6 });

  useEffect(() => {
    const id = setInterval(() => {
      setBall((b) => {
        let nx = b.x + b.dx;
        let ny = b.y + b.dy;
        let dx = b.dx;
        let dy = b.dy;
        if (nx < 5 || nx > 95) dx = -dx;
        if (ny < 6) dy = -dy;
        if (ny > 84 && Math.abs(nx - paddleX) < 16 && dy > 0) {
          dy = -Math.abs(dy);
          if (soundOn) playTone(380, 0.05, "sine", 0.05);
        }
        if (ny > 96) {
          ny = 65;
          dy = -2.6;
        }
        if (ny < 30) {
          const col = Math.min(5, Math.max(0, Math.floor((nx / 100) * 6)));
          const row = ny < 18 ? 0 : 1;
          const idx = row * 6 + col;
          setBricks((prev) => {
            if (!prev[idx]) return prev;
            const copy = [...prev];
            copy[idx] = false;
            if (soundOn) playPopSound();
            if (copy.every((c) => !c)) {
              awardStars(2);
              return Array(12).fill(true);
            }
            return copy;
          });
          dy = Math.abs(dy);
        }
        return { x: nx, y: ny, dx, dy };
      });
    }, 45);
    return () => clearInterval(id);
  }, [paddleX, soundOn, awardStars]);

  const colors = ["#E8735A", "#F2B93B", "#4F8A5B", "#4BA3E3", "#9E2A3B", "#8E5D38"];
  return (
    <div className="space-y-3">
      <div className="relative h-72 overflow-hidden rounded-3xl border-4 border-charcoal/25 bg-[#2A2D38]">
        <div className="absolute left-3 right-3 top-3 grid grid-cols-6 gap-1.5">
          {bricks.map((alive, i) => (
            <div key={i} className="h-6 rounded-md transition" style={{ backgroundColor: alive ? colors[i % 6] : "transparent" }} />
          ))}
        </div>
        <span className="absolute h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full bg-butter shadow" style={{ left: `${ball.x}%`, top: `${ball.y}%` }} />
        <div className="absolute bottom-4 h-3 w-24 -translate-x-1/2 rounded-full bg-white" style={{ left: `${paddleX}%` }} />
      </div>
      <div className="flex justify-center gap-4">
        <button type="button" onClick={() => setPaddleX((p) => Math.max(15, p - 12))} className="cb-btn-orange rounded-full px-6 py-2 font-extrabold">← Left</button>
        <button type="button" onClick={() => setPaddleX((p) => Math.min(85, p + 12))} className="cb-btn-yellow rounded-full px-6 py-2 font-extrabold">Right →</button>
      </div>
    </div>
  );
}

/* 10. Dino Jump */
function DinoJumpGame() {
  const { soundOn, awardStars } = useApp();
  const [jumping, setJumping] = useState(false);
  const [cactusX, setCactusX] = useState(96);
  const [score, setScore] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setCactusX((x) => {
        if (x < 4) {
          setScore((s) => {
            const ns = s + 1;
            if (ns % 5 === 0) awardStars(1);
            return ns;
          });
          if (soundOn) playHappyChime();
          return 100;
        }
        return x - 4;
      });
    }, 80);
    return () => clearInterval(id);
  }, [soundOn, awardStars]);

  const jump = () => {
    if (jumping) return;
    setJumping(true);
    if (soundOn) playTone(480, 0.09, "triangle", 0.06);
    setTimeout(() => setJumping(false), 520);
  };

  return (
    <div className="space-y-3">
      <div className="text-sm font-extrabold text-charcoal">Jumps Cleared: {score}</div>
      <div onClick={jump} className="relative h-56 cursor-pointer overflow-hidden rounded-3xl border-4 border-sage bg-gradient-to-b from-ivory to-butter/40">
        <div className="absolute bottom-0 left-0 right-0 h-8 bg-sage" />
        <span className={`absolute left-[18%] text-5xl transition-all duration-200 ${jumping ? "bottom-28" : "bottom-7"}`}>🦕</span>
        <span className="absolute bottom-7 text-4xl" style={{ left: `${cactusX}%` }}>🌵</span>
      </div>
      <div className="text-center">
        <button type="button" onClick={jump} className="cb-btn-olive rounded-full px-8 py-2.5 text-base font-extrabold">Jump! ↑</button>
      </div>
    </div>
  );
}

/* 12. Happy Car Race */
function RacingLanesGame() {
  const { soundOn, awardStars } = useApp();
  const [lane, setLane] = useState(1);
  const [coins, setCoins] = useState(0);
  const [items, setItems] = useState<Array<{ id: number; lane: number; y: number; isCoin: boolean }>>([]);

  useEffect(() => {
    const s = setInterval(() => {
      setItems((prev) => [...prev.slice(-5), { id: Date.now(), lane: Math.floor(Math.random() * 3), y: 0, isCoin: Math.random() > 0.35 }]);
    }, 850);
    return () => clearInterval(s);
  }, []);

  useEffect(() => {
    const t = setInterval(() => {
      setItems((prev) => {
        const next: typeof prev = [];
        for (const it of prev) {
          const ny = it.y + 10;
          if (ny >= 76 && ny <= 94 && it.lane === lane) {
            if (it.isCoin) {
              setCoins((c) => {
                const nc = c + 1;
                if (nc % 8 === 0) awardStars(1);
                return nc;
              });
              if (soundOn) playHappyChime();
            }
            continue;
          }
          if (ny < 102) next.push({ ...it, y: ny });
        }
        return next;
      });
    }, 110);
    return () => clearInterval(t);
  }, [lane, soundOn, awardStars]);

  return (
    <div className="space-y-3">
      <div className="text-sm font-extrabold text-charcoal">Coins Collected: {coins}</div>
      <div className="relative mx-auto h-72 max-w-sm overflow-hidden rounded-3xl border-4 border-charcoal bg-[#4A4E59]">
        <div className="absolute inset-y-0 left-1/3 w-1 border-r-2 border-dashed border-white/50" />
        <div className="absolute inset-y-0 left-2/3 w-1 border-r-2 border-dashed border-white/50" />
        {items.map((it) => (
          <span key={it.id} className="absolute -translate-x-1/2 -translate-y-1/2 text-3xl" style={{ left: `${it.lane * 33.3 + 16.6}%`, top: `${it.y}%` }}>
            {it.isCoin ? "🪙" : "🚧"}
          </span>
        ))}
        <span className="absolute bottom-4 -translate-x-1/2 text-4xl transition-all duration-100" style={{ left: `${lane * 33.3 + 16.6}%` }}>🏎️</span>
      </div>
      <div className="flex justify-center gap-3">
        {[0, 1, 2].map((l) => (
          <button key={l} type="button" onClick={() => setLane(l)} className={`rounded-full px-5 py-2 text-sm font-extrabold ${lane === l ? "cb-btn-orange" : "border-2 border-charcoal/20 bg-white"}`}>
            Lane {l + 1}
          </button>
        ))}
      </div>
    </div>
  );
}

/* 14. Simon Lights */
function SimonLightsGame() {
  const { soundOn, awardStars } = useApp();
  const pads = [
    { color: "#9E2A3B", note: 329.6 },
    { color: "#F2B93B", note: 440 },
    { color: "#4F8A5B", note: 523.2 },
    { color: "#4BA3E3", note: 659.2 },
  ];
  const [seq, setSeq] = useState<number[]>([0, 2]);
  const [step, setStep] = useState(0);
  const [lit, setLit] = useState<number | null>(null);
  const [msg, setMsg] = useState("Tap Start to watch the lights!");

  const playSeq = (list: number[]) => {
    setMsg("Watch carefully...");
    list.forEach((p, idx) => {
      setTimeout(() => {
        setLit(p);
        if (soundOn) playTone(pads[p].note, 0.25, "triangle", 0.08);
        setTimeout(() => setLit(null), 280);
      }, idx * 520 + 250);
    });
    setTimeout(() => setMsg("Now tap the same colours!"), list.length * 520 + 300);
  };

  const tap = (p: number) => {
    if (soundOn) playTone(pads[p].note, 0.18, "triangle", 0.08);
    setLit(p);
    setTimeout(() => setLit(null), 160);
    if (p === seq[step]) {
      if (step + 1 >= seq.length) {
        awardStars(1);
        const next = [...seq, Math.floor(Math.random() * 4)];
        setSeq(next);
        setStep(0);
        setMsg(`Awesome! Round ${next.length - 1}!`);
        setTimeout(() => playSeq(next), 650);
      } else {
        setStep(step + 1);
      }
    } else {
      setMsg("Oops! Watch again and try!");
      setStep(0);
      setTimeout(() => playSeq(seq), 500);
    }
  };

  return (
    <div className="space-y-3 text-center">
      <p className="text-sm font-extrabold text-charcoal">{msg}</p>
      <div className="mx-auto grid max-w-xs grid-cols-2 gap-3">
        {pads.map((pad, i) => (
          <button
            key={i}
            type="button"
            onClick={() => tap(i)}
            style={{ backgroundColor: pad.color }}
            className={`h-28 rounded-3xl border-4 border-white shadow-md transition ${lit === i ? "scale-105 brightness-125 ring-4 ring-gold" : "opacity-80 hover:opacity-100"}`}
            aria-label={`Light pad ${i + 1}`}
          />
        ))}
      </div>
      <button type="button" onClick={() => playSeq(seq)} className="cb-btn-orange rounded-full px-6 py-2 text-sm font-extrabold">▶ Watch Pattern</button>
    </div>
  );
}

/* 16. Word Scramble */
const SCRAMBLE_WORDS = [
  { word: "MANGO", hint: "Sweet yellow summer fruit" },
  { word: "APPLE", hint: "Crunchy red fruit" },
  { word: "SMILE", hint: "A happy face" },
  { word: "MUSIC", hint: "Happy sounds and songs" },
  { word: "CLOUD", hint: "Floats in the blue sky" },
  { word: "STARS", hint: "Twinkle at night" },
];

function WordScrambleGame() {
  const { soundOn, awardStars } = useApp();
  const [idx, setIdx] = useState(0);
  const [guess, setGuess] = useState("");
  const [msg, setMsg] = useState("");
  const cur = SCRAMBLE_WORDS[idx % SCRAMBLE_WORDS.length];
  const jumbled = cur.word.split("").reverse().join(" ");

  const check = () => {
    if (guess.trim().toUpperCase() === cur.word) {
      if (soundOn) playHappyChime();
      awardStars(1);
      setMsg(`Yes! It is ${cur.word}! ⭐`);
      setGuess("");
      setTimeout(() => { setIdx((i) => i + 1); setMsg(""); }, 900);
    } else {
      setMsg("Try again! Look at the hint.");
    }
  };

  return (
    <div className="mx-auto max-w-sm space-y-3 rounded-3xl border-2 border-brown/30 bg-ivory p-5 text-center">
      <div className="text-xs font-bold text-charcoal/70">Hint: {cur.hint}</div>
      <div className="text-3xl font-extrabold tracking-widest text-[#9E2A3B]">{jumbled}</div>
      <input
        type="text"
        value={guess}
        onChange={(e) => setGuess(e.target.value)}
        placeholder="Type the word..."
        className="w-full rounded-full border-2 border-brown/30 bg-white px-4 py-2 text-center font-bold uppercase focus:outline-none"
      />
      <button type="button" onClick={check} className="cb-btn-olive rounded-full px-6 py-2 text-sm font-extrabold">Check Word</button>
      {msg && <p className="text-sm font-extrabold text-charcoal">{msg}</p>}
    </div>
  );
}

/* 17. Fast Math Pop */
function FastMathPopGame() {
  const { soundOn, awardStars } = useApp();
  const [q, setQ] = useState({ a: 4, b: 3, opts: [6, 7, 8, 9] });
  const [score, setScore] = useState(0);

  const nextQ = () => {
    const a = 2 + Math.floor(Math.random() * 12);
    const b = 1 + Math.floor(Math.random() * 10);
    const ans = a + b;
    const opts = [ans, ans + 1, Math.max(1, ans - 1), ans + 2].sort(() => Math.random() - 0.5);
    setQ({ a, b, opts });
  };

  const pick = (v: number) => {
    if (v === q.a + q.b) {
      if (soundOn) playHappyChime();
      setScore((s) => {
        const ns = s + 1;
        if (ns % 5 === 0) awardStars(1);
        return ns;
      });
      nextQ();
    } else if (soundOn) {
      playTone(250, 0.1, "sine", 0.06);
    }
  };

  return (
    <div className="mx-auto max-w-sm space-y-4 text-center">
      <div className="text-sm font-extrabold text-sage">Solved: {score}</div>
      <div className="rounded-3xl border-4 border-sage bg-sage-soft p-6 text-4xl font-extrabold text-charcoal">
        {q.a} + {q.b} = ?
      </div>
      <div className="grid grid-cols-2 gap-3">
        {q.opts.map((o, i) => (
          <button key={i} type="button" onClick={() => pick(o)} className="cb-btn-yellow rounded-2xl py-4 text-2xl font-extrabold">
            {o}
          </button>
        ))}
      </div>
    </div>
  );
}

/* 18. Odd One Out */
const ODD_SETS = [
  { common: "🍎", odd: "🍊" },
  { common: "🐶", odd: "🐱" },
  { common: "⭐", odd: "🌙" },
  { common: "🚗", odd: "🚲" },
  { common: "🌻", odd: "🌷" },
];

function OddOneOutGame() {
  const { soundOn, awardStars } = useApp();
  const [round, setRound] = useState(0);
  const [oddIdx, setOddIdx] = useState(3);
  const set = ODD_SETS[round % ODD_SETS.length];

  const tap = (i: number) => {
    if (i === oddIdx) {
      if (soundOn) playHappyChime();
      awardStars(1);
      setRound((r) => r + 1);
      setOddIdx(Math.floor(Math.random() * 9));
    }
  };

  return (
    <div className="space-y-3 text-center">
      <div className="text-sm font-extrabold text-charcoal">Round {round + 1} — Find the odd one!</div>
      <div className="mx-auto grid max-w-xs grid-cols-3 gap-3">
        {Array.from({ length: 9 }).map((_, i) => (
          <button key={i} type="button" onClick={() => tap(i)} className="flex h-20 items-center justify-center rounded-2xl border-2 border-brown/25 bg-white text-4xl shadow-sm transition hover:scale-105">
            {i === oddIdx ? set.odd : set.common}
          </button>
        ))}
      </div>
    </div>
  );
}

/* 20. Cloud Hop */
function CloudHopGame() {
  const { soundOn, awardStars } = useApp();
  const [lit, setLit] = useState(1);
  const [height, setHeight] = useState(0);

  const hop = (i: number) => {
    if (i === lit) {
      if (soundOn) playPopSound();
      setHeight((h) => {
        const nh = h + 1;
        if (nh % 6 === 0) awardStars(1);
        return nh;
      });
      setLit((prev) => (prev + 1 + Math.floor(Math.random() * 2)) % 3);
    }
  };

  return (
    <div className="space-y-3 text-center">
      <div className="text-sm font-extrabold text-charcoal">Sky Hops: {height} m</div>
      <div className="flex h-64 items-center justify-around rounded-3xl border-4 border-sky-border bg-gradient-to-b from-[#7DC4F2] to-white p-4">
        {[0, 1, 2].map((i) => (
          <button
            key={i}
            type="button"
            onClick={() => hop(i)}
            className={`rounded-full px-6 py-4 text-5xl transition ${lit === i ? "scale-125 bg-butter/80 ring-4 ring-gold shadow-lg" : "bg-white/70 opacity-75"}`}
          >
            {lit === i ? "🌟" : "☁️"}
          </button>
        ))}
      </div>
    </div>
  );
}

/* 21. Drum Beat Pad */
function DrumBeatPadGame() {
  const { soundOn } = useApp();
  const pads = [
    { name: "Kick", emoji: "🥁", freq: 110, type: "sine" as OscillatorType, color: "#9E2A3B" },
    { name: "Snare", emoji: "💥", freq: 240, type: "triangle" as OscillatorType, color: "#E8735A" },
    { name: "Tom", emoji: "🪘", freq: 170, type: "sine" as OscillatorType, color: "#6B4F3A" },
    { name: "Bell", emoji: "🔔", freq: 784, type: "sine" as OscillatorType, color: "#F2B93B" },
    { name: "Clap", emoji: "👏", freq: 440, type: "square" as OscillatorType, color: "#4F8A5B" },
    { name: "Chime", emoji: "✨", freq: 659, type: "triangle" as OscillatorType, color: "#4BA3E3" },
  ];
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
      {pads.map((p) => (
        <button
          key={p.name}
          type="button"
          onClick={() => { if (soundOn) playTone(p.freq, 0.16, p.type, 0.1); }}
          style={{ backgroundColor: p.color }}
          className="flex h-28 flex-col items-center justify-center rounded-3xl border-4 border-white text-white shadow-md transition active:scale-95"
        >
          <span className="text-4xl">{p.emoji}</span>
          <span className="mt-1 text-sm font-extrabold">{p.name}</span>
        </button>
      ))}
    </div>
  );
}

/* 22. Paint Splatter */
function PaintSplatterGame() {
  const { soundOn } = useApp();
  const [splats, setSplats] = useState<Array<{ id: number; x: number; y: number; c: string; s: number }>>([]);
  const colors = ["#9E2A3B", "#F2B93B", "#4F8A5B", "#4BA3E3", "#E8735A", "#A26BCE"];

  const addSplat = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    const c = colors[Math.floor(Math.random() * colors.length)];
    setSplats((prev) => [...prev.slice(-40), { id: Date.now() + Math.random(), x, y, c, s: 26 + Math.random() * 44 }]);
    if (soundOn) playPopSound();
  };

  return (
    <div className="space-y-2">
      <div className="flex justify-between text-xs font-extrabold text-charcoal">
        <span>Tap anywhere to splash rainbow paint!</span>
        <button type="button" onClick={() => setSplats([])} className="rounded-full bg-beige px-3 py-0.5">Clear</button>
      </div>
      <div onClick={addSplat} className="relative h-72 cursor-crosshair overflow-hidden rounded-3xl border-4 border-brown/30 bg-white">
        {splats.map((sp) => (
          <span
            key={sp.id}
            style={{ left: `${sp.x}%`, top: `${sp.y}%`, width: sp.s, height: sp.s, backgroundColor: sp.c }}
            className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 rounded-full opacity-85 shadow-sm"
          />
        ))}
      </div>
    </div>
  );
}
