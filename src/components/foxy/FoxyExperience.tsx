"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { ArrowLeft, Mic, MicOff, Sparkles, Volume2, VolumeX, Wand2 } from "lucide-react";
import { useApp } from "@/components/AppContext";
import { playTone } from "@/lib/audio";
import { resolvePackedAudio } from "@/lib/audioPacks";
import { grantStickerGift } from "@/lib/stickers";
import type { LocaleCode } from "@/types";
import { FOXY_TOPIC_GROUPS, type FoxyMood, type FoxyTopicCategory } from "@/data/foxyEncyclopedia";
import type { FoxyAction } from "./FoxyScene";

const FoxyScene = dynamic(() => import("./FoxyScene"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-b from-[#A7E5FF] via-[#DDF4CF] to-[#87C97A]">
      <div className="text-6xl animate-bounce">🦊</div>
      <p className="mt-3 text-base font-extrabold text-[#365432]">
        Waking up Foxy in the enchanted forest...
      </p>
    </div>
  ),
});

interface SpeechRecResult {
  transcript: string;
}

interface SpeechRecEvent {
  results: ArrayLike<ArrayLike<SpeechRecResult>>;
}

interface BrowserSpeechRecognition {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  onresult: ((ev: SpeechRecEvent) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
}

const LANG_OPTIONS: Array<{ code: LocaleCode; short: string; speech: string }> = [
  { code: "te", short: "తెలుగు", speech: "te-IN" },
  { code: "hi", short: "हिन्दी", speech: "hi-IN" },
  { code: "en", short: "EN", speech: "en-IN" },
  { code: "ta", short: "தமிழ்", speech: "ta-IN" },
  { code: "ml", short: "മലയാളം", speech: "ml-IN" },
];

const FOXY_GREETINGS: Record<LocaleCode, string> = {
  te: "హాయ్ మిత్రమా! నేను ఫాక్సీని! కథ, పొడుపుకథ, లేదా జంతువుల నిజం అడగండి!",
  hi: "नमस्ते दोस्त! मैं फ़ॉक्सी हूँ! कहानी, पहेली, या मज़ेदार तथ्य पूछो!",
  en: "Hi! I'm Ammulu, your 3D Fox! Ask me any question or tap the mic.",
  ta: "வணக்கம் நண்பா! நான் ஃபாக்ஸி! கதை, விடுகதை அல்லது விலங்கு உண்மை கேளுங்கள்!",
  ml: "നമസ്കാരം കൂട്ടുകാരാ! ഞാൻ ഫോക്സി! കഥ, കടങ്കഥ അല്ലെങ്കിൽ മൃഗ വസ്തുത ചോദിക്കൂ!",
};

const QUICK_PROMPTS_BY_LANG: Record<LocaleCode, Array<{ label: string; prompt: string }>> = {
  en: [
    { label: "📖 Tell a Bedtime Story", prompt: "Tell me a cozy bedtime story!" },
    { label: "🧩 Fun Riddle", prompt: "Give me a fun riddle!" },
    { label: "🦁 Animal Facts", prompt: "Tell me a cool animal fact!" },
  ],
  te: [
    { label: "📖 చిన్న కథ చెప్పు", prompt: "ఒక మంచి కథ చెప్పు" },
    { label: "🧩 పొడుపుకథ", prompt: "ఒక పొడుపుకథ చెప్పు" },
    { label: "🦁 జంతువుల నిజం", prompt: "జంతువుల గురించి మంచి నిజం చెప్పు" },
  ],
  hi: [
    { label: "📖 प्यारी कहानी सुनाओ", prompt: "मुझे एक अच्छी कहानी सुनाओ" },
    { label: "🧩 मज़ेदार पहेली", prompt: "एक पहेली पूछो" },
    { label: "🦁 जानवरों का तथ्य", prompt: "जानवरों का मज़ेदार तथ्य बताओ" },
  ],
  ta: [
    { label: "📖 கதை சொல்லு", prompt: "ஒரு அழகான கதை சொல்லு" },
    { label: "🧩 விடுகதை", prompt: "ஒரு விடுகதை கேள்" },
    { label: "🦁 விலங்கு உண்மை", prompt: "விலங்கு உண்மை சொல்லு" },
  ],
  ml: [
    { label: "📖 ഒരു കഥ പറയൂ", prompt: "ഒരു നല്ല കഥ പറയൂ" },
    { label: "🧩 കടങ്കഥ", prompt: "ഒരു കടങ്കഥ ചോദിക്കൂ" },
    { label: "🦁 മൃഗ വസ്തുത", prompt: "മൃഗ വസ്തുത പറയൂ" },
  ],
};

const FOXY_SONGS = [
  {
    title: "Foxy's Jungle Song",
    lyrics:
      "In the sunlit jungle bright, fireflies dance with golden light! Trees are swaying, bunnies hop, happy music never stops! Chorus: La-la-la, clap and sing! Smile real wide and dance with me!",
    melody: [
      { f: 392, ms: 0 }, { f: 440, ms: 320 }, { f: 523.25, ms: 640 }, { f: 440, ms: 960 },
      { f: 392, ms: 1380 }, { f: 329.63, ms: 1720 }, { f: 293.66, ms: 2060 }, { f: 392, ms: 2480 },
      { f: 523.25, ms: 3000 }, { f: 587.33, ms: 3340 }, { f: 659.25, ms: 3680 }, { f: 523.25, ms: 4100 },
    ],
  },
  {
    title: "Starlight Twinkle Dance",
    lyrics:
      "Twinkle bright up in the sky, fluffy clouds go floating by! Stars are winking soft and gold, magic stories to be told! Chorus: Shine, shine, laugh and cheer! Brightest dreams are always here!",
    melody: [
      { f: 261.63, ms: 0 }, { f: 261.63, ms: 320 }, { f: 392, ms: 640 }, { f: 392, ms: 960 },
      { f: 440, ms: 1280 }, { f: 440, ms: 1600 }, { f: 392, ms: 1940 }, { f: 349.23, ms: 2400 },
      { f: 329.63, ms: 2740 }, { f: 293.66, ms: 3080 }, { f: 261.63, ms: 3440 },
    ],
  },
  {
    title: "Happy Friends Anthem",
    lyrics:
      "Gaja stomps and Tara flies, Bolt blinks bright with glowing eyes! Cherry laughs beneath the tree, best friends play so happily! Chorus: Hip-hip-hooray, jump and spin! Kindness always helps us win!",
    melody: [
      { f: 329.63, ms: 0 }, { f: 392, ms: 280 }, { f: 440, ms: 560 }, { f: 523.25, ms: 840 },
      { f: 587.33, ms: 1200 }, { f: 523.25, ms: 1500 }, { f: 440, ms: 1800 }, { f: 392, ms: 2120 },
      { f: 440, ms: 2500 }, { f: 523.25, ms: 2850 }, { f: 659.25, ms: 3200 },
    ],
  },
];

const FOXY_CHEER_CLIPS = [
  { src: "/audio/cheer.mp3", text: "🎉 Woo-hoo! You're doing amazing!" },
  { src: "/audio/quiz/win/win_adiri.mp3", text: "🔥 Adiri! Super star energy!" },
  { src: "/audio/quiz/win/win_develop.mp3", text: "⭐ Keep shining and learning!" },
  { src: "/audio/quiz/win/win_inkosari.mp3", text: "😄 Inkosari! One more cheer!" },
  { src: "/audio/quiz/win/win_fire.mp3", text: "🚀 Unstoppable superstar!" },
  { src: "/audio/quiz/retry/retry_theda.mp3", text: "😂 Giggle break! Try again with a smile!" },
  { src: "/audio/quiz/retry/retry_are.mp3", text: "🤗 Oh, silly oops! You've got this!" },
];

const DANCE_SYNTH_TRACKS = [
  {
    name: "Jungle Bounce Beat",
    notes: [261.63, 329.63, 392, 523.25, 392, 440, 523.25, 392],
    intervalMs: 260,
  },
  {
    name: "Sunny Star Groove",
    notes: [293.66, 369.99, 440, 587.33, 440, 369.99, 329.63, 440],
    intervalMs: 240,
  },
];

const ANIMAL_TRUTHS: Record<LocaleCode, string[]> = {
  en: [
    "Foxes have super sharp ears — they can hear a tiny watch ticking softly under the grass!",
    "Elephants can't jump, yet they can smell fresh water from miles away!",
    "Dolphins sleep with one eye open so they stay safe while drifting in the sea!",
    "Butterflies taste sweet flowers using tiny sensors on their feet!",
    "Sea otters hold hands while floating asleep so they stay close to their friends!",
  ],
  te: [
    "నక్కల చెవులు చాలా పదునైనవి — గడ్డి కింద చిన్న గడియారం శబ్దాన్ని కూడా వినగలవు!",
    "ఏనుగులు దూకలేవు, కానీ మైళ్ళ దూరంలోని నీటి వాసనను పసిగట్టగలవు!",
    "డాల్ఫిన్లు సముద్రంలో సురక్షితంగా ఉండటానికి ఒక కన్ను తెరిచి నిద్రపోతాయి!",
    "సీతాకోకచిలుకలు తమ కాళ్ళతో పువ్వుల తీపిని రుచి చూస్తాయి!",
    "సముద్రపు ఓటర్లు నిద్రపోయేటప్పుడు స్నేహితుల చేతులు పట్టుకుంటాయి!",
  ],
  hi: [
    "लोमड़ियों के कान बहुत तेज़ होते हैं — वे घास के नीचे घड़ी की टिक-टिक भी सुन सकती हैं!",
    "हाथी कूद नहीं सकते, पर वे मीलों दूर से ताज़े पानी की खुशबू सूँघ लेते हैं!",
    "डॉल्फ़िन समुद्र में सुरक्षित रहने के लिए एक आँख खोलकर सोती हैं!",
    "तितलियाँ अपने नन्हे पैरों से फूलों का स्वाद लेती हैं!",
    "समुद्री ऊदबिलाव सोते समय एक-दूसरे का हाथ थामे रहते हैं!",
  ],
  ta: [
    "நரிகளுக்கு மிகக் கூர்மையான காதுகள் உண்டு — புல்லுக்குள் இருக்கும் சிறிய ஒலியையும் கேட்கும்!",
    "யானைகளால் குதிக்க முடியாது, ஆனால் மைல்களுக்கு அப்பாலுள்ள தண்ணீரை முகர முடியும்!",
    "டால்பின்கள் பாதுகாப்பாக இருக்க ஒரு கண்ணைத் திறந்தே தூங்கும்!",
    "வண்ணத்துப்பூச்சிகள் தங்கள் கால்களால் பூக்களின் சுவையை அறிகின்றன!",
    "கடல் நீர்நாய்கள் தூங்கும்போது நண்பர்களின் கைகளைப் பிடித்துக் கொள்ளும்!",
  ],
  ml: [
    "കുറുക്കന്മാർക്ക് അതിശക്തമായ കേൾവിശക്തിയുണ്ട് — പുല്ലിനടിയിലെ ചെറിയ ശബ്ദം പോലും കേൾക്കാം!",
    "ആനകൾക്ക് ചാടാൻ കഴിയില്ല, പക്ഷെ മൈലുകൾ അകലെയുള്ള വെള്ളം മണത്തറിയാം!",
    "ഡോൾഫിനുകൾ സുരക്ഷിതമായിരിക്കാൻ ഒരു കണ്ണ് തുറന്നാണ് ഉറങ്ങുന്നത്!",
    "ചിത്രശലഭങ്ങൾ കാലുകൾ കൊണ്ടാണ് പൂക്കളുടെ രുചി അറിയുന്നത്!",
    "കടൽ ഒട്ടറുകൾ ഉറങ്ങുമ്പോൾ കൂട്ടുകാരുടെ കൈകൾ പിടിച്ചുകിടക്കും!",
  ],
};

const FOREST_BGM = [261.63, 293.66, 329.63, 392.0, 329.63, 293.66, 349.23, 329.63];

export default function FoxyExperience() {
  const {
    locale,
    setLocale,
    speechLocale,
    soundOn,
    setSoundOn,
    voiceSpeed,
    setVoiceSpeed,
    awardStars,
    micConsentGranted,
    grantMicConsent,
  } = useApp();

  const [input, setInput] = useState("");
  const [bubbleText, setBubbleText] = useState(FOXY_GREETINGS[locale]);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [mouthPulse, setMouthPulse] = useState(0);
  const [foxAction, setFoxAction] = useState<FoxyAction>("idle");
  const [showMicNotice, setShowMicNotice] = useState(false);
  const [echoRecording, setEchoRecording] = useState(false);
  const [voiceGender, setVoiceGender] = useState<"female" | "male">("female");
  const [forestMusicOn, setForestMusicOn] = useState(false);
  const [showChatLog, setShowChatLog] = useState(false);
  const [showTopics, setShowTopics] = useState(false);
  const [showVoiceModal, setShowVoiceModal] = useState(false);
  const [activeTopicCat, setActiveTopicCat] = useState<FoxyTopicCategory>("Studies");
  const [chatLog, setChatLog] = useState<Array<{ id: number; role: "kid" | "fox"; text: string; topic?: string }>>([
    {
      id: 1,
      role: "fox",
      text: "Ask any question in Telugu, Hindi, English, Tamil, or Malayalam — I answer only what you ask.",
    },
  ]);

  const recRef = useRef<BrowserSpeechRecognition | null>(null);
  const truthIdxRef = useRef(0);
  const bgmStepRef = useRef(0);
  const pulseTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const wakeAudioRef = useRef<HTMLAudioElement | null>(null);
  const echoRecRef = useRef<MediaRecorder | null>(null);
  const echoStreamRef = useRef<MediaStream | null>(null);
  const songIdxRef = useRef(0);
  const danceIdxRef = useRef(0);
  const cheerIdxRef = useRef(0);
  const danceTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const stopSpeech = useCallback(() => {
    if (pulseTimerRef.current) {
      clearInterval(pulseTimerRef.current);
      pulseTimerRef.current = null;
    }
    if (danceTimerRef.current) {
      clearInterval(danceTimerRef.current);
      danceTimerRef.current = null;
    }
    if (wakeAudioRef.current) {
      wakeAudioRef.current.pause();
      wakeAudioRef.current = null;
    }
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
    setMouthPulse(0);
  }, []);

  useEffect(() => {
    if (!forestMusicOn || !soundOn || isSpeaking) return;
    const id = setInterval(() => {
      const f = FOREST_BGM[bgmStepRef.current % FOREST_BGM.length];
      bgmStepRef.current += 1;
      playTone(f, 0.42, "sine", 0.024);
    }, 540);
    return () => clearInterval(id);
  }, [forestMusicOn, soundOn, isSpeaking]);

  useEffect(() => {
    return () => {
      stopSpeech();
      recRef.current?.stop();
    };
  }, [stopSpeech]);

  const speakFoxy = useCallback(
    (text: string) => {
      stopSpeech();
      if (!soundOn || typeof window === "undefined" || !("speechSynthesis" in window)) {
        return;
      }
      const clean = text.replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, "").trim();
      if (!clean) return;

      const utter = new SpeechSynthesisUtterance(clean);
      const voices = window.speechSynthesis.getVoices();
      const isFem = (n: string) =>
        /female|woman|neerja|shruti|swara|pallavi|sobhana|samantha|aria|jenny|zira|karen|veena/i.test(n);
      const isMal = (n: string) =>
        /male|man|ravi|prabhat|madhur|mohan|david|mark|guy|daniel|james|george|alex|rishi/i.test(n);
      const matcher = voiceGender === "female" ? isFem : isMal;
      const prefix = speechLocale.split("-")[0].toLowerCase();
      const picked =
        voices.find((v) => v.lang.toLowerCase() === speechLocale.toLowerCase() && matcher(v.name)) ??
        voices.find((v) => v.lang.toLowerCase() === speechLocale.toLowerCase()) ??
        voices.find((v) => v.lang.toLowerCase().startsWith(prefix) && matcher(v.name)) ??
        voices.find((v) => v.lang.toLowerCase().startsWith(prefix)) ??
        voices.find((v) => matcher(v.name)) ??
        null;

      if (picked) {
        utter.voice = picked;
        utter.lang = picked.lang;
      } else {
        utter.lang = speechLocale;
      }

      // Clean, natural clarity without distortion/resound
      utter.pitch = voiceGender === "female" ? 1.1 : 0.92;
      utter.rate = Math.max(0.55, Math.min(1.5, voiceSpeed * 0.95));
      utter.volume = 1;

      setIsSpeaking(true);
      pulseTimerRef.current = setInterval(() => {
        setMouthPulse(Math.random());
      }, 110);

      utter.onboundary = () => {
        setMouthPulse(1);
      };
      utter.onend = () => stopSpeech();
      utter.onerror = () => stopSpeech();

      window.speechSynthesis.speak(utter);
    },
    [soundOn, voiceSpeed, voiceGender, speechLocale, stopSpeech]
  );

