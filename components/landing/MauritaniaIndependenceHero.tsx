"use client";

import Link from "next/link";
import React, { useEffect, useRef, useState, useCallback } from "react";
import { MauritaniaHistoryModal } from "./MauritaniaHistoryModal";
import { MauritaniaIndependence3D } from "./MauritaniaIndependence3D";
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

const MAURITANIAN_GREETINGS = [
  {
    language: "Arabic (العربية)",
    greeting: "عيد استقلال سعيد يا موريتانيا! شرف، إخاء، عدل — كل عام وبلادنا بألف خير وسلام.",
    translation: "Happy Independence Day, Mauritania! Honor, Fraternity, Justice — wishing our homeland enduring peace and prosperity.",
    region: "Nouakchott / Nationwide",
  },
  {
    language: "Hassaniya Arabic (الحسانية)",
    greeting: "مبروك عيد الاستقلال لموريتانيا الحبيبة! الله يديم علينا الأمن والأخوة والوحدة الوطنية.",
    translation: "Blessed Independence Day to beloved Mauritania! May God preserve our security, brotherhood, and national unity.",
    region: "Adrar / Chinguetti / Tagant",
  },
  {
    language: "Pulaar (Fula)",
    greeting: "A jaaraama ñalawma jeytaare Muritani! Yo jam, dental e ɓamtaare duumo e leydi men.",
    translation: "Happy Mauritania Independence Day! May peace, unity, and progress endure across our homeland.",
    region: "Brakna / Gorgol / Senegal River",
  },
  {
    language: "Soninke (Sooninke)",
    greeting: "Muritani horonma xasunke mubarak! An do jamu, bantaare do kaffo ma na do leydi men.",
    translation: "Blessed Mauritania Independence Day! May peace, dignity, and solidarity flourish in our nation.",
    region: "Guidimaka / Assaba / Kaédi",
  },
  {
    language: "Wolof",
    greeting: "Dewenati ci bés bi Muritani moom boppam! Yàlla na jàmm, mbokk ak yoon sax ci réew mi.",
    translation: "Warm celebrations on Mauritania's Independence Day! May peace, fraternity, and justice abide in the land.",
    region: "Rosso / Trarza / Atlantic Coast",
  },
  {
    language: "Français",
    greeting: "Bonne fête de l'Indépendance à la Mauritanie ! Honneur, Fraternité, Justice pour toutes nos générations.",
    translation: "Happy Independence Day to Mauritania! Honor, Fraternity, Justice for all our generations.",
    region: "Nouakchott / Nouadhibou",
  },
];

