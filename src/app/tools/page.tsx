"use client";

import React, { useMemo, useState } from "react";
import { useApp } from "@/components/AppContext";
import { BoltRobot, CherryFriend } from "@/components/Characters";
import { ToySvg } from "@/components/ToySvgs";
import { WORD_CATEGORIES, WORD_DICTIONARY, type WordCategory } from "@/data/dictionary";
import { evaluateCalculatorExpression } from "@/lib/calculator";
import { playHappyChime, playTone, speakText } from "@/lib/audio";
import { grantStickerGift } from "@/lib/stickers";
import { LOCALE_LIST, getSpeechLocale } from "@/i18n";
import type { LocaleCode } from "@/types";

const CALC_BUTTONS: Array<{ label: string; value: string; kind: "num" | "op" | "fn" | "eq" | "ac" }> = [
  { label: "AC", value: "AC", kind: "ac" },
  { label: "⌫", value: "DEL", kind: "fn" },
  { label: "(", value: "(", kind: "fn" },
  { label: ")", value: ")", kind: "fn" },
  { label: "7", value: "7", kind: "num" },
  { label: "8", value: "8", kind: "num" },
  { label: "9", value: "9", kind: "num" },
  { label: "÷", value: "÷", kind: "op" },
  { label: "4", value: "4", kind: "num" },
  { label: "5", value: "5", kind: "num" },
  { label: "6", value: "6", kind: "num" },
  { label: "×", value: "×", kind: "op" },
  { label: "1", value: "1", kind: "num" },
  { label: "2", value: "2", kind: "num" },
  { label: "3", value: "3", kind: "num" },
  { label: "−", value: "−", kind: "op" },
  { label: "0", value: "0", kind: "num" },
  { label: ".", value: ".", kind: "num" },
  { label: "=", value: "=", kind: "eq" },
  { label: "+", value: "+", kind: "op" },
];

