"use client";

import Link from "next/link";
import React, { useEffect, useRef, useState, useCallback } from "react";
import { ChristmasTraditionsModal } from "./ChristmasTraditionsModal";
import { Christmas3D } from "./Christmas3D";
import { Sparkles } from "@/components/ui/GabviaSparkIcon";
import {
  ArrowRight,
  BookOpen,
  Heart,
  Music,
  RotateCcw,
  Play,
  Pause,
} from "lucide-react";

const CHRISTMAS_GREETINGS = [
  {
    language: "English",
    greeting: "Merry Christmas & Welcome to December! May your season overflow with peace, warmth, and joyful conversations.",
    translation: "Sending holiday warmth from Gabvia to families and friends around the world.",
    region: "Global / United Kingdom / USA",
  },
  {
    language: "Français",
    greeting: "Joyeux Noël et merveilleux mois de décembre ! Que la paix, la joie et l'amour illuminent vos foyers.",
    translation: "Merry Christmas and a wonderful December! May peace, joy, and love illuminate your homes.",
    region: "France / West & Central Africa / Canada",
  },
  {
    language: "Español",
    greeting: "¡Feliz Navidad y bienvenido diciembre! Que esta temporada traiga esperanza, unión y felicidad a tu familia.",
    translation: "Merry Christmas and welcome December! May this season bring hope, unity, and happiness to your family.",
    region: "Spain / Latin America",
  },
  {
    language: "Kiswahili",
    greeting: "Krismasi Njema na heri ya mwezi wa Desemba! Amani, upendo na furaha viwe nanyi na familia zenu.",
    translation: "Merry Christmas and blessings of December! May peace, love, and joy be with you and your families.",
    region: "East Africa / Kenya / Tanzania / Rwanda",
  },
  {
    language: "Arabic (العربية)",
    greeting: "عيد ميلاد مجيد وبداية ديسمبر سعيدة! نتمنى لكم السلام والمحبة والدفء مع أحبائكم في كل مكان.",
    translation: "Merry Christmas and a joyful start to December! Wishing you peace, love, and warmth with your loved ones everywhere.",
    region: "Middle East & North Africa",
  },
  {
    language: "Yorùbá",
    greeting: "E ku odun Keresimesi ati ibere osu Kejila! Ki alafia, ayo ati ife kun ile yin loni ati nigbagbogbo.",
    translation: "Merry Christmas and happy start of December! May peace, joy, and love fill your home today and always.",
    region: "Nigeria / West Africa",
  },
  {
    language: "Deutsch",
    greeting: "Frohe Weihnachten und einen wunderbaren Dezember! Frieden, Licht und Freude für dich und deine Liebsten.",
    translation: "Merry Christmas and a wonderful December! Peace, light, and joy for you and your loved ones.",
    region: "Germany / Austria / Switzerland",
  },
];

const CHRISTMAS_CAROL_STANZAS = [
  {
    num: 1,
    title: "Jingle Bells (Chorus)",
    english: [
      "Jingle bells, jingle bells, jingle all the way!",
      "Oh, what fun it is to ride in a one-horse open sleigh!",
      "Jingle bells, jingle bells, jingle all the way!",
      "Oh, what fun it is to ride in a one-horse open sleigh!",
    ],
    french: [
      "Vive le vent, vive le vent, vive le vent d'hiver,",
      "Qui s'en va sifflant, soufflant dans les grands sapins verts !",
      "Vive le temps, vive le temps, vive le temps d'hiver,",
      "Boule de neige et jour de l'an, bonne année grand-mère !",
    ],
    spanish: [
      "Navidad, Navidad, hoy es Navidad,",
      "Es un día de alegría y felicidad, ¡hey!",
      "Navidad, Navidad, hoy es Navidad,",
      "Es un día de alegría y felicidad.",
    ],
  },
  {
    num: 2,
    title: "We Wish You a Merry Christmas",
    english: [
      "We wish you a Merry Christmas,",
      "We wish you a Merry Christmas,",
      "We wish you a Merry Christmas,",
      "And a Happy New Year!",
    ],
    french: [
      "Nous vous souhaitons un joyeux Noël,",
      "Nous vous souhaitons un joyeux Noël,",
      "Nous vous souhaitons un joyeux Noël,",
      "Et une bonne année !",
    ],
    spanish: [
      "Te deseamos una Feliz Navidad,",
      "Te deseamos una Feliz Navidad,",
      "Te deseamos una Feliz Navidad,",
      "¡Y un Próspero Año Nuevo!",
    ],
  },
  {
    num: 3,
    title: "Silent Night",
    english: [
      "Silent night, holy night,",
      "All is calm, all is bright,",
      "Round yon virgin mother and child,",
      "Sleep in heavenly peace.",
    ],
    french: [
      "Douce nuit, sainte nuit,",
      "Dans les cieux, l'astre luit,",
      "Le mystère annoncé s'accomplit,",
      "Dors en paix, ô divin enfant.",
    ],
    spanish: [
      "Noche de paz, noche de amor,",
      "Todo duerme en derredor,",
      "Entre los astros que esparcen su luz,",
      "Brilla anunciando al niñito Jesús.",
    ],
  },
  {
    num: 4,
    title: "Season's Blessing",
    english: [
      "Good tidings we bring to you and your kin,",
      "Good tidings for Christmas and a Happy New Year!",
      "Peace across borders, joy in every voice,",
      "Connected together in every language.",
    ],
    french: [
      "De douces nouvelles pour vous et vos proches,",
      "Joyeux Noël et merveilleuse nouvelle année !",
      "La paix sans frontières, la joie dans chaque voix,",
      "Connectés ensemble dans chaque langue.",
    ],
    spanish: [
      "Buenas nuevas traemos para ti y los tuyos,",
      "¡Feliz Navidad y Próspero Año Nuevo!",
      "Paz sin fronteras, alegría en cada voz,",
      "Conectados juntos en cada idioma.",
    ],
  },
];