const MAURITANIA_ANTHEM_STANZAS = [
  {
    num: 1,
    title: "Verse 1: Land of the Noble",
    english: [
      "Land of the proud, the guided and the noble,",
      "Fortress of the Book that can never be subdued,",
      "O Mauritania, the spring of harmony,",
      "Pillar of tolerance, haven of peace.",
    ],
    arabic: [
      "بِلَادَ الْأُبَاةِ الْهُدَاةِ الْكِرَامْ",
      "وَحِصْنَ الْكِتَابِ الَّذِي لَا يُضَامْ",
      "أَيَا مُورِيتَانِ رَبِيعَ الْوِئَامْ",
      "وَرُكْنَ السَّمَاحَةِ ثَغْرَ السَّلَامْ",
    ],
    french: [
      "Pays des fiers, des nobles guides,",
      "Et forteresse du Livre inviolable,",
      "Ô Mauritanie, printemps de l'harmonie,",
      "Pilier de la tolérance et sourire de la paix.",
    ],
  },
  {
    num: 2,
    title: "Chorus: Color of Hope",
    english: [
      "We will protect your land and give ourselves for you,",
      "And clothe your hills in the color of hope,",
      "And when you call us, 'Yes!' is our answer.",
    ],
    arabic: [
      "سَنَحْمِي حِمَاكِ وَنَحْنُ فِدَاكِ",
      "وَنَكْسُو رُبَاكِ بِلَوْنِ الْأَمَلْ",
      "وَعِنْدَ نِدَاكِ نُلَبِّي أَجَلْ",
    ],
    french: [
      "Nous protègerons ta terre et serons ton sacrifice,",
      "Et revêtirons tes collines des couleurs de l'espoir,",
      "Et à ton appel, nous répondrons présents.",
    ],
  },
  {
    num: 3,
    title: "Verse 2: Arab & African Bridge",
    english: [
      "The full moons in your sky have never been veiled,",
      "And the sun upon your brow has never set,",
      "The noble heritage of Arabia enriched you,",
      "Together with Africa, the purest spring.",
    ],
    arabic: [
      "بُدُورُ سَمَائِكِ لَمْ تُحْجَبِ",
      "وَشَمْسُ جَبِينِكِ لَمْ تَغْرُبِ",
      "نَمَاكِ الْأَمَاجِدُ مِنْ يَعْرُبِ",
      "لِإِفْرِيقِيَّا الْمَنْبَعِ الْأَعْذَبِ",
    ],
    french: [
      "Les lunes de ton ciel ne sont jamais voilées,",
      "Et le soleil sur ton front ne s'est jamais couché,",
      "Les nobles d'Arabie t'ont enrichie,",
      "Avec l'Afrique, source la plus pure.",
    ],
  },
  {
    num: 4,
    title: "Finale: Covenant of Generations",
    english: [
      "We took you as a covenant, carried you as a promise,",
      "And gift you joy for a dawning generation.",
      "We will protect your sanctuary with our lives,",
      "And when you call, 'Yes!' is our answer.",
    ],
    arabic: [
      "أَخَذْنَاكِ عَهْدًا حَمَلْنَاكِ وَعْدًا",
      "وَنُهْدِيكِ سَعْدًا لِجِيلٍ أَطَلْ",
      "سَنَحْمِي حِمَاكِ وَنَحْنُ فِدَاكِ",
      "وَعِنْدَ نِدَاكِ نُلَبِّي أَجَلْ",
    ],
    french: [
      "Nous t'avons prise pour pacte et portée comme promesse,",
      "Et nous t'offrons le bonheur pour la génération qui vient.",
      "Nous protègerons ta terre et serons ton sacrifice,",
      "Et à ton appel, nous répondrons présents.",
    ],
  },
];

// Ceremonial synthesizer score used automatically if /mauritania-national-anthem.mp3 is not present
const SYNTH_ANTHEM_NOTES: { freq: number; dur: number; bassFreq: number }[] = [
  { freq: 293.66, dur: 0.55, bassFreq: 146.83 },
  { freq: 349.23, dur: 0.55, bassFreq: 174.61 },
  { freq: 440.0, dur: 0.75, bassFreq: 220.0 },
  { freq: 440.0, dur: 0.5, bassFreq: 220.0 },
  { freq: 466.16, dur: 0.55, bassFreq: 233.08 },
  { freq: 440.0, dur: 0.5, bassFreq: 220.0 },
  { freq: 392.0, dur: 0.55, bassFreq: 196.0 },
  { freq: 349.23, dur: 0.9, bassFreq: 174.61 },
  { freq: 329.63, dur: 0.5, bassFreq: 164.81 },
  { freq: 349.23, dur: 0.5, bassFreq: 174.61 },
  { freq: 392.0, dur: 0.75, bassFreq: 196.0 },
  { freq: 440.0, dur: 0.55, bassFreq: 220.0 },
  { freq: 392.0, dur: 0.5, bassFreq: 196.0 },
  { freq: 349.23, dur: 0.5, bassFreq: 174.61 },
  { freq: 329.63, dur: 0.55, bassFreq: 164.81 },
  { freq: 293.66, dur: 0.95, bassFreq: 146.83 },
  { freq: 440.0, dur: 0.55, bassFreq: 220.0 },
  { freq: 523.25, dur: 0.55, bassFreq: 261.63 },
  { freq: 587.33, dur: 0.85, bassFreq: 293.66 },
  { freq: 523.25, dur: 0.5, bassFreq: 261.63 },
  { freq: 466.16, dur: 0.55, bassFreq: 233.08 },
  { freq: 440.0, dur: 0.85, bassFreq: 220.0 },
  { freq: 392.0, dur: 0.5, bassFreq: 196.0 },
  { freq: 440.0, dur: 0.55, bassFreq: 220.0 },
  { freq: 587.33, dur: 1.35, bassFreq: 146.83 },
];

const SYNTH_TOTAL_DURATION = SYNTH_ANTHEM_NOTES.reduce((acc, n) => acc + n.dur, 0);