export default function ToolsPage() {
  const { soundOn } = useApp();

  // ---- Casio Calculator state ----
  const [expr, setExpr] = useState("");
  const [display, setDisplay] = useState("0");
  const [memory, setMemory] = useState<number>(0);
  const [history, setHistory] = useState<string[]>([]);
  const [calcCheer, setCalcCheer] = useState(false);

  // ---- 5-Language Word Translator state ----
  const [fromLang, setFromLang] = useState<LocaleCode>("en");
  const [toLang, setToLang] = useState<LocaleCode>("te");
  const [query, setQuery] = useState("");
  const [wordCat, setWordCat] = useState<WordCategory>("All");
  const [voiceNotice, setVoiceNotice] = useState<string | null>(null);
  const [liveBusy, setLiveBusy] = useState(false);
  const [liveError, setLiveError] = useState<string | null>(null);
  const [liveResult, setLiveResult] = useState<{
    query: string;
    translations: Record<LocaleCode, string>;
    definition: { partOfSpeech: string; definition: string; example?: string } | null;
    source: string;
  } | null>(null);

  const runLiveTranslate = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = query.trim();
    if (!clean || liveBusy) return;
    setLiveBusy(true);
    setLiveError(null);
    try {
      const res = await fetch("/api/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: clean, from: fromLang }),
      });
      const data = (await res.json()) as {
        query?: string;
        translations?: Record<LocaleCode, string>;
        definition?: { partOfSpeech: string; definition: string; example?: string } | null;
        source?: string;
        error?: string;
      };
      if (!res.ok || !data.translations) {
        setLiveError(data.error ?? "Could not translate right now. Try again!");
      } else {
        setLiveResult({
          query: data.query ?? clean,
          translations: data.translations,
          definition: data.definition ?? null,
          source: data.source ?? "live-dictionary",
        });
        grantStickerGift("Tools");
        if (soundOn) playHappyChime();
      }
    } catch {
      setLiveError("Offline right now — showing local illustrated words below!");
    } finally {
      setLiveBusy(false);
    }
  };

  const handleCalcKey = (val: string) => {
    if (soundOn) playTone(val === "=" ? 659.25 : 440, 0.06, "sine", 0.06);
    setCalcCheer(false);

    if (val === "AC") {
      setExpr("");
      setDisplay("0");
      return;
    }
    if (val === "DEL") {
      setExpr((prev) => {
        const next = prev.slice(0, -1);
        setDisplay(next || "0");
        return next;
      });
      return;
    }
    if (val === "=") {
      const target = expr || display;
      const result = evaluateCalculatorExpression(target);
      if (result === null) {
        setDisplay("Oops!");
      } else {
        const resStr = String(result);
        setHistory((h) => [`${target} = ${resStr}`, ...h].slice(0, 6));
        setDisplay(resStr);
        setExpr(resStr);
        setCalcCheer(true);
        if (soundOn) playHappyChime();
      }
      return;
    }
    if (val === "SQRT") {
      const current = evaluateCalculatorExpression(expr || display);
      if (current === null || current < 0) {
        setDisplay("Oops!");
      } else {
        const res = Number(Math.sqrt(current).toPrecision(10));
        setHistory((h) => [`√(${current}) = ${res}`, ...h].slice(0, 6));
        setDisplay(String(res));
        setExpr(String(res));
      }
      return;
    }
    if (val === "SQ") {
      const current = evaluateCalculatorExpression(expr || display);
      if (current === null) {
        setDisplay("Oops!");
      } else {
        const res = Number((current * current).toPrecision(12));
        setHistory((h) => [`(${current})² = ${res}`, ...h].slice(0, 6));
        setDisplay(String(res));
        setExpr(String(res));
        grantStickerGift("Tools");
      }
      return;
    }

    if (expr.length >= 60) return;
    const next = expr === "0" && /[0-9]/.test(val) ? val : expr + val;
    setExpr(next);
    setDisplay(next);
  };

  const memoryAdd = () => {
    const val = evaluateCalculatorExpression(expr || display);
    if (val !== null) setMemory((m) => Number((m + val).toPrecision(10)));
  };

  const memoryRecall = () => {
    const str = String(memory);
    setExpr(str);
    setDisplay(str);
  };

  const filteredWords = useMemo(() => {
    const q = query.trim().toLowerCase();
    return WORD_DICTIONARY.filter((item) => {
      if (wordCat !== "All" && item.category !== wordCat) return false;
      if (!q) return true;
      return Object.values(item.words).some((w) => w.toLowerCase().includes(q));
    });
  }, [query, wordCat]);

  const speakWord = async (text: string, lang: LocaleCode) => {
    setVoiceNotice(null);
    const res = await speakText(text, getSpeechLocale(lang));
    if (!res.spoke) {
      setVoiceNotice(`Voice for ${lang.toUpperCase()} isn't installed on this device yet — text translation is ready!`);
    }
  };

  const swapLangs = () => {
    setFromLang(toLang);
    setToLang(fromLang);
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      {/* Header */}
      <div className="cb-card flex flex-wrap items-center justify-between gap-4 border-2 border-[#7A1E2C] bg-gradient-to-r from-[#9E2A3B] via-[#5A606B] to-[#6E1F2E] p-5 text-white shadow-lg">
        <div className="flex items-center gap-3">
          <BoltRobot size={74} speaking={calcCheer} />
          <div>
            <span className="inline-block rounded-full bg-white/15 px-3 py-0.5 text-xs font-extrabold uppercase tracking-wide text-butter">
              🧮 Casio Corner · Translator &amp; Calculator
            </span>
            <h1 className="mt-1 text-2xl font-extrabold sm:text-3xl">
              Word Translator &amp; Casio Calculator
            </h1>
            <p className="text-sm font-medium text-white/90">
              Translate words across 5 languages and solve sums on a cheerful Casio-style calculator!
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <ToySvg kind="top" size={58} />
          <CherryFriend size={66} speaking={calcCheer} />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* ==================== CLASSIC CASIO CALCULATOR ==================== */}
        <section className="lg:col-span-5">
          <div className="relative overflow-hidden rounded-[2rem] border-4 border-[#36393F] bg-gradient-to-b from-[#E5E7EB] via-[#D8DCE0] to-[#C8CDD3] p-5 shadow-2xl">
            {/* Soft monochrome painted shade cartoon icon behind Casio */}
            <div className="pointer-events-none absolute -right-6 -bottom-6 bw-painted-shade opacity-[0.09] rotate-12" aria-hidden="true">
              <BoltRobot size={150} />
            </div>

            {/* Casio Brand & Solar Strip */}
            <div className="mb-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="font-mono text-lg font-black tracking-widest text-[#1F2430]">
                  CASIO
                </span>
                <span className="rounded bg-[#9E2A3B] px-1.5 py-0.5 text-[9px] font-extrabold text-white">
                  FUN-FX
                </span>
              </div>
              <div className="flex items-center gap-1 rounded-md border border-[#36393F]/40 bg-[#4A3626] px-2 py-1" title="Solar Strip">
                <span className="h-3 w-3 rounded-[1px] bg-[#6B4F3A]" />
                <span className="h-3 w-3 rounded-[1px] bg-[#6B4F3A]" />
                <span className="h-3 w-3 rounded-[1px] bg-[#6B4F3A]" />
                <span className="h-3 w-3 rounded-[1px] bg-[#6B4F3A]" />
              </div>
            </div>

            {/* Retro Sage-Green Casio LCD Display */}
            <div className="mb-3 rounded-2xl border-4 border-[#36393F]/60 bg-[#D7E3CE] p-4 shadow-inner">
              <div className="flex items-center justify-between font-mono text-[11px] font-bold text-[#3C4D1F]">
                <span>{memory !== 0 ? `M: ${memory}` : "CASIO READY"}</span>
                <span>{calcCheer ? "★ GREAT!" : "CB-100"}</span>
              </div>
              <div className="mt-1 min-h-[44px] break-all text-right font-mono text-3xl font-extrabold tracking-tight text-[#1F2430]">
                {display}
              </div>
            </div>

            {/* Scientific & Memory mini row */}
            <div className="mb-2.5 grid grid-cols-5 gap-1.5">
              {[
                { label: "M+", fn: memoryAdd },
                { label: "MR", fn: memoryRecall },
                { label: "MC", fn: () => setMemory(0) },
                { label: "√", fn: () => handleCalcKey("SQRT") },
                { label: "x²", fn: () => handleCalcKey("SQ") },
              ].map((b) => (
                <button
                  key={b.label}
                  type="button"
                  onClick={b.fn}
                  className="rounded-lg border-2 border-[#36393F]/40 bg-[#36393F] py-1.5 text-xs font-extrabold text-white shadow-sm transition active:scale-95 hover:bg-[#4B5563]"
                >
                  {b.label}
                </button>
              ))}
            </div>

            {/* Main Tactile Keypad */}
            <div className="relative z-10 grid grid-cols-4 gap-2">
              {CALC_BUTTONS.map((btn) => {
                const style =
                  btn.kind === "ac"
                    ? "bg-[#9E2A3B] text-white border-[#6E1F2E] hover:bg-[#B23A48]"
                    : btn.kind === "eq"
                      ? "bg-[#7A9A78] text-white border-[#4D6B4B] hover:bg-[#6B8B69]"
                      : btn.kind === "op"
                        ? "bg-[#FFF3B0] text-[#36393F] border-[#6B4F3A] hover:bg-[#FFE97D]"
                        : btn.kind === "fn"
                          ? "bg-[#E8DCC8] text-[#36393F] border-[#6B4F3A]/40 hover:bg-[#DDD0B8]"
                          : "bg-white text-[#1F2430] border-[#36393F]/30 hover:bg-[#FAF9F6]";
                return (
                  <button
                    key={btn.label}
                    type="button"
                    onClick={() => handleCalcKey(btn.value)}
                    className={`h-14 rounded-2xl border-2 text-xl font-extrabold shadow-sm transition active:translate-y-0.5 active:scale-95 ${style}`}
                  >
                    {btn.label}
                  </button>
                );
              })}
            </div>

            {/* Paper History Tape */}
            {history.length > 0 && (
              <div className="mt-4 rounded-xl border border-[#6B4F3A]/30 bg-[#FFFFF0] p-3">
                <div className="mb-1 flex items-center justify-between text-[11px] font-extrabold uppercase text-[#6B4F3A]">
                  <span>History Tape</span>
                  <button type="button" onClick={() => setHistory([])} className="underline">
                    Clear
                  </button>
                </div>
                <ul className="space-y-0.5 font-mono text-xs text-[#36393F]">
                  {history.map((item, idx) => (
                    <li key={idx} className="truncate">{item}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </section>

        {/* ==================== 5-LANGUAGE WORD TRANSLATOR ==================== */}
        <section className="lg:col-span-7">
          <div className="cb-card h-full space-y-4 border-2 border-[#6B4F3A]/30 bg-white p-5 shadow-lg">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <ToySvg kind="train" size={50} />
                <div>
                  <h2 className="text-xl font-extrabold text-[#9E2A3B] sm:text-2xl">
                    5-Language Word Translator
                  </h2>
                  <p className="text-xs font-semibold text-charcoal/75">
                    Unlimited dictionary translator — type ANY word or browse {WORD_DICTIONARY.length} illustrated words!
                  </p>
                </div>
              </div>
            </div>

            {/* Language Pair Selector */}
            <div className="flex flex-wrap items-center gap-2 rounded-2xl bg-[#E8DCC8]/70 p-3">
              <select
                aria-label="From language"
                value={fromLang}
                onChange={(e) => setFromLang(e.target.value as LocaleCode)}
                className="flex-1 rounded-xl border-2 border-[#6B4F3A]/30 bg-white px-3 py-2 text-sm font-bold text-charcoal"
              >
                {LOCALE_LIST.map((l) => (
                  <option key={l.code} value={l.code}>
                    {l.nativeName} ({l.englishName})
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={swapLangs}
                aria-label="Swap languages"
                className="cb-btn-orange rounded-full px-3.5 py-2 text-sm font-extrabold"
              >
                ⇄
              </button>

              <select
                aria-label="To language"
                value={toLang}
                onChange={(e) => setToLang(e.target.value as LocaleCode)}
                className="flex-1 rounded-xl border-2 border-[#6B4F3A]/30 bg-white px-3 py-2 text-sm font-bold text-charcoal"
              >
                {LOCALE_LIST.map((l) => (
                  <option key={l.code} value={l.code}>
                    {l.nativeName} ({l.englishName})
                  </option>
                ))}
              </select>
            </div>

            {/* Search / Unlimited Any-Word Dictionary Input */}
            <form onSubmit={(e) => void runLiveTranslate(e)} className="flex flex-wrap gap-2">
              <input
                type="search"
                maxLength={120}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Type ANY word in the world to translate & define..."
                className="min-w-[200px] flex-1 rounded-full border-2 border-[#36393F]/20 bg-[#FFFFF0] px-5 py-2.5 text-sm font-semibold text-charcoal focus:border-[#9E2A3B] focus:outline-none"
              />
              <button
                type="submit"
                disabled={liveBusy || !query.trim()}
                className="cb-btn-orange rounded-full px-5 py-2.5 text-xs font-extrabold disabled:opacity-50 sm:text-sm"
              >
                {liveBusy ? "Translating..." : "🌍 Translate & Define"}
              </button>
            </form>

            {liveError && (
              <div className="rounded-2xl bg-[#FCE8EE] px-4 py-2 text-xs font-bold text-[#9E2A3B]">
                {liveError}
              </div>
            )}

            {liveResult && (
              <div className="cb-card space-y-3 border-2 border-[#C79A3B] bg-gradient-to-br from-[#FFFDF2] to-[#F5EBD8] p-4 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-lg font-extrabold text-[#2F261D]">
                    📖 Dictionary: &ldquo;{liveResult.query}&rdquo;
                  </h3>
                  <span className="rounded-full bg-[#2E6B40] px-2.5 py-0.5 text-[10px] font-extrabold text-white">
                    {liveResult.source === "local-dictionary"
                      ? "Reviewed Wordbook"
                      : liveResult.source === "live-dictionary"
                        ? "Live Dictionary"
                        : "Offline"}
                  </span>
                </div>

                {liveResult.definition && (
                  <div className="rounded-xl border border-[#DECDB0] bg-white p-3 text-sm text-[#2F261D]">
                    <span className="mr-2 rounded-full bg-[#FFF3B0] px-2 py-0.5 text-[10px] font-extrabold uppercase text-[#6B4F3A]">
                      {liveResult.definition.partOfSpeech}
                    </span>
                    <span className="font-semibold">{liveResult.definition.definition}</span>
                    {liveResult.definition.example && (
                      <p className="mt-1 text-xs italic text-[#5A4B3C]">
                        Example: &ldquo;{liveResult.definition.example}&rdquo;
                      </p>
                    )}
                  </div>
                )}

                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                  {LOCALE_LIST.map((loc) => (
                    <div
                      key={loc.code}
                      className="flex items-center justify-between gap-2 rounded-xl border border-[#DECDB0] bg-white px-3 py-2"
                    >
                      <div className="min-w-0">
                        <div className="text-[10px] font-extrabold uppercase text-[#6B4F3A]">
                          {loc.nativeName}
                        </div>
                        <div className="truncate text-sm font-extrabold text-[#2F261D]">
                          {liveResult.translations[loc.code]}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          if (soundOn) {
                            void speakText(
                              liveResult.translations[loc.code],
                              getSpeechLocale(loc.code),
                              undefined,
                              { gender: "female" }
                            );
                          }
                        }}
                        className="shrink-0 rounded-full bg-[#F47A38] px-2.5 py-1 text-xs font-extrabold text-white"
                      >
                        🔊
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Category Pills */}
            <div className="flex flex-wrap gap-1.5">
              {WORD_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setWordCat(cat)}
                  className={`rounded-full border px-3 py-1 text-xs font-extrabold transition ${
                    wordCat === cat
                      ? "border-[#9E2A3B] bg-[#9E2A3B] text-white"
                      : "border-[#36393F]/20 bg-[#FAF9F6] text-charcoal hover:border-[#9E2A3B]"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {voiceNotice && (
              <p className="rounded-xl bg-[#FFF3B0]/60 px-3 py-2 text-xs font-bold text-charcoal">
                {voiceNotice}
              </p>
            )}

            {/* Illustrated Translation Cards */}
            <div className="grid max-h-[430px] grid-cols-1 gap-3 overflow-y-auto pr-1 sm:grid-cols-2">
              {filteredWords.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-3 rounded-2xl border-2 border-[#E8DCC8] bg-[#FAF9F6] p-3 transition hover:border-[#7A9A78] hover:shadow-sm"
                >
                  <div className="flex items-center gap-3">
                    <span
                      className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white text-3xl shadow-sm border border-[#E5E7EB]"
                      aria-hidden="true"
                    >
                      {item.icon}
                    </span>
                    <div className="leading-tight">
                      <div className="text-xs font-bold text-[#5A606B]">
                        {item.words[fromLang]}
                      </div>
                      <div className="text-base font-extrabold text-[#1F2430]">
                        {item.words[toLang]}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    aria-label={`Speak ${item.words[toLang]}`}
                    onClick={() => void speakWord(item.words[toLang], toLang)}
                    className="rounded-full border-2 border-[#7A9A78] bg-[#EBF1EA] px-3 py-1.5 text-xs font-extrabold text-[#36393F] hover:bg-[#7A9A78] hover:text-white transition"
                  >
                    🔊
                  </button>
                </div>
              ))}
            </div>

            {filteredWords.length === 0 && (
              <p className="py-6 text-center text-sm font-bold text-charcoal/65">
                No word matched yet — try another search or category!
              </p>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