// Crisp music-box score for "Jingle Bells" (C Major)
const JINGLE_BELLS_NOTES: { freq: number; dur: number; bassFreq: number }[] = [
  // Jin-gle bells,
  { freq: 659.25, dur: 0.32, bassFreq: 261.63 }, // E5
  { freq: 659.25, dur: 0.32, bassFreq: 261.63 }, // E5
  { freq: 659.25, dur: 0.64, bassFreq: 261.63 }, // E5
  // jin-gle bells,
  { freq: 659.25, dur: 0.32, bassFreq: 261.63 }, // E5
  { freq: 659.25, dur: 0.32, bassFreq: 261.63 }, // E5
  { freq: 659.25, dur: 0.64, bassFreq: 261.63 }, // E5
  // jin-gle all the way!
  { freq: 659.25, dur: 0.32, bassFreq: 261.63 }, // E5
  { freq: 783.99, dur: 0.32, bassFreq: 329.63 }, // G5
  { freq: 523.25, dur: 0.48, bassFreq: 261.63 }, // C5
  { freq: 587.33, dur: 0.18, bassFreq: 293.66 }, // D5
  { freq: 659.25, dur: 1.1, bassFreq: 261.63 },  // E5

  // Oh what fun it is to ride
  { freq: 698.46, dur: 0.32, bassFreq: 349.23 }, // F5
  { freq: 698.46, dur: 0.32, bassFreq: 349.23 }, // F5
  { freq: 698.46, dur: 0.45, bassFreq: 349.23 }, // F5
  { freq: 698.46, dur: 0.2, bassFreq: 349.23 },  // F5
  { freq: 698.46, dur: 0.32, bassFreq: 261.63 }, // F5
  { freq: 659.25, dur: 0.32, bassFreq: 261.63 }, // E5
  { freq: 659.25, dur: 0.32, bassFreq: 261.63 }, // E5
  { freq: 659.25, dur: 0.2, bassFreq: 261.63 },  // E5
  { freq: 659.25, dur: 0.2, bassFreq: 261.63 },  // E5
  // in a one-horse open sleigh!
  { freq: 659.25, dur: 0.32, bassFreq: 293.66 }, // E5
  { freq: 587.33, dur: 0.32, bassFreq: 293.66 }, // D5
  { freq: 587.33, dur: 0.32, bassFreq: 293.66 }, // D5
  { freq: 659.25, dur: 0.32, bassFreq: 293.66 }, // E5
  { freq: 587.33, dur: 0.64, bassFreq: 196.0 },  // D5
  { freq: 783.99, dur: 0.64, bassFreq: 196.0 },  // G5

  // Repeat chorus to triumphant resolution
  { freq: 659.25, dur: 0.32, bassFreq: 261.63 }, // E5
  { freq: 659.25, dur: 0.32, bassFreq: 261.63 }, // E5
  { freq: 659.25, dur: 0.64, bassFreq: 261.63 }, // E5
  { freq: 659.25, dur: 0.32, bassFreq: 261.63 }, // E5
  { freq: 659.25, dur: 0.32, bassFreq: 261.63 }, // E5
  { freq: 659.25, dur: 0.64, bassFreq: 261.63 }, // E5
  { freq: 659.25, dur: 0.32, bassFreq: 261.63 }, // E5
  { freq: 783.99, dur: 0.32, bassFreq: 329.63 }, // G5
  { freq: 523.25, dur: 0.48, bassFreq: 261.63 }, // C5
  { freq: 587.33, dur: 0.18, bassFreq: 293.66 }, // D5
  { freq: 659.25, dur: 1.0, bassFreq: 261.63 },  // E5

  { freq: 698.46, dur: 0.32, bassFreq: 349.23 }, // F5
  { freq: 698.46, dur: 0.32, bassFreq: 349.23 }, // F5
  { freq: 698.46, dur: 0.45, bassFreq: 349.23 }, // F5
  { freq: 698.46, dur: 0.2, bassFreq: 349.23 },  // F5
  { freq: 698.46, dur: 0.32, bassFreq: 261.63 }, // F5
  { freq: 659.25, dur: 0.32, bassFreq: 261.63 }, // E5
  { freq: 659.25, dur: 0.32, bassFreq: 261.63 }, // E5
  { freq: 783.99, dur: 0.32, bassFreq: 196.0 },  // G5
  { freq: 783.99, dur: 0.32, bassFreq: 196.0 },  // G5
  { freq: 698.46, dur: 0.32, bassFreq: 196.0 },  // F5
  { freq: 587.33, dur: 0.32, bassFreq: 196.0 },  // D5
  { freq: 523.25, dur: 1.35, bassFreq: 261.63 }, // C5
];

