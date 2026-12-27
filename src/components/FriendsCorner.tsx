"use client";

import React, { useEffect, useRef, useState } from "react";
import { useApp } from "./AppContext";
import { AmmuluMascot } from "./AmmuluMascot";
import { BoltRobot, CherryFriend, GajaElephant, TaraAstronaut } from "./Characters";
import { ORIGINAL_FRIENDS, type FriendId, type FriendProfile } from "@/data/characters";
import { speakText, stopSpeaking } from "@/lib/audio";
import { BotanicalCorner } from "./PictureIcons";

type LineKind = "greeting" | "joke" | "hint";

const ECHO_PROFILES: Record<
  FriendId,
  { label: string; rate: number; echoDelay: number; echoGain: number; motion: string }
> = {
  ammulu: { label: "Sweet Fox Echo", rate: 1.38, echoDelay: 0.14, echoGain: 0.15, motion: "Ears Perk" },
  cherry: { label: "Playful Echo", rate: 1.28, echoDelay: 0.18, echoGain: 0.14, motion: "Happy Hop" },
  gaja: { label: "Trumpet Echo", rate: 1.5, echoDelay: 0.12, echoGain: 0.14, motion: "Trunk Wave" },
  tara: { label: "Cosmic Echo", rate: 1.15, echoDelay: 0.24, echoGain: 0.16, motion: "Star Twinkle" },
  bolt: { label: "Robot Echo", rate: 0.8, echoDelay: 0.15, echoGain: 0.15, motion: "Pulse Glow" },
};

