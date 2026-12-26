"use client";

import React, { useMemo, useRef, useState } from "react";
import { useApp } from "@/components/AppContext";
import { RHYME_CATEGORIES, RHYMES_LIBRARY, type RhymeCategory, type RhymeSong } from "@/data/rhymes";
import { ToySvg } from "@/components/ToySvgs";
import { playHappyChime, playTone } from "@/lib/audio";
import { resolvePackedAudio } from "@/lib/audioPacks";
import { grantStickerGift } from "@/lib/stickers";

const PIANO_KEYS = [
  { note: "C4", sargam: "Sa", freq: 261.63 },
  { note: "D4", sargam: "Re", freq: 293.66 },
  { note: "E4", sargam: "Ga", freq: 329.63 },
  { note: "F4", sargam: "Ma", freq: 349.23 },
  { note: "G4", sargam: "Pa", freq: 392.0 },
  { note: "A4", sargam: "Dha", freq: 440.0 },
  { note: "B4", sargam: "Ni", freq: 493.88 },
  { note: "C5", sargam: "Sa+", freq: 523.25 },
];

const XYLO_BARS = [
  { label: "1", freq: 523.25, color: "#9E2A3B" },
  { label: "2", freq: 587.33, color: "#E8735A" },
  { label: "3", freq: 659.25, color: "#F2B93B" },
  { label: "4", freq: 698.46, color: "#4F8A5B" },
  { label: "5", freq: 783.99, color: "#4BA3E3" },
  { label: "6", freq: 880.0, color: "#6D5B97" },
  { label: "7", freq: 987.77, color: "#C56B8A" },
];

const DRUM_PADS = [
  { id: "kick", label: "Kick", emoji: "🥁", freq: 110, type: "sine" as OscillatorType, color: "#9E2A3B" },
  { id: "snare", label: "Snare", emoji: "💥", freq: 240, type: "triangle" as OscillatorType, color: "#E8735A" },
  { id: "tom", label: "Tom", emoji: "🪘", freq: 170, type: "sine" as OscillatorType, color: "#6B4F3A" },
  { id: "bell", label: "Bell", emoji: "🔔", freq: 880, type: "sine" as OscillatorType, color: "#F2B93B" },
  { id: "clap", label: "Clap", emoji: "👏", freq: 460, type: "square" as OscillatorType, color: "#4F8A5B" },
  { id: "sparkle", label: "Chime", emoji: "✨", freq: 740, type: "triangle" as OscillatorType, color: "#4BA3E3" },
];

const FEMALE_RHYME_IDS = new Set([
  "rhyme-1",
  "rhyme-2",
  "rhyme-3",
  "rhyme-4",
  "rhyme-5",
  "rhyme-6",
  "rhyme-8",
  "rhyme-9",
  "rhyme-10",
  "rhyme-11",
]);

interface BeatEvent {
  freq: number;
  type: OscillatorType;
  delayMs: number;
}