const SYNTH_TOTAL_DURATION = JINGLE_BELLS_NOTES.reduce((acc, n) => acc + n.dur, 0);

interface ChristmasHeroProps {
  isDark: boolean;
  theme?: string;
}

export function ChristmasHero({ isDark }: ChristmasHeroProps) {
  const [selectedLangIndex, setSelectedLangIndex] = useState(0);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [audioCurrentTime, setAudioCurrentTime] = useState(0);
  const [audioDuration, setAudioDuration] = useState(Math.round(SYNTH_TOTAL_DURATION));
  const [useSynthFallback, setUseSynthFallback] = useState(false);
  const [showLyrics, setShowLyrics] = useState(false);
  const [lyricsLang, setLyricsLang] = useState<"english" | "french" | "spanish">("english");
  const [cheersCount, setCheersCount] = useState(2026);
  const [celebrationPops, setCelebrationPops] = useState<{ id: number; x: number; y: number; text: string }[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [daysUntilChristmas, setDaysUntilChristmas] = useState<number>(24);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const synthCtxRef = useRef<AudioContext | null>(null);
  const synthTimerRef = useRef<NodeJS.Timeout | null>(null);
  const synthProgressRef = useRef<NodeJS.Timeout | null>(null);

  // Compute live days until Christmas
  useEffect(() => {
    const now = new Date();
    const year = now.getMonth() === 11 && now.getDate() > 25 ? now.getFullYear() + 1 : now.getFullYear();
    const christmas = new Date(year, 11, 25);
    const diffMs = christmas.getTime() - new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    const days = Math.max(0, Math.ceil(diffMs / (1000 * 60 * 60 * 24)));
    setDaysUntilChristmas(days);
  }, []);

  // Auto-cycle through global Christmas greetings every 5 seconds
  useEffect(() => {
    if (isPlayingAudio) return;
    const interval = setInterval(() => {
      setSelectedLangIndex((prev) => (prev + 1) % CHRISTMAS_GREETINGS.length);
    }, 5000);
    return () => clearInterval(interval);
  }, [isPlayingAudio]);

  // Gentle falling Snowflakes & Gold Sparkles Canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId: number;
    let width = (canvas.width = canvas.offsetWidth);
    let height = (canvas.height = canvas.offsetHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = canvas.offsetWidth;
      height = canvas.height = canvas.offsetHeight;
    };
    window.addEventListener("resize", handleResize);

    const colors = isDark
      ? ["#ffffff", "#e0f2fe", "#fef08a", "#fca5a5", "#86efac"]
      : ["#dc2626", "#059669", "#d97706", "#38bdf8", "#94a3b8"];

    const flakes = Array.from({ length: 58 }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      radius: Math.random() * 2.8 + 1.2,
      speedY: Math.random() * 0.85 + 0.3,
      drift: Math.random() * Math.PI * 2,
      color: i % 3 === 0 ? colors[Math.floor(Math.random() * colors.length)] : colors[0],
      opacity: Math.random() * 0.65 + 0.25,
    }));

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      flakes.forEach((f) => {
        f.y += f.speedY;
        f.drift += 0.015;
        f.x += Math.sin(f.drift) * 0.45;

        if (f.y > height + 8) {
          f.y = -8;
          f.x = Math.random() * width;
        }
        if (f.x > width + 8) f.x = -8;
        if (f.x < -8) f.x = width + 8;

        ctx.save();
        ctx.globalAlpha = f.opacity;
        ctx.fillStyle = f.color;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });

      animId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", handleResize);
    };
  }, [isDark]);

  // Stop Music-Box Synthesizer
  const stopSynth = useCallback(() => {
    if (synthTimerRef.current) {
      clearTimeout(synthTimerRef.current);
      synthTimerRef.current = null;
    }
    if (synthProgressRef.current) {
      clearInterval(synthProgressRef.current);
      synthProgressRef.current = null;
    }
    if (synthCtxRef.current && synthCtxRef.current.state !== "closed") {
      synthCtxRef.current.close().catch(() => {});
      synthCtxRef.current = null;
    }
    setIsPlayingAudio(false);
  }, []);

  // Start Jingle Bells Music-Box Synthesizer from offset
  const startSynthFrom = useCallback(
    (offsetSeconds = 0) => {
      stopSynth();
      try {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        const ctx = new AudioCtx();
        synthCtxRef.current = ctx;
        setUseSynthFallback(true);
        setAudioDuration(SYNTH_TOTAL_DURATION);
        setIsPlayingAudio(true);

        let elapsed = 0;
        let scheduleTime = ctx.currentTime + 0.05;

        JINGLE_BELLS_NOTES.forEach((note) => {
          const noteEnd = elapsed + note.dur;
          if (noteEnd > offsetSeconds) {
            const playDur = elapsed < offsetSeconds ? noteEnd - offsetSeconds : note.dur;

            // Bell-like chime (sine + soft harmonic overtone)
            const osc = ctx.createOscillator();
            const overtone = ctx.createOscillator();
            const gain = ctx.createGain();

            osc.type = "sine";
            osc.frequency.setValueAtTime(note.freq, scheduleTime);

            overtone.type = "triangle";
            overtone.frequency.setValueAtTime(note.freq * 2, scheduleTime);

            const overtoneGain = ctx.createGain();
            overtoneGain.gain.setValueAtTime(0.05, scheduleTime);

            gain.gain.setValueAtTime(0, scheduleTime);
            gain.gain.linearRampToValueAtTime(0.18, scheduleTime + 0.02);
            gain.gain.exponentialRampToValueAtTime(0.001, scheduleTime + Math.max(0.08, playDur - 0.02));

            osc.connect(gain);
            overtone.connect(overtoneGain);
            overtoneGain.connect(gain);
            gain.connect(ctx.destination);

            // Warm bass accompaniment
            const bassOsc = ctx.createOscillator();
            const bassGain = ctx.createGain();
            bassOsc.type = "sine";
            bassOsc.frequency.setValueAtTime(note.bassFreq, scheduleTime);
            bassGain.gain.setValueAtTime(0.08, scheduleTime);
            bassGain.gain.exponentialRampToValueAtTime(0.001, scheduleTime + Math.max(0.08, playDur - 0.02));
            bassOsc.connect(bassGain);
            bassGain.connect(ctx.destination);

            osc.start(scheduleTime);
            overtone.start(scheduleTime);
            bassOsc.start(scheduleTime);
            osc.stop(scheduleTime + playDur);
            overtone.stop(scheduleTime + playDur);
            bassOsc.stop(scheduleTime + playDur);

            scheduleTime += playDur;
          }
          elapsed = noteEnd;
        });

        const startedWall = Date.now() - offsetSeconds * 1000;
        synthProgressRef.current = setInterval(() => {
          const cur = (Date.now() - startedWall) / 1000;
          setAudioCurrentTime(Math.min(cur, SYNTH_TOTAL_DURATION));
        }, 120);

        const remainingMs = Math.max(200, (SYNTH_TOTAL_DURATION - offsetSeconds) * 1000 + 150);
        synthTimerRef.current = setTimeout(() => {
          stopSynth();
          setAudioCurrentTime(0);
        }, remainingMs);
      } catch (err) {
        console.warn("Christmas carol synthesizer unavailable:", err);
        setIsPlayingAudio(false);
      }
    },
    [stopSynth]
  );

  // Carol Audio Controls (MP3 primary if present, automatic music-box chime fallback)
  const toggleCarol = useCallback(() => {
    if (useSynthFallback) {
      if (isPlayingAudio) {
        stopSynth();
      } else {
        startSynthFrom(audioCurrentTime >= SYNTH_TOTAL_DURATION - 0.5 ? 0 : audioCurrentTime);
      }
      return;
    }

    const audio = audioRef.current;
    if (!audio) {
      startSynthFrom(0);
      return;
    }
    if (isPlayingAudio) {
      audio.pause();
    } else {
      audio.play().catch(() => {
        startSynthFrom(0);
      });
    }
  }, [audioCurrentTime, isPlayingAudio, startSynthFrom, stopSynth, useSynthFallback]);

  const restartCarol = useCallback(() => {
    if (useSynthFallback) {
      setAudioCurrentTime(0);
      startSynthFrom(0);
      return;
    }
    const audio = audioRef.current;
    if (!audio) return;
    audio.currentTime = 0;
    audio.play().catch(() => {
      setAudioCurrentTime(0);
      startSynthFrom(0);
    });
  }, [startSynthFrom, useSynthFallback]);

  const handleSeek = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const time = parseFloat(e.target.value);
      setAudioCurrentTime(time);
      if (useSynthFallback) {
        if (isPlayingAudio) {
          startSynthFrom(time);
        }
        return;
      }
      const audio = audioRef.current;
      if (!audio) return;
      audio.currentTime = time;
    },
    [isPlayingAudio, startSynthFrom, useSynthFallback]
  );

  const formatTime = (secs: number) => {
    if (isNaN(secs) || secs < 0) return "0:00";
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${m}:${s < 10 ? "0" : ""}${s}`;
  };

  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
      }
      stopSynth();
    };
  }, [stopSynth]);

  // Interactive Holiday Cheer Popper
  const handleCheer = (e: React.MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const cheersTexts = [
      "🎄 Merry Christmas!",
      "❄️ Welcome December!",
      "✨ Joy to the World!",
      "🎁 Season's Greetings!",
      "🔔 Jingle Bells!",
      "🌟 Peace & Love!",
      "🎅 Ho Ho Ho!",
      "❤️ Happy Holidays!",
    ];
    const text = cheersTexts[Math.floor(Math.random() * cheersTexts.length)];
    const newPop = { id: Date.now() + Math.random(), x, y, text };

    setCheersCount((prev) => prev + 1);
    setCelebrationPops((prev) => [...prev.slice(-6), newPop]);

    setTimeout(() => {
      setCelebrationPops((prev) => prev.filter((p) => p.id !== newPop.id));
    }, 1200);
  };

  const currentGreeting = CHRISTMAS_GREETINGS[selectedLangIndex];

  return (
    <section
      className={`relative overflow-hidden border-b transition-colors pt-10 pb-20 lg:pt-16 lg:pb-28 ${
        isDark
          ? "border-zinc-800/80 bg-[#080a0d]"
          : "border-red-200/70 bg-gradient-to-b from-red-50/40 via-emerald-50/20 to-white"
      }`}
    >
      {/* Background Falling Snow Canvas */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full pointer-events-none z-0 opacity-60"
      />

      {/* Decorative Holiday Ribbon (Crimson, Pine Emerald, Gold, Pine Emerald, Crimson) */}
      <div className="absolute top-0 left-0 right-0 h-1.5 flex" aria-hidden="true">
        <div className="flex-1 bg-[#dc2626]" />
        <div className="flex-[2] bg-[#047857]" />
        <div className="flex-1 bg-[#facc15]" />
        <div className="flex-[2] bg-[#047857]" />
        <div className="flex-1 bg-[#dc2626]" />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          {/* Left Column: Holiday Celebration & Multilingual Greetings */}
          <div className="lg:col-span-7 space-y-7">
            {/* Top Badges */}
            <div className="flex flex-wrap items-center gap-3">
              <div
                className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full border font-mono text-xs ${
                  isDark
                    ? "border-red-500/40 bg-zinc-900/90 text-red-300"
                    : "border-red-300 bg-red-100/80 text-red-950"
                }`}
              >
                <span className="w-2 h-2 rounded-full bg-red-400 animate-pulse" />
                <span className="font-bold tracking-wider">1 DECEMBER 2026</span>
                <span className="text-zinc-500">•</span>
                <span className="font-semibold">
                  {daysUntilChristmas === 0
                    ? "MERRY CHRISTMAS DAY!"
                    : `${daysUntilChristmas} DAYS TO CHRISTMAS`}
                </span>
              </div>

              <div
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border font-mono text-xs ${
                  isDark
                    ? "border-emerald-500/30 bg-zinc-900/60 text-emerald-300"
                    : "border-emerald-300 bg-emerald-50 text-emerald-900"
                }`}
              >
                <span>🎄</span>
                <span className="font-medium">PEACE, JOY &amp; GOODWILL</span>
              </div>
            </div>

            {/* Main Headline */}
            <div className="space-y-4">
              <h1
                className={`text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.08] ${
                  isDark ? "text-white" : "text-zinc-950"
                }`}
              >
                Welcome December. <br />
                <span className="bg-gradient-to-r from-red-400 via-amber-300 to-emerald-400 bg-clip-text text-transparent">
                  Merry Christmas, World.
                </span>
              </h1>
              <p
                className={`text-base sm:text-lg max-w-2xl leading-relaxed ${
                  isDark ? "text-zinc-400" : "text-zinc-600"
                }`}
              >
                The most wonderful time of the year has arrived! From December 1st through Christmas Day, Gabvia brings families, friends, and communities closer across 40+ languages with real-time AI translation, voice notes, and end-to-end privacy.
              </p>
            </div>

            {/* Interactive Rotating Multilingual Christmas Greetings Carousel */}
            <div
              className={`p-4 rounded-2xl border transition-all ${
                isDark ? "border-red-500/20 bg-zinc-950/70" : "border-red-200 bg-red-50/50"
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className={`text-[11px] font-mono font-bold tracking-wider ${isDark ? "text-amber-300" : "text-red-800"}`}>
                  CHRISTMAS WISHES AROUND THE WORLD ({currentGreeting.region})
                </span>
                <div className="flex items-center gap-1">
                  {CHRISTMAS_GREETINGS.map((g, idx) => (
                    <button
                      key={g.language}
                      onClick={() => setSelectedLangIndex(idx)}
                      className={`h-1.5 rounded-full transition-all cursor-pointer ${
                        selectedLangIndex === idx
                          ? "w-6 bg-red-400"
                          : isDark
                          ? "w-2 bg-zinc-700 hover:bg-zinc-600"
                          : "w-2 bg-zinc-300 hover:bg-zinc-400"
                      }`}
                      title={g.language}
                    />
                  ))}
                </div>
              </div>

              <p
                className={`text-base font-medium italic ${isDark ? "text-zinc-200" : "text-zinc-900"}`}
                dir={currentGreeting.language.includes("Arabic") ? "rtl" : "ltr"}
              >
                &ldquo;{currentGreeting.greeting}&rdquo;
              </p>
              <div className="flex items-center justify-between gap-3 mt-2 pt-2 border-t border-dashed border-red-500/20 text-xs">
                <span className={isDark ? "text-zinc-400" : "text-zinc-600"}>
                  {currentGreeting.translation}
                </span>
                <span className={`font-mono text-[11px] font-semibold shrink-0 ${isDark ? "text-emerald-400" : "text-emerald-700"}`}>
                  {currentGreeting.language}
                </span>
              </div>

              {/* Action Bar: Carol Lyrics & Spread Cheer Counter */}
              <div className="mt-3.5 pt-2.5 border-t border-red-500/20 flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setShowLyrics((prev) => !prev)}
                  className={`px-3 py-1.5 rounded-lg border font-mono text-xs font-semibold transition-all cursor-pointer ${
                    showLyrics
                      ? "border-red-400 bg-red-400/20 text-red-300"
                      : isDark
                      ? "border-zinc-800 bg-zinc-900/80 text-zinc-300 hover:text-white"
                      : "border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-100"
                  }`}
                >
                  <Music className="w-3.5 h-3.5 inline mr-1 text-red-400" />
                  {showLyrics ? "Hide Carol Lyrics" : "Sing Holiday Carols (EN / FR / ES)"}
                </button>

                {/* Interactive Holiday Cheer Button */}
                <div className="relative">
                  <button
                    type="button"
                    onClick={handleCheer}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border font-mono text-xs font-semibold transition-all shadow-sm active:scale-95 cursor-pointer ${
                      isDark
                        ? "border-amber-400/40 bg-amber-400/10 text-amber-300 hover:bg-amber-400/20"
                        : "border-amber-300 bg-amber-50 text-amber-800 hover:bg-amber-100"
                    }`}
                  >
                    <Heart className="w-3.5 h-3.5 fill-current text-red-500" />
                    <span>{cheersCount} Holiday Cheers</span>
                  </button>

                  {/* Floating Popups */}
                  {celebrationPops.map((pop) => (
                    <span
                      key={pop.id}
                      className="absolute -top-7 left-1/2 -translate-x-1/2 whitespace-nowrap text-xs font-bold text-amber-300 pointer-events-none animate-in fade-in slide-out-to-top duration-700"
                    >
                      {pop.text}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Expandable Carol Lyrics Drawer */}
            {showLyrics && (
              <div
                className={`p-4 rounded-2xl border text-xs leading-relaxed animate-in fade-in slide-in-from-top-2 duration-200 ${
                  isDark ? "border-red-500/30 bg-zinc-950/80 text-zinc-300" : "border-red-200 bg-white text-zinc-700"
                }`}
              >
                <div className="flex items-center justify-between mb-3 border-b pb-2 border-zinc-500/20">
                  <span className="font-mono font-bold text-red-400">HOLIDAY CAROLS:</span>
                  <div className="flex gap-1.5 font-mono text-[10px]">
                    {(["english", "french", "spanish"] as const).map((lang) => (
                      <button
                        key={lang}
                        onClick={() => setLyricsLang(lang)}
                        className={`px-2 py-0.5 rounded cursor-pointer capitalize ${
                          lyricsLang === lang ? "bg-red-500 text-white font-bold" : "text-zinc-400"
                        }`}
                      >
                        {lang === "french" ? "Français" : lang === "spanish" ? "Español" : "English"}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
                  {CHRISTMAS_CAROL_STANZAS.map((stanza) => (
                    <div
                      key={stanza.num}
                      className={`p-2.5 rounded-xl border ${
                        isDark ? "border-zinc-800/80 bg-zinc-900/50" : "border-zinc-100 bg-zinc-50"
                      }`}
                    >
                      <span className="font-mono text-[10px] font-bold text-emerald-400 block mb-1">
                        {stanza.title}
                      </span>
                      {stanza[lyricsLang].map((line, i) => (
                        <p key={i} className={`text-[11px] leading-tight mb-1 ${isDark ? "text-zinc-300" : "text-zinc-700"}`}>
                          {line}
                        </p>
                      ))}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* CTAs */}
            <div className="flex flex-wrap items-center gap-4 pt-1">
              <Link
                href="/chat"
                className={`inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-full text-sm font-bold tracking-wide transition-all shadow-lg active:scale-[0.98] ${
                  isDark
                    ? "bg-gradient-to-r from-red-500 via-rose-500 to-emerald-600 hover:from-red-400 hover:to-emerald-500 text-white shadow-red-500/25"
                    : "bg-gradient-to-r from-red-600 to-emerald-600 hover:from-red-500 hover:to-emerald-500 text-white shadow-red-600/30"
                }`}
              >
                <Sparkles className="w-4 h-4" />
                <span>Send Holiday Wishes on Web</span>
                <ArrowRight className="w-4 h-4" />
              </Link>

              <button
                type="button"
                onClick={() => setIsModalOpen(true)}
                className={`inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-full text-sm font-semibold tracking-wide transition-all border cursor-pointer ${
                  isDark
                    ? "border-emerald-500/30 bg-zinc-900/80 hover:bg-zinc-800 text-emerald-300"
                    : "border-emerald-300 bg-emerald-50 hover:bg-emerald-100 text-emerald-950"
                }`}
              >
                <BookOpen className="w-4 h-4 text-emerald-500" />
                <span>Explore Christmas Guide</span>
              </button>
            </div>
          </div>

          {/* Right Column: 3D Christmas Tree & Ornament WebGL Experience */}
          <div className="lg:col-span-5">
            <div
              className={`relative rounded-3xl border p-2 shadow-2xl transition-colors ${
                isDark ? "border-red-500/30 bg-zinc-900/60" : "border-red-200 bg-white"
              }`}
            >
              {/* Corner Crosshairs */}
              <span className="absolute -top-2 -left-2 text-red-400 font-mono text-sm select-none">+</span>
              <span className="absolute -top-2 -right-2 text-emerald-400 font-mono text-sm select-none">+</span>
              <span className="absolute -bottom-2 -left-2 text-emerald-400 font-mono text-sm select-none">+</span>
              <span className="absolute -bottom-2 -right-2 text-red-400 font-mono text-sm select-none">+</span>

              {/* Card Header */}
              <div
                className={`flex items-center justify-between px-4 py-3 border-b font-mono text-[11px] ${
                  isDark ? "border-zinc-800 text-zinc-400" : "border-zinc-200 text-zinc-600"
                }`}
              >
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-red-400 animate-ping" />
                  <span className={isDark ? "text-amber-300 font-medium" : "text-red-950 font-medium"}>
                    CHRISTMAS 2026 3D WEBGL
                  </span>
                </div>
                <span>INTERACTIVE HOLIDAY TREE</span>
              </div>

              {/* 3D Canvas Viewport with Embedded Carol Player Overlay */}
              <div
                className={`relative h-[500px] sm:h-[580px] w-full rounded-2xl overflow-hidden transition-colors ${
                  isDark ? "bg-[#07090d]" : "bg-[#fcfcfd]"
                }`}
              >
                <Christmas3D
                  theme={isDark ? "dark" : "light"}
                  onOpenModal={() => setIsModalOpen(true)}
                  isPlayingAudio={isPlayingAudio}
                  onToggleAudio={toggleCarol}
                />

                {/* Holiday Carol Player (glass overlay inside the 3D scene) */}
                <div className="absolute inset-x-3 bottom-3 z-20 pointer-events-auto">
                  <style>{`@keyframes christmasEq{0%,100%{transform:scaleY(.25)}50%{transform:scaleY(1)}}`}</style>
                  <div
                    className={`relative overflow-hidden rounded-2xl border backdrop-blur-xl p-3 sm:p-3.5 shadow-2xl transition-all ${
                      isDark
                        ? "border-red-500/25 bg-[#080a0d]/85 shadow-black/70"
                        : "border-red-200/90 bg-white/85 shadow-red-950/10"
                    }`}
                  >
                    {/* Holiday Accent Bar */}
                    <div className="absolute inset-x-0 top-0 flex h-1" aria-hidden="true">
                      <div className="flex-1 bg-[#dc2626]" />
                      <div className="flex-[2] bg-[#047857]" />
                      <div className="flex-1 bg-[#facc15]" />
                      <div className="flex-[2] bg-[#047857]" />
                      <div className="flex-1 bg-[#dc2626]" />
                    </div>

                    <div className="flex items-center gap-3 pt-1">
                      {/* Play / Pause circular action */}
                      <button
                        type="button"
                        onClick={toggleCarol}
                        aria-label={isPlayingAudio ? "Pause Christmas carol" : "Play Christmas carol"}
                        className="relative shrink-0 w-11 h-11 sm:w-12 sm:h-12 rounded-full flex items-center justify-center text-white shadow-lg active:scale-95 hover:scale-105 transition-transform bg-gradient-to-br from-red-600 via-amber-500 to-emerald-600 ring-2 ring-amber-400/40 cursor-pointer"
                      >
                        {isPlayingAudio && (
                          <span aria-hidden="true" className="absolute inset-0 rounded-full bg-red-400/40 animate-ping" />
                        )}
                        {isPlayingAudio ? (
                          <Pause className="w-5 h-5 fill-current" />
                        ) : (
                          <Play className="w-5 h-5 fill-current ml-0.5" />
                        )}
                      </button>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <span className={`block text-xs sm:text-sm font-bold truncate ${isDark ? "text-white" : "text-zinc-900"}`}>
                              Jingle Bells — Holiday Music Box
                            </span>
                            <div className="flex items-center gap-1.5 mt-0.5">
                              <span className="text-[10px] font-mono uppercase tracking-wider text-amber-400 font-semibold truncate">
                                {isPlayingAudio
                                  ? "Now Playing Carol"
                                  : useSynthFallback
                                  ? "🔔 Festive Music Box"
                                  : "🔔 Christmas Chime"}
                              </span>
                              <span className="text-[10px] text-zinc-500 hidden sm:inline">•</span>
                              <span className="text-[10px] font-mono text-zinc-400 truncate hidden sm:inline">
                                December 2026
                              </span>
                            </div>
                          </div>

                          {/* Dancing Equalizer Bars */}
                          <div className="flex items-end gap-[3px] h-6 shrink-0" aria-hidden="true">
                            {[0, 1, 2, 3, 4, 5].map((i) => (
                              <span
                                key={i}
                                className={`w-[3px] h-full origin-bottom rounded-full ${
                                  i % 3 === 0 ? "bg-red-500" : i % 3 === 1 ? "bg-amber-400" : "bg-emerald-400"
                                }`}
                                style={{
                                  transform: "scaleY(.25)",
                                  animation: isPlayingAudio
                                    ? `christmasEq ${0.65 + i * 0.12}s ease-in-out ${i * 0.07}s infinite`
                                    : "none",
                                }}
                              />
                            ))}
                          </div>
                        </div>

                        {/* Interactive Scrubber + Live Counter */}
                        <div className="flex items-center gap-2 mt-2">
                          <span className="text-[10px] font-mono text-red-400 font-bold tabular-nums w-8 select-none">
                            {formatTime(audioCurrentTime)}
                          </span>
                          <input
                            type="range"
                            aria-label="Carol progress scrubber"
                            min={0}
                            max={audioDuration || SYNTH_TOTAL_DURATION}
                            step={0.1}
                            value={audioCurrentTime}
                            onChange={handleSeek}
                            className="flex-1 h-1.5 cursor-pointer accent-red-500"
                          />
                          <span className="text-[10px] font-mono text-zinc-400 tabular-nums w-8 text-right select-none">
                            {formatTime(audioDuration || SYNTH_TOTAL_DURATION)}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Footer Row */}
                    <div className="flex items-center justify-between mt-2 pt-1.5 border-t border-zinc-500/15 text-[10px] font-mono">
                      <span className="text-zinc-400 truncate">
                        Classic Carol &bull; James Lord Pierpont
                      </span>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={restartCarol}
                          title="Restart carol from beginning"
                          className="p-1 rounded hover:text-amber-400 transition-colors text-zinc-400 cursor-pointer"
                        >
                          <RotateCcw className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setShowLyrics((prev) => !prev)}
                          className="text-amber-400 hover:text-amber-300 font-semibold underline cursor-pointer"
                        >
                          {showLyrics ? "Hide lyrics" : "Sing along lyrics 🎶"}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Card Footer Telemetry */}
              <div
                className={`grid grid-cols-3 border-t px-4 py-3 font-mono text-[10px] ${
                  isDark ? "border-zinc-800 text-zinc-400" : "border-zinc-200 text-zinc-600"
                }`}
              >
                <div>
                  <span className={`block ${isDark ? "text-zinc-500" : "text-zinc-600"}`}>SEASON</span>
                  <span className={isDark ? "text-red-400 font-semibold" : "text-red-700 font-semibold"}>
                    1 — 25 DEC 2026
                  </span>
                </div>
                <div className="text-center">
                  <span className={`block ${isDark ? "text-zinc-500" : "text-zinc-600"}`}>COUNTDOWN</span>
                  <span className={isDark ? "text-amber-400 font-semibold" : "text-amber-600 font-semibold"}>
                    {daysUntilChristmas === 0 ? "IT'S CHRISTMAS!" : `${daysUntilChristmas} Days Left`}
                  </span>
                </div>
                <div className="text-right">
                  <span className={`block ${isDark ? "text-zinc-500" : "text-zinc-600"}`}>SPIRIT</span>
                  <span className="text-emerald-500 font-semibold">
                    Peace, Joy &amp; Love
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Floating Christmas Guide Button */}
      <aside aria-label="Christmas Holiday Guide" className="fixed bottom-6 right-6 z-40">
        <button
          onClick={() => setIsModalOpen(true)}
          className={`group relative flex items-center gap-3 p-1.5 pr-4 rounded-full shadow-2xl transition-all duration-300 hover:scale-105 active:scale-95 border-2 cursor-pointer ${
            isDark
              ? "bg-[#090b0e]/95 border-red-500/80 text-white shadow-red-950/80 backdrop-blur-md"
              : "bg-white/95 border-red-500 text-red-950 shadow-red-600/30 backdrop-blur-md"
          }`}
          title="Open Christmas Traditions & Holiday Guide"
        >
          {/* Festive Holiday Circle Badge */}
          <div className="w-10 h-10 rounded-full overflow-hidden flex flex-col shadow-md border border-amber-400/60 flex-shrink-0 relative">
            <div className="h-2.5 bg-[#dc2626]" />
            <div className="flex-1 bg-[#047857]" />
            <div className="h-2.5 bg-[#dc2626]" />
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-5 h-5 rounded-full bg-white/95 flex items-center justify-center text-[11px] shadow-sm select-none">
                🎄
              </div>
            </div>
          </div>

          <div className="text-left flex flex-col">
            <div className="flex items-center gap-1.5">
              <span className="text-xs sm:text-sm font-bold tracking-tight leading-tight">
                Christmas Guide
              </span>
              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded-full bg-red-500/20 text-red-400 font-bold border border-red-500/30 hidden sm:inline-block">
                DEC 2026
              </span>
            </div>
            <span
              className={`text-[10px] font-mono leading-none ${
                isDark ? "text-amber-300/90" : "text-red-700"
              }`}
            >
              Explore Holiday Spirit 🎄 →
            </span>
          </div>

          {/* Shimmer light effect */}
          <div className="absolute inset-0 rounded-full overflow-hidden pointer-events-none">
            <div className="w-1/2 h-full bg-gradient-to-r from-transparent via-white/20 to-transparent -skew-x-12 -translate-x-full group-hover:translate-x-[300%] transition-transform duration-1000" />
          </div>
        </button>
      </aside>

      {/* Embedded Christmas Traditions Modal */}
      <ChristmasTraditionsModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        isDark={isDark}
        isPlayingAudio={isPlayingAudio}
        onToggleAudio={toggleCarol}
      />

      {/* Optional Christmas Carol Audio Element (falls back automatically to Jingle Bells Music-Box synth) */}
      <audio
        ref={audioRef}
        src="/christmas-carol.mp3"
        preload="none"
        onError={() => {
          setUseSynthFallback(true);
          setAudioDuration(SYNTH_TOTAL_DURATION);
        }}
        onPlay={() => setIsPlayingAudio(true)}
        onPause={() => setIsPlayingAudio(false)}
        onEnded={() => {
          setIsPlayingAudio(false);
          setAudioCurrentTime(0);
        }}
        onTimeUpdate={() => {
          if (audioRef.current) {
            setAudioCurrentTime(audioRef.current.currentTime);
          }
        }}
        onLoadedMetadata={() => {
          if (audioRef.current && audioRef.current.duration) {
            setUseSynthFallback(false);
            setAudioDuration(audioRef.current.duration);
          }
        }}
      />
    </section>
  );
}