  const playNeuralClip = useCallback(
    (
      lang: LocaleCode,
      gender: "female" | "male",
      clipKey: "greet" | "story" | "riddle" | "fact" | "cheer",
      displayText: string
    ) => {
      stopSpeech();
      setBubbleText(displayText);
      if (!soundOn) return;
      const src = `/audio/foxy_voices/${lang}/${gender}/${clipKey}.mp3`;
      try {
        const audio = new Audio();
        audio.playbackRate = voiceSpeed;
        audio.volume = 0.98;
        wakeAudioRef.current = audio;
        setIsSpeaking(true);
        setFoxAction(clipKey === "cheer" ? "dance" : "idle");
        pulseTimerRef.current = setInterval(() => setMouthPulse(Math.random()), 105);
        audio.onended = () => {
          stopSpeech();
          setFoxAction("idle");
        };
        audio.onerror = () => {
          stopSpeech();
          speakFoxy(displayText);
        };
        void resolvePackedAudio(src).then((url) => {
          audio.src = url;
          void audio.play().catch(() => {
            stopSpeech();
            speakFoxy(displayText);
          });
        });
      } catch {
        stopSpeech();
        speakFoxy(displayText);
      }
    },
    [soundOn, voiceSpeed, stopSpeech, speakFoxy]
  );

