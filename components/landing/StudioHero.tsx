"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import React, { useEffect, useRef, useState, useCallback } from "react";
import { ArrowRight, BookOpen, Gift, Globe2, Volume2, VolumeX } from "lucide-react";
import { ChristmasTraditionsModal } from "./ChristmasTraditionsModal";
import { GooglePlayIcon, PLAY_STORE_URL } from "./shared";

interface StudioHeroProps {
  isDark: boolean;
  theme?: "light" | "dark";
}

const TARGET_LANGUAGES = [
  { code: "fr", label: "French · Joyeux Noël" },
  { code: "es", label: "Spanish · Feliz Navidad" },
  { code: "sw", label: "Swahili · Krismasi Njema" },
  { code: "ar", label: "Arabic · عيد ميلاد مجيد" },
  { code: "de", label: "German · Frohe Weihnachten" },
  { code: "yo", label: "Yoruba · E ku Keresimesi" },
  { code: "ja", label: "Japanese · メリークリスマス" },
  { code: "pt", label: "Portuguese · Feliz Natal" },
];

// Gentle Jingle Bells music-box chime notes
const JINGLE_BELLS_NOTES: { freq: number; dur: number; bassFreq: number }[] = [
  { freq: 659.25, dur: 0.3, bassFreq: 261.63 },
  { freq: 659.25, dur: 0.3, bassFreq: 261.63 },
  { freq: 659.25, dur: 0.6, bassFreq: 261.63 },
  { freq: 659.25, dur: 0.3, bassFreq: 261.63 },
  { freq: 659.25, dur: 0.3, bassFreq: 261.63 },
  { freq: 659.25, dur: 0.6, bassFreq: 261.63 },
  { freq: 659.25, dur: 0.3, bassFreq: 261.63 },
  { freq: 783.99, dur: 0.3, bassFreq: 329.63 },
  { freq: 523.25, dur: 0.45, bassFreq: 261.63 },
  { freq: 587.33, dur: 0.18, bassFreq: 293.66 },
  { freq: 659.25, dur: 1.0, bassFreq: 261.63 },
  { freq: 698.46, dur: 0.3, bassFreq: 349.23 },
  { freq: 698.46, dur: 0.3, bassFreq: 349.23 },
  { freq: 698.46, dur: 0.42, bassFreq: 349.23 },
  { freq: 698.46, dur: 0.2, bassFreq: 349.23 },
  { freq: 698.46, dur: 0.3, bassFreq: 261.63 },
  { freq: 659.25, dur: 0.3, bassFreq: 261.63 },
  { freq: 659.25, dur: 0.3, bassFreq: 261.63 },
  { freq: 783.99, dur: 0.3, bassFreq: 196.0 },
  { freq: 783.99, dur: 0.3, bassFreq: 196.0 },
  { freq: 698.46, dur: 0.3, bassFreq: 196.0 },
  { freq: 587.33, dur: 0.3, bassFreq: 196.0 },
  { freq: 523.25, dur: 1.2, bassFreq: 261.63 },
];

