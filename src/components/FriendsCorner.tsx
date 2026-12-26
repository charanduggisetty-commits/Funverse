"use client";

import React, { useEffect, useRef, useState } from "react";
import { useApp } from "./AppContext";
import { AmmuluMascot } from "./AmmuluMascot";
import { BoltRobot, CherryFriend, GajaElephant, TaraAstronaut } from "./Characters";
import { ORIGINAL_FRIENDS, type FriendId, type FriendProfile } from "@/data/characters";
import { speakText, stopSpeaking } from "@/lib/audio";

type LineKind = "greeting" | "joke" | "hint";

const ECHO_PROFILES: Record<
  FriendId,
  { label: string; rate: number; echoDelay?: number; echoGain?: number; emoji: string }
> = {
  ammulu: { label: "Sweet Fox Chirp Echo", rate: 1.38, echoDelay: 0.14, echoGain: 0.25, emoji: "🦊" },
  cherry: { label: "Playful Squeaky Echo", rate: 1.28, echoDelay: 0.18, echoGain: 0.22, emoji: "😄" },
  gaja: { label: "Giggly Trumpet Echo", rate: 1.52, echoDelay: 0.12, echoGain: 0.2, emoji: "🐘" },
  tara: { label: "Cosmic Space Echo", rate: 1.15, echoDelay: 0.26, echoGain: 0.36, emoji: "🚀" },
  bolt: { label: "Tiny Deep Robot Echo", rate: 0.78, echoDelay: 0.15, echoGain: 0.3, emoji: "🤖" },
};

