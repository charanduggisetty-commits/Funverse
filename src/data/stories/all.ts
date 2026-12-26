import { STORIES } from "./index";
import { EXTRA_STORIES } from "./extra";
import { LIBRARY_PART_1, type MoralStoryEntry } from "./library_part1";
import { LIBRARY_PART_2 } from "./library_part2";
import { LIBRARY_PART_3 } from "./library_part3";

const CORE_CATEGORIES: Record<string, MoralStoryEntry["category"]> = {
  "shared-mango": "Kindness",
  "little-seed": "Patience",
  "honest-lamp": "Honesty",
  "lost-kite": "Teamwork",
  "rainy-bridge": "Wisdom",
  "whispering-banyan": "Nature",
};

/** Stories with pre-generated female neural MP3 clips in public/audio/stories/<id>/<lang>.mp3 */
export const PRE_RECORDED_STORY_IDS = new Set([
  "shared-mango",
  "little-seed",
  "honest-lamp",
  "lost-kite",
  "rainy-bridge",
  "whispering-banyan",
]);

export const ALL_MORAL_STORIES: MoralStoryEntry[] = [
  ...STORIES.map((s) => ({ ...s, category: CORE_CATEGORIES[s.id] ?? "Kindness" })),
  ...EXTRA_STORIES.map((s) => ({ ...s, category: CORE_CATEGORIES[s.id] ?? "Teamwork" })),
  ...LIBRARY_PART_1,
  ...LIBRARY_PART_2,
  ...LIBRARY_PART_3,
];

export const STORY_CATEGORIES: Array<"All" | MoralStoryEntry["category"]> = [
  "All",
  "Kindness",
  "Honesty",
  "Patience",
  "Teamwork",
  "Nature",
  "Courage",
  "Gratitude",
  "Wisdom",
];
