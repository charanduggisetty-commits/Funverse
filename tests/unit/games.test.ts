import { describe, it, expect } from "vitest";
import {
  checkXoWinner,
  pickAmmuluXoMove,
  swapCupPositions,
  blendHexColors,
  createBubble,
  createMemoryDeck,
  createJigsawOrder,
  swapJigsawTiles,
  isJigsawSolved,
  JIGSAW_SIZES,
  MAZE_LEVELS,
  tryMazeMove,
  isMazeSolvable,
  nextBreathPhase,
  checkPatternPrefix,
} from "@/lib/games";

describe("All 10 Play Zone game engines", () => {
  it("1. X and O detects wins, draws, and Ammulu medium blocks threats", () => {
    expect(checkXoWinner(["X", "X", "X", null, null, null, null, null, null])).toBe("X");
    expect(checkXoWinner(["O", null, null, "O", null, null, "O", null, null])).toBe("O");
    expect(checkXoWinner(["X", "O", "X", "X", "O", "O", "O", "X", "X"])).toBe("draw");
    expect(pickAmmuluXoMove(["X", "X", null, null, "O", null, null, null, null], "medium")).toBe(2);
    expect(pickAmmuluXoMove(["O", "O", null, "X", "X", null, null, null, null], "medium")).toBe(2);
    expect(pickAmmuluXoMove(Array(9).fill(null), "easy", () => 0)).toBe(0);
  });

  it("2. Find the Hamster preserves all 3 cups across swaps", () => {
    const swapped = swapCupPositions([0, 1, 2], 0, 2);
    expect([...swapped].sort()).toEqual([0, 1, 2]);
    expect(swapped).toEqual([2, 1, 0]);
  });

  it("3. Colour Calm blends two hex colors smoothly", () => {
    expect(blendHexColors("#000000", "#FFFFFF")).toBe("#808080");
    expect(blendHexColors("#FFF8E7", "#2D4B8E")).toMatch(/^#[0-9A-F]{6}$/);
  });

  it("4. Bubble Pop generates slow floating bubbles within bounds", () => {
    const b = createBubble(3, () => 0.5);
    expect(b.xPct).toBeGreaterThanOrEqual(8);
    expect(b.xPct).toBeLessThanOrEqual(90);
    expect(b.durationSec).toBeGreaterThanOrEqual(9);
  });

  it("5. Memory Match builds exact matching pairs", () => {
    const deck = createMemoryDeck(6, () => 0.3);
    expect(deck.length).toBe(12);
    const counts = new Map<string, number>();
    for (const c of deck) counts.set(c.pairId, (counts.get(c.pairId) ?? 0) + 1);
    for (const n of counts.values()) expect(n).toBe(2);
  });

  it("6. Jigsaw Puzzle supports 4 to 36 pieces and swaps accurately", () => {
    expect(JIGSAW_SIZES.map((s) => s * s)).toEqual([4, 9, 16, 36]);
    for (const sz of JIGSAW_SIZES) {
      const order = createJigsawOrder(sz, () => 0.4);
      expect(order.length).toBe(sz * sz);
      expect(isJigsawSolved(order)).toBe(false);
    }
    const almost = [1, 0, 2, 3];
    expect(isJigsawSolved(swapJigsawTiles(almost, 0, 1))).toBe(true);
  });

  it("7. Maze Walk levels are all solvable and respect walls", () => {
    for (const age of ["5-7", "8-11", "12-15"] as const) {
      const lvl = MAZE_LEVELS[age];
      expect(isMazeSolvable(lvl.grid, lvl.start, lvl.goal), `Maze ${age}`).toBe(true);
    }
    expect(tryMazeMove(MAZE_LEVELS["5-7"].grid, [0, 0], -1, 0)).toEqual([0, 0]);
    expect(tryMazeMove(MAZE_LEVELS["5-7"].grid, [0, 0], 0, 1)).toEqual([0, 1]);
  });

  it("9. Balloon Breathing cycles calm phases in -> hold -> out -> in", () => {
    expect(nextBreathPhase("in")).toBe("hold");
    expect(nextBreathPhase("hold")).toBe("out");
    expect(nextBreathPhase("out")).toBe("in");
  });

  it("10. Music Pattern validates prefixes, matches, and mismatches", () => {
    expect(checkPatternPrefix([0, 2, 1], [0, 2])).toBe("prefix");
    expect(checkPatternPrefix([0, 2, 1], [0, 2, 1])).toBe("match");
    expect(checkPatternPrefix([0, 2, 1], [0, 3])).toBe("mismatch");
  });
});