export function FriendsCorner() {
  const {
    t,
    locale,
    speechLocale,
    soundOn,
    voiceSpeed,
    setVoiceSpeed,
    micConsentGranted,
    grantMicConsent,
  } = useApp();
  const [selected, setSelected] = useState<FriendProfile>(ORIGINAL_FRIENDS[0]);
  const [lineKind, setLineKind] = useState<LineKind>("greeting");
  const [speakingId, setSpeakingId] = useState<FriendId | null>(null);
  const [voiceNote, setVoiceNote] = useState<string | null>(null);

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
      friend.id === "ammulu" ? 1.22 : friend.id === "gaja" ? 1.3 : friend.id === "bolt" ? 0.86 : 1.08;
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

          const highPass = ctx.createBiquadFilter();
          highPass.type = "highpass";
          highPass.frequency.value = 140;
          const comp = ctx.createDynamicsCompressor();
          comp.threshold.value = -20;
          comp.ratio.value = 4;

          src.connect(highPass);
          highPass.connect(comp);
          comp.connect(ctx.destination);

          const delay = ctx.createDelay(0.6);
          delay.delayTime.value = profile.echoDelay;
          const wet = ctx.createGain();
          wet.gain.value = profile.echoGain;
          comp.connect(delay);
          delay.connect(wet);
          wet.connect(ctx.destination);

          setSpeakingId(friend.id);
          setEchoStatus(
            `${friend.id === "ammulu" ? "Foxy (Ammulu)" : friend.name[locale]} echoed you in ${profile.label} — processed strictly on your device.`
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
        `${friend.id === "ammulu" ? "Foxy (Ammulu)" : friend.name[locale]} is listening for up to 4 seconds...`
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

  const displayName = (f: FriendProfile) =>
    f.id === "ammulu" ? "Foxy · Ammulu" : f.name[locale];
  const activeEcho = ECHO_PROFILES[selected.id];

  return (
    <section className="royal-frame relative overflow-hidden rounded-[2rem] bg-gradient-to-b from-[#EFF3F0] via-[#FAF8F5] to-[#FFFFFF] p-6 sm:p-8">
      <BotanicalCorner className="pointer-events-none absolute left-0 top-0" />
      <BotanicalCorner className="pointer-events-none absolute right-0 top-0 -scale-x-100" />

      <div className="relative z-10 mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-[#7C9082]">
            Botanical Echo Sanctuary
          </span>
          <h2 className="font-storybook mt-0.5 text-2xl font-bold text-[#2C3E35] sm:text-3xl">
            Five Echo Voice Companions
          </h2>
          <p className="mt-0.5 text-xs font-medium text-[#334155]/85 sm:text-sm">
            Tap Foxy, Cherry, Gaja, Tara, or Bolt to hear greetings, jokes, hints &amp; crisp on-device echo voices.
          </p>
        </div>

        {/* Speed controls tucked neatly inside the active voice player */}
        <div
          className="flex items-center gap-1 rounded-full border border-[#C5A059]/65 bg-white p-1 shadow-sm"
          role="group"
          aria-label="Voice speed"
        >
          <span className="px-2 text-[11px] font-bold text-[#7C9082]">Speed</span>
          {([0.5, 1, 1.5] as const).map((sp) => (
            <button
              key={sp}
              type="button"
              onClick={() => setVoiceSpeed(sp)}
              className={`rounded-full px-2.5 py-1 text-[11px] font-extrabold transition ${
                voiceSpeed === sp
                  ? "bg-[#2C3E35] text-[#FAF8F5]"
                  : "text-[#334155] hover:bg-[#EFF3F0]"
              }`}
            >
              {sp === 1 ? "1.0x" : `${sp}x`}
            </button>
          ))}
        </div>
      </div>

      {/* 5 Porcelain Pedestals with Concentric Champagne-Gold Sound Rings */}
      <div className="cb-3d-stage relative z-10 grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-5">
        {ORIGINAL_FRIENDS.map((f) => {
          const active = selected.id === f.id;
          const isSounding = speakingId === f.id || recordingFor === f.id;
          const profile = ECHO_PROFILES[f.id];
          return (
            <button
              key={f.id}
              type="button"
              onClick={() => void sayLine(f, "greeting")}
              className={`cb-3d group relative flex flex-col items-center overflow-hidden rounded-[1.5rem] border p-4 text-center transition ${
                active
                  ? "border-[#C5A059] bg-white shadow-[0_14px_30px_-14px_rgba(44,62,53,0.22),0_0_18px_rgba(197,160,89,0.28)]"
                  : "border-[#E2DDD4] bg-[#FAF8F5] hover:border-[#C5A059] hover:bg-white"
              }`}
            >
              {isSounding && (
                <span className="pointer-events-none absolute left-1/2 top-12 -translate-x-1/2 -translate-y-1/2" aria-hidden="true">
                  <span className="block h-20 w-20 rounded-full border-2 border-[#C5A059] animate-sound-ripple" />
                  <span
                    className="absolute inset-0 block h-20 w-20 rounded-full border-2 border-[#7C9082] animate-sound-ripple"
                    style={{ animationDelay: "0.45s" }}
                  />
                </span>
              )}

              <div className="relative z-10 transition-transform duration-300 group-hover:scale-105 group-hover:-translate-y-1">
                {renderAvatar(f.id, 84)}
              </div>
              <span className="font-storybook relative z-10 mt-2 text-sm font-bold text-[#2C3E35]">
                {displayName(f)}
              </span>
              <span
                className={`relative z-10 mt-0.5 rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                  active ? "bg-[#2C3E35] text-[#FAF8F5]" : "bg-[#EFF3F0] text-[#7C9082]"
                }`}
              >
                {profile.motion}
              </span>
            </button>
          );
        })}
      </div>

      {/* Selected Companion Dialogue Card */}
      <div className="relative z-10 mt-5 rounded-3xl border border-[#C5A059]/60 bg-white p-5 shadow-sm">
        <p className="font-storybook text-base font-semibold leading-snug text-[#2C3E35] sm:text-lg">
          <span className="text-[#E07A5F]">{displayName(selected)}:</span>{" "}
          {selected[lineKind][locale]}
        </p>

        <div className="mt-4 flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={() => void sayLine(selected, "greeting")}
            className="cb-btn-yellow rounded-full px-4 py-1.5 text-xs font-extrabold sm:text-sm"
          >
            Greeting
          </button>
          <button
            type="button"
            onClick={() => void sayLine(selected, "joke")}
            className="cb-btn-burgundy rounded-full px-4 py-1.5 text-xs font-extrabold sm:text-sm"
          >
            Tell a Joke
          </button>
          <button
            type="button"
            onClick={() => void sayLine(selected, "hint")}
            className="cb-btn-olive rounded-full px-4 py-1.5 text-xs font-extrabold sm:text-sm"
          >
            Kind Hint
          </button>
          <button
            type="button"
            onClick={() => handleEchoClick(selected)}
            className={`rounded-full border px-4 py-1.5 text-xs font-extrabold transition sm:text-sm ${
              recordingFor === selected.id
                ? "border-[#C5A059] bg-[#E07A5F] text-white animate-pulse"
                : "border-[#C5A059] bg-[#2C3E35] text-[#FAF8F5] hover:scale-[1.03]"
            }`}
          >
            {recordingFor === selected.id ? "Stop & Echo Now" : `Record ${activeEcho.label}`}
          </button>
        </div>

        {voiceNote && (
          <p className="mt-2.5 text-xs font-semibold text-[#7C9082]">{voiceNote}</p>
        )}
        {echoStatus && (
          <p className="mt-2.5 rounded-xl border border-[#C5A059]/45 bg-[#EFF3F0] px-3.5 py-2 text-xs font-bold text-[#2C3E35]">
            {echoStatus}
          </p>
        )}
      </div>

      {showMicModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#18221D]/55 p-4 backdrop-blur-sm">
          <div
            role="dialog"
            aria-modal="true"
            className="royal-frame animate-modal-3d w-full max-w-md rounded-3xl bg-white p-6 text-[#334155]"
          >
            <h3 className="font-storybook text-xl font-bold text-[#2C3E35]">
              Allow Microphone for Echo Stage?
            </h3>
            <p className="mt-2 text-sm font-medium">
              Tap Allow so {displayName(selected)} can repeat your voice right away. Audio stays strictly in memory on your device and is never saved or uploaded.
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
                Allow Mic &amp; Echo
              </button>
              <button
                type="button"
                onClick={() => setShowMicModal(false)}
                className="cb-btn-yellow rounded-full px-5 py-2 text-sm font-bold"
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
