import type { BadgeDef, ChildProgress } from "@/types";

export const BADGE_DEFS: BadgeDef[] = [
  { id: "firstStar", icon: "star", requirementStars: 1 },
  { id: "storyTeller", icon: "book", requirementStars: 3 },
  { id: "quizWhiz", icon: "brain", requirementStars: 5 },
  { id: "calmArtist", icon: "palette", requirementStars: 8 },
  { id: "musicStar", icon: "music", requirementStars: 12 },
  { id: "kindHeart", icon: "heart", requirementStars: 16 },
  { id: "curiousScout", icon: "compass", requirementStars: 20 },
  { id: "chinnuChamp", icon: "trophy", requirementStars: 30 },
];

export const STORAGE_KEYS = {
  progress: "chullbull_progress_v1",
  locale: "chullbull_locale_v1",
  ageGroup: "chullbull_age_v1",
  sound: "chullbull_sound_v1",
  dailyLimit: "chullbull_daily_limit_v1",
} as const;

export function todayIsoDate(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function createInitialProgress(): ChildProgress {
  return {
    stars: 0,
    quizzesCompleted: 0,
    storiesRead: [],
    gamesPlayed: [],
    badges: [],
    minutesUsedToday: 0,
    usageDate: todayIsoDate(),
  };
}

export function computeUnlockedBadges(stars: number): string[] {
  return BADGE_DEFS.filter((b) => stars >= b.requirementStars).map((b) => b.id);
}

export function addStarsToProgress(
  prev: ChildProgress,
  amount: number
): ChildProgress {
  const safeAmount = Math.max(0, Math.min(20, Math.floor(amount)));
  const stars = prev.stars + safeAmount;
  const badges = Array.from(
    new Set([...prev.badges, ...computeUnlockedBadges(stars)])
  );
  return { ...prev, stars, badges };
}

export function normalizeUsageDate(progress: ChildProgress): ChildProgress {
  const today = todayIsoDate();
  if (progress.usageDate !== today) {
    return { ...progress, minutesUsedToday: 0, usageDate: today };
  }
  return progress;
}
