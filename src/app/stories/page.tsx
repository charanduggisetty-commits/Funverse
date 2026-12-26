"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useApp } from "@/components/AppContext";
import {
  ALL_MORAL_STORIES,
  PRE_RECORDED_STORY_IDS,
  STORY_CATEGORIES,
} from "@/data/stories/all";
import type { MoralStoryEntry } from "@/data/stories/library_part1";
import { StorySceneArt } from "@/components/StorySceneArt";
import { AmmuluMascot } from "@/components/AmmuluMascot";
import { StarIcon } from "@/components/PictureIcons";
import { ToySvg } from "@/components/ToySvgs";
import { playGentleTryAgain, playHappyChime, speakText, stopSpeaking } from "@/lib/audio";
import { resolvePackedAudio } from "@/lib/audioPacks";
import { pickRandomLine } from "@/i18n";
import type { LocaleCode, SpeechLocale } from "@/types";

const VOICE_BUTTONS: Array<{ code: LocaleCode; label: string }> = [
  { code: "te", label: "తెలుగు" },
  { code: "hi", label: "हिन्दी" },
  { code: "ta", label: "தமிழ்" },
  { code: "ml", label: "മലയാളം" },
  { code: "en", label: "English" },
];

/**
 * 8 distinct safe, funny & playful audio clips used inside stories.
 * Shuffled per story so NO clip repeats within a single story!
 */
const STORY_FUN_CLIPS = [
  { src: "/audio/story_sfx/cartoon_dance.mp3", label: "Cartoon Dance Beat!" },
  { src: "/audio/cheer.mp3", label: "Whoa Cheer!" },
  { src: "/audio/quiz/win/win_adiri.mp3", label: "Adiri Reaction!" },
  { src: "/audio/quiz/win/win_develop.mp3", label: "Develop Clap!" },
  { src: "/audio/quiz/win/win_inkosari.mp3", label: "Inkosari Cheer!" },
  { src: "/audio/quiz/win/win_fire.mp3", label: "Fire Energy!" },
  { src: "/audio/quiz/retry/retry_theda.mp3", label: "Funny Twist!" },
  { src: "/audio/quiz/retry/retry_are.mp3", label: "Oops Giggle!" },
];