export default function MusicWorldPage() {
  const { soundOn, speechLocale, voiceSpeed, setVoiceSpeed, awardStars } = useApp();
  const [activeKey, setActiveKey] = useState<string | null>(null);
  const [recording, setRecording] = useState(false);
  const [recorded, setRecorded] = useState<BeatEvent[]>([]);
  const [noteCount, setNoteCount] = useState(0);
  const [playingRhyme, setPlayingRhyme] = useState<RhymeSong | null>(null);
  const [singLineIdx, setSingLineIdx] = useState(0);
  const [voiceGender, setVoiceGender] = useState<"female" | "male">("female");
  const [songMinutes, setSongMinutes] = useState<2 | 3 | 5>(2);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [rhymeCat, setRhymeCat] = useState<"All" | RhymeCategory>("All");
  const [rhymeSearch, setRhymeSearch] = useState("");
  const startTimeRef = useRef<number>(0);
  const stopFlagRef = useRef<boolean>(false);
  const clockRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const melodyRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const lineTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const mp3Ref = useRef<HTMLAudioElement | null>(null);

  const speedFactor = 1 / voiceSpeed;

  const filteredRhymes = useMemo(() => {
    const q = rhymeSearch.trim().toLowerCase();
    return RHYMES_LIBRARY.filter((r) => {
      if (rhymeCat !== "All" && r.category !== rhymeCat) return false;
      if (!q) return true;
      return (
        r.title.toLowerCase().includes(q) ||
        r.lyrics.join(" ").toLowerCase().includes(q) ||
        r.category.toLowerCase().includes(q)
      );
    });
  }, [rhymeCat, rhymeSearch]);

  const triggerNote = (keyId: string, freq: number, type: OscillatorType = "triangle", duration = 0.28) => {
    setActiveKey(keyId);
    setTimeout(() => setActiveKey((k) => (k === keyId ? null : k)), 180);
    if (soundOn) playTone(freq, duration, type, 0.11);
    if (recording) {
      setRecorded((prev) => [
        ...prev.slice(-60),
        { freq, type, delayMs: Date.now() - startTimeRef.current },
      ]);
    }
    setNoteCount((c) => {
      const next = c + 1;
      if (next === 12) awardStars(1);
      return next;
    });
  };

  const toggleRecord = () => {
    if (!recording) {
      setRecorded([]);
      startTimeRef.current = Date.now();
      setRecording(true);
    } else {
      setRecording(false);
      if (recorded.length > 0 && soundOn) playHappyChime();
    }
  };

  const replayBeat = () => {
    if (recorded.length === 0) return;
    recorded.forEach((ev) => {
      setTimeout(() => {
        if (soundOn) playTone(ev.freq, 0.24, ev.type, 0.1);
      }, ev.delayMs * speedFactor);
    });
  };

  const stopRhyme = () => {
    stopFlagRef.current = true;
    if (clockRef.current) {
      clearInterval(clockRef.current);
      clockRef.current = null;
    }
    if (melodyRef.current) {
      clearInterval(melodyRef.current);
      melodyRef.current = null;
    }
    if (lineTimerRef.current) {
      clearTimeout(lineTimerRef.current);
      lineTimerRef.current = null;
    }
    if (mp3Ref.current) {
      mp3Ref.current.pause();
      mp3Ref.current = null;
    }
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setPlayingRhyme(null);
    setElapsedSec(0);
  };

  const playRhyme = (song: RhymeSong) => {
    stopRhyme();
    stopFlagRef.current = false;
    setPlayingRhyme(song);
    setSingLineIdx(0);
    setElapsedSec(0);

    const totalSec = songMinutes * 60;
    const startedAt = Date.now();
    clockRef.current = setInterval(() => {
      const passed = Math.floor((Date.now() - startedAt) / 1000);
      setElapsedSec(Math.min(totalSec, passed));
      if (passed >= totalSec) {
        stopRhyme();
        awardStars(2);
        grantStickerGift("Music");
      }
    }, 500);

    // Build rich melodious Verse + Chorus cycle
    const hasChorus = song.lyrics.some((l) => /chorus/i.test(l));
    const chorusLine = hasChorus
      ? song.lyrics.find((l) => /chorus/i.test(l)) ?? `Chorus: La la la, sing with me!`
      : `Chorus: ${song.lyrics[0].replace(/[!,]+$/, "")} — la la la, sing happily!`;
    const baseVerses = song.lyrics.filter((l) => !/chorus/i.test(l));
    const singLines = [...baseVerses, chorusLine, `♪ Repeat Chorus: ${chorusLine.replace(/^Chorus:\s*/i, "")}`];

    // Gentle continuous melodious backing track (music-box harp pulse)
    if (soundOn) {
      let noteStep = 0;
      melodyRef.current = setInterval(() => {
        if (stopFlagRef.current) return;
        const n = song.notes[noteStep % song.notes.length];
        playTone(n.freq, 0.34, "sine", 0.025);
        if (noteStep % 2 === 0) {
          playTone(n.freq * 1.25, 0.28, "triangle", 0.015);
        }
        noteStep += 1;
      }, Math.max(280, Math.round(480 / voiceSpeed)));
    }

    // If Female version & real studio Female MP3 exists, play it seamlessly in a 2–5m loop!
    if (voiceGender === "female" && FEMALE_RHYME_IDS.has(song.id) && soundOn) {
      const audio = new Audio();
      audio.playbackRate = voiceSpeed;
      audio.volume = 0.98;
      mp3Ref.current = audio;
      void resolvePackedAudio(`/audio/rhymes/female/${song.id}.mp3`).then((url) => {
        if (stopFlagRef.current) return;
        audio.src = url;
        void audio.play().catch(() => {});
      });
      audio.onended = () => {
        if (stopFlagRef.current) return;
        const passed = Math.floor((Date.now() - startedAt) / 1000);
        if (passed < totalSec) {
          lineTimerRef.current = setTimeout(() => {
            if (stopFlagRef.current) return;
            audio.currentTime = 0;
            void audio.play().catch(() => {});
          }, 900);
        } else {
          stopRhyme();
          awardStars(2);
        }
      };
      // Advance lyric highlight gently while studio Female voice sings
      let hIdx = 0;
      const highlightCycle = () => {
        if (stopFlagRef.current) return;
        setSingLineIdx(hIdx % singLines.length);
        hIdx += 1;
        lineTimerRef.current = setTimeout(highlightCycle, Math.round(3200 / voiceSpeed));
      };
      highlightCycle();
      void audio.play().catch(() => {});
      return;
    }

    const pickClearVoice = () => {
      if (typeof window === "undefined" || !("speechSynthesis" in window)) return null;
      const voices = window.speechSynthesis.getVoices();
      const isFem = (n: string) =>
        /female|woman|neerja|shruti|swara|pallavi|sobhana|heera|kalpana|veena|samantha|aria|jenny|zira|karen/i.test(
          n
        );
      const isMal = (n: string) =>
        /male|man|ravi|prabhat|madhur|mohan|david|mark|guy|daniel|james|george|rishi/i.test(n);
      const matcher = voiceGender === "female" ? isFem : isMal;
      return (
        voices.find((v) => matcher(v.name) && v.lang.toLowerCase().startsWith("en")) ??
        voices.find((v) => matcher(v.name)) ??
        voices.find((v) => v.lang.toLowerCase().startsWith("en")) ??
        null
      );
    };

    let idx = 0;
    const singLine = () => {
      if (stopFlagRef.current) return;
      const passed = Math.floor((Date.now() - startedAt) / 1000);
      if (passed >= totalSec) {
        stopRhyme();
        awardStars(2);
        return;
      }

      const linePos = idx % singLines.length;
      setSingLineIdx(linePos);
      const rawLine = singLines[linePos];
      const isChorus = /chorus/i.test(rawLine);
      const spokenLine = rawLine.replace(/^(♪\s*)?(Repeat\s+)?Chorus:\s*/i, "");

      if (soundOn) {
        const note = song.notes[linePos % song.notes.length];
        const base = isChorus ? note.freq * 1.122 : note.freq;
        playTone(base, 0.34, "triangle", 0.068);
        setTimeout(() => playTone(base * 1.25, 0.26, "sine", 0.032), 160);
        if (isChorus) {
          setTimeout(() => playTone(base * 1.5, 0.26, "sine", 0.028), 320);
        }
      }

      if (soundOn && typeof window !== "undefined" && "speechSynthesis" in window) {
        const utter = new SpeechSynthesisUtterance(spokenLine);
        const v = pickClearVoice();
        if (v) {
          utter.voice = v;
          utter.lang = v.lang;
        } else {
          utter.lang = speechLocale.startsWith("en") ? speechLocale : "en-IN";
        }
        utter.pitch =
          voiceGender === "female"
            ? isChorus ? 1.2 : 1.1
            : isChorus ? 1.02 : 0.94;
        utter.rate = Math.max(0.55, Math.min(1.25, voiceSpeed * (isChorus ? 0.9 : 0.84)));
        utter.volume = 0.98;
        utter.onend = () => {
          idx += 1;
          const pauseMs = linePos === singLines.length - 1 ? 1600 : isChorus ? 450 : 300;
          lineTimerRef.current = setTimeout(singLine, pauseMs);
        };
        utter.onerror = () => {
          idx += 1;
          lineTimerRef.current = setTimeout(singLine, 350);
        };
        window.speechSynthesis.speak(utter);
      } else {
        idx += 1;
        lineTimerRef.current = setTimeout(singLine, 1650);
      }
    };
    singLine();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="inline-block rounded-full bg-brown px-3 py-0.5 text-xs font-extrabold uppercase text-white">
            🎵 Funverse Music Studio · 50 Rhymes!
          </span>
          <h1 className="mt-1 text-3xl font-extrabold text-[#2F261D]">Musical World</h1>
          <p className="mt-1 text-sm font-medium text-[#5A4B3C]">
            Sing along with 50 fun rhymes, play piano, xylophone &amp; drums, and record your own beat!
          </p>
        </div>
        <ToySvg kind="top" size={76} />
      </div>

      {/* Active Rhyme Sing-Along Stage */}
      {playingRhyme && (
        <section className="cb-card cb-3d border-4 border-[#C79A3B] bg-gradient-to-br from-[#FFF3B0] via-white to-[#F2E9D8] p-5 shadow-xl">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-2xl font-extrabold text-[#2F261D]">
              {playingRhyme.emoji} Now Singing: {playingRhyme.title}
            </h2>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-[#2E6B40] px-3 py-1 text-xs font-extrabold text-white">
                ⏱ {String(Math.floor(elapsedSec / 60)).padStart(2, "0")}:
                {String(elapsedSec % 60).padStart(2, "0")} / {String(songMinutes).padStart(2, "0")}:00
              </span>
              <span className="rounded-full bg-[#F47A38] px-3 py-1 text-xs font-extrabold text-white">
                {voiceGender === "female" ? "♀ Sweet Female Voice" : "♂ Friendly Male Voice"}
              </span>
              <button
                type="button"
                onClick={stopRhyme}
                className="rounded-full bg-[#9E2A3B] px-4 py-1 text-xs font-extrabold text-white"
              >
                ⏹ Stop
              </button>
            </div>
          </div>
          <div className="mt-3 space-y-1.5 rounded-2xl border border-[#C9B38F] bg-white/90 p-4 text-center">
            {(() => {
              const hasChorus = playingRhyme.lyrics.some((l) => /chorus/i.test(l));
              const chorusLine = hasChorus
                ? playingRhyme.lyrics.find((l) => /chorus/i.test(l)) ?? `Chorus: La la la, sing with me!`
                : `Chorus: ${playingRhyme.lyrics[0].replace(/[!,]+$/, "")} — la la la, sing happily!`;
              const baseVerses = playingRhyme.lyrics.filter((l) => !/chorus/i.test(l));
              return [...baseVerses, chorusLine, `♪ Repeat Chorus: ${chorusLine.replace(/^Chorus:\s*/i, "")}`];
            })().map((line, i) => (
              <p
                key={i}
                className={`rounded-xl px-3 py-1 transition ${
                  i === singLineIdx
                    ? "bg-[#FFF3B0] text-lg font-extrabold text-[#9E2A3B] scale-[1.03] sm:text-xl"
                    : /chorus/i.test(line)
                      ? "bg-[#FCE8EE]/70 text-base font-extrabold text-[#9E2A3B]/85"
                      : "text-base font-bold text-[#2F261D]/70 sm:text-lg"
                }`}
              >
                ♪ {line}
              </p>
            ))}
          </div>
        </section>
      )}

      {/* 50 Rhymes Library */}
      <section className="cb-card border-2 border-[#C9B38F] bg-white p-5 shadow-md space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-xl font-extrabold text-[#2F261D]">
            🎶 50 Fun Rhymes &amp; Jungle Songs (Verse + Chorus)
          </h2>
          <div className="flex flex-wrap items-center gap-2">
            {/* 2–5 Minute Melodious Length Selector */}
            <div className="flex items-center gap-0.5 rounded-full border-2 border-[#4F8A5B]/50 bg-[#F1F7E9] p-0.5">
              {([2, 3, 5] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setSongMinutes(m)}
                  className={`rounded-full px-2.5 py-0.5 text-xs font-extrabold ${
                    songMinutes === m ? "bg-[#2E6B40] text-white" : "text-[#1F4A2E]"
                  }`}
                >
                  {m}m
                </button>
              ))}
            </div>
            <div className="flex items-center gap-0.5 rounded-full border-2 border-[#C79A3B] bg-[#FAF6ED] p-0.5">
              <button
                type="button"
                onClick={() => setVoiceGender("female")}
                className={`rounded-full px-2.5 py-0.5 text-xs font-extrabold ${
                  voiceGender === "female" ? "bg-[#F47A38] text-white" : "text-[#2F261D]"
                }`}
              >
                ♀ Female
              </button>
              <button
                type="button"
                onClick={() => setVoiceGender("male")}
                className={`rounded-full px-2.5 py-0.5 text-xs font-extrabold ${
                  voiceGender === "male" ? "bg-[#6B4F3A] text-white" : "text-[#2F261D]"
                }`}
              >
                ♂ Male
              </button>
            </div>
            <span className="rounded-full bg-[#FFF3B0] border border-[#C79A3B] px-3 py-0.5 text-xs font-extrabold text-[#2F261D]">
              Showing {filteredRhymes.length} / {RHYMES_LIBRARY.length}
            </span>
          </div>
        </div>

        <input
          type="search"
          value={rhymeSearch}
          onChange={(e) => setRhymeSearch(e.target.value)}
          placeholder="Search all 50 rhymes..."
          className="w-full rounded-full border-2 border-[#DECDB0] bg-[#FAF6ED] px-4 py-2 text-sm font-semibold text-[#2F261D] focus:border-[#C79A3B] focus:outline-none"
        />

        <div className="flex flex-wrap items-center gap-2">
          {RHYME_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setRhymeCat(cat)}
              className={`rounded-full border-2 px-3.5 py-1 text-xs font-extrabold transition ${
                rhymeCat === cat
                  ? "border-[#6B4F3A] bg-[#6B4F3A] text-white"
                  : "border-[#DECDB0] bg-[#FAF6ED] text-[#2F261D] hover:border-[#C79A3B]"
              }`}
            >
              {cat === "All" ? `All (${RHYMES_LIBRARY.length})` : cat}
            </button>
          ))}
        </div>

        <div className="grid max-h-[420px] grid-cols-1 gap-2.5 overflow-y-auto pr-1 sm:grid-cols-2 lg:grid-cols-3">
          {filteredRhymes.map((song, idx) => {
            const active = playingRhyme?.id === song.id;
            return (
              <button
                key={song.id}
                type="button"
                onClick={() => playRhyme(song)}
                className={`flex items-center gap-3 rounded-2xl border-2 p-3 text-left transition hover:scale-[1.02] ${
                  active
                    ? "border-[#F47A38] bg-[#FFF3B0] shadow-md"
                    : "border-[#E3D4B9] bg-[#FAF6ED] hover:border-[#C79A3B]"
                }`}
              >
                <span className="text-3xl">{song.emoji}</span>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-extrabold text-[#2F261D]">
                    {idx + 1}. {song.title}
                  </div>
                  <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#6B4F3A]">
                    <span>{song.category}</span>
                    {FEMALE_RHYME_IDS.has(song.id) && (
                      <span className="rounded-full bg-[#F47A38] px-1.5 py-0 text-[9px] font-extrabold text-white">
                        ♀ Studio
                      </span>
                    )}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Recorder & Speed Controls */}
      <section className="cb-card cb-3d border-2 border-[#C79A3B]/50 bg-gradient-to-br from-butter/70 via-white to-beige p-5 shadow-md space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={toggleRecord}
              className={`rounded-full px-5 py-2 text-sm font-extrabold shadow transition ${
                recording ? "bg-[#9E2A3B] text-white animate-pulse" : "cb-btn-orange"
              }`}
            >
              {recording ? "⏹ Stop Recording" : "⏺ Record Beat"}
            </button>
            <button
              type="button"
              disabled={recorded.length === 0}
              onClick={replayBeat}
              className="cb-btn-olive rounded-full px-5 py-2 text-sm font-extrabold disabled:opacity-45"
            >
              ▶ Replay ({recorded.length})
            </button>
            <span className="rounded-full bg-white px-3 py-1 text-xs font-extrabold text-[#2F261D]">
              Notes played: {noteCount}
            </span>
          </div>

          <div className="flex items-center gap-1 rounded-full border-2 border-brown/30 bg-white p-1">
            <span className="px-2 text-xs font-extrabold text-[#2F261D]">Speed:</span>
            {([0.5, 1, 1.5] as const).map((sp) => (
              <button
                key={sp}
                type="button"
                onClick={() => setVoiceSpeed(sp)}
                className={`rounded-full px-2.5 py-0.5 text-xs font-extrabold ${
                  voiceSpeed === sp ? "bg-[#6B4F3A] text-white" : "text-[#2F261D] hover:bg-beige"
                }`}
              >
                {sp === 1 ? "1.0x" : `${sp}x`}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Piano */}
      <section className="cb-card border-2 border-[#C9B38F] bg-white p-5 shadow-md">
        <h2 className="mb-3 text-xl font-extrabold text-[#2F261D]">🎹 Happy Piano (Sa–Re–Ga–Ma)</h2>
        <div className="grid grid-cols-4 gap-2 sm:grid-cols-8">
          {PIANO_KEYS.map((k) => {
            const active = activeKey === k.note;
            return (
              <button
                key={k.note}
                type="button"
                onClick={() => triggerNote(k.note, k.freq, "triangle", 0.34)}
                className={`flex h-32 flex-col items-center justify-end rounded-2xl border-2 border-charcoal/30 pb-3 font-extrabold transition ${
                  active
                    ? "translate-y-1 bg-butter shadow-inner"
                    : "bg-gradient-to-b from-white to-ivory shadow-md hover:bg-butter/40"
                }`}
              >
                <span className="text-base text-[#F47A38]">{k.sargam}</span>
                <span className="text-xs text-charcoal/60">{k.note}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Rainbow Xylophone */}
      <section className="cb-card border-2 border-[#C9B38F] bg-[#FAF6ED] p-5 shadow-md">
        <h2 className="mb-3 text-xl font-extrabold text-[#2F261D]">🌈 Rainbow Xylophone</h2>
        <div className="flex items-end justify-center gap-2 sm:gap-3">
          {XYLO_BARS.map((bar, idx) => {
            const active = activeKey === `x-${bar.label}`;
            return (
              <button
                key={bar.label}
                type="button"
                onClick={() => triggerNote(`x-${bar.label}`, bar.freq, "sine", 0.36)}
                style={{ backgroundColor: bar.color, height: `${148 - idx * 12}px` }}
                className={`flex-1 max-w-[82px] rounded-2xl border-4 border-white text-lg font-extrabold text-white shadow-md transition ${
                  active ? "scale-95 brightness-125" : "hover:-translate-y-1"
                }`}
              >
                {bar.label}
              </button>
            );
          })}
        </div>
      </section>

      {/* Drum Kit */}
      <section className="cb-card border-2 border-[#C9B38F] bg-white p-5 shadow-md">
        <h2 className="mb-3 text-xl font-extrabold text-[#2F261D]">🥁 Crazy Drum Kit</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-6">
          {DRUM_PADS.map((p) => {
            const active = activeKey === `d-${p.id}`;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => triggerNote(`d-${p.id}`, p.freq, p.type, 0.16)}
                style={{ backgroundColor: p.color }}
                className={`flex h-24 flex-col items-center justify-center rounded-3xl border-4 border-white text-white shadow-md transition ${
                  active ? "scale-95 ring-4 ring-gold" : "hover:-translate-y-1"
                }`}
              >
                <span className="text-3xl">{p.emoji}</span>
                <span className="mt-1 text-xs font-extrabold">{p.label}</span>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
