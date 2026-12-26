/**
 * Pure, testable logic engines for all 10 Play Zone games in Chull Bull.
 */

// 1. X and O ------------------------------------------------------------------
export type XoCell = "X" | "O" | null;
export const XO_LINES: ReadonlyArray<[number, number, number]> = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

export function checkXoWinner(board: XoCell[]): "X" | "O" | "draw" | null {
  for (const [a, b, c] of XO_LINES) {
    if (board[a] && board[a] === board[b] && board[b] === board[c]) {
      return board[a];
    }
  }
  if (board.every((cell) => cell !== null)) return "draw";
  return null;
}

export function pickAmmuluXoMove(
  board: XoCell[],
  difficulty: "easy" | "medium",
  rng: () => number = Math.random
): number {
  const empty = board
    .map((v, i) => (v === null ? i : -1))
    .filter((i) => i !== -1);
  if (empty.length === 0) return -1;

  if (difficulty === "medium") {
    // 1. Take immediate winning move for O
    for (const idx of empty) {
      const copy = [...board];
      copy[idx] = "O";
      if (checkXoWinner(copy) === "O") return idx;
    }
    // 2. Block X's immediate winning move
    for (const idx of empty) {
      const copy = [...board];
      copy[idx] = "X";
      if (checkXoWinner(copy) === "X") return idx;
    }
    // 3. Take center if free
    if (board[4] === null) return 4;
    // 4. Prefer corners
    const corners = [0, 2, 6, 8].filter((i) => board[i] === null);
    if (corners.length > 0) {
      return corners[Math.floor(rng() * corners.length)];
    }
  }

  return empty[Math.floor(rng() * empty.length)];
}

// 2. Find the Hamster ---------------------------------------------------------
export function swapCupPositions(
  positions: [number, number, number],
  slotA: number,
  slotB: number
): [number, number, number] {
  const next: [number, number, number] = [...positions];
  const idxA = next.indexOf(slotA);
  const idxB = next.indexOf(slotB);
  if (idxA !== -1 && idxB !== -1) {
    next[idxA] = slotB;
    next[idxB] = slotA;
  }
  return next;
}

// 3. Colour Calm --------------------------------------------------------------
export function blendHexColors(hexA: string, hexB: string): string {
  const parse = (h: string) => {
    const clean = h.replace("#", "");
    return [
      parseInt(clean.slice(0, 2), 16),
      parseInt(clean.slice(2, 4), 16),
      parseInt(clean.slice(4, 6), 16),
    ];
  };
  const [r1, g1, b1] = parse(hexA);
  const [r2, g2, b2] = parse(hexB);
  const avg = (x: number, y: number) =>
    Math.round((x + y) / 2)
      .toString(16)
      .padStart(2, "0");
  return `#${avg(r1, r2)}${avg(g1, g2)}${avg(b1, b2)}`.toUpperCase();
}

// 4. Bubble Pop ---------------------------------------------------------------
export interface BubbleItem {
  id: number;
  xPct: number;
  size: number;
  color: string;
  durationSec: number;
}

const BUBBLE_COLORS = ["#6F8F6D", "#E8735A", "#F2B93B", "#4F8A5B", "#7FA6D9"];

export function createBubble(id: number, rng: () => number = Math.random): BubbleItem {
  return {
    id,
    xPct: 8 + Math.round(rng() * 82),
    size: 48 + Math.round(rng() * 34),
    color: BUBBLE_COLORS[id % BUBBLE_COLORS.length],
    durationSec: 9 + Math.round(rng() * 6),
  };
}

// 5. Memory Match -------------------------------------------------------------
export interface MemoryCard {
  id: number;
  pairId: string;
  flipped: boolean;
  matched: boolean;
}

export const MEMORY_SYMBOLS = [
  "mango",
  "star",
  "leaf",
  "sun",
  "bird",
  "heart",
  "moon",
  "flower",
] as const;

export function createMemoryDeck(
  pairCount: number,
  rng: () => number = Math.random
): MemoryCard[] {
  const safePairs = Math.max(2, Math.min(MEMORY_SYMBOLS.length, pairCount));
  const items: string[] = [];
  for (let i = 0; i < safePairs; i++) {
    items.push(MEMORY_SYMBOLS[i], MEMORY_SYMBOLS[i]);
  }
  // Fisher-Yates shuffle
  for (let i = items.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [items[i], items[j]] = [items[j], items[i]];
  }
  return items.map((pairId, id) => ({
    id,
    pairId,
    flipped: false,
    matched: false,
  }));
}

// 6. Jigsaw Puzzle (4 to 36 pieces: 2x2, 3x3, 4x4, 6x6) ----------------------
export const JIGSAW_SIZES = [2, 3, 4, 6] as const; // grid dimension -> 4, 9, 16, 36 pieces

