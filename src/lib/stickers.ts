export type StickerCategory = "Animals" | "Plants" | "Flowers" | "Gadgets";

export interface StickerDef {
  id: string;
  name: string;
  emoji: string;
  category: StickerCategory;
  sourceWorld: "Quizzes" | "3D Fox" | "Music" | "Space" | "Paint" | "Tools";
  bg: string;
}

export const STICKER_KEY = "funverse_stickers_v1";
export const STICKER_EVENT = "funverse-sticker-unlocked";

export const STICKERS: StickerDef[] = [
  // Animals (6)
  { id: "a-fox", name: "Sunny Fox", emoji: "🦊", category: "Animals", sourceWorld: "3D Fox", bg: "from-[#FFE6D4] to-white border-[#F47A38]" },
  { id: "a-elephant", name: "Baby Elephant", emoji: "🐘", category: "Animals", sourceWorld: "Quizzes", bg: "from-[#E6EDF2] to-white border-[#6E8898]" },
  { id: "a-lion", name: "Golden Cub", emoji: "🦁", category: "Animals", sourceWorld: "Quizzes", bg: "from-[#FFF3C4] to-white border-[#C79A3B]" },
  { id: "a-panda", name: "Happy Panda", emoji: "🐼", category: "Animals", sourceWorld: "Music", bg: "from-[#EBF5E6] to-white border-[#4F8A5B]" },
  { id: "a-deer", name: "Gentle Deer", emoji: "🦌", category: "Animals", sourceWorld: "Paint", bg: "from-[#F5E9D8] to-white border-[#8C6A4A]" },
  { id: "a-butterfly", name: "Rainbow Wing", emoji: "🦋", category: "Animals", sourceWorld: "3D Fox", bg: "from-[#F6E6FA] to-white border-[#9B59B6]" },

  // Plants (6)
  { id: "p-banyan", name: "Cozy Banyan", emoji: "🌳", category: "Plants", sourceWorld: "Paint", bg: "from-[#E3F4DC] to-white border-[#3B7A47]" },
  { id: "p-palm", name: "Sunny Palm", emoji: "🌴", category: "Plants", sourceWorld: "Space", bg: "from-[#E8F6E0] to-white border-[#4F8A5B]" },
  { id: "p-bamboo", name: "Lucky Bamboo", emoji: "🎋", category: "Plants", sourceWorld: "Music", bg: "from-[#E5F2DE] to-white border-[#5A8F53]" },
  { id: "p-sprout", name: "Little Sprout", emoji: "🌱", category: "Plants", sourceWorld: "Quizzes", bg: "from-[#ECF7E4] to-white border-[#6AB04C]" },
  { id: "p-fern", name: "Forest Fern", emoji: "🌿", category: "Plants", sourceWorld: "3D Fox", bg: "from-[#E4F0E0] to-white border-[#4D7C4D]" },
  { id: "p-cactus", name: "Cactus Buddy", emoji: "🌵", category: "Plants", sourceWorld: "Tools", bg: "from-[#E6F4E2] to-white border-[#528C5C]" },

  // Flowers (6)
  { id: "f-sunflower", name: "Bright Sunflower", emoji: "🌻", category: "Flowers", sourceWorld: "Paint", bg: "from-[#FFF6BF] to-white border-[#D4A017]" },
  { id: "f-rose", name: "Sweet Rose", emoji: "🌹", category: "Flowers", sourceWorld: "Music", bg: "from-[#FFE2E6] to-white border-[#C0394D]" },
  { id: "f-tulip", name: "Pink Tulip", emoji: "🌷", category: "Flowers", sourceWorld: "3D Fox", bg: "from-[#FCE4EE] to-white border-[#D65A8E]" },
  { id: "f-lotus", name: "Lotus Bloom", emoji: "🪷", category: "Flowers", sourceWorld: "Space", bg: "from-[#FBE8F2] to-white border-[#C06C98]" },
  { id: "f-daisy", name: "Daisy Smile", emoji: "🌼", category: "Flowers", sourceWorld: "Quizzes", bg: "from-[#FFF9D6] to-white border-[#C79A3B]" },
  { id: "f-blossom", name: "Blossom Star", emoji: "🌸", category: "Flowers", sourceWorld: "Tools", bg: "from-[#FFEAF2] to-white border-[#D982A8]" },

  // Simple Gadgets (6)
  { id: "g-compass", name: "Star Compass", emoji: "🧭", category: "Gadgets", sourceWorld: "Space", bg: "from-[#E6F0FA] to-white border-[#4A7CC7]" },
  { id: "g-telescope", name: "Mini Telescope", emoji: "🔭", category: "Gadgets", sourceWorld: "Space", bg: "from-[#E8E8FA] to-white border-[#5E5EA8]" },
  { id: "g-calc", name: "Casio Helper", emoji: "🧮", category: "Gadgets", sourceWorld: "Tools", bg: "from-[#F0EFEA] to-white border-[#6B4F3A]" },
  { id: "g-radio", name: "Happy Radio", emoji: "📻", category: "Gadgets", sourceWorld: "Music", bg: "from-[#FFF0DB] to-white border-[#C97B2E]" },
  { id: "g-camera", name: "Pocket Camera", emoji: "📷", category: "Gadgets", sourceWorld: "Paint", bg: "from-[#EAECEF] to-white border-[#5A606B]" },
  { id: "g-lantern", name: "Glow Lantern", emoji: "🏮", category: "Gadgets", sourceWorld: "Tools", bg: "from-[#FFE8DC] to-white border-[#D15A3A]" },
];

export const STICKER_CATEGORIES: Array<"All" | StickerCategory> = [
  "All",
  "Animals",
  "Plants",
  "Flowers",
  "Gadgets",
];

export function getUnlockedStickerIds(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STICKER_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === "string") : [];
  } catch {
    return [];
  }
}

/**
 * Unlocks the next locked sticker from the given world (or any remaining sticker).
 * Fires a custom window event so the celebration toast displays immediately!
 */
export function grantStickerGift(world?: StickerDef["sourceWorld"]): StickerDef | null {
  if (typeof window === "undefined") return null;
  const owned = new Set(getUnlockedStickerIds());
  const candidates = world
    ? STICKERS.filter((s) => s.sourceWorld === world && !owned.has(s.id))
    : [];
  const next = candidates[0] ?? STICKERS.find((s) => !owned.has(s.id));
  if (!next) return null;

  owned.add(next.id);
  try {
    localStorage.setItem(STICKER_KEY, JSON.stringify(Array.from(owned)));
  } catch {
    // ignore storage errors
  }
  window.dispatchEvent(new CustomEvent(STICKER_EVENT, { detail: next }));
  return next;
}

export function clearStickers(): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.removeItem(STICKER_KEY);
  } catch {
    // ignore
  }
}
