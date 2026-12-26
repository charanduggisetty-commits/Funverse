"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { LOCALES, isLocaleCode, getSpeechLocale, type TranslationDict } from "@/i18n";
import {
  STORAGE_KEYS,
  addStarsToProgress,
  createInitialProgress,
  normalizeUsageDate,
} from "@/lib/progress";
import { playHappyChime, stopSpeaking } from "@/lib/audio";
import type { AgeGroup, ChildProgress, LocaleCode, SpeechLocale } from "@/types";

interface AppContextValue {
  locale: LocaleCode;
  speechLocale: SpeechLocale;
  t: TranslationDict;
  setLocale: (code: LocaleCode) => void;
  ageGroup: AgeGroup;
  setAgeGroup: (age: AgeGroup) => void;
  soundOn: boolean;
  setSoundOn: (on: boolean) => void;
  reduceMotion: boolean;
  setReduceMotion: (reduced: boolean) => void;
  darkMode: boolean;
  setDarkMode: (dark: boolean) => void;
  voiceSpeed: 0.5 | 1 | 1.5;
  setVoiceSpeed: (speed: 0.5 | 1 | 1.5) => void;
  progress: ChildProgress;
  awardStars: (count: number) => void;
  markStoryRead: (storyId: string) => void;
  markGamePlayed: (gameId: string) => void;
  markQuizCompleted: () => void;
  dailyLimitMinutes: number;
  setDailyLimitMinutes: (mins: number) => void;
  isDailyLimitReached: boolean;
  /** Session-only parental consent for microphone usage (never persisted across reloads). */
  micConsentGranted: boolean;
  grantMicConsent: () => void;
  revokeMicConsent: () => void;
  resetAllLocalData: () => void;
  hydrated: boolean;
}

const AppContext = createContext<AppContextValue | null>(null);

