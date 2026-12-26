"use client";

type PackName = "foxy_voices" | "stories" | "rhymes" | "sfx";

const packCache = new Map<PackName, Promise<Record<string, string>>>();

function getPackName(src: string): PackName | null {
  if (src.startsWith("/audio/foxy_voices/")) return "foxy_voices";
  if (src.startsWith("/audio/stories/")) return "stories";
  if (src.startsWith("/audio/rhymes/")) return "rhymes";
  if (
    src.startsWith("/audio/quiz/") ||
    src.startsWith("/audio/story_sfx/") ||
    src.startsWith("/audio/foxy/") ||
    src === "/audio/cheer.mp3"
  ) {
    return "sfx";
  }
  return null;
}

function loadPack(name: PackName): Promise<Record<string, string>> {
  const existing = packCache.get(name);
  if (existing) return existing;
  const p = fetch(`/audio/${name}_pack.json`)
    .then((r) => (r.ok ? (r.json() as Promise<Record<string, string>>) : {}))
    .catch(() => ({}));
  packCache.set(name, p);
  return p;
}

/**
 * Resolves any legacy `/audio/.../*.mp3` path to its packed base64 data URL
 * so all 99 audio clips ship in just 4 JSON pack files (GitHub <=100 file friendly!).
 */
export async function resolvePackedAudio(src: string): Promise<string> {
  const packName = getPackName(src);
  if (!packName) return src;
  const pack = await loadPack(packName);
  return pack[src] ?? src;
}

/**
 * Creates & starts playing an HTMLAudioElement resolved from the lossless JSON packs.
 */
export async function createPackedAudio(src: string): Promise<HTMLAudioElement> {
  const resolved = await resolvePackedAudio(src);
  return new Audio(resolved);
}
