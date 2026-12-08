"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import React, { useEffect, useRef, useState, useCallback } from "react";
import { ArrowRight, BookOpen, Globe2, MessageSquareText, Volume2, VolumeX } from "lucide-react";
import { TanzaniaHistoryModal } from "./TanzaniaHistoryModal";
import { GooglePlayIcon, PLAY_STORE_URL } from "./shared";

interface TanzaniaStudioHeroProps {
  isDark: boolean;
  theme?: "light" | "dark";
}

const TARGET_LANGUAGES = [
  { code: "sw", label: "Swahili · Heri ya Uhuru" },
  { code: "en", label: "English · Happy Independence" },
  { code: "fr", label: "French · Bonne Indépendance" },
  { code: "rw", label: "Kinyarwanda · Umunsi Mwiza" },
  { code: "ar", label: "Arabic · عيد استقلال سعيد" },
  { code: "es", label: "Spanish · Feliz Independencia" },
];

// "Mungu Ibariki Afrika" (Enoch Sontonga melody in G Major)
const TANZANIA_ANTHEM_NOTES: { freq: number; dur: number; bassFreq: number }[] = [
  { freq: 392.0, dur: 0.48, bassFreq: 196.0 },
  { freq: 392.0, dur: 0.48, bassFreq: 196.0 },
  { freq: 440.0, dur: 0.48, bassFreq: 220.0 },
  { freq: 493.88, dur: 0.68, bassFreq: 246.94 },
  { freq: 392.0, dur: 0.56, bassFreq: 196.0 },
  { freq: 440.0, dur: 0.48, bassFreq: 220.0 },
  { freq: 493.88, dur: 0.48, bassFreq: 246.94 },
  { freq: 523.25, dur: 0.48, bassFreq: 261.63 },
  { freq: 493.88, dur: 0.56, bassFreq: 246.94 },
  { freq: 440.0, dur: 0.56, bassFreq: 220.0 },
  { freq: 392.0, dur: 0.95, bassFreq: 196.0 },
  { freq: 587.33, dur: 0.48, bassFreq: 293.66 },
  { freq: 587.33, dur: 0.48, bassFreq: 293.66 },
  { freq: 523.25, dur: 0.48, bassFreq: 261.63 },
  { freq: 493.88, dur: 0.48, bassFreq: 246.94 },
  { freq: 440.0, dur: 0.48, bassFreq: 220.0 },
  { freq: 493.88, dur: 0.48, bassFreq: 246.94 },
  { freq: 523.25, dur: 0.78, bassFreq: 261.63 },
  { freq: 493.88, dur: 0.48, bassFreq: 246.94 },
  { freq: 440.0, dur: 0.48, bassFreq: 220.0 },
  { freq: 392.0, dur: 1.25, bassFreq: 196.0 },
];