export function StudioHero({ isDark }: StudioHeroProps) {
  const router = useRouter();
  const [wishText, setWishText] = useState("");
  const [targetLang, setTargetLang] = useState("fr");
  const [daysUntilChristmas, setDaysUntilChristmas] = useState(24);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isPlayingCarol, setIsPlayingCarol] = useState(false);

  const snowCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const carolTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Live countdown to Christmas Day (25 Dec)
  useEffect(() => {
    const now = new Date();
    const year = now.getMonth() === 11 && now.getDate() > 25 ? now.getFullYear() + 1 : now.getFullYear();
    const christmas = new Date(year, 11, 25);
    const diffMs = christmas.getTime() - new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    setDaysUntilChristmas(Math.max(0, Math.ceil(diffMs / (1000 * 60 * 60 * 24))));
  }, []);

  // Subtle falling snow canvas
  useEffect(() => {
    const canvas = snowCanvasRef.current;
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

    const flakes = Array.from({ length: 36 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: Math.random() * 2.2 + 0.9,
      vy: Math.random() * 0.55 + 0.22,
      drift: Math.random() * Math.PI * 2,
      opacity: Math.random() * 0.5 + 0.2,
    }));

    const render = () => {
      ctx.clearRect(0, 0, width, height);
      flakes.forEach((f) => {
        f.y += f.vy;
        f.drift += 0.012;
        f.x += Math.sin(f.drift) * 0.35;

        if (f.y > height + 6) {
          f.y = -6;
          f.x = Math.random() * width;
        }
        if (f.x > width + 6) f.x = -6;
        if (f.x < -6) f.x = width + 6;

        ctx.save();
        ctx.globalAlpha = f.opacity;
        ctx.fillStyle = isDark ? "#ffffff" : "#dc2626";
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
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

  const stopCarol = useCallback(() => {
    if (carolTimeoutRef.current) {
      clearTimeout(carolTimeoutRef.current);
      carolTimeoutRef.current = null;
    }
    if (audioCtxRef.current && audioCtxRef.current.state !== "closed") {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
    setIsPlayingCarol(false);
  }, []);

  const toggleCarol = useCallback(() => {
    if (isPlayingCarol) {
      stopCarol();
      return;
    }
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioCtx();
      audioCtxRef.current = ctx;
      setIsPlayingCarol(true);

      let t = ctx.currentTime + 0.05;
      JINGLE_BELLS_NOTES.forEach((n) => {
        const osc = ctx.createOscillator();
        const overtone = ctx.createOscillator();
        const gain = ctx.createGain();
        const overtoneGain = ctx.createGain();

        osc.type = "sine";
        osc.frequency.setValueAtTime(n.freq, t);
        overtone.type = "triangle";
        overtone.frequency.setValueAtTime(n.freq * 2, t);
        overtoneGain.gain.setValueAtTime(0.04, t);

        gain.gain.setValueAtTime(0, t);
        gain.gain.linearRampToValueAtTime(0.15, t + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, t + n.dur - 0.02);

        osc.connect(gain);
        overtone.connect(overtoneGain);
        overtoneGain.connect(gain);
        gain.connect(ctx.destination);

        const bass = ctx.createOscillator();
        const bassGain = ctx.createGain();
        bass.type = "sine";
        bass.frequency.setValueAtTime(n.bassFreq, t);
        bassGain.gain.setValueAtTime(0.07, t);
        bassGain.gain.exponentialRampToValueAtTime(0.001, t + n.dur - 0.02);
        bass.connect(bassGain);
        bassGain.connect(ctx.destination);

        osc.start(t);
        overtone.start(t);
        bass.start(t);
        osc.stop(t + n.dur);
        overtone.stop(t + n.dur);
        bass.stop(t + n.dur);
        t += n.dur;
      });

      carolTimeoutRef.current = setTimeout(() => {
        stopCarol();
      }, (t - ctx.currentTime) * 1000 + 100);
    } catch {
      setIsPlayingCarol(false);
    }
  }, [isPlayingCarol, stopCarol]);

  useEffect(() => {
    return () => stopCarol();
  }, [stopCarol]);

  const handleQuickWish = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = wishText.trim() || "Merry Christmas! Wishing you peace, warmth, and joy.";
    const params = new URLSearchParams({ text: trimmed, to: targetLang });
    router.push(`/translator?${params.toString()}`);
  };

  return (
    <section
      className={`relative overflow-hidden border-b transition-colors ${
        isDark
          ? "border-zinc-800/80 bg-[#09090b] text-white"
          : "border-zinc-200/80 bg-[#f7f6f4] text-zinc-950"
      }`}
    >
      {/* Full-Bleed Christmas 3D Isometric Studio Diorama Backdrop (Desktop lg+) */}
      <div className="hidden lg:block absolute inset-0 pointer-events-none select-none overflow-hidden">
        <div className="relative w-full h-full">
          <Image
            src={isDark ? "/gabvia-christmas-studio-dark.jpg" : "/gabvia-christmas-studio-light.jpg"}
            alt="Gabvia Christmas 3D Isometric Studio Hub"
            fill
            priority
            sizes="100vw"
            className="object-cover object-[70%_center] xl:object-right transition-opacity duration-500"
          />
          {/* Seamless Left-to-Right Editorial Readability Gradient */}
          <div
            className={`absolute inset-0 ${
              isDark
                ? "bg-gradient-to-r from-[#09090b] via-[#09090b]/80 via-42% to-transparent"
                : "bg-gradient-to-r from-[#f7f6f4] via-[#f7f6f4]/78 via-42% to-transparent"
            }`}
          />
        </div>
      </div>

      {/* Delicate Falling Snow Overlay */}
      <canvas
        ref={snowCanvasRef}
        className="absolute inset-0 w-full h-full pointer-events-none z-[1] opacity-55"
      />

      {/* Main Content Container */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-12 sm:pt-16 sm:pb-20 lg:pt-24 lg:pb-28 lg:min-h-[680px] xl:min-h-[720px] flex flex-col justify-center">
        <div className="w-full max-w-xl lg:max-w-[470px] xl:max-w-[540px] space-y-6 sm:space-y-7">
          {/* Top Holiday Kicker */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse shrink-0" />
            <span
              className={`text-[10px] sm:text-xs font-mono font-semibold uppercase tracking-[0.16em] sm:tracking-[0.2em] ${
                isDark ? "text-zinc-400" : "text-zinc-500"
              }`}
            >
              December 1 · Christmas Season 2026
            </span>
          </div>

          {/* Stacked Bold Editorial Headline */}
          <div className="space-y-3 sm:space-y-4">
            <h1
              className={`text-[42px] sm:text-6xl lg:text-[58px] xl:text-[68px] font-extrabold tracking-[-0.035em] leading-[1.02] ${
                isDark ? "text-white" : "text-zinc-950"
              }`}
            >
              Share
              <br />
              Warmth.
              <br />
              <span className="text-red-600 dark:text-red-500">Everywhere.</span>
            </h1>

            <p
              className={`text-sm sm:text-base lg:text-[17px] leading-relaxed max-w-md ${
                isDark ? "text-zinc-300" : "text-zinc-600"
              }`}
            >
              Fast, private, and natural AI translation for the holidays.
              Send Christmas wishes in your voice to loved ones in any language.
            </p>
          </div>

          {/* Signature Floating Pill Action Bar (Translate a Christmas Wish) */}
          <form
            onSubmit={handleQuickWish}
            className={`group flex flex-col sm:flex-row items-stretch sm:items-center gap-2 sm:gap-0 p-2 rounded-2xl sm:rounded-full border transition-all ${
              isDark
                ? "bg-zinc-900/95 border-zinc-800 shadow-2xl shadow-black/60 backdrop-blur-xl focus-within:border-red-500/50"
                : "bg-white/95 border-zinc-200/90 shadow-[0_20px_50px_-15px_rgba(15,23,42,0.14)] backdrop-blur-xl focus-within:border-red-400"
            }`}
          >
            {/* Left Input: Holiday Wish */}
            <div className="flex items-center gap-2.5 flex-1 min-w-0 pl-2 pr-2 py-1.5 sm:py-0">
              <div className="w-8 h-8 rounded-full bg-red-500/15 text-red-500 flex items-center justify-center shrink-0">
                <Gift className="w-4 h-4" />
              </div>
              <input
                type="text"
                value={wishText}
                onChange={(e) => setWishText(e.target.value)}
                placeholder="Write a Christmas wish..."
                aria-label="Christmas wish to translate"
                className={`w-full min-w-0 bg-transparent text-sm outline-none placeholder:text-zinc-400 ${
                  isDark ? "text-white" : "text-zinc-900"
                }`}
              />
            </div>

            {/* Horizontal Divider (Mobile) / Vertical Divider (Desktop) */}
            <div
              className={`h-px sm:h-7 w-full sm:w-px sm:mx-1 ${
                isDark ? "bg-zinc-800" : "bg-zinc-200"
              }`}
              aria-hidden="true"
            />

            {/* Right Select: Target Language */}
            <div className="flex items-center gap-2 px-2.5 sm:px-3 py-1.5 sm:py-0 sm:max-w-[195px] min-w-0">
              <Globe2 className="w-4 h-4 text-zinc-400 shrink-0" />
              <select
                value={targetLang}
                onChange={(e) => setTargetLang(e.target.value)}
                aria-label="Target language"
                className={`w-full min-w-0 bg-transparent text-xs sm:text-sm font-medium outline-none cursor-pointer truncate ${
                  isDark ? "text-zinc-200" : "text-zinc-700"
                }`}
              >
                {TARGET_LANGUAGES.map((lang) => (
                  <option
                    key={lang.code}
                    value={lang.code}
                    className={isDark ? "bg-zinc-900 text-white" : "bg-white text-zinc-900"}
                  >
                    {lang.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Circular Crimson Action Button */}
            <button
              type="submit"
              aria-label="Translate Christmas wish"
              title="Translate Christmas wish"
              className="sm:ml-1.5 h-11 sm:w-11 px-5 sm:px-0 rounded-xl sm:rounded-full bg-red-600 hover:bg-red-700 active:scale-95 text-white flex items-center justify-center gap-2 font-semibold text-sm transition-all shadow-md shadow-red-600/30 cursor-pointer shrink-0"
            >
              <span className="sm:hidden">Translate Wish</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {/* Secondary Quick Actions */}
          <div className="flex flex-wrap items-center gap-2 sm:gap-2.5 pt-0.5">
            <Link
              href="/chat"
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold transition-all ${
                isDark
                  ? "bg-white text-zinc-950 hover:bg-zinc-200"
                  : "bg-zinc-950 text-white hover:bg-zinc-800"
              }`}
            >
              <span>Open Web Chat</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>

            <a
              href={PLAY_STORE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className={`inline-flex items-center gap-2 px-3.5 sm:px-4 py-2 rounded-full text-xs font-semibold border transition-all ${
                isDark
                  ? "border-zinc-800 bg-zinc-900/80 text-zinc-200 hover:bg-zinc-800"
                  : "border-zinc-300/90 bg-white/85 text-zinc-800 hover:bg-white"
              }`}
            >
              <GooglePlayIcon size={15} />
              <span>Android App</span>
            </a>

            <button
              type="button"
              onClick={toggleCarol}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold border transition-all cursor-pointer ${
                isPlayingCarol
                  ? "border-red-500/50 bg-red-500/15 text-red-400"
                  : isDark
                  ? "border-zinc-800 bg-zinc-900/80 text-zinc-300 hover:text-white"
                  : "border-zinc-300/90 bg-white/85 text-zinc-700 hover:bg-white"
              }`}
            >
              {isPlayingCarol ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5 text-red-500" />}
              <span>{isPlayingCarol ? "Pause Carol" : "Play Carol"}</span>
            </button>

            <button
              type="button"
              onClick={() => setIsModalOpen(true)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold border transition-all cursor-pointer ${
                isDark
                  ? "border-zinc-800 bg-zinc-900/80 text-zinc-300 hover:text-white"
                  : "border-zinc-300/90 bg-white/85 text-zinc-700 hover:bg-white"
              }`}
            >
              <BookOpen className="w-3.5 h-3.5 text-emerald-500" />
              <span>Holiday Guide</span>
            </button>
          </div>

          {/* 3-Column Metrics Strip */}
          <div className="pt-3 sm:pt-4 grid grid-cols-3 gap-3 sm:gap-6 max-w-md">
            <div className="space-y-0.5 min-w-0">
              <div
                className={`text-xl sm:text-[28px] font-extrabold tracking-tight ${
                  isDark ? "text-white" : "text-zinc-950"
                }`}
              >
                {daysUntilChristmas === 0 ? "Dec 25" : `${daysUntilChristmas}d`}
              </div>
              <div className={`text-[11px] sm:text-xs font-medium leading-tight ${isDark ? "text-zinc-400" : "text-zinc-500"}`}>
                {daysUntilChristmas === 0 ? "Merry Christmas" : "Until Christmas"}
              </div>
            </div>

            <div
              className={`pl-3 sm:pl-6 border-l space-y-0.5 min-w-0 ${
                isDark ? "border-zinc-800" : "border-zinc-300/80"
              }`}
            >
              <div
                className={`text-xl sm:text-[28px] font-extrabold tracking-tight ${
                  isDark ? "text-white" : "text-zinc-950"
                }`}
              >
                40+
              </div>
              <div className={`text-[11px] sm:text-xs font-medium leading-tight ${isDark ? "text-zinc-400" : "text-zinc-500"}`}>
                Languages Live
              </div>
            </div>

            <div
              className={`pl-3 sm:pl-6 border-l space-y-0.5 min-w-0 ${
                isDark ? "border-zinc-800" : "border-zinc-300/80"
              }`}
            >
              <div
                className={`text-xl sm:text-[28px] font-extrabold tracking-tight ${
                  isDark ? "text-white" : "text-zinc-950"
                }`}
              >
                100%
              </div>
              <div className={`text-[11px] sm:text-xs font-medium leading-tight ${isDark ? "text-zinc-400" : "text-zinc-500"}`}>
                Private &amp; Encrypted
              </div>
            </div>
          </div>
        </div>

        {/* Mobile & Tablet Clean Uncropped 3D Diorama Showcase */}
        <div className="mt-8 sm:mt-10 lg:hidden">
          <div
            className={`relative aspect-[16/10] sm:aspect-[16/9] w-full rounded-2xl sm:rounded-3xl overflow-hidden border shadow-xl ${
              isDark ? "border-zinc-800 bg-zinc-900" : "border-zinc-200 bg-white"
            }`}
          >
            <Image
              src={isDark ? "/gabvia-christmas-studio-dark.jpg" : "/gabvia-christmas-studio-light.jpg"}
              alt="Gabvia Christmas 3D Isometric Studio Hub"
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 0vw"
              className="object-cover object-[78%_center] sm:object-right"
            />
          </div>
        </div>
      </div>

      {/* Holiday Traditions & Carols Modal */}
      <ChristmasTraditionsModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        isDark={isDark}
        isPlayingAudio={isPlayingCarol}
        onToggleAudio={toggleCarol}
      />
    </section>
  );
}
