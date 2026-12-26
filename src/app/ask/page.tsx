"use client";

import React, { useEffect, useRef, useState } from "react";
import { useApp } from "@/components/AppContext";
import { AmmuluMascot } from "@/components/AmmuluMascot";
import { BoltRobot } from "@/components/Characters";
import { ToySvg } from "@/components/ToySvgs";
import { containsLikelyPii } from "@/lib/safety";
import { speakText, stopSpeaking } from "@/lib/audio";
import { pickRandomLine } from "@/i18n";

interface ChatMessage {
  id: number;
  role: "child" | "chinnu";
  text: string;
  safetyFlag?: "safe" | "sensitive" | "danger" | "injection";
  unsure?: boolean;
}

type SpeechRecConstructor = new () => {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((ev: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
};

export default function AskAmmuluPage() {
  const {
    t,
    locale,
    speechLocale,
    ageGroup,
    micConsentGranted,
    grantMicConsent,
    soundOn,
  } = useApp();

  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [piiWarning, setPiiWarning] = useState(false);
  const [showMicModal, setShowMicModal] = useState(false);
  const [listening, setListening] = useState(false);
  const [voiceWarning, setVoiceWarning] = useState<string | null>(null);
  const recRef = useRef<InstanceType<SpeechRecConstructor> | null>(null);

  useEffect(() => {
    return () => {
      stopSpeaking();
      try {
        recRef.current?.stop();
      } catch {
        // Ignore
      }
    };
  }, []);

  const askAmmulu = async (rawText: string, simpler = false) => {
    const clean = rawText.trim().slice(0, 400);
    if (!clean || loading) return;

    setErrorMsg(null);
    setVoiceWarning(null);
    setPiiWarning(containsLikelyPii(clean));
    setMessages((prev) => [
      ...prev,
      { id: Date.now(), role: "child", text: clean },
    ]);
    setQuestion("");
    setLoading(true);

    try {
      const res = await fetch("/api/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: clean, locale, ageGroup, simpler }),
      });
      const data = (await res.json()) as {
        reply?: string;
        error?: string;
        safetyFlag?: ChatMessage["safetyFlag"];
        unsure?: boolean;
      };

      if (!res.ok && !data.reply) {
        setErrorMsg(data.error ?? "Unable to reach Ammulu right now.");
      } else {
        const replyText = data.reply ?? pickRandomLine(t.chinnu.unsure, 0);
        setMessages((prev) => [
          ...prev,
          {
            id: Date.now() + 1,
            role: "chinnu",
            text: replyText,
            safetyFlag: data.safetyFlag ?? "safe",
            unsure: data.unsure,
          },
        ]);
        if (soundOn) {
          const speakRes = await speakText(replyText, speechLocale);
          if (!speakRes.spoke) {
            setVoiceWarning(t.stories.voiceUnavailable);
          }
        }
      }
    } catch {
      setErrorMsg(pickRandomLine(t.chinnu.unsure, 0));
    } finally {
      setLoading(false);
    }
  };

  const beginListening = () => {
    const w = window as unknown as {
      SpeechRecognition?: SpeechRecConstructor;
      webkitSpeechRecognition?: SpeechRecConstructor;
    };
    const Rec = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!Rec) {
      setVoiceWarning(t.ask.micUnavailable);
      return;
    }
    try {
      const recognition = new Rec();
      recognition.lang = speechLocale;
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;
      recognition.onresult = (event) => {
        const transcript = event.results?.[0]?.[0]?.transcript ?? "";
        if (transcript.trim()) {
          setQuestion(transcript.trim().slice(0, 400));
        }
      };
      recognition.onerror = () => setListening(false);
      recognition.onend = () => setListening(false);
      recRef.current = recognition;
      setListening(true);
      recognition.start();
    } catch {
      setListening(false);
      setVoiceWarning(t.ask.micUnavailable);
    }
  };

  const handleMicClick = () => {
    if (listening) {
      recRef.current?.stop();
      setListening(false);
      return;
    }
    if (!micConsentGranted) {
      setShowMicModal(true);
      return;
    }
    beginListening();
  };

  const lastChildQuestion = [...messages].reverse().find((m) => m.role === "child")?.text;
  const latestAmmulu = [...messages].reverse().find((m) => m.role === "chinnu");
  const showDangerBanner = latestAmmulu?.safetyFlag === "danger";

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-extrabold text-nav">{t.ask.title}</h1>
          <p className="mt-1 text-base text-ink/80">{t.ask.subtitle}</p>
        </div>
        <div className="flex items-center gap-2">
          <ToySvg kind="train" size={74} />
          <BoltRobot size={68} speaking={loading} />
          <AmmuluMascot
            mood={loading ? "thinking" : showDangerBanner ? "comforting" : "talking"}
            size={84}
          />
        </div>
      </div>

      {/* Mandatory AI disclosure & privacy reminder */}
      <div className="rounded-2xl border border-royal/20 bg-white px-4 py-3 text-xs font-semibold text-ink/80">
        <div>{t.ask.aiDisclosure}</div>
        <div className="mt-1 text-coral">{t.ask.safetyReminder}</div>
      </div>

      {/* Urgent Childline 1098 Alert Banner */}
      {showDangerBanner && (
        <div
          role="alert"
          className="rounded-2xl border-4 border-coral bg-coral/15 p-5 text-ink shadow-md"
        >
          <h2 className="text-xl font-extrabold text-coral">
            🚨 {t.ask.childlineTitle}
          </h2>
          <p className="mt-1 text-base font-bold">{t.ask.childlineText}</p>
        </div>
      )}

      {piiWarning && (
        <div className="rounded-xl border border-sunflower bg-sunflower/20 px-4 py-2 text-xs font-bold text-ink">
          ⚠ {t.ask.safetyReminder}
        </div>
      )}

      {/* Conversation thread (pure React text escaping — zero raw HTML) */}
      <div className="cb-card min-h-[240px] space-y-3 border-2 border-royal/20 bg-white p-4 shadow-sm sm:p-5">
        {messages.length === 0 && (
          <div className="py-10 text-center text-ink/70">
            <p className="text-lg font-bold text-royal">
              {pickRandomLine(t.chinnu.welcome, 1)}
            </p>
          </div>
        )}

        {messages.map((m) => (
          <div
            key={m.id}
            className={`flex ${m.role === "child" ? "justify-end" : "justify-start"}`}
          >
            <div
              className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm font-medium leading-relaxed sm:text-base whitespace-pre-wrap ${
                m.role === "child"
                  ? "bg-royal text-cream"
                  : m.safetyFlag === "danger"
                    ? "border-2 border-coral bg-coral/15 text-ink"
                    : m.safetyFlag === "sensitive"
                      ? "border-2 border-sunflower bg-sunflower/20 text-ink"
                      : "border border-leaf/30 bg-cream text-ink"
              }`}
            >
              {m.text}
              {m.role === "chinnu" && (
                <div className="mt-2 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={async () => {
                      const r = await speakText(m.text, speechLocale);
                      if (!r.spoke) setVoiceWarning(t.stories.voiceUnavailable);
                    }}
                    className="rounded-full bg-white px-3 py-1 text-xs font-bold text-royal border border-royal/20"
                  >
                    🔊 {t.ask.readAloud}
                  </button>
                </div>
              )}
            </div>
          </div>
        ))}

        {loading && (
          <p className="text-sm font-bold text-royal">{t.ask.thinking}</p>
        )}

        {/* "Is that clear?" follow-up */}
        {!loading && latestAmmulu && latestAmmulu.safetyFlag === "safe" && (
          <div className="flex flex-wrap items-center gap-2 pt-2">
            <span className="text-xs font-bold text-ink/70">{t.ask.clearCheck}</span>
            <button
              type="button"
              onClick={() =>
                setMessages((prev) => [
                  ...prev,
                  {
                    id: Date.now(),
                    role: "chinnu",
                    text: pickRandomLine(t.chinnu.win, 0),
                    safetyFlag: "safe",
                  },
                ])
              }
              className="rounded-full bg-leaf px-3.5 py-1 text-xs font-bold text-cream"
            >
              ✓ {t.ask.yesClear}
            </button>
            {lastChildQuestion && (
              <button
                type="button"
                onClick={() => askAmmulu(lastChildQuestion, true)}
                className="rounded-full border border-royal/30 bg-cream px-3.5 py-1 text-xs font-bold text-royal"
              >
                {t.ask.stillConfused}
              </button>
            )}
          </div>
        )}
      </div>

      {voiceWarning && (
        <div className="rounded-xl border border-coral/40 bg-coral/10 px-4 py-2 text-xs font-bold text-ink">
          {voiceWarning}
        </div>
      )}
      {errorMsg && (
        <div className="rounded-xl border border-coral bg-coral/15 px-4 py-2 text-sm font-bold text-ink">
          {errorMsg}
        </div>
      )}

      {/* Input Form */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void askAmmulu(question);
        }}
        className="flex flex-col gap-2 sm:flex-row"
      >
        <input
          type="text"
          maxLength={400}
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder={t.ask.inputPlaceholder}
          className="flex-1 rounded-full border-2 border-royal/30 bg-white px-5 py-3 text-base text-ink focus:border-royal focus:outline-none"
        />
        <div className="flex gap-2">
          <button
            type="button"
            onClick={handleMicClick}
            className={`rounded-full border-2 px-4 py-3 text-sm font-extrabold transition ${
              listening
                ? "border-coral bg-coral text-cream"
                : "border-leaf bg-white text-leaf hover:bg-leaf/10"
            }`}
          >
            🎤 {listening ? t.ask.stopListening : t.ask.speakButton}
          </button>
          <button
            type="submit"
            disabled={loading || !question.trim()}
            className="rounded-full bg-royal px-6 py-3 text-sm font-extrabold text-cream shadow disabled:opacity-50"
          >
            {t.ask.askButton}
          </button>
        </div>
      </form>

      {/* Parental consent modal before microphone use */}
      {showMicModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 p-4">
          <div
            role="dialog"
            aria-modal="true"
            className="w-full max-w-md rounded-3xl border-4 border-leaf bg-white p-6 shadow-xl"
          >
            <h2 className="text-xl font-extrabold text-royal">
              {t.ask.micConsentTitle}
            </h2>
            <p className="mt-2 text-sm font-medium leading-relaxed text-ink/85">
              {t.ask.micConsentBody}
            </p>
            <div className="mt-5 flex flex-col gap-2">
              <button
                type="button"
                onClick={() => {
                  grantMicConsent();
                  setShowMicModal(false);
                  beginListening();
                }}
                className="rounded-full bg-leaf px-5 py-2.5 text-sm font-extrabold text-cream"
              >
                {t.ask.micAllow}
              </button>
              <button
                type="button"
                onClick={() => setShowMicModal(false)}
                className="rounded-full border-2 border-ink/20 bg-cream px-5 py-2 text-sm font-bold text-ink"
              >
                {t.ask.micCancel}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