export function createJigsawOrder(
  gridSize: number,
  rng: () => number = Math.random
): number[] {
  const total = gridSize * gridSize;
  const order = Array.from({ length: total }, (_, i) => i);
  // Ensure shuffled order differs from solved order
  for (let i = total - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  if (order.every((v, i) => v === i) && total >= 2) {
    [order[0], order[1]] = [order[1], order[0]];
  }
  return order;
}

export function swapJigsawTiles(order: number[], a: number, b: number): number[] {
  const next = [...order];
  [next[a], next[b]] = [next[b], next[a]];
  return next;
}

export function isJigsawSolved(order: number[]): boolean {
  return order.every((v, i) => v === i);
}

// 7. Maze Walk ----------------------------------------------------------------
export type MazeGrid = number[][]; // 0 = path, 1 = wall

export const MAZE_LEVELS: Record<"5-7" | "8-11" | "12-15", {
  grid: MazeGrid;
  start: [number, number];
  goal: [number, number];
}> = {
  "5-7": {
    start: [0, 0],
    goal: [4, 4],
    grid: [
      [0, 0, 1, 0, 0],
      [1, 0, 0, 0, 1],
      [1, 1, 1, 0, 0],
      [0, 0, 0, 0, 1],
      [0, 1, 1, 0, 0],
    ],
  },
  "8-11": {
    start: [0, 0],
    goal: [6, 6],
    grid: [
      [0, 0, 0, 1, 0, 0, 0],
      [1, 1, 0, 1, 0, 1, 0],
      [0, 0, 0, 0, 0, 1, 0],
      [0, 1, 1, 1, 0, 0, 0],
      [0, 0, 0, 1, 1, 1, 0],
      [1, 1, 0, 0, 0, 0, 0],
      [0, 0, 0, 1, 1, 1, 0],
    ],
  },
  "12-15": {
    start: [0, 0],
    goal: [6, 6],
    grid: [
      [0, 1, 0, 0, 0, 1, 0],
      [0, 1, 0, 1, 0, 0, 0],
      [0, 0, 0, 1, 1, 1, 0],
      [1, 1, 0, 0, 0, 1, 0],
      [0, 0, 0, 1, 0, 0, 0],
      [0, 1, 1, 1, 1, 1, 0],
      [0, 0, 0, 0, 0, 0, 0],
    ],
  },
};

export function tryMazeMove(
  grid: MazeGrid,
  pos: [number, number],
  dr: number,
  dc: number
): [number, number] {
  const nr = pos[0] + dr;
  const nc = pos[1] + dc;
  if (
    nr >= 0 &&
    nr < grid.length &&
    nc >= 0 &&
    nc < grid[0].length &&
    grid[nr][nc] === 0
  ) {
    return [nr, nc];
  }
  return pos;
}

export function isMazeSolvable(
  grid: MazeGrid,
  start: [number, number],
  goal: [number, number]
): boolean {
  const rows = grid.length;
  const cols = grid[0].length;
  const visited = new Set<string>([`${start[0]},${start[1]}`]);
  const queue: Array<[number, number]> = [start];
  while (queue.length > 0) {
    const [r, c] = queue.shift()!;
    if (r === goal[0] && c === goal[1]) return true;
    for (const [dr, dc] of [
      [-1, 0],
      [1, 0],
      [0, -1],
      [0, 1],
    ]) {
      const nr = r + dr;
      const nc = c + dc;
      const key = `${nr},${nc}`;
      if (
        nr >= 0 &&
        nr < rows &&
        nc >= 0 &&
        nc < cols &&
        grid[nr][nc] === 0 &&
        !visited.has(key)
      ) {
        visited.add(key);
        queue.push([nr, nc]);
      }
    }
  }
  return false;
}

// 9. Balloon Breathing --------------------------------------------------------
export type BreathPhase = "in" | "hold" | "out";

export function nextBreathPhase(current: BreathPhase): BreathPhase {
  if (current === "in") return "hold";
  if (current === "hold") return "out";
  return "in";
}

// 10. Music Pattern -----------------------------------------------------------
export const MUSIC_NOTES = [
  { id: 0, freq: 261.63, color: "#6F8F6D", label: "Sa" }, // C4
  { id: 1, freq: 293.66, color: "#4F8A5B", label: "Re" }, // D4
  { id: 2, freq: 329.63, color: "#F2B93B", label: "Ga" }, // E4
  { id: 3, freq: 392.0, color: "#E8735A", label: "Pa" }, // G4
] as const;

export function checkPatternPrefix(
  target: number[],
  entered: number[]
): "match" | "prefix" | "mismatch" {
  for (let i = 0; i < entered.length; i++) {
    if (entered[i] !== target[i]) return "mismatch";
  }
  return entered.length === target.length ? "match" : "prefix";
}