  const askFoxy = useCallback(
    async (raw: string) => {
      const clean = raw.trim().slice(0, 400);
      if (!clean || isLoading) return;

      setInput("");
      setIsLoading(true);
      setBubbleText("🎓 Let Teacher Foxy think carefully...");
      setChatLog((prev) => [...prev.slice(-24), { id: Date.now(), role: "kid", text: clean }]);

      try {
        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ message: clean, locale }),
        });
        const data = (await res.json()) as {
          reply?: string;
          mood?: FoxyMood;
          topic?: string;
        };
        const reply =
          data.reply ??
          "I am not sure about that exact question.";
        setBubbleText(reply);
        setChatLog((prev) => [
          ...prev.slice(-24),
          { id: Date.now() + 1, role: "fox", text: reply, topic: data.topic },
        ]);
        if (data.mood === "cheer" || data.mood === "proud") {
          setFoxAction("jump");
          setTimeout(() => setFoxAction("idle"), 1900);
        } else if (data.mood === "happy") {
          setFoxAction("dance");
          setTimeout(() => setFoxAction("idle"), 2100);
        } else if (data.mood === "curious") {
          setFoxAction("spin");
          setTimeout(() => setFoxAction("idle"), 1700);
        }
        awardStars(1);
        speakFoxy(reply);
      } catch {
        const fallback =
          "Hi! I am right here in the forest! Ask me any study doubt, festival, good habit, story, riddle, or animal fact!";
        setBubbleText(fallback);
        setChatLog((prev) => [...prev.slice(-24), { id: Date.now() + 1, role: "fox", text: fallback }]);
        speakFoxy(fallback);
      } finally {
        setIsLoading(false);
      }
    },
    [isLoading, locale, awardStars, speakFoxy]
  );

  const startVoiceCapture = () => {
    if (typeof window === "undefined") return;
    const win = window as unknown as {
      SpeechRecognition?: new () => BrowserSpeechRecognition;
      webkitSpeechRecognition?: new () => BrowserSpeechRecognition;
    };
    const Rec = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!Rec) {
      setBubbleText(
        "Voice typing is not on this browser yet — type your question in the magic box below!"
      );
      return;
    }

    if (isListening) {
      recRef.current?.stop();
      setIsListening(false);
      return;
    }

    try {
      stopSpeech();
      const rec = new Rec();
      rec.lang = speechLocale;
      rec.interimResults = false;
      rec.maxAlternatives = 1;
      rec.onresult = (ev) => {
        const transcript = ev.results?.[0]?.[0]?.transcript ?? "";
        if (transcript.trim()) {
          setInput(transcript);
          void askFoxy(transcript);
        }
      };
      rec.onerror = () => setIsListening(false);
      rec.onend = () => setIsListening(false);
      recRef.current = rec;
      setIsListening(true);
      setBubbleText("I'm listening with my big ears! Speak now...");
      rec.start();
    } catch {
      setIsListening(false);
    }
  };

  const handleMicClick = () => {
    if (!micConsentGranted && !isListening) {
      setShowMicNotice(true);
      return;
    }
    startVoiceCapture();
  };

  const handleFoxTap = () => {
    const cheers = [
      "Hee-hee! That tickles my fluffy tail!",
      "Boop! You found my happy jump button!",
      "Yay! Ask me a riddle or a cozy bedtime story!",
    ];
    const line = cheers[Math.floor(Math.random() * cheers.length)];
    setBubbleText(line);
    speakFoxy(line);
  };

  const handleWakeUpClip = () => {
    stopSpeech();
    if (wakeAudioRef.current) {
      wakeAudioRef.current.pause();
      wakeAudioRef.current = null;
    }
    setFoxAction("wake");
    setBubbleText("🔔 Yay! Playing your Wake-Up clip — Foxy is wide awake and happy!");
    if (soundOn) {
      try {
        const audio = new Audio();
        audio.volume = 0.95;
        wakeAudioRef.current = audio;
        setIsSpeaking(true);
        audio.onended = () => {
          setIsSpeaking(false);
          setFoxAction("idle");
        };
        audio.onerror = () => {
          setIsSpeaking(false);
          setFoxAction("idle");
        };
        void resolvePackedAudio("/audio/foxy/wake_up.mp3").then((url) => {
          audio.src = url;
          void audio.play().catch(() => {
            setIsSpeaking(false);
            setFoxAction("idle");
          });
        });
      } catch {
        setIsSpeaking(false);
        setFoxAction("idle");
      }
    } else {
      setTimeout(() => setFoxAction("idle"), 2600);
    }
  };

  const triggerAction = (action: FoxyAction, line: string) => {
    stopSpeech();
    setFoxAction(action);
    setBubbleText(line);
    if (action === "dance" && soundOn) {
      const mode = danceIdxRef.current % 3;
      danceIdxRef.current += 1;
      if (mode === 0) {
        setBubbleText("💃 Dance 1: Cartoon Dance Party!");
        try {
          const audio = new Audio();
          audio.volume = 0.85;
          wakeAudioRef.current = audio;
          setIsSpeaking(true);
          audio.onended = () => {
            setIsSpeaking(false);
            setFoxAction("idle");
          };
          audio.onerror = () => {
            setIsSpeaking(false);
            setFoxAction("idle");
          };
          void resolvePackedAudio("/audio/story_sfx/cartoon_dance.mp3").then((url) => {
            audio.src = url;
            void audio.play().catch(() => {
              setIsSpeaking(false);
              setTimeout(() => setFoxAction("idle"), 2600);
            });
          });
          return;
        } catch {
          setIsSpeaking(false);
        }
      } else {
        const track = DANCE_SYNTH_TRACKS[mode - 1];
        setBubbleText(`💃 Dance ${mode + 1}: ${track.name}!`);
        let step = 0;
        danceTimerRef.current = setInterval(() => {
          playTone(track.notes[step % track.notes.length], 0.19, "triangle", 0.085);
          step += 1;
          if (step >= 16) {
            if (danceTimerRef.current) clearInterval(danceTimerRef.current);
            danceTimerRef.current = null;
            setFoxAction("idle");
          }
        }, track.intervalMs);
        return;
      }
    }
    if (action !== "sleep") {
      setTimeout(() => setFoxAction("idle"), 3000);
    }
  };

  const handleCheerClip = () => {
    stopSpeech();
    const item = FOXY_CHEER_CLIPS[cheerIdxRef.current % FOXY_CHEER_CLIPS.length];
    cheerIdxRef.current += 1;
    setFoxAction("dance");
    setBubbleText(item.text);
    if (!soundOn) {
      setTimeout(() => setFoxAction("idle"), 2200);
      return;
    }
    try {
      const a = new Audio();
      a.volume = 0.9;
      wakeAudioRef.current = a;
      setIsSpeaking(true);
      a.onended = () => {
        setIsSpeaking(false);
        setFoxAction("idle");
      };
      a.onerror = () => {
        setIsSpeaking(false);
        setFoxAction("idle");
      };
      void resolvePackedAudio(item.src).then((url) => {
        a.src = url;
        void a.play().catch(() => {
          setIsSpeaking(false);
          setFoxAction("idle");
        });
      });
    } catch {
      setIsSpeaking(false);
      setFoxAction("idle");
    }
  };

  const handleSingSong = () => {
    stopSpeech();
    const song = FOXY_SONGS[songIdxRef.current % FOXY_SONGS.length];
    songIdxRef.current += 1;
    setFoxAction("sing");
    awardStars(1);
    grantStickerGift("3D Fox");

    const lines = song.lyrics
      .split(/(?<=[!?.])\s+/)
      .map((l) => l.trim())
      .filter(Boolean);

    let lineIndex = 0;
    const singNextLine = () => {
      if (lineIndex >= lines.length) {
        stopSpeech();
        setFoxAction("idle");
        return;
      }
      const line = lines[lineIndex];
      const isChorus = /chorus/i.test(line);
      setBubbleText(`🎤 ${song.title}\n♪ ${line.replace(/^Chorus:\s*/i, "Chorus: ")} ♪`);

      if (soundOn) {
        // Gentle harmonic chord cue at the start of each sung phrase
        const baseFreq = isChorus ? 523.25 : 392.0 + (lineIndex % 3) * 44;
        playTone(baseFreq, 0.34, "triangle", 0.06);
        setTimeout(() => playTone(baseFreq * 1.25, 0.28, "sine", 0.032), 180);
        setTimeout(() => playTone(baseFreq * 1.5, 0.26, "sine", 0.025), 360);
      }

      const spoken = line.replace(/^Chorus:\s*/i, "");
      if (soundOn && typeof window !== "undefined" && "speechSynthesis" in window) {
        const utter = new SpeechSynthesisUtterance(spoken);
        const voices = window.speechSynthesis.getVoices();
        const isFem = (n: string) =>
          /female|woman|neerja|shruti|swara|pallavi|sobhana|samantha|aria|jenny|zira/i.test(n);
        const isMal = (n: string) =>
          /male|man|ravi|prabhat|madhur|mohan|david|mark|guy|daniel|james|george|rishi/i.test(n);
        const picked = voices.find(
          (v) =>
            (voiceGender === "female" ? isFem(v.name) : isMal(v.name)) &&
            v.lang.toLowerCase().startsWith("en")
        );
        if (picked) {
          utter.voice = picked;
          utter.lang = picked.lang;
        } else {
          utter.lang = "en-IN";
        }
        // Musical contour: chorus lifts slightly brighter & warmer!
        utter.pitch =
          voiceGender === "female"
            ? isChorus ? 1.2 : 1.1
            : isChorus ? 1.02 : 0.94;
        utter.rate = Math.max(0.6, Math.min(1.25, (isChorus ? 0.9 : 0.84) * voiceSpeed));
        utter.volume = 1;
        setIsSpeaking(true);
        if (!pulseTimerRef.current) {
          pulseTimerRef.current = setInterval(() => setMouthPulse(Math.random()), 110);
        }
        utter.onend = () => {
          lineIndex += 1;
          setTimeout(singNextLine, 220);
        };
        utter.onerror = () => {
          stopSpeech();
          setFoxAction("idle");
        };
        window.speechSynthesis.speak(utter);
      } else {
        lineIndex += 1;
        setTimeout(singNextLine, 1600);
      }
    };

    singNextLine();
  };

  const handleFoxyEcho = async () => {
    if (echoRecording) {
      if (echoRecRef.current && echoRecRef.current.state !== "inactive") {
        echoRecRef.current.stop();
      }
      return;
    }
    if (typeof window === "undefined" || !navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
      setBubbleText("Echo voice is not supported on this browser yet!");
      return;
    }
    try {
      stopSpeech();
      // Studio-clean mic constraints: reduces background noise, hum & feedback!
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });
      echoStreamRef.current = stream;
      const chunks: BlobPart[] = [];
      const rec = new MediaRecorder(stream);
      echoRecRef.current = rec;
      rec.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) chunks.push(ev.data);
      };
      rec.onstop = async () => {
        stream.getTracks().forEach((tr) => tr.stop());
        echoStreamRef.current = null;
        setEchoRecording(false);
        try {
          const blob = new Blob(chunks, { type: rec.mimeType || "audio/webm" });
          const buf = await blob.arrayBuffer();
          const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
          const ctx = new Ctx();
          const decoded = await ctx.decodeAudioData(buf.slice(0));
          const src = ctx.createBufferSource();
          src.buffer = decoded;
          // Crisp, clear friendly pitch (no muddy chipmunk distortion)
          src.playbackRate.value = voiceGender === "female" ? 1.26 : 0.94;

          // Clean vocal chain: high-pass removes rumble, compressor keeps volume crisp & steady
          const highPass = ctx.createBiquadFilter();
          highPass.type = "highpass";
          highPass.frequency.value = 140;

          const comp = ctx.createDynamicsCompressor();
          comp.threshold.value = -20;
          comp.knee.value = 24;
          comp.ratio.value = 4;

          const dryGain = ctx.createGain();
          dryGain.gain.value = 1.0;

          const delay = ctx.createDelay(0.5);
          delay.delayTime.value = 0.14;
          const wetGain = ctx.createGain();
          wetGain.gain.value = 0.14; // Single subtle crisp slapback echo — ZERO muddy resound!

          src.connect(highPass);
          highPass.connect(comp);
          comp.connect(dryGain);
          dryGain.connect(ctx.destination);
          comp.connect(delay);
          delay.connect(wetGain);
          wetGain.connect(ctx.destination);

          setIsSpeaking(true);
          setFoxAction("dance");
          setBubbleText("🗣️ Crystal-Clear Fox Echo! (Never saved!)");
          src.onended = () => {
            setIsSpeaking(false);
            setFoxAction("idle");
            setTimeout(() => void ctx.close().catch(() => {}), 350);
          };
          src.start();
        } catch {
          setBubbleText("Oops, couldn't play the echo clip on this device!");
        }
      };
      setEchoRecording(true);
      setBubbleText("🗣️ Speak clearly — Foxy is listening for 4 seconds!");
      rec.start();
      setTimeout(() => {
        if (rec.state !== "inactive") rec.stop();
      }, 4000);
    } catch {
      setEchoRecording(false);
      setBubbleText("Allow microphone permission to hear Foxy's clear echo!");
    }
  };

  return (
    <div className="botanical-arch relative h-[calc(100dvh-124px)] min-h-[580px] w-full overflow-hidden bg-[#DDE8E1]">
      {/* Full-Bleed 3D Sunlit Enchanted Forest & Foxy */}
      <FoxyScene
        isSpeaking={isSpeaking}
        isListening={isListening}
        mouthPulse={mouthPulse}
        foxAction={foxAction}
        onFoxTap={handleFoxTap}
      />

      {/* Interactive Fox Action Controls on the Left */}
      <div className="pointer-events-auto absolute left-3 top-20 z-20 flex flex-col gap-2 sm:left-5">
        <button
          type="button"
          onClick={handleWakeUpClip}
          className="rounded-full border-2 border-white bg-[#F47A38] px-3.5 py-1.5 text-xs font-extrabold text-white shadow-lg transition hover:scale-105"
        >
          🔔 Wake Up Clip
        </button>
        <button
          type="button"
          onClick={() => triggerAction("dance", "💃 Look at my happy jungle dance!")}
          className="rounded-full border-2 border-white bg-[#2E6B40] px-3.5 py-1.5 text-xs font-extrabold text-white shadow-lg transition hover:scale-105"
        >
          💃 Dance
        </button>
        <button
          type="button"
          onClick={handleSingSong}
          className="rounded-full border-2 border-white bg-[#C74B8B] px-3.5 py-1.5 text-xs font-extrabold text-white shadow-lg transition hover:scale-105"
        >
          🎤 Sing Song
        </button>
        <button
          type="button"
          onClick={handleCheerClip}
          className="rounded-full border-2 border-white bg-[#E85D75] px-3.5 py-1.5 text-xs font-extrabold text-white shadow-lg transition hover:scale-105"
        >
          😂 Cheer Clip
        </button>
        <button
          type="button"
          onClick={() => triggerAction("jump", "🦘 Boing! Look how high Foxy jumps!")}
          className="rounded-full border-2 border-white bg-[#52A35C] px-3.5 py-1.5 text-xs font-extrabold text-white shadow-lg transition hover:scale-105"
        >
          🦘 Jump!
        </button>
        <button
          type="button"
          onClick={() => {
            const list = ANIMAL_TRUTHS[locale];
            const truth = list[truthIdxRef.current % list.length];
            truthIdxRef.current += 1;
            setBubbleText(`🦁 ${truth}`);
            speakFoxy(truth);
            awardStars(1);
          }}
          className="rounded-full border-2 border-white bg-[#D9822B] px-3.5 py-1.5 text-xs font-extrabold text-white shadow-lg transition hover:scale-105"
        >
          🦁 Animal Truth
        </button>
        <button
          type="button"
          onClick={() => triggerAction("roll", "🤸 Wheee! Look at my 360° Fox Barrel Roll!")}
          className="rounded-full border-2 border-white bg-[#4A7CC7] px-3.5 py-1.5 text-xs font-extrabold text-white shadow-lg transition hover:scale-105"
        >
          🤸 Roll!
        </button>
        <button
          type="button"
          onClick={() => void handleFoxyEcho()}
          className={`rounded-full border-2 border-white px-3.5 py-1.5 text-xs font-extrabold text-white shadow-lg transition hover:scale-105 ${
            echoRecording ? "bg-[#9E2A3B] animate-pulse" : "bg-[#8A5DC7]"
          }`}
        >
          {echoRecording ? "⏹ Stop Echo" : "🗣️ Echo Me"}
        </button>
        <button
          type="button"
          onClick={() => triggerAction("spin", "🌀 Wheee! Round and round in the forest!")}
          className="rounded-full border-2 border-white bg-[#F2B93B] px-3.5 py-1.5 text-xs font-extrabold text-[#2B241E] shadow-lg transition hover:scale-105"
        >
          🌀 Spin
        </button>
        <button
          type="button"
          onClick={() => triggerAction("sleep", "💤 Shhh... taking a cozy forest nap! Tap Wake Up Clip!")}
          className="rounded-full border-2 border-white bg-white/90 px-3.5 py-1.5 text-xs font-extrabold text-[#2E6B40] shadow-lg transition hover:scale-105"
        >
          💤 Nap
        </button>
      </div>

      {/* Minimal Top Floating Controls */}
      <div className="pointer-events-none absolute left-4 right-4 top-4 z-20 flex items-center justify-between gap-2">
        <Link
          href="/"
          className="pointer-events-auto inline-flex items-center gap-1.5 rounded-full border-2 border-white bg-white/85 px-4 py-2 text-xs font-extrabold text-[#365432] shadow-lg backdrop-blur-md transition hover:scale-105 hover:bg-white sm:text-sm"
        >
          <ArrowLeft className="h-4 w-4" /> Funverse
        </Link>

        <div className="pointer-events-auto flex flex-wrap items-center justify-end gap-1.5">
          {/* 5-Language Switcher Pills */}
          <div className="flex items-center gap-0.5 rounded-full border-2 border-white bg-white/90 p-0.5 shadow-lg">
            {LANG_OPTIONS.map((lo) => (
              <button
                key={lo.code}
                type="button"
                onClick={() => {
                  setLocale(lo.code);
                  playNeuralClip(lo.code, voiceGender, "greet", FOXY_GREETINGS[lo.code]);
                }}
                className={`rounded-full px-2 py-1 text-[10px] font-extrabold transition sm:text-xs ${
                  locale === lo.code
                    ? "bg-[#2E6B40] text-white"
                    : "text-[#2F261D] hover:bg-[#FFF3B0]"
                }`}
              >
                {lo.short}
              </button>
            ))}
          </div>
          {/* Clear Female / Male Voice Switcher for 3D Foxy */}
          <div className="flex items-center gap-0.5 rounded-full border-2 border-white bg-white/90 p-0.5 shadow-lg">
            <button
              type="button"
              onClick={() => {
                setVoiceGender("female");
                playNeuralClip(locale, "female", "greet", `♀ ${FOXY_GREETINGS[locale]}`);
              }}
              className={`rounded-full px-2.5 py-1 text-xs font-extrabold transition ${
                voiceGender === "female"
                  ? "bg-[#F47A38] text-white"
                  : "text-[#2F261D] hover:bg-[#FFF3B0]"
              }`}
            >
              ♀ Female
            </button>
            <button
              type="button"
              onClick={() => {
                setVoiceGender("male");
                playNeuralClip(locale, "male", "greet", `♂ ${FOXY_GREETINGS[locale]}`);
              }}
              className={`rounded-full px-2.5 py-1 text-xs font-extrabold transition ${
                voiceGender === "male"
                  ? "bg-[#6B4F3A] text-white"
                  : "text-[#2F261D] hover:bg-[#FFF3B0]"
              }`}
            >
              ♂ Male
            </button>
          </div>
          <span className="hidden items-center gap-1 rounded-full border-2 border-white bg-[#FFF5CF]/90 px-3.5 py-1.5 text-xs font-extrabold text-[#5B451B] shadow-md sm:inline-flex">
            <Sparkles className="h-3.5 w-3.5 text-[#E59D1D]" /> Tap Foxy!
          </span>
          <button
            type="button"
            onClick={() => {
              setShowTopics((v) => !v);
              setShowChatLog(false);
            }}
            className={`rounded-full border-2 border-white px-3 py-1.5 text-xs font-extrabold shadow-lg transition hover:scale-105 ${
              showTopics ? "bg-[#C74B8B] text-white" : "bg-white/90 text-[#2F261D]"
            }`}
          >
            🌈 Topics
          </button>
          <button
            type="button"
            onClick={() => {
              setShowChatLog((v) => !v);
              setShowTopics(false);
            }}
            className={`rounded-full border-2 border-white px-3 py-1.5 text-xs font-extrabold shadow-lg transition hover:scale-105 ${
              showChatLog ? "bg-[#6B4F3A] text-white" : "bg-white/90 text-[#2F261D]"
            }`}
          >
            🎓 Chat ({chatLog.length})
          </button>
          <button
            type="button"
            onClick={() => setShowVoiceModal(true)}
            className="rounded-full border border-[#C5A059] bg-[#FAF8F5]/95 px-3 py-1.5 text-xs font-extrabold text-[#2C3E35] shadow-md transition hover:bg-[#EFF3F0]"
          >
            ⚙ Voice
          </button>
          <button
            type="button"
            onClick={() => setForestMusicOn((v) => !v)}
            className={`rounded-full border-2 border-white px-3 py-1.5 text-xs font-extrabold shadow-lg transition hover:scale-105 ${
              forestMusicOn ? "bg-[#2D5A4C] text-white" : "bg-white/90 text-[#2F261D]"
            }`}
          >
            {forestMusicOn ? "🎶 Music ON" : "🎵 Music OFF"}
          </button>
          <div
            className="flex items-center gap-0.5 rounded-full border-2 border-white bg-white/90 p-0.5 shadow-lg"
            role="group"
            aria-label="Voice speed"
          >
            {([0.5, 1, 1.5] as const).map((sp) => (
              <button
                key={sp}
                type="button"
                onClick={() => setVoiceSpeed(sp)}
                className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold transition ${
                  voiceSpeed === sp ? "bg-[#4A2545] text-[#F8E299]" : "text-[#2A2128]"
                }`}
              >
                {sp === 1 ? "1.0x" : `${sp}x`}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => {
              if (soundOn) stopSpeech();
              setSoundOn(!soundOn);
            }}
            aria-label={soundOn ? "Mute Foxy voice" : "Unmute Foxy voice"}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border-2 border-white bg-white/90 text-[#365432] shadow-lg transition hover:scale-105"
          >
            {soundOn ? <Volume2 className="h-5 w-5" /> : <VolumeX className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Floating Comic Speech Bubble next to Foxy */}
      <div className="pointer-events-none absolute right-4 top-16 z-20 flex w-[260px] max-w-[calc(100%-2rem)] flex-col items-end sm:right-8 sm:top-20 sm:w-[320px] md:right-[8%]">
        <div
          onClick={() => isSpeaking && stopSpeech()}
          className="pointer-events-auto relative cursor-pointer rounded-[1.75rem] border-4 border-[#FFE082] bg-white/95 px-5 py-3.5 text-sm font-bold leading-snug text-[#2F3E2E] shadow-2xl backdrop-blur-sm transition hover:scale-[1.02] sm:text-base"
        >
          <p>{bubbleText}</p>
          {isSpeaking && (
            <span className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-[#FFE082]/70 px-2.5 py-0.5 text-[11px] font-extrabold text-[#5B451B]">
              🔊 Speaking... (tap to pause)
            </span>
          )}
          <span
            className="absolute -bottom-3.5 left-10 h-6 w-6 rotate-45 border-b-4 border-r-4 border-[#FFE082] bg-white"
            aria-hidden="true"
          />
        </div>
      </div>

      {/* Friendly Mic Notice (zero saved audio) */}
      {showMicNotice && (
        <div className="absolute inset-0 z-30 flex items-center justify-center bg-black/35 p-4 backdrop-blur-sm">
          <div className="max-w-sm rounded-3xl border-4 border-[#FFE082] bg-white p-6 text-center shadow-2xl">
            <div className="text-4xl">🎤</div>
            <h2 className="mt-2 text-lg font-extrabold text-[#2F261D]">
              Turn On Microphone?
            </h2>
            <p className="mt-2 text-xs font-semibold text-[#5A4B3C] sm:text-sm">
              Tap Allow so Foxy can hear your question. Voice is never saved or stored!
            </p>
            <div className="mt-4 flex justify-center gap-2">
              <button
                type="button"
                onClick={() => setShowMicNotice(false)}
                className="rounded-full border-2 border-gray-300 px-4 py-2 text-xs font-bold text-gray-600"
              >
                Not Now
              </button>
              <button
                type="button"
                onClick={() => {
                  grantMicConsent();
                  setShowMicNotice(false);
                  startVoiceCapture();
                }}
                className="rounded-full bg-[#F47A38] px-5 py-2 text-xs font-extrabold text-white shadow-md transition hover:scale-105"
              >
                Allow Mic
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Scrollable Teacher Q&A Chat History Drawer */}
      {showChatLog && (
        <div className="pointer-events-auto absolute right-4 top-36 z-30 w-[330px] max-w-[calc(100%-2rem)] overflow-hidden rounded-3xl border-4 border-[#FFE082] bg-white/95 shadow-2xl backdrop-blur-md sm:right-6">
          <div className="flex items-center justify-between bg-[#2E6B40] px-4 py-2 text-xs font-extrabold text-white">
            <span>🎓 Teacher Foxy Q&amp;A Log</span>
            <button type="button" onClick={() => setShowChatLog(false)}>✕</button>
          </div>
          <div className="max-h-60 space-y-2 overflow-y-auto p-3 text-xs">
            {chatLog.map((m) => (
              <div
                key={m.id}
                className={`rounded-2xl px-3 py-2 font-semibold ${
                  m.role === "kid"
                    ? "ml-6 bg-[#6B4F3A] text-white"
                    : "mr-6 border border-[#E3D4B9] bg-[#FAF6ED] text-[#2F261D]"
                }`}
              >
                {m.topic && (
                  <div className="mb-0.5 text-[10px] font-extrabold uppercase tracking-wide text-[#2E6B40]">
                    ✨ {m.topic}
                  </div>
                )}
                {m.text}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Interactive Studies, Culture, Sports, Wellness & Life Topic Explorer */}
      {showTopics && (
        <div className="pointer-events-auto absolute right-4 top-36 z-30 w-[360px] max-w-[calc(100%-2rem)] overflow-hidden rounded-3xl border-4 border-[#FFE082] bg-white/95 shadow-2xl backdrop-blur-md sm:right-6">
          <div className="flex items-center justify-between bg-gradient-to-r from-[#C74B8B] to-[#F47A38] px-4 py-2 text-xs font-extrabold text-white">
            <span>🌈 Ask Foxy About Anything!</span>
            <button type="button" onClick={() => setShowTopics(false)}>✕</button>
          </div>
          <div className="flex flex-wrap gap-1 border-b border-[#EFE3C8] bg-[#FAF6ED] p-2">
            {FOXY_TOPIC_GROUPS.map((grp) => (
              <button
                key={grp.category}
                type="button"
                onClick={() => setActiveTopicCat(grp.category)}
                className={`rounded-full px-2.5 py-1 text-[10px] font-extrabold transition ${
                  activeTopicCat === grp.category
                    ? "bg-[#2E6B40] text-white shadow-sm"
                    : "bg-white text-[#3B2E22] hover:bg-[#FFF3B0]"
                }`}
              >
                {grp.emoji} {grp.category}
              </button>
            ))}
          </div>
          <div className="grid max-h-56 grid-cols-2 gap-2 overflow-y-auto p-3">
            {(FOXY_TOPIC_GROUPS.find((g) => g.category === activeTopicCat)?.prompts ?? []).map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => {
                  setShowTopics(false);
                  void askFoxy(p.query);
                }}
                className="rounded-2xl border-2 border-[#EDE0C8] bg-[#FFFDF7] px-3 py-2 text-left text-xs font-extrabold text-[#2F261D] shadow-sm transition hover:scale-[1.03] hover:border-[#F47A38] hover:bg-[#FFF8D6]"
              >
                {p.label} →
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Bottom Center UI: Teacher Chips + Quick-Start Visual Prompt Pills + Single Glowing Pill Prompt Bar */}
      <div className="pointer-events-none absolute bottom-4 left-3 right-3 z-20 flex flex-col items-center gap-2.5 sm:bottom-6">
        <div className="pointer-events-auto flex flex-wrap justify-center gap-2">
          <button
            type="button"
            onClick={() => void askFoxy("Teach me good discipline and habits")}
            className="rounded-full border-2 border-white bg-[#E8F5E4]/95 px-3.5 py-1.5 text-xs font-extrabold text-[#1F4A2E] shadow-lg transition hover:scale-105"
          >
            📚 Good Habits
          </button>
          <button
            type="button"
            onClick={() => void askFoxy("Tell me about Indian festivals and culture")}
            className="rounded-full border-2 border-white bg-[#FFE6D8]/95 px-3.5 py-1.5 text-xs font-extrabold text-[#7A2F1D] shadow-lg transition hover:scale-105"
          >
            🪔 Culture &amp; Festivals
          </button>
          <button
            type="button"
            onClick={() => void askFoxy("table of 7")}
            className="rounded-full border-2 border-white bg-[#E6F0FA]/95 px-3.5 py-1.5 text-xs font-extrabold text-[#214B7A] shadow-lg transition hover:scale-105"
          >
            🧮 7 Table
          </button>
          <button
            type="button"
            onClick={() => void askFoxy("Make me happy and smile!")}
            className="rounded-full border-2 border-white bg-[#FFF3B0]/95 px-3.5 py-1.5 text-xs font-extrabold text-[#5B451B] shadow-lg transition hover:scale-105"
          >
            😄 Happy Boost
          </button>
          <button
            type="button"
            onClick={() => setShowTopics(true)}
            className="rounded-full border-2 border-white bg-[#F6E6FA]/95 px-3.5 py-1.5 text-xs font-extrabold text-[#5D2A73] shadow-lg transition hover:scale-105"
          >
            🌈 More Topics
          </button>
          {QUICK_PROMPTS_BY_LANG[locale].map((qp, idx) => (
            <button
              key={qp.label}
              type="button"
              onClick={() => {
                const key = idx === 0 ? "story" : idx === 1 ? "riddle" : "fact";
                playNeuralClip(locale, voiceGender, key, qp.label + " — Listen to Foxy!");
                awardStars(1);
              }}
              className="rounded-full border-2 border-white bg-white/90 px-4 py-1.5 text-xs font-extrabold text-[#365432] shadow-lg backdrop-blur-md transition hover:-translate-y-0.5 hover:scale-105 hover:bg-[#FFF8D6] sm:text-sm"
            >
              {qp.label}
            </button>
          ))}
        </div>

        {/* One-Box Unified Glowing Pill Prompt Interface */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void askFoxy(input);
          }}
          className="pointer-events-auto flex w-full max-w-2xl items-center gap-2 rounded-full border-4 border-white bg-white/95 p-2 shadow-[0_0_32px_rgba(255,224,102,0.75)] backdrop-blur-md"
        >
          {/* Left: Pulsing Microphone Button */}
          <button
            type="button"
            onClick={handleMicClick}
            aria-label={isListening ? "Stop listening" : "Talk to Foxy"}
            className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-white shadow-lg transition hover:scale-110 active:scale-95 sm:h-14 sm:w-14 ${
              isListening
                ? "bg-[#E63946] ring-4 ring-[#FFADAD] animate-pulse"
                : "bg-gradient-to-br from-[#F47A38] to-[#FF9F45] animate-pulse"
            }`}
          >
            {isListening ? <MicOff className="h-6 w-6" /> : <Mic className="h-6 w-6" />}
          </button>

          {/* Center: Large Friendly Text Input */}
          <input
            type="text"
            maxLength={400}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask Foxy anything or tell a story..."
            className="min-w-0 flex-1 bg-transparent px-2 text-base font-bold text-[#2F3E2E] placeholder:text-[#7A8F77] focus:outline-none sm:text-lg"
          />

          {/* Right: Big Colorful Send / Magic Wand Button */}
          <button
            type="submit"
            disabled={isLoading || !input.trim()}
            className="inline-flex h-12 shrink-0 items-center gap-1.5 rounded-full bg-gradient-to-r from-[#58A86E] via-[#4BB39A] to-[#4AA3DF] px-5 text-sm font-extrabold text-white shadow-lg transition hover:scale-105 active:scale-95 disabled:opacity-50 sm:h-14 sm:px-6 sm:text-base"
          >
            <Wand2 className="h-5 w-5" />
            <span className="hidden sm:inline">{isLoading ? "..." : "Send"}</span>
          </button>
        </form>
      </div>

      {/* 3D Alabaster & Champagne-Gold FoxyVoiceModal */}
      {showVoiceModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#18221D]/45 p-4 backdrop-blur-sm"
          onClick={() => setShowVoiceModal(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Foxy Voice Controls"
            onClick={(e) => e.stopPropagation()}
            className="royal-frame animate-modal-3d relative w-full max-w-sm rounded-[2rem] bg-[#FAF8F5] p-6 text-[#2C3E35]"
          >
            <h3 className="font-storybook text-xl font-bold">Ammulu Voice Studio</h3>
            <p className="mt-1 text-xs font-semibold text-[#7C9082]">
              Adjust language, voice style, and playback speed.
            </p>

            <div className="mt-4 space-y-3 text-xs font-bold">
              <div>
                <div className="mb-1 text-[#7C9082] uppercase tracking-wider text-[10px]">Playback Speed</div>
                <div className="flex gap-1.5">
                  {([0.5, 1, 1.5] as const).map((sp) => (
                    <button
                      key={sp}
                      type="button"
                      onClick={() => setVoiceSpeed(sp)}
                      className={`flex-1 rounded-full border py-1.5 transition ${
                        voiceSpeed === sp
                          ? "border-[#C5A059] bg-[#2C3E35] text-[#FAF8F5]"
                          : "border-[#C5A059]/45 bg-white text-[#2C3E35]"
                      }`}
                    >
                      {sp === 1 ? "1.0x" : `${sp}x`}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="mb-1 text-[#7C9082] uppercase tracking-wider text-[10px]">Voice Version</div>
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={() => setVoiceGender("female")}
                    className={`flex-1 rounded-full border py-1.5 ${
                      voiceGender === "female"
                        ? "border-[#C5A059] bg-[#E07A5F] text-white"
                        : "border-[#C5A059]/45 bg-white text-[#2C3E35]"
                    }`}
                  >
                    ♀ Female
                  </button>
                  <button
                    type="button"
                    onClick={() => setVoiceGender("male")}
                    className={`flex-1 rounded-full border py-1.5 ${
                      voiceGender === "male"
                        ? "border-[#C5A059] bg-[#2C3E35] text-[#FAF8F5]"
                        : "border-[#C5A059]/45 bg-white text-[#2C3E35]"
                    }`}
                  >
                    ♂ Male
                  </button>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowVoiceModal(false)}
              className="cb-btn-orange mt-5 w-full rounded-full py-2 text-xs font-extrabold"
            >
              Done
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