function isAgeGroup(value: unknown): value is AgeGroup {
  return value === "5-7" || value === "8-11" || value === "12-15";
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<LocaleCode>("en");
  const [ageGroup, setAgeGroupState] = useState<AgeGroup>("8-11");
  const [soundOn, setSoundOnState] = useState<boolean>(true);
  const [reduceMotion, setReduceMotionState] = useState<boolean>(false);
  const [darkMode, setDarkModeState] = useState<boolean>(false);
  const [voiceSpeed, setVoiceSpeedState] = useState<0.5 | 1 | 1.5>(1);
  const [dailyLimitMinutes, setDailyLimitState] = useState<number>(60);
  const [progress, setProgress] = useState<ChildProgress>(createInitialProgress);
  const [micConsentGranted, setMicConsentGranted] = useState<boolean>(false);
  const [hydrated, setHydrated] = useState<boolean>(false);

  // Hydrate minimal non-PII local preferences on mount
  useEffect(() => {
    try {
      const savedLocale = localStorage.getItem(STORAGE_KEYS.locale);
      if (isLocaleCode(savedLocale)) setLocaleState(savedLocale);

      const savedAge = localStorage.getItem(STORAGE_KEYS.ageGroup);
      if (isAgeGroup(savedAge)) setAgeGroupState(savedAge);

      const savedSound = localStorage.getItem(STORAGE_KEYS.sound);
      if (savedSound === "false") setSoundOnState(false);

      const savedMotion = localStorage.getItem("chullbull_reduce_motion_v1");
      if (savedMotion === "true") {
        setReduceMotionState(true);
      } else if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
        setReduceMotionState(true);
      }

      const savedTheme = localStorage.getItem("funverse_dark_mode_v1");
      if (savedTheme === "true") setDarkModeState(true);

      const savedSpeed = Number(localStorage.getItem("funverse_voice_speed_v1"));
      if (savedSpeed === 0.5 || savedSpeed === 1 || savedSpeed === 1.5) {
        setVoiceSpeedState(savedSpeed);
      }

      const savedLimit = Number(localStorage.getItem(STORAGE_KEYS.dailyLimit));
      if (Number.isFinite(savedLimit) && savedLimit >= 5 && savedLimit <= 240) {
        setDailyLimitState(Math.round(savedLimit));
      }

      const rawProgress = localStorage.getItem(STORAGE_KEYS.progress);
      if (rawProgress) {
        const parsed = JSON.parse(rawProgress) as Partial<ChildProgress>;
        setProgress(
          normalizeUsageDate({
            ...createInitialProgress(),
            ...parsed,
            storiesRead: Array.isArray(parsed.storiesRead) ? parsed.storiesRead : [],
            gamesPlayed: Array.isArray(parsed.gamesPlayed) ? parsed.gamesPlayed : [],
            badges: Array.isArray(parsed.badges) ? parsed.badges : [],
            stars: typeof parsed.stars === "number" ? parsed.stars : 0,
            quizzesCompleted:
              typeof parsed.quizzesCompleted === "number" ? parsed.quizzesCompleted : 0,
            minutesUsedToday:
              typeof parsed.minutesUsedToday === "number" ? parsed.minutesUsedToday : 0,
          })
        );
      }
    } catch {
      // Ignore storage failures
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (typeof document !== "undefined") {
      document.documentElement.lang = locale;
      document.documentElement.dataset.age = ageGroup;
      document.documentElement.dataset.motion = reduceMotion ? "reduced" : "full";
      document.documentElement.dataset.theme = darkMode ? "dark" : "light";
    }
  }, [locale, ageGroup, reduceMotion, darkMode]);

  // Increment daily play time counter gently once per minute while active
  useEffect(() => {
    if (!hydrated) return;
    const timer = setInterval(() => {
      if (typeof document !== "undefined" && document.hidden) return;
      setProgress((prev) => {
        const normalized = normalizeUsageDate(prev);
        const next = {
          ...normalized,
          minutesUsedToday: normalized.minutesUsedToday + 1,
        };
        try {
          localStorage.setItem(STORAGE_KEYS.progress, JSON.stringify(next));
        } catch {
          // Ignore
        }
        return next;
      });
    }, 60_000);
    return () => clearInterval(timer);
  }, [hydrated]);

  const persistProgress = useCallback((updater: (p: ChildProgress) => ChildProgress) => {
    setProgress((prev) => {
      const next = updater(normalizeUsageDate(prev));
      try {
        localStorage.setItem(STORAGE_KEYS.progress, JSON.stringify(next));
      } catch {
        // Ignore
      }
      return next;
    });
  }, []);

  const setLocale = useCallback((code: LocaleCode) => {
    stopSpeaking();
    setLocaleState(code);
    try {
      localStorage.setItem(STORAGE_KEYS.locale, code);
    } catch {
      // Ignore
    }
  }, []);

  const setAgeGroup = useCallback((age: AgeGroup) => {
    setAgeGroupState(age);
    try {
      localStorage.setItem(STORAGE_KEYS.ageGroup, age);
    } catch {
      // Ignore
    }
  }, []);

  const setSoundOn = useCallback((on: boolean) => {
    if (!on) stopSpeaking();
    setSoundOnState(on);
    try {
      localStorage.setItem(STORAGE_KEYS.sound, String(on));
    } catch {
      // Ignore
    }
  }, []);

  const setReduceMotion = useCallback((reduced: boolean) => {
    setReduceMotionState(reduced);
    try {
      localStorage.setItem("chullbull_reduce_motion_v1", String(reduced));
    } catch {
      // Ignore
    }
  }, []);

  const setDarkMode = useCallback((dark: boolean) => {
    setDarkModeState(dark);
    try {
      localStorage.setItem("funverse_dark_mode_v1", String(dark));
    } catch {
      // Ignore
    }
  }, []);

  const setVoiceSpeed = useCallback((speed: 0.5 | 1 | 1.5) => {
    setVoiceSpeedState(speed);
    try {
      localStorage.setItem("funverse_voice_speed_v1", String(speed));
    } catch {
      // Ignore
    }
  }, []);

  const setDailyLimitMinutes = useCallback((mins: number) => {
    const safe = Math.max(5, Math.min(240, Math.round(mins)));
    setDailyLimitState(safe);
    try {
      localStorage.setItem(STORAGE_KEYS.dailyLimit, String(safe));
    } catch {
      // Ignore
    }
  }, []);

  const awardStars = useCallback(
    (count: number) => {
      persistProgress((prev) => addStarsToProgress(prev, count));
      if (soundOn) playHappyChime();
    },
    [persistProgress, soundOn]
  );

  const markStoryRead = useCallback(
    (storyId: string) => {
      persistProgress((prev) => ({
        ...prev,
        storiesRead: prev.storiesRead.includes(storyId)
          ? prev.storiesRead
          : [...prev.storiesRead, storyId],
      }));
    },
    [persistProgress]
  );

  const markGamePlayed = useCallback(
    (gameId: string) => {
      persistProgress((prev) => ({
        ...prev,
        gamesPlayed: prev.gamesPlayed.includes(gameId)
          ? prev.gamesPlayed
          : [...prev.gamesPlayed, gameId],
      }));
    },
    [persistProgress]
  );

  const markQuizCompleted = useCallback(() => {
    persistProgress((prev) => ({
      ...prev,
      quizzesCompleted: prev.quizzesCompleted + 1,
    }));
  }, [persistProgress]);

  const grantMicConsent = useCallback(() => setMicConsentGranted(true), []);
  const revokeMicConsent = useCallback(() => setMicConsentGranted(false), []);

  const resetAllLocalData = useCallback(() => {
    stopSpeaking();
    setMicConsentGranted(false);
    setProgress(createInitialProgress());
    setDailyLimitState(60);
    setSoundOnState(true);
    try {
      Object.values(STORAGE_KEYS).forEach((key) => localStorage.removeItem(key));
      localStorage.removeItem("chullbull_reduce_motion_v1");
    } catch {
      // Ignore
    }
  }, []);

  // Unlimited play anytime — no daily lockout screen
  const isDailyLimitReached = false;

  return (
    <AppContext.Provider
      value={{
        locale,
        speechLocale: getSpeechLocale(locale),
        t: LOCALES[locale],
        setLocale,
        ageGroup,
        setAgeGroup,
        soundOn,
        setSoundOn,
        reduceMotion,
        setReduceMotion,
        darkMode,
        setDarkMode,
        voiceSpeed,
        setVoiceSpeed,
        progress,
        awardStars,
        markStoryRead,
        markGamePlayed,
        markQuizCompleted,
        dailyLimitMinutes,
        setDailyLimitMinutes,
        isDailyLimitReached,
        micConsentGranted,
        grantMicConsent,
        revokeMicConsent,
        resetAllLocalData,
        hydrated,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error("useApp must be used inside AppProvider");
  }
  return ctx;
}