function shuffleClips() {
  const copy = [...STORY_FUN_CLIPS];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function formatClock(sec: number): string {
  const safe = Math.max(0, Math.floor(sec));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export default function StoriesPage() {
  const {
    t,
    locale,
    setLocale,
    speechLocale,
    ageGroup,
    soundOn,
    voiceSpeed,
    setVoiceSpeed,
    awardStars,
    markStoryRead,
    progress,
  } = useApp();
  const [selectedStory, setSelectedStory] = useState<MoralStoryEntry | null>(null);
  const [category, setCategory] = useState<"All" | MoralStoryEntry["category"]>("All");
  const [search, setSearch] = useState("");
  const [sceneIdx, setSceneIdx] = useState(0);
  const [isPlayingVideo, setIsPlayingVideo] = useState(false);
  const [audioDuration, setAudioDuration] = useState(0);
  const [elapsedSec, setElapsedSec] = useState(0);
  const speed = voiceSpeed;
  const setSpeed = setVoiceSpeed;
  const [showSubtitles, setShowSubtitles] = useState(true);
  const [voiceWarning, setVoiceWarning] = useState<string | null>(null);
  const [showQuiz, setShowQuiz] = useState(false);
  const [quizAnswer, setQuizAnswer] = useState<number | null>(null);
  const [quizDone, setQuizDone] = useState(false);
  const playerRef = useRef<HTMLDivElement | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const funAudioRef = useRef<HTMLAudioElement | null>(null);
  const clipQueueRef = useRef(shuffleClips());
  const usedClipCountRef = useRef(0);
  const [foxVoiceMode, setFoxVoiceMode] = useState(false);
  const [lastClipLabel, setLastClipLabel] = useState<string | null>(null);
  const [clipsLeft, setClipsLeft] = useState(STORY_FUN_CLIPS.length);

  // Automatically use crisp studio-recorded female MP3 whenever available; fallback to clear female voice
  const hasMp3 =
    !foxVoiceMode && selectedStory ? PRE_RECORDED_STORY_IDS.has(selectedStory.id) : false;

  const [audioSrc, setAudioSrc] = useState("");
  useEffect(() => {
    if (!selectedStory || !hasMp3) {
      setAudioSrc("");
      return;
    }
    let alive = true;
    const raw = `/audio/stories/${selectedStory.id}/${locale}.mp3`;
    void resolvePackedAudio(raw).then((url) => {
      if (alive) setAudioSrc(url);
    });
    return () => {
      alive = false;
    };
  }, [selectedStory, hasMp3, locale]);

  const effectiveTotalSec = useMemo(() => {
    if (hasMp3 && audioDuration > 5) return audioDuration;
    if (!selectedStory) return 360;
    return selectedStory.durationMinutes * 60;
  }, [audioDuration, hasMp3, selectedStory]);

  const filteredStories = useMemo(() => {
    const q = search.trim().toLowerCase();
    return ALL_MORAL_STORIES.filter((s) => {
      if (category !== "All" && s.category !== category) return false;
      if (!q) return true;
      return (
        s.title[locale].toLowerCase().includes(q) ||
        s.title.en.toLowerCase().includes(q) ||
        s.moral[locale].toLowerCase().includes(q) ||
        s.category.toLowerCase().includes(q)
      );
    });
  }, [category, search, locale]);

  const stopAllAudio = useCallback(() => {
    stopSpeaking();
    if (audioRef.current) audioRef.current.pause();
    if (funAudioRef.current) {
      funAudioRef.current.pause();
      funAudioRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => stopAllAudio();
  }, [stopAllAudio]);

  useEffect(() => {
    const el = audioRef.current;
    if (!el) return;
    el.playbackRate = speed;
    el.muted = !soundOn;
  }, [speed, soundOn, audioSrc]);

  const playNextUniqueFunClip = useCallback(() => {
    if (!soundOn) return;
    if (usedClipCountRef.current >= clipQueueRef.current.length) {
      setLastClipLabel("All unique clips played in this story!");
      return;
    }
    const next = clipQueueRef.current[usedClipCountRef.current];
    usedClipCountRef.current += 1;
    setClipsLeft(Math.max(0, clipQueueRef.current.length - usedClipCountRef.current));
    setLastClipLabel(next.label);
    if (funAudioRef.current) funAudioRef.current.pause();
    try {
      const fx = new Audio();
      fx.volume = 0.85;
      funAudioRef.current = fx;
      void resolvePackedAudio(next.src).then((url) => {
        fx.src = url;
        void fx.play().catch(() => playHappyChime());
      });
    } catch {
      playHappyChime();
    }
  }, [soundOn]);

  const playCheerClip = useCallback(() => {
    playNextUniqueFunClip();
  }, [playNextUniqueFunClip]);

  const speakCurrentSceneFallback = useCallback(
    async (story: MoralStoryEntry, idx: number, overrideLang?: LocaleCode) => {
      if (!soundOn) return;
      const lang = overrideLang ?? locale;
      const targetSpeech: SpeechLocale =
        lang === "te" ? "te-IN" : lang === "hi" ? "hi-IN" : lang === "ta" ? "ta-IN" : lang === "ml" ? "ml-IN" : speechLocale;
      const line = story.scenes[idx]?.text[ageGroup][lang];
      if (!line) return;
      if (funAudioRef.current) {
        funAudioRef.current.pause();
        funAudioRef.current = null;
      }
      const res = await speakText(line, targetSpeech, undefined, {
        rate: speed,
        pitch: 1.08,
        gender: "female",
      });
      if (!res.spoke) {
        setVoiceWarning(t.stories.voiceUnavailable);
      } else {
        setVoiceWarning(null);
      }
    },
    [ageGroup, locale, soundOn, speechLocale, t.stories.voiceUnavailable]
  );

  // Fallback timer for stories that use live browser/server TTS instead of static MP3
  useEffect(() => {
    if (!isPlayingVideo || !selectedStory || hasMp3 || showQuiz) return;
    const perScene = effectiveTotalSec / selectedStory.scenes.length;
    const id = setInterval(() => {
      setElapsedSec((prev) => {
        const next = prev + speed;
        if (next >= effectiveTotalSec) {
          setIsPlayingVideo(false);
          stopAllAudio();
          playCheerClip();
          setShowQuiz(true);
          return effectiveTotalSec;
        }
        const computed = Math.min(selectedStory.scenes.length - 1, Math.floor(next / perScene));
        if (computed !== sceneIdx) {
          setSceneIdx(computed);
          // Speak cleanly with zero overlap/resound from SFX clips
          void speakCurrentSceneFallback(selectedStory, computed);
        }
        return next;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [isPlayingVideo, selectedStory, hasMp3, showQuiz, effectiveTotalSec, speed, sceneIdx, stopAllAudio, playCheerClip, speakCurrentSceneFallback]);

  const openStory = (story: MoralStoryEntry) => {
    stopAllAudio();
    clipQueueRef.current = shuffleClips();
    usedClipCountRef.current = 0;
    setClipsLeft(STORY_FUN_CLIPS.length);
    setLastClipLabel(null);
    setSelectedStory(story);
    setSceneIdx(0);
    setElapsedSec(0);
    setAudioDuration(0);
    setIsPlayingVideo(false);
    setShowQuiz(false);
    setQuizAnswer(null);
    setQuizDone(false);
    setVoiceWarning(null);
  };

  const togglePlayVideo = async () => {
    if (!selectedStory) return;
    if (isPlayingVideo) {
      stopAllAudio();
      setIsPlayingVideo(false);
      return;
    }
    setVoiceWarning(null);
    if (hasMp3 && audioRef.current) {
      try {
        audioRef.current.playbackRate = speed;
        audioRef.current.muted = !soundOn;
        await audioRef.current.play();
        setIsPlayingVideo(true);
      } catch {
        setVoiceWarning("Tap Play again to start the female voice narration.");
        setIsPlayingVideo(false);
      }
    } else {
      setIsPlayingVideo(true);
      void speakCurrentSceneFallback(selectedStory, sceneIdx);
    }
  };

  const switchVoiceLanguage = (code: LocaleCode) => {
    stopAllAudio();
    setLocale(code);
    setVoiceWarning(null);
    setElapsedSec(0);
    setSceneIdx(0);
    if (!selectedStory) return;
    if (PRE_RECORDED_STORY_IDS.has(selectedStory.id)) {
      setTimeout(() => {
        const el = audioRef.current;
        if (el) {
          el.currentTime = 0;
          el.load();
          void el.play().then(() => setIsPlayingVideo(true)).catch(() => {});
        }
      }, 90);
    } else {
      setIsPlayingVideo(true);
      void speakCurrentSceneFallback(selectedStory, 0, code);
    }
  };

  const seekTo = (sec: number) => {
    const clamped = Math.max(0, Math.min(effectiveTotalSec, sec));
    setElapsedSec(clamped);
    if (hasMp3 && audioRef.current) audioRef.current.currentTime = clamped;
    if (selectedStory) {
      const ratio = effectiveTotalSec > 0 ? clamped / effectiveTotalSec : 0;
      setSceneIdx(Math.min(selectedStory.scenes.length - 1, Math.floor(ratio * selectedStory.scenes.length)));
    }
  };

  const jumpScene = (idx: number) => {
    if (!selectedStory) return;
    const clamped = Math.max(0, Math.min(selectedStory.scenes.length - 1, idx));
    setSceneIdx(clamped);
    const targetSec = (clamped / selectedStory.scenes.length) * effectiveTotalSec;
    setElapsedSec(targetSec);
    if (hasMp3 && audioRef.current) audioRef.current.currentTime = targetSec;
    else if (isPlayingVideo) void speakCurrentSceneFallback(selectedStory, clamped);
  };

  const toggleFullscreen = () => {
    if (!playerRef.current) return;
    if (document.fullscreenElement) void document.exitFullscreen();
    else void playerRef.current.requestFullscreen?.();
  };

  if (!selectedStory) {
    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="inline-block rounded-full bg-burgundy px-3 py-0.5 text-xs font-extrabold uppercase tracking-wide text-white">
              🎬 Fun Book · {ALL_MORAL_STORIES.length} Beautiful Moral Stories
            </span>
            <h1 className="mt-1 text-3xl font-extrabold text-navy">{t.stories.title}</h1>
            <p className="mt-1 text-base text-ink/80">
              {ALL_MORAL_STORIES.length} heartwarming stories starring <strong>Ammulu</strong> &amp; <strong>Cherry</strong> in Telugu, Hindi, Tamil, Malayalam &amp; English!
            </p>
          </div>
          <ToySvg kind="lorry" size={78} />
        </div>

        {/* Search & Moral Category Filter */}
        <div className="cb-card space-y-3 border-2 border-beige bg-white p-4 shadow-sm">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={`Search ${ALL_MORAL_STORIES.length} moral stories...`}
            className="w-full rounded-full border-2 border-navy/20 bg-cream px-5 py-2.5 text-sm font-semibold text-ink focus:border-burgundy focus:outline-none"
          />
          <div className="flex flex-wrap items-center gap-2">
            {STORY_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`rounded-full border-2 px-3.5 py-1 text-xs font-extrabold transition ${
                  category === cat
                    ? "border-[#6B4F3A] bg-[#6B4F3A] text-white"
                    : "border-[#DECDB0] bg-[#FAF6ED] text-[#2F261D] hover:border-[#C79A3B]"
                }`}
              >
                {cat === "All" ? `All (${ALL_MORAL_STORIES.length})` : cat}
              </button>
            ))}
            {(search.trim() !== "" || category !== "All") && (
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setCategory("All");
                }}
                className="rounded-full bg-[#F47A38] px-3 py-1 text-xs font-extrabold text-white"
              >
                Show All {ALL_MORAL_STORIES.length}
              </button>
            )}
            <span className="ml-auto rounded-full bg-[#FFF3B0] border border-[#C79A3B] px-3 py-1 text-xs font-extrabold text-[#2F261D]">
              Showing {filteredStories.length} / {ALL_MORAL_STORIES.length} Stories
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filteredStories.map((story) => {
            const read = progress.storiesRead.includes(story.id);
            const isMp3Ready = PRE_RECORDED_STORY_IDS.has(story.id);
            return (
              <button
                key={story.id}
                type="button"
                onClick={() => openStory(story)}
                className="cb-card group flex flex-col overflow-hidden border-2 border-navy/20 bg-white text-left shadow-md transition hover:-translate-y-1 hover:border-burgundy hover:shadow-xl"
              >
                <div
                  className="relative flex h-36 items-center justify-center p-4"
                  style={{
                    background: `linear-gradient(135deg, #4D6B4B, ${story.themeColor})`,
                  }}
                >
                  <AmmuluMascot mood="happy" size={102} />
                  <span className="absolute left-3 top-3 rounded-full bg-white/90 px-2.5 py-0.5 text-[10px] font-extrabold uppercase text-navy">
                    {story.category}
                  </span>
                  <span className="absolute bottom-3 right-3 rounded-full bg-gold px-3 py-0.5 text-xs font-extrabold text-navy shadow">
                    {isMp3Ready ? "🔊 5 MP3 Voices" : `▶ ${story.durationMinutes}m`}
                  </span>
                </div>
                <div className="flex flex-1 flex-col p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full bg-beige px-2.5 py-0.5 text-xs font-bold text-navy">
                      {story.durationMinutes} {t.stories.minutes}
                    </span>
                    {read && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-olive-soft px-2 py-0.5 text-xs font-bold text-olive">
                        <StarIcon size={13} /> Read
                      </span>
                    )}
                  </div>
                  <h2 className="mt-2 text-lg font-extrabold text-navy group-hover:text-burgundy">
                    {story.title[locale]}
                  </h2>
                  <p className="mt-1.5 flex-1 text-xs font-medium text-ink/75 sm:text-sm">
                    {story.moral[locale]}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        {filteredStories.length === 0 && (
          <div className="cb-card border-2 border-beige bg-white p-8 text-center font-bold text-ink/70">
            No stories match that search yet. Try another word or pick &quot;All&quot;!
          </div>
        )}
      </div>
    );
  }

  const scene = selectedStory.scenes[sceneIdx];
  const caption = scene.text[ageGroup][locale];
  const currentQ = selectedStory.quiz[ageGroup][0];

  const submitAnswer = (optIdx: number) => {
    setQuizAnswer(optIdx);
    if (optIdx === currentQ.correctIndex) {
      playCheerClip();
      if (!quizDone) {
        setQuizDone(true);
        markStoryRead(selectedStory.id);
        awardStars(3);
      }
    } else if (soundOn) {
      playGentleTryAgain();
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => {
            stopAllAudio();
            setIsPlayingVideo(false);
            setSelectedStory(null);
          }}
          className="rounded-full border-2 border-navy/30 bg-white px-4 py-1.5 text-sm font-bold text-navy hover:bg-beige"
        >
          ← {t.stories.backToList}
        </button>
        <span className="rounded-full bg-beige px-3 py-1 text-xs font-extrabold text-navy">
          {selectedStory.category} · {selectedStory.title[locale]}
        </span>
      </div>

      {hasMp3 && (
        <audio
          ref={audioRef}
          src={audioSrc}
          preload="metadata"
          onLoadedMetadata={(e) => setAudioDuration(e.currentTarget.duration || 0)}
          onTimeUpdate={(e) => {
            const cur = e.currentTarget.currentTime;
            const dur = e.currentTarget.duration || effectiveTotalSec;
            setElapsedSec(cur);
            if (dur > 0) {
              const idx = Math.min(
                selectedStory.scenes.length - 1,
                Math.floor((cur / dur) * selectedStory.scenes.length)
              );
              setSceneIdx(idx);
            }
          }}
          onEnded={() => {
            setIsPlayingVideo(false);
            playCheerClip();
            setShowQuiz(true);
          }}
          onError={() => {
            setVoiceWarning("Audio clip could not load — continuing with subtitles.");
            setIsPlayingVideo(false);
          }}
        />
      )}

      {!showQuiz ? (
        <div
          ref={playerRef}
          className="cb-card relative overflow-hidden border-4 border-[#C79A3B] bg-gradient-to-br from-[#2B241E] via-[#3A3028] to-[#2B241E] p-4 text-white shadow-2xl sm:p-5"
        >
          {/* Floating cinematic story animations */}
          <div className="pointer-events-none relative">
            <span className="absolute left-3 top-3 z-20 rounded-full bg-black/55 px-3 py-1 text-[11px] font-extrabold text-[#FFF3B0]">
              👩 Clear Female Voice · {locale.toUpperCase()}
            </span>
            {isPlayingVideo && (
              <>
                <span className="absolute right-4 top-3 z-20 text-2xl animate-patrol-lr">🦋</span>
                <span className="absolute left-8 bottom-3 z-20 text-xl animate-star-twinkle">✨</span>
              </>
            )}
            <StorySceneArt
              visual={scene.visual}
              mood={isPlayingVideo ? "talking" : scene.chinnuMood}
              playing={isPlayingVideo}
            />
          </div>

          {showSubtitles && (
            <div className="mt-3 rounded-2xl border border-gold/40 bg-black/55 px-5 py-3 text-center">
              <p className="text-base font-bold leading-relaxed text-cream sm:text-xl">
                {caption}
              </p>
            </div>
          )}

          {/* 5-Language Female Voice Switcher */}
          <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
            {VOICE_BUTTONS.map((vb) => (
              <button
                key={vb.code}
                type="button"
                onClick={() => switchVoiceLanguage(vb.code)}
                className={`rounded-full border-2 px-3.5 py-1.5 text-xs font-extrabold transition ${
                  locale === vb.code
                    ? "border-gold bg-gold text-navy shadow"
                    : "border-white/25 bg-white/10 text-white hover:bg-white/20"
                }`}
              >
                🔊 {vb.label}
              </button>
            ))}
          </div>

          {lastClipLabel && (
            <div className="mt-2 rounded-xl bg-butter/20 border border-gold/40 px-4 py-1.5 text-center text-xs font-extrabold text-butter">
              😂 Sound effect: {lastClipLabel} (never repeats in this story!)
            </div>
          )}

          {voiceWarning && (
            <div className="mt-2 rounded-xl bg-burgundy/90 px-4 py-2 text-xs font-bold text-white">
              {voiceWarning}
            </div>
          )}

          <div className="mt-4 space-y-2">
            <input
              type="range"
              aria-label="Video timeline"
              min={0}
              max={Math.max(1, Math.floor(effectiveTotalSec))}
              step={1}
              value={Math.floor(elapsedSec)}
              onChange={(e) => seekTo(Number(e.target.value))}
              className="w-full cursor-pointer accent-gold"
            />
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-extrabold text-beige">
              <span>
                {formatClock(elapsedSec)} / {formatClock(effectiveTotalSec)}
              </span>
              <span>
                Scene {sceneIdx + 1} of {selectedStory.scenes.length}
              </span>
            </div>
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => void togglePlayVideo()}
                className="cb-btn-orange rounded-full px-5 py-2 text-sm font-extrabold"
              >
                {isPlayingVideo ? "⏸ Pause Story" : "▶ Play Story Voice"}
              </button>
              <button
                type="button"
                onClick={() => {
                  stopAllAudio();
                  setIsPlayingVideo(false);
                  setFoxVoiceMode((v) => !v);
                }}
                className={`rounded-full border px-3 py-2 text-xs font-extrabold transition ${
                  !foxVoiceMode
                    ? "border-gold bg-[#2E6B40] text-white"
                    : "border-white/30 bg-[#F47A38] text-white"
                }`}
              >
                {!foxVoiceMode && selectedStory && PRE_RECORDED_STORY_IDS.has(selectedStory.id)
                  ? "🎙 Studio Female Voice"
                  : "👩 Clear Female Voice"}
              </button>
              <button
                type="button"
                onClick={playNextUniqueFunClip}
                className="rounded-full border border-gold bg-white/15 px-3 py-2 text-xs font-extrabold text-gold"
              >
                😂 Funny Clip ({clipsLeft} left)
              </button>
              <button
                type="button"
                disabled={sceneIdx === 0}
                onClick={() => jumpScene(sceneIdx - 1)}
                className="rounded-full border border-white/30 bg-white/10 px-3 py-2 text-xs font-bold disabled:opacity-40"
              >
                ⏮ Prev
              </button>
              <button
                type="button"
                disabled={sceneIdx === selectedStory.scenes.length - 1}
                onClick={() => jumpScene(sceneIdx + 1)}
                className="rounded-full border border-white/30 bg-white/10 px-3 py-2 text-xs font-bold disabled:opacity-40"
              >
                Next ⏭
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-1 rounded-full border border-white/30 bg-white/10 p-0.5">
                {([0.5, 1, 1.5] as const).map((sp) => (
                  <button
                    key={sp}
                    type="button"
                    onClick={() => setSpeed(sp)}
                    className={`rounded-full px-2.5 py-1 text-xs font-extrabold transition ${
                      speed === sp
                        ? "bg-gold text-navy shadow-sm"
                        : "text-white hover:bg-white/20"
                    }`}
                  >
                    {sp === 1 ? "1.0x" : `${sp}x`}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => setShowSubtitles((v) => !v)}
                className={`rounded-full border px-3 py-1.5 text-xs font-bold ${
                  showSubtitles ? "border-gold bg-gold text-navy" : "border-white/30 bg-white/10 text-white"
                }`}
              >
                CC
              </button>
              <button
                type="button"
                onClick={toggleFullscreen}
                className="rounded-full border border-white/30 bg-white/10 px-3 py-1.5 text-xs font-bold"
              >
                ⛶ Full
              </button>
              <button
                type="button"
                onClick={() => {
                  stopAllAudio();
                  setIsPlayingVideo(false);
                  setShowQuiz(true);
                }}
                className="cb-btn-olive rounded-full px-4 py-1.5 text-xs font-extrabold"
              >
                {t.stories.takeQuiz} →
              </button>
            </div>
          </div>

          <div className="mt-4 rounded-xl bg-white/10 px-4 py-2.5 text-xs font-semibold text-cream">
            <strong className="text-gold">{t.stories.moralLabel}:</strong>{" "}
            {selectedStory.moral[locale]}
          </div>
        </div>
      ) : (
        <div className="cb-card border-2 border-burgundy/30 bg-white p-6 shadow-md">
          <div className="flex items-center gap-4">
            <AmmuluMascot
              mood={quizDone ? "celebrating" : quizAnswer !== null ? "comforting" : "thinking"}
              size={96}
            />
            <div>
              <h2 className="text-xl font-extrabold text-navy sm:text-2xl">
                {currentQ.question[locale]}
              </h2>
              <p className="mt-1 text-sm font-medium text-ink/75">
                {t.stories.moralLabel}: {selectedStory.moral[locale]}
              </p>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-3">
            {currentQ.options.map((opt, idx) => {
              const chosen = quizAnswer === idx;
              const isCorrect = idx === currentQ.correctIndex;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => submitAnswer(idx)}
                  className={`rounded-2xl border-2 px-5 py-3.5 text-left text-base font-bold transition ${
                    chosen
                      ? isCorrect
                        ? "border-olive bg-olive text-white"
                        : "border-burgundy bg-pink-card text-ink"
                      : "border-navy/20 bg-cream hover:border-burgundy"
                  }`}
                >
                  {opt[locale]}
                </button>
              );
            })}
          </div>

          {quizAnswer !== null && (
            <div className="mt-4 rounded-2xl bg-beige p-4 text-sm font-bold text-navy sm:text-base">
              {quizAnswer === currentQ.correctIndex
                ? `${pickRandomLine(t.chinnu.win, 0)} ${currentQ.explanation[locale]}`
                : pickRandomLine(t.chinnu.tryAgain, 0)}
            </div>
          )}

          {quizDone && (
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-olive-soft p-4">
              <span className="font-extrabold text-olive">
                ★ {t.stories.completed} (+3 Stars!)
              </span>
              <button
                type="button"
                onClick={() => setSelectedStory(null)}
                className="cb-btn-burgundy rounded-full px-5 py-2 text-sm font-bold"
              >
                {t.stories.backToList}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