export function TanzaniaStudioHero({ isDark }: TanzaniaStudioHeroProps) {
  const router = useRouter();
  const [greetingText, setGreetingText] = useState("");
  const [targetLang, setTargetLang] = useState("sw");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isPlayingAnthem, setIsPlayingAnthem] = useState(false);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const anthemTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const stopAnthem = useCallback(() => {
    if (anthemTimeoutRef.current) {
      clearTimeout(anthemTimeoutRef.current);
      anthemTimeoutRef.current = null;
    }
    if (audioCtxRef.current && audioCtxRef.current.state !== "closed") {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
    setIsPlayingAnthem(false);
  }, []);

  const toggleAnthem = useCallback(() => {
    if (isPlayingAnthem) {
      stopAnthem();
      return;
    }
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioCtx();
      audioCtxRef.current = ctx;
      setIsPlayingAnthem(true);

      let t = ctx.currentTime + 0.05;
      TANZANIA_ANTHEM_NOTES.forEach((n) => {
        const osc = ctx.createOscillator();
        const sub = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = "sine";
        osc.frequency.setValueAtTime(n.freq, t);
        sub.type = "triangle";
        sub.frequency.setValueAtTime(n.freq * 0.5, t);

        gain.gain.setValueAtTime(0, t);
        gain.gain.linearRampToValueAtTime(0.16, t + 0.04);
        gain.gain.exponentialRampToValueAtTime(0.001, t + n.dur - 0.04);

        osc.connect(gain);
        sub.connect(gain);
        gain.connect(ctx.destination);

        const bass = ctx.createOscillator();
        const bassGain = ctx.createGain();
        bass.type = "sine";
        bass.frequency.setValueAtTime(n.bassFreq, t);
        bassGain.gain.setValueAtTime(0.09, t);
        bassGain.gain.exponentialRampToValueAtTime(0.001, t + n.dur - 0.04);
        bass.connect(bassGain);
        bassGain.connect(ctx.destination);

        osc.start(t);
        sub.start(t);
        bass.start(t);
        osc.stop(t + n.dur);
        sub.stop(t + n.dur);
        bass.stop(t + n.dur);
        t += n.dur;
      });

      anthemTimeoutRef.current = setTimeout(() => {
        stopAnthem();
      }, (t - ctx.currentTime) * 1000 + 120);
    } catch {
      setIsPlayingAnthem(false);
    }
  }, [isPlayingAnthem, stopAnthem]);

  useEffect(() => {
    return () => stopAnthem();
  }, [stopAnthem]);

  const handleQuickTranslate = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed =
      greetingText.trim() ||
      "Happy 65th Independence Day, Tanzania! Uhuru na Umoja!";
    const params = new URLSearchParams({ text: trimmed, to: targetLang });
    router.push(`/translator?${params.toString()}`);
  };

  return (
    <section
      className={`relative overflow-hidden border-b transition-colors ${
        isDark
          ? "border-zinc-800/80 bg-[#09090b] text-white"
          : "border-zinc-200/80 bg-[#f6f5f3] text-zinc-950"
      }`}
    >
      {/* Top Tanzania National Flag Hairline Ribbon */}
      <div className="absolute top-0 inset-x-0 h-1.5 flex z-20" aria-hidden="true">
        <div className="flex-[2] bg-[#1eb53a]" />
        <div className="w-6 bg-[#fcd116]" />
        <div className="flex-1 bg-[#09090b]" />
        <div className="w-6 bg-[#fcd116]" />
        <div className="flex-[2] bg-[#00a3dd]" />
      </div>

      {/* Full-Bleed Tanzania 3D Isometric Studio Diorama Backdrop (Desktop lg+) */}
      <div className="hidden lg:block absolute inset-0 pointer-events-none select-none overflow-hidden">
        <div className="relative w-full h-full">
          <Image
            src={isDark ? "/tanzania-studio-hero-dark.jpg" : "/tanzania-studio-hero-light.jpg"}
            alt="Gabvia Tanzania 65th Independence Day 3D Isometric Studio Hub"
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
                : "bg-gradient-to-r from-[#f6f5f3] via-[#f6f5f3]/78 via-42% to-transparent"
            }`}
          />
        </div>
      </div>

      {/* Main Content Container */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-12 sm:pt-16 sm:pb-20 lg:pt-24 lg:pb-28 lg:min-h-[680px] xl:min-h-[720px] flex flex-col justify-center">
        <div className="w-full max-w-xl lg:max-w-[470px] xl:max-w-[540px] space-y-6 sm:space-y-7">
          {/* Top Kicker */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shrink-0" />
            <span
              className={`text-[10px] sm:text-xs font-mono font-semibold uppercase tracking-[0.16em] sm:tracking-[0.2em] ${
                isDark ? "text-zinc-400" : "text-zinc-600"
              }`}
            >
              🇹🇿 9 December 1961 · 65 Years of Independence
            </span>
          </div>

          {/* Stacked Bold Editorial Headline */}
          <div className="space-y-3 sm:space-y-4">
            <h1
              className={`text-[42px] sm:text-6xl lg:text-[58px] xl:text-[68px] font-extrabold tracking-[-0.035em] leading-[1.02] ${
                isDark ? "text-white" : "text-zinc-950"
              }`}
            >
              Uhuru
              <br />
              Na Umoja.
              <br />
              <span className="bg-gradient-to-r from-[#1eb53a] via-[#eab308] to-[#00a3dd] bg-clip-text text-transparent">
                Tanzania.
              </span>
            </h1>

            <p
              className={`text-sm sm:text-base lg:text-[17px] leading-relaxed max-w-md ${
                isDark ? "text-zinc-300" : "text-zinc-600"
              }`}
            >
              Celebrating 65 years of freedom, unity, and Kiswahili&apos;s unifying voice — from Mount Kilimanjaro and Zanzibar to Tanzanians across the world.
            </p>
          </div>

          {/* Signature Floating Pill Action Bar */}
          <form
            onSubmit={handleQuickTranslate}
            className={`group flex flex-col sm:flex-row items-stretch sm:items-center gap-2 sm:gap-0 p-2 rounded-2xl sm:rounded-full border transition-all ${
              isDark
                ? "bg-zinc-900/95 border-zinc-800 shadow-2xl shadow-black/60 backdrop-blur-xl focus-within:border-emerald-500/50"
                : "bg-white/95 border-zinc-200/90 shadow-[0_20px_50px_-15px_rgba(15,23,42,0.14)] backdrop-blur-xl focus-within:border-emerald-500"
            }`}
          >
            {/* Left Input */}
            <div className="flex items-center gap-2.5 flex-1 min-w-0 pl-2 pr-2 py-1.5 sm:py-0">
              <div className="w-8 h-8 rounded-full bg-emerald-500/15 text-emerald-500 flex items-center justify-center shrink-0">
                <MessageSquareText className="w-4 h-4" />
              </div>
              <input
                type="text"
                value={greetingText}
                onChange={(e) => setGreetingText(e.target.value)}
                placeholder="Heri ya Siku ya Uhuru, Tanzania!"
                aria-label="Independence greeting to translate"
                className={`w-full min-w-0 bg-transparent text-sm outline-none placeholder:text-zinc-400 ${
                  isDark ? "text-white" : "text-zinc-900"
                }`}
              />
            </div>

            {/* Divider */}
            <div
              className={`h-px sm:h-7 w-full sm:w-px sm:mx-1 ${
                isDark ? "bg-zinc-800" : "bg-zinc-200"
              }`}
              aria-hidden="true"
            />

            {/* Right Select */}
            <div className="flex items-center gap-2 px-2.5 sm:px-3 py-1.5 sm:py-0 sm:max-w-[205px] min-w-0">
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

            {/* Circular Emerald Action Button */}
            <button
              type="submit"
              aria-label="Translate Tanzania Independence greeting"
              title="Translate greeting"
              className="sm:ml-1.5 h-11 sm:w-11 px-5 sm:px-0 rounded-xl sm:rounded-full bg-[#1eb53a] hover:bg-emerald-600 active:scale-95 text-white flex items-center justify-center gap-2 font-semibold text-sm transition-all shadow-md shadow-emerald-600/30 cursor-pointer shrink-0"
            >
              <span className="sm:hidden">Translate Greeting</span>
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
              onClick={toggleAnthem}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold border transition-all cursor-pointer ${
                isPlayingAnthem
                  ? "border-emerald-500/50 bg-emerald-500/15 text-emerald-400"
                  : isDark
                  ? "border-zinc-800 bg-zinc-900/80 text-zinc-300 hover:text-white"
                  : "border-zinc-300/90 bg-white/85 text-zinc-700 hover:bg-white"
              }`}
            >
              {isPlayingAnthem ? (
                <VolumeX className="w-3.5 h-3.5" />
              ) : (
                <Volume2 className="w-3.5 h-3.5 text-emerald-500" />
              )}
              <span>{isPlayingAnthem ? "Pause Anthem" : "Play Anthem"}</span>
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
              <BookOpen className="w-3.5 h-3.5 text-amber-400" />
              <span>1961 History</span>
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
                65 yrs
              </div>
              <div className={`text-[11px] sm:text-xs font-medium leading-tight ${isDark ? "text-zinc-400" : "text-zinc-500"}`}>
                Since 9 Dec 1961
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
              src={isDark ? "/tanzania-studio-hero-dark.jpg" : "/tanzania-studio-hero-light.jpg"}
              alt="Gabvia Tanzania 65th Independence Day 3D Isometric Studio Hub"
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 0vw"
              className="object-cover object-[78%_center] sm:object-right"
            />
          </div>
        </div>
      </div>

      {/* Tanzania 1961 History & Anthem Archive Modal */}
      <TanzaniaHistoryModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        isDark={isDark}
        isPlayingAudio={isPlayingAnthem}
        onToggleAudio={toggleAnthem}
      />
    </section>
  );
}