interface MauritaniaIndependenceHeroProps {
  isDark: boolean;
  theme?: string;
}

export function MauritaniaIndependenceHero({ isDark }: MauritaniaIndependenceHeroProps) {
  const [selectedLangIndex, setSelectedLangIndex] = useState(0);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [audioCurrentTime, setAudioCurrentTime] = useState(0);
  const [audioDuration, setAudioDuration] = useState(Math.round(SYNTH_TOTAL_DURATION));
  const [useSynthFallback, setUseSynthFallback] = useState(false);
  const [showLyrics, setShowLyrics] = useState(false);
  const [lyricsLang, setLyricsLang] = useState<"english" | "arabic" | "french">("english");
  const [cheersCount, setCheersCount] = useState(1960);
  const [celebrationPops, setCelebrationPops] = useState<{ id: number; x: number; y: number; text: string }[]>([]);
  const [isHistoryModalOpen, setIsHistoryModalOpen] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const synthCtxRef = useRef<AudioContext | null>(null);
  const synthTimerRef = useRef<NodeJS.Timeout | null>(null);
  const synthProgressRef = useRef<NodeJS.Timeout | null>(null);

  // Auto-cycle through Mauritanian greetings every 5 seconds if anthem is not playing
  useEffect(() => {
    if (isPlayingAudio) return;
    const interval = setInterval(() => {
      setSelectedLangIndex((prev) => (prev + 1) % MAURITANIAN_GREETINGS.length);
    }, 5000);
    return () => clearInterval(interval);
  }, [isPlayingAudio]);

  // Festive confetti particle system in Mauritania's National Colors (Emerald Green, Sahara Gold, Crimson Red, White)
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

    const colors = ["#006233", "#009e49", "#facc15", "#ce1126", "#fef08a", "#ffffff", "#10b981"];
    const particles = Array.from({ length: 48 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      size: Math.random() * 4 + 1.8,
      speedX: (Math.random() - 0.5) * 0.8,
      speedY: Math.random() * 0.9 + 0.35,
      color: colors[Math.floor(Math.random() * colors.length)],
      opacity: Math.random() * 0.7 + 0.3,
      rotation: Math.random() * 360,
      rotSpeed: (Math.random() - 0.5) * 2,
    }));

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      particles.forEach((p) => {
        p.y += p.speedY;
        p.x += p.speedX;
        p.rotation += p.rotSpeed;

        if (p.y > height) {
          p.y = -10;
          p.x = Math.random() * width;
        }
        if (p.x > width) p.x = 0;
        if (p.x < 0) p.x = width;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate((p.rotation * Math.PI) / 180);
        ctx.globalAlpha = p.opacity;
        ctx.fillStyle = p.color;

        ctx.fillRect(-p.size / 2, -p.size, p.size, p.size * 1.8);
        ctx.restore();
      });

      animId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  // Stop Web Audio synthesizer helper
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

  // Start Web Audio synthesizer from a given offset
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

        SYNTH_ANTHEM_NOTES.forEach((note) => {
          const noteEnd = elapsed + note.dur;
          if (noteEnd > offsetSeconds) {
            const playDur = elapsed < offsetSeconds ? noteEnd - offsetSeconds : note.dur;
            const osc = ctx.createOscillator();
            const oscSub = ctx.createOscillator();
            const gain = ctx.createGain();

            osc.type = "sine";
            osc.frequency.setValueAtTime(note.freq, scheduleTime);
            oscSub.type = "triangle";
            oscSub.frequency.setValueAtTime(note.freq * 0.5, scheduleTime);

            gain.gain.setValueAtTime(0, scheduleTime);
            gain.gain.linearRampToValueAtTime(0.18, scheduleTime + 0.04);
            gain.gain.exponentialRampToValueAtTime(0.001, scheduleTime + Math.max(0.08, playDur - 0.04));

            osc.connect(gain);
            oscSub.connect(gain);
            gain.connect(ctx.destination);

            const bassOsc = ctx.createOscillator();
            const bassGain = ctx.createGain();
            bassOsc.type = "sine";
            bassOsc.frequency.setValueAtTime(note.bassFreq, scheduleTime);
            bassGain.gain.setValueAtTime(0.1, scheduleTime);
            bassGain.gain.exponentialRampToValueAtTime(0.001, scheduleTime + Math.max(0.08, playDur - 0.04));
            bassOsc.connect(bassGain);
            bassGain.connect(ctx.destination);

            osc.start(scheduleTime);
            oscSub.start(scheduleTime);
            bassOsc.start(scheduleTime);
            osc.stop(scheduleTime + playDur);
            oscSub.stop(scheduleTime + playDur);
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
        console.warn("Synthesizer playback unavailable:", err);
        setIsPlayingAudio(false);
      }
    },
    [stopSynth]
  );

  // National Anthem Audio Controls (MP3 primary, automatic Web Audio fallback)
  const toggleAnthem = useCallback(() => {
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
        // Fallback seamlessly to ceremonial synth if MP3 file is missing or blocked
        startSynthFrom(0);
      });
    }
  }, [audioCurrentTime, isPlayingAudio, startSynthFrom, stopSynth, useSynthFallback]);

  const restartAnthem = useCallback(() => {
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

  // Interactive Cheers Popper
  const handleCheer = (e: React.MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const cheersTexts = [
      "🇲🇷 Mauritania!",
      "Honor, Fraternity, Justice!",
      "28 Nov 1960",
      "Chinguetti Heritage 📜",
      "Eye of the Sahara ✨",
      "شرف • إخاء • عدل",
      "Nouakchott 🌊",
      "🎉 66 Years Proud!",
    ];
    const text = cheersTexts[Math.floor(Math.random() * cheersTexts.length)];
    const newPop = { id: Date.now() + Math.random(), x, y, text };

    setCheersCount((prev) => prev + 1);
    setCelebrationPops((prev) => [...prev.slice(-6), newPop]);

    setTimeout(() => {
      setCelebrationPops((prev) => prev.filter((p) => p.id !== newPop.id));
    }, 1200);
  };

  const currentGreeting = MAURITANIAN_GREETINGS[selectedLangIndex];

  return (
    <section
      className={`relative overflow-hidden border-b transition-colors pt-10 pb-20 lg:pt-16 lg:pb-28 ${
        isDark
          ? "border-zinc-800/80 bg-[#080a0c]"
          : "border-emerald-200/80 bg-gradient-to-b from-emerald-50/40 via-amber-50/20 to-white"
      }`}
    >
      {/* Background Falling Confetti Canvas */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full pointer-events-none z-0 opacity-40"
      />

      {/* Decorative Mauritania National Ribbon Gradients (Red, Green, Gold, Green, Red) */}
      <div className="absolute top-0 left-0 right-0 h-1.5 flex" aria-hidden="true">
        <div className="flex-1 bg-[#ce1126]" />
        <div className="flex-[2] bg-[#006233]" />
        <div className="flex-1 bg-[#facc15]" />
        <div className="flex-[2] bg-[#006233]" />
        <div className="flex-1 bg-[#ce1126]" />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          {/* Left Column: Commemoration & Multilingual Greetings */}
          <div className="lg:col-span-7 space-y-7">
            {/* Top Badges */}
            <div className="flex flex-wrap items-center gap-3">
              <div
                className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full border font-mono text-xs ${
                  isDark
                    ? "border-emerald-500/40 bg-zinc-900/90 text-emerald-300"
                    : "border-emerald-300 bg-emerald-100/80 text-emerald-950"
                }`}
              >
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span className="font-bold tracking-wider">28 NOVEMBER 1960</span>
                <span className="text-zinc-500">•</span>
                <span className="font-semibold">66 YEARS OF SOVEREIGNTY</span>
              </div>

              <div
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border font-mono text-xs ${
                  isDark
                    ? "border-amber-400/30 bg-zinc-900/60 text-amber-300"
                    : "border-amber-300 bg-amber-50 text-amber-900"
                }`}
              >
                <span>🇲🇷</span>
                <span className="font-medium">HONOR, FRATERNITY, JUSTICE</span>
              </div>
            </div>

            {/* Main Headline */}
            <div className="space-y-4">
              <h1
                className={`text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.08] ${
                  isDark ? "text-white" : "text-zinc-950"
                }`}
              >
                Celebrating Mauritania. <br />
                <span className="bg-gradient-to-r from-emerald-400 via-amber-300 to-red-500 bg-clip-text text-transparent">
                  Honor, Fraternity &amp; Justice.
                </span>
              </h1>
              <p
                className={`text-base sm:text-lg max-w-2xl leading-relaxed ${
                  isDark ? "text-zinc-400" : "text-zinc-600"
                }`}
              >
                On 28 November 1960, the Islamic Republic of Mauritania proclaimed its independence, uniting the golden dunes of the Sahara with the vibrant shores of the Atlantic and the Senegal River. Gabvia honors Mauritania&apos;s timeless desert libraries of Chinguetti, its rich languages, and its enduring spirit of brotherhood.
              </p>
            </div>

            {/* Interactive Rotating Greetings Carousel across Mauritania's Languages */}
            <div
              className={`p-4 rounded-2xl border transition-all ${
                isDark ? "border-emerald-500/20 bg-zinc-950/70" : "border-emerald-200 bg-emerald-50/70"
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className={`text-[11px] font-mono font-bold tracking-wider ${isDark ? "text-emerald-400" : "text-emerald-800"}`}>
                  GREETINGS IN MAURITANIAN LANGUAGES ({currentGreeting.region})
                </span>
                <div className="flex items-center gap-1">
                  {MAURITANIAN_GREETINGS.map((g, idx) => (
                    <button
                      key={g.language}
                      onClick={() => setSelectedLangIndex(idx)}
                      className={`h-1.5 rounded-full transition-all cursor-pointer ${
                        selectedLangIndex === idx
                          ? "w-6 bg-emerald-400"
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
              <div className="flex items-center justify-between gap-3 mt-2 pt-2 border-t border-dashed border-emerald-500/20 text-xs">
                <span className={isDark ? "text-zinc-400" : "text-zinc-600"}>
                  {currentGreeting.translation}
                </span>
                <span className={`font-mono text-[11px] font-semibold shrink-0 ${isDark ? "text-emerald-400" : "text-emerald-700"}`}>
                  {currentGreeting.language}
                </span>
              </div>

              {/* Action Bar: Cheers Reaction & Anthem Sing-Along Lyrics trigger */}
              <div className="mt-3.5 pt-2.5 border-t border-emerald-500/20 flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setShowLyrics((prev) => !prev)}
                  className={`px-3 py-1.5 rounded-lg border font-mono text-xs font-semibold transition-all cursor-pointer ${
                    showLyrics
                      ? "border-emerald-400 bg-emerald-400/20 text-emerald-300"
                      : isDark
                      ? "border-zinc-800 bg-zinc-900/80 text-zinc-300 hover:text-white"
                      : "border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-100"
                  }`}
                >
                  <Music className="w-3.5 h-3.5 inline mr-1 text-emerald-500" />
                  {showLyrics ? "Hide Anthem Lyrics" : "Sing Along Lyrics (AR / EN / FR)"}
                </button>

                {/* Interactive Cheers Button */}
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
                    <span>{cheersCount} Cheers</span>
                  </button>

                  {/* Floating Popups */}
                  {celebrationPops.map((pop) => (
                    <span
                      key={pop.id}
                      className="absolute -top-7 left-1/2 -translate-x-1/2 whitespace-nowrap text-xs font-bold text-amber-400 pointer-events-none animate-in fade-in slide-out-to-top duration-700"
                    >
                      {pop.text}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Expandable Lyrics Drawer */}
            {showLyrics && (
              <div
                className={`p-4 rounded-2xl border text-xs leading-relaxed animate-in fade-in slide-in-from-top-2 duration-200 ${
                  isDark ? "border-emerald-500/30 bg-zinc-950/80 text-zinc-300" : "border-emerald-200 bg-white text-zinc-700"
                }`}
              >
                <div className="flex items-center justify-between mb-3 border-b pb-2 border-zinc-500/20">
                  <span className="font-mono font-bold text-emerald-400">ANTHEM STANZAS:</span>
                  <div className="flex gap-1.5 font-mono text-[10px]">
                    <button
                      onClick={() => setLyricsLang("english")}
                      className={`px-2 py-0.5 rounded cursor-pointer ${
                        lyricsLang === "english" ? "bg-emerald-500 text-black font-bold" : "text-zinc-400"
                      }`}
                    >
                      English
                    </button>
                    <button
                      onClick={() => setLyricsLang("arabic")}
                      className={`px-2 py-0.5 rounded cursor-pointer ${
                        lyricsLang === "arabic" ? "bg-emerald-500 text-black font-bold" : "text-zinc-400"
                      }`}
                    >
                      Arabic
                    </button>
                    <button
                      onClick={() => setLyricsLang("french")}
                      className={`px-2 py-0.5 rounded cursor-pointer ${
                        lyricsLang === "french" ? "bg-emerald-500 text-black font-bold" : "text-zinc-400"
                      }`}
                    >
                      Français
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
                  {MAURITANIA_ANTHEM_STANZAS.map((stanza) => (
                    <div
                      key={stanza.num}
                      className={`p-2.5 rounded-xl border ${
                        isDark ? "border-zinc-800/80 bg-zinc-900/50" : "border-zinc-100 bg-zinc-50"
                      }`}
                    >
                      <span className="font-mono text-[10px] font-bold text-emerald-500 block mb-1">
                        {stanza.title}
                      </span>
                      <div dir={lyricsLang === "arabic" ? "rtl" : "ltr"} className={lyricsLang === "arabic" ? "text-right" : "text-left"}>
                        {stanza[lyricsLang].map((line, i) => (
                          <p key={i} className={`text-[11px] leading-tight mb-1 ${isDark ? "text-zinc-300" : "text-zinc-700"}`}>
                            {line}
                          </p>
                        ))}
                      </div>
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
                    ? "bg-gradient-to-r from-emerald-500 via-teal-500 to-emerald-600 hover:from-emerald-400 hover:to-teal-400 text-black shadow-emerald-500/25"
                    : "bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white shadow-emerald-600/30"
                }`}
              >
                <Sparkles className="w-4 h-4" />
                <span>Start Chatting on Web</span>
                <ArrowRight className="w-4 h-4" />
              </Link>

              <button
                type="button"
                onClick={() => setIsHistoryModalOpen(true)}
                className={`inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-full text-sm font-semibold tracking-wide transition-all border cursor-pointer ${
                  isDark
                    ? "border-emerald-500/30 bg-zinc-900/80 hover:bg-zinc-800 text-emerald-300"
                    : "border-emerald-300 bg-emerald-50 hover:bg-emerald-100 text-emerald-950"
                }`}
              >
                <BookOpen className="w-4 h-4 text-emerald-500" />
                <span>Explore 1960 History</span>
              </button>
            </div>
          </div>

          {/* Right Column: 3D Mauritania Independence Medallion & WebGL Experience */}
          <div className="lg:col-span-5">
            <div
              className={`relative rounded-3xl border p-2 shadow-2xl transition-colors ${
                isDark ? "border-emerald-500/30 bg-zinc-900/60" : "border-emerald-200 bg-white"
              }`}
            >
              {/* Corner Crosshairs */}
              <span className="absolute -top-2 -left-2 text-emerald-500 font-mono text-sm select-none">+</span>
              <span className="absolute -top-2 -right-2 text-emerald-500 font-mono text-sm select-none">+</span>
              <span className="absolute -bottom-2 -left-2 text-emerald-500 font-mono text-sm select-none">+</span>
              <span className="absolute -bottom-2 -right-2 text-emerald-500 font-mono text-sm select-none">+</span>

              {/* Card Header */}
              <div
                className={`flex items-center justify-between px-4 py-3 border-b font-mono text-[11px] ${
                  isDark ? "border-zinc-800 text-zinc-400" : "border-zinc-200 text-zinc-600"
                }`}
              >
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                  <span className={isDark ? "text-emerald-300 font-medium" : "text-emerald-950 font-medium"}>
                    MAURITANIA 1960 3D WEBGL
                  </span>
                </div>
                <span>GOLDEN CRESCENT MEDALLION</span>
              </div>

              {/* 3D Canvas Viewport with Embedded Anthem Player Overlay */}
              <div
                className={`relative h-[500px] sm:h-[580px] w-full rounded-2xl overflow-hidden transition-colors ${
                  isDark ? "bg-[#07090b]" : "bg-[#fcfcfd]"
                }`}
              >
                <MauritaniaIndependence3D
                  theme={isDark ? "dark" : "light"}
                  onOpenHistory={() => setIsHistoryModalOpen(true)}
                  isPlayingAudio={isPlayingAudio}
                  onToggleAudio={toggleAnthem}
                />

                {/* Anthem player (glass overlay inside the 3D scene) */}
                <div className="absolute inset-x-3 bottom-3 z-20 pointer-events-auto">
                  <style>{`@keyframes mauritaniaEq{0%,100%{transform:scaleY(.25)}50%{transform:scaleY(1)}}`}</style>
                  <div
                    className={`relative overflow-hidden rounded-2xl border backdrop-blur-xl p-3 sm:p-3.5 shadow-2xl transition-all ${
                      isDark
                        ? "border-emerald-500/25 bg-[#080a0c]/85 shadow-black/70"
                        : "border-emerald-200/90 bg-white/85 shadow-emerald-950/10"
                    }`}
                  >
                    {/* Mauritania Flag Accent Bar */}
                    <div className="absolute inset-x-0 top-0 flex h-1" aria-hidden="true">
                      <div className="flex-1 bg-[#ce1126]" />
                      <div className="flex-[2] bg-[#006233]" />
                      <div className="flex-1 bg-[#facc15]" />
                      <div className="flex-[2] bg-[#006233]" />
                      <div className="flex-1 bg-[#ce1126]" />
                    </div>

                    <div className="flex items-center gap-3 pt-1">
                      {/* Play / Pause circular action */}
                      <button
                        type="button"
                        onClick={toggleAnthem}
                        aria-label={isPlayingAudio ? "Pause national anthem" : "Play national anthem"}
                        className="relative shrink-0 w-11 h-11 sm:w-12 sm:h-12 rounded-full flex items-center justify-center text-white shadow-lg active:scale-95 hover:scale-105 transition-transform bg-gradient-to-br from-emerald-600 via-amber-500 to-red-600 ring-2 ring-emerald-400/40 cursor-pointer"
                      >
                        {isPlayingAudio && (
                          <span aria-hidden="true" className="absolute inset-0 rounded-full bg-emerald-400/40 animate-ping" />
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
                              Bilāda l-ʾubāti l-hudāti l-kirām
                            </span>
                            <div className="flex items-center gap-1.5 mt-0.5">
                              <span className="text-[10px] font-mono uppercase tracking-wider text-emerald-400 font-semibold truncate">
                                {isPlayingAudio
                                  ? "Now Playing Anthem"
                                  : useSynthFallback
                                  ? "🎺 Ceremonial Chime"
                                  : "🎺 National Anthem"}
                              </span>
                              <span className="text-[10px] text-zinc-500 hidden sm:inline">•</span>
                              <span className="text-[10px] font-mono text-zinc-400 truncate hidden sm:inline">
                                بلاد الأباة الهداة الكرام
                              </span>
                            </div>
                          </div>

                          {/* Dancing Equalizer Bars */}
                          <div className="flex items-end gap-[3px] h-6 shrink-0" aria-hidden="true">
                            {[0, 1, 2, 3, 4, 5].map((i) => (
                              <span
                                key={i}
                                className={`w-[3px] h-full origin-bottom rounded-full ${
                                  i % 3 === 0 ? "bg-emerald-400" : i % 3 === 1 ? "bg-amber-400" : "bg-red-500"
                                }`}
                                style={{
                                  transform: "scaleY(.25)",
                                  animation: isPlayingAudio
                                    ? `mauritaniaEq ${0.65 + i * 0.12}s ease-in-out ${i * 0.07}s infinite`
                                    : "none",
                                }}
                              />
                            ))}
                          </div>
                        </div>

                        {/* Interactive Scrubber + Live Counter */}
                        <div className="flex items-center gap-2 mt-2">
                          <span className="text-[10px] font-mono text-emerald-500 font-bold tabular-nums w-8 select-none">
                            {formatTime(audioCurrentTime)}
                          </span>
                          <input
                            type="range"
                            aria-label="Anthem progress scrubber"
                            min={0}
                            max={audioDuration || SYNTH_TOTAL_DURATION}
                            step={0.1}
                            value={audioCurrentTime}
                            onChange={handleSeek}
                            className="flex-1 h-1.5 cursor-pointer accent-emerald-500"
                          />
                          <span className="text-[10px] font-mono text-zinc-400 tabular-nums w-8 text-right select-none">
                            {formatTime(audioDuration || SYNTH_TOTAL_DURATION)}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Footer Row: Credits + Restart + Sing along lyrics toggle */}
                    <div className="flex items-center justify-between mt-2 pt-1.5 border-t border-zinc-500/15 text-[10px] font-mono">
                      <span className="text-zinc-400 truncate">
                        Composer: Rageh Daoud &bull; Adopted 2017
                      </span>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={restartAnthem}
                          title="Restart anthem from beginning"
                          className="p-1 rounded hover:text-emerald-400 transition-colors text-zinc-400 cursor-pointer"
                        >
                          <RotateCcw className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setShowLyrics((prev) => !prev)}
                          className="text-emerald-400 hover:text-emerald-300 font-semibold underline cursor-pointer"
                        >
                          {showLyrics ? "Hide lyrics" : "Sing along lyrics 📜"}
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
                  <span className={`block ${isDark ? "text-zinc-500" : "text-zinc-600"}`}>DATE</span>
                  <span className={isDark ? "text-emerald-400 font-semibold" : "text-emerald-700 font-semibold"}>
                    28 NOV 1960
                  </span>
                </div>
                <div className="text-center">
                  <span className={`block ${isDark ? "text-zinc-500" : "text-zinc-600"}`}>EMBLEM</span>
                  <span className={isDark ? "text-amber-400 font-semibold" : "text-amber-600 font-semibold"}>
                    Crescent &amp; Star
                  </span>
                </div>
                <div className="text-right">
                  <span className={`block ${isDark ? "text-zinc-500" : "text-zinc-600"}`}>MOTTO</span>
                  <span className="text-emerald-500 font-semibold">
                    Honor, Fraternity, Justice
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Floating Mauritania Independence History Button */}
      <aside aria-label="Mauritania Independence History" className="fixed bottom-6 right-6 z-40">
        <button
          onClick={() => setIsHistoryModalOpen(true)}
          className={`group relative flex items-center gap-3 p-1.5 pr-4 rounded-full shadow-2xl transition-all duration-300 hover:scale-105 active:scale-95 border-2 cursor-pointer ${
            isDark
              ? "bg-[#090b0e]/95 border-emerald-500/80 text-white shadow-emerald-950/80 backdrop-blur-md"
              : "bg-white/95 border-emerald-500 text-emerald-950 shadow-emerald-600/30 backdrop-blur-md"
          }`}
          title="Learn the History of Mauritania (1960 — 2026)"
        >
          {/* Animated Mauritania Flag Circle Badge */}
          <div className="w-10 h-10 rounded-full overflow-hidden flex flex-col shadow-md border border-emerald-400/60 flex-shrink-0 relative">
            <div className="h-2 bg-[#ce1126]" />
            <div className="flex-1 bg-[#006233]" />
            <div className="h-2 bg-[#ce1126]" />
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-5 h-5 rounded-full bg-white/90 flex items-center justify-center text-[10px] shadow-sm select-none">
                🇲🇷
              </div>
            </div>
          </div>

          <div className="text-left flex flex-col">
            <div className="flex items-center gap-1.5">
              <span className="text-xs sm:text-sm font-bold tracking-tight leading-tight">
                Mauritania History
              </span>
              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 font-bold border border-emerald-500/30 hidden sm:inline-block">
                1960–2026
              </span>
            </div>
            <span
              className={`text-[10px] font-mono leading-none ${
                isDark ? "text-emerald-300/90" : "text-emerald-700"
              }`}
            >
              Explore Country History 🇲🇷 →
            </span>
          </div>

          {/* Shimmer light effect */}
          <div className="absolute inset-0 rounded-full overflow-hidden pointer-events-none">
            <div className="w-1/2 h-full bg-gradient-to-r from-transparent via-white/20 to-transparent -skew-x-12 -translate-x-full group-hover:translate-x-[300%] transition-transform duration-1000" />
          </div>
        </button>
      </aside>

      {/* Embedded Historical Archive Modal */}
      <MauritaniaHistoryModal
        isOpen={isHistoryModalOpen}
        onClose={() => setIsHistoryModalOpen(false)}
        isDark={isDark}
        isPlayingAudio={isPlayingAudio}
        onToggleAudio={toggleAnthem}
      />

      {/* Mauritania National Anthem Audio Element (falls back to built-in synth if MP3 is not yet added) */}
      <audio
        ref={audioRef}
        src="/mauritania-national-anthem.mp3"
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