export function FriendsCorner() {
  const { t, locale, speechLocale, soundOn, voiceSpeed, micConsentGranted, grantMicConsent } = useApp();
  const [selected, setSelected] = useState<FriendProfile>(ORIGINAL_FRIENDS[0]);
  const [lineKind, setLineKind] = useState<LineKind>("greeting");
  const [speakingId, setSpeakingId] = useState<FriendId | null>(null);
  const [voiceNote, setVoiceNote] = useState<string | null>(null);

  // On-device funny voice echo state for ALL friends (strictly in-memory, NEVER saved or uploaded!)
  const [showMicModal, setShowMicModal] = useState(false);
  const [recordingFor, setRecordingFor] = useState<FriendId | null>(null);
  const [echoStatus, setEchoStatus] = useState<string | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      stopSpeaking();
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      if (recorderRef.current && recorderRef.current.state !== "inactive") {
        recorderRef.current.stop();
      }
      streamRef.current?.getTracks().forEach((tr) => tr.stop());
    };
  }, []);

  const sayLine = async (friend: FriendProfile, kind: LineKind) => {
    setSelected(friend);
    setLineKind(kind);
    setVoiceNote(null);
    const text = friend[kind][locale];
    if (!soundOn) return;
    setSpeakingId(friend.id);
    const pitch =
      friend.id === "ammulu" ? 1.25 : friend.id === "gaja" ? 1.32 : friend.id === "bolt" ? 0.85 : 1.1;
    const res = await speakText(text, speechLocale, () => setSpeakingId(null), {
      rate: voiceSpeed,
      pitch,
    });
    if (!res.spoke) {
      setSpeakingId(null);
      setVoiceNote(t.stories.voiceUnavailable);
    }
  };

  const runFriendEcho = async (friend: FriendProfile) => {
    setEchoStatus(null);
    if (
      typeof window === "undefined" ||
      !navigator.mediaDevices?.getUserMedia ||
      typeof MediaRecorder === "undefined"
    ) {
      setEchoStatus(t.ask.micUnavailable);
      return;
    }

    const profile = ECHO_PROFILES[friend.id];
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });
      streamRef.current = stream;
      const chunks: BlobPart[] = [];
      const recorder = new MediaRecorder(stream);
      recorderRef.current = recorder;

      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) chunks.push(ev.data);
      };

      recorder.onstop = async () => {
        stream.getTracks().forEach((tr) => tr.stop());
        streamRef.current = null;
        setRecordingFor(null);
        try {
          const blob = new Blob(chunks, { type: recorder.mimeType || "audio/webm" });
          const arrayBuf = await blob.arrayBuffer();
          const Ctx =
            window.AudioContext ||
            (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
          const ctx = new Ctx();
          const decoded = await ctx.decodeAudioData(arrayBuf.slice(0));
          const src = ctx.createBufferSource();
          src.buffer = decoded;
          src.playbackRate.value = profile.rate;

          // Clean vocal chain: removes low rumble & keeps echo crisp without muddy resound
          const highPass = ctx.createBiquadFilter();
          highPass.type = "highpass";
          highPass.frequency.value = 140;
          const comp = ctx.createDynamicsCompressor();
          comp.threshold.value = -20;
          comp.ratio.value = 4;

          src.connect(highPass);
          highPass.connect(comp);
          comp.connect(ctx.destination);
          if (profile.echoDelay && profile.echoGain) {
            const delay = ctx.createDelay(0.6);
            delay.delayTime.value = profile.echoDelay;
            const wet = ctx.createGain();
            wet.gain.value = Math.min(0.16, profile.echoGain);
            comp.connect(delay);
            delay.connect(wet);
            wet.connect(ctx.destination);
          }

          setSpeakingId(friend.id);
          setEchoStatus(
            `${profile.emoji} ${friend.name[locale]} echoed you in ${profile.label} (on-device only, never saved)!`
          );
          src.onended = () => {
            setSpeakingId(null);
            setTimeout(() => void ctx.close().catch(() => {}), 700);
          };
          src.start();
        } catch {
          setEchoStatus("Could not play back audio on this device. Nothing was saved.");
        }
      };

      setRecordingFor(friend.id);
      setEchoStatus(
        `${profile.emoji} ${friend.name[locale]} is listening for up to 4 seconds...`
      );
      recorder.start();
      timeoutRef.current = setTimeout(() => {
        if (recorder.state !== "inactive") recorder.stop();
      }, 4000);
    } catch {
      setRecordingFor(null);
      setEchoStatus("Microphone permission was not granted.");
    }
  };

  const handleEchoClick = (friend: FriendProfile) => {
    if (recordingFor) {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      if (recorderRef.current && recorderRef.current.state !== "inactive") {
        recorderRef.current.stop();
      }
      return;
    }
    if (!micConsentGranted) {
      setShowMicModal(true);
      return;
    }
    void runFriendEcho(friend);
  };

  const renderAvatar = (id: FriendId, size: number) => {
    const speaking = speakingId === id;
    if (id === "ammulu") return <AmmuluMascot mood={speaking ? "talking" : "happy"} size={size} />;
    if (id === "cherry") return <CherryFriend size={size} speaking={speaking} />;
    if (id === "gaja") return <GajaElephant size={size} speaking={speaking} />;
    if (id === "tara") return <TaraAstronaut size={size} speaking={speaking} />;
    return <BoltRobot size={size} speaking={speaking} />;
  };

  const activeEcho = ECHO_PROFILES[selected.id];

  return (
    <section className="cb-card border-2 border-[#C9B38F] bg-white p-5 shadow-md sm:p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-xl font-extrabold text-[#2F261D] sm:text-2xl">
            Meet Foxy, Gaja &amp; All Friends — Funny Echo Voices!
          </h2>
          <p className="text-sm font-medium text-[#5A4B3C]">
            Every friend now has their own funny on-device echo voice (Fox, Squeaky, Trumpet, Space &amp; Robot)!
          </p>
        </div>
        <span className="rounded-full bg-[#FFF3B0] border border-[#C79A3B] px-3 py-0.5 text-xs font-extrabold text-[#2F261D]">
          5 Echo Voices Ready
        </span>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {ORIGINAL_FRIENDS.map((f) => {
          const active = selected.id === f.id;
          const profile = ECHO_PROFILES[f.id];
          return (
            <button
              key={f.id}
              type="button"
              onClick={() => void sayLine(f, "greeting")}
              className={`cb-card cb-3d flex flex-col items-center border-2 p-3 text-center transition ${f.cardClass} ${
                active ? "ring-4 ring-[#F2B93B]" : ""
              }`}
            >
              {renderAvatar(f.id, 84)}
              <span className="mt-1.5 text-sm font-extrabold text-[#2F261D]">
                {f.id === "ammulu" ? "Foxy" : f.name[locale]}
              </span>
              <span className="mt-0.5 rounded-full bg-white/85 px-2 py-0.5 text-[10px] font-bold text-[#6B4F3A]">
                {profile.emoji} {profile.label.split(" ")[0]} Echo
              </span>
            </button>
          );
        })}
      </div>

      {/* Selected character speech bubble & controls */}
      <div className="mt-4 rounded-2xl border-2 border-[#DECDB0] bg-[#FAF6ED] p-4">
        <p className="text-base font-bold text-[#2F261D]">
          <span className="text-[#6B4F3A]">
            {selected.id === "ammulu" ? "Foxy" : selected.name[locale]}:
          </span>{" "}
          {selected[lineKind][locale]}
        </p>

        <div className="mt-3 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => void sayLine(selected, "greeting")}
            className="cb-btn-yellow rounded-full px-4 py-1.5 text-xs font-extrabold sm:text-sm"
          >
            👋 Greeting
          </button>
          <button
            type="button"
            onClick={() => void sayLine(selected, "joke")}
            className="cb-btn-orange rounded-full px-4 py-1.5 text-xs font-extrabold sm:text-sm"
          >
            😄 Joke
          </button>
          <button
            type="button"
            onClick={() => void sayLine(selected, "hint")}
            className="rounded-full border-2 border-[#4F8A5B] bg-[#E8F4E5] px-4 py-1.5 text-xs font-extrabold text-[#1F4A2E] sm:text-sm"
          >
            💡 Hint
          </button>
          <button
            type="button"
            onClick={() => handleEchoClick(selected)}
            className={`rounded-full border-2 px-4 py-1.5 text-xs font-extrabold transition sm:text-sm ${
              recordingFor === selected.id
                ? "border-[#9E2A3B] bg-[#9E2A3B] text-white animate-pulse"
                : "border-[#F47A38] bg-[#FFF0E6] text-[#9E3D0F] hover:scale-105"
            }`}
          >
            {recordingFor === selected.id
              ? "⏹ Stop & Echo!"
              : `🎤 ${activeEcho.label}`}
          </button>
        </div>

        {voiceNote && (
          <p className="mt-2 text-xs font-semibold text-[#6B4F3A]">{voiceNote}</p>
        )}
        {echoStatus && (
          <p className="mt-2 rounded-xl bg-[#FFF3D1] border border-[#C79A3B]/50 px-3 py-1.5 text-xs font-bold text-[#2F261D]">
            {echoStatus}
          </p>
        )}
      </div>

      {/* Friendly mic notice before echo recording */}
      {showMicModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 p-4">
          <div
            role="dialog"
            aria-modal="true"
            className="w-full max-w-md rounded-3xl border-4 border-[#C79A3B] bg-white p-6 shadow-xl"
          >
            <h3 className="text-xl font-extrabold text-[#2F261D]">
              Turn On Microphone for Echo?
            </h3>
            <p className="mt-2 text-sm font-medium text-[#5A4B3C]">
              Tap Allow to hear your funny voice echoed by {selected.id === "ammulu" ? "Foxy" : selected.name[locale]}. Everything stays strictly in memory on your device — nothing is ever saved or uploaded!
            </p>
            <div className="mt-5 flex flex-col gap-2">
              <button
                type="button"
                onClick={() => {
                  grantMicConsent();
                  setShowMicModal(false);
                  void runFriendEcho(selected);
                }}
                className="cb-btn-orange rounded-full px-5 py-2.5 text-sm font-extrabold"
              >
                Allow Mic &amp; Echo!
              </button>
              <button
                type="button"
                onClick={() => setShowMicModal(false)}
                className="rounded-full border-2 border-[#DECDB0] bg-[#FAF6ED] px-5 py-2 text-sm font-bold text-[#2F261D]"
              >
                Not Now
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
