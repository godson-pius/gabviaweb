"use client";

import React, { useState } from "react";
import { Sparkles } from "@/components/ui/GabviaSparkIcon";
import {
  X,
  Volume2,
  VolumeX,
  Calendar,
  Award,
  Globe2,
  BookOpen,
  MapPin,
  Music,
  CheckCircle2,
  Flame,
} from "lucide-react";

interface TanzaniaHistoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  isDark: boolean;
  isPlayingAudio?: boolean;
  onToggleAudio?: () => void;
}

const HISTORICAL_MILESTONES = [
  {
    year: "1961",
    date: "9 December 1961",
    title: "Uhuru Midnight: Tanganyika Gains Independence",
    badge: "FOUNDATIONAL MILESTONE",
    summary:
      "At midnight on 9 December 1961 at the National Stadium in Dar es Salaam, the Tanganyika flag was hoisted for the first time, ending colonial rule through peaceful political leadership.",
    details: [
      "Mwalimu Julius Kambarage Nyerere led the Tanganyika African National Union (TANU) to peaceful independence, becoming the nation's founding leader.",
      "Simultaneously at midnight, Lt. Alexander Nyirenda planted the glowing Uhuru Torch (Mwenge wa Uhuru) and the new national flag atop Mount Kilimanjaro — Africa's highest peak.",
      "Nyerere famously declared that lighting the Uhuru Torch atop Kilimanjaro would shine hope, love, respect, and dignity across Africa.",
    ],
  },
  {
    year: "1964",
    date: "26 April 1964",
    title: "The Historic Union: Birth of the United Republic of Tanzania",
    badge: "PAN-AFRICAN UNITY",
    summary:
      "Tanganyika and the People's Republic of Zanzibar united under Mwalimu Julius Nyerere and Sheikh Abeid Amani Karume to form the United Republic of Tanzania.",
    details: [
      "The name 'Tanzania' blends 'Tanganyika' and 'Zanzibar', symbolizing enduring brotherhood between mainland and islands.",
      "Tanzania became a steadfast sanctuary and frontline champion for liberation movements across Southern Africa.",
    ],
  },
  {
    year: "1961",
    date: "December 1961",
    title: "Kiswahili: The Unifying Voice of a Nation & Continent",
    badge: "LINGUISTIC LEGACY",
    summary:
      "By championing Kiswahili as the national language across more than 120 ethnic communities, Tanzania forged one of Africa's most peaceful and cohesive societies.",
    details: [
      "Kiswahili evolved from an East African coastal lingua franca into an official working language of the African Union and East African Community.",
      "Today, over 200 million people worldwide speak Kiswahili — celebrated globally on World Kiswahili Language Day (July 7).",
    ],
  },
  {
    year: "Today",
    date: "65 Years of Independence (1961 — 2026)",
    title: "From Kilimanjaro & Serengeti to Global Digital Connection",
    badge: "MODERN TANZANIA",
    summary:
      "Sixty-five years after Uhuru, Tanzania shines as a beacon of peace, biodiversity — from Mount Kilimanjaro and Serengeti to Zanzibar — and rising digital innovation.",
    details: [
      "Home to Mount Kilimanjaro (5,895m), the Serengeti Great Migration, Ngorongoro Crater, and the historic spice islands of Zanzibar.",
      "Gabvia empowers Tanzanians at home and across the global diaspora to chat and share voice notes effortlessly between Kiswahili and 40+ world languages.",
    ],
  },
];

const ANTHEM_STANZAS = [
  {
    number: "Stanza 1",
    theme: "Bless Africa",
    swahili: [
      "Mungu ibariki Afrika,",
      "Wabariki Viongozi wake.",
      "Hekima Umoja na Amani,",
      "Hizi ni ngao zetu,",
      "Afrika na watu wake.",
    ],
    english: [
      "God bless Africa,",
      "Bless its leaders.",
      "Wisdom, Unity and Peace,",
      "These are our shields:",
      "Africa and its people.",
    ],
  },
  {
    number: "Chorus (Kiitikio)",
    theme: "Blessings Upon Africa",
    swahili: [
      "Ibariki Afrika,",
      "Ibariki Afrika,",
      "Tubariki watoto wa Afrika.",
    ],
    english: [
      "Bless Africa,",
      "Bless Africa,",
      "Bless us, the children of Africa.",
    ],
  },
  {
    number: "Stanza 2",
    theme: "Bless Tanzania",
    swahili: [
      "Mungu ibariki Tanzania,",
      "Dumisha uhuru na Umoja.",
      "Wake kwa Waume na Watoto,",
      "Mungu ibariki,",
      "Tanzania na watu wake.",
    ],
    english: [
      "God bless Tanzania,",
      "Grant eternal Freedom and Unity.",
      "To its women, men and children,",
      "God bless,",
      "Tanzania and its people.",
    ],
  },
  {
    number: "Final Chorus",
    theme: "Blessings Upon Tanzania",
    swahili: [
      "Ibariki Tanzania,",
      "Ibariki Tanzania,",
      "Tubariki watoto wa Tanzania.",
    ],
    english: [
      "Bless Tanzania,",
      "Bless Tanzania,",
      "Bless us, the children of Tanzania.",
    ],
  },
];

const FAST_FACTS = [
  { label: "Independence Day", value: "9 December 1961", icon: Calendar },
  { label: "Founding Father", value: "Mwalimu Julius K. Nyerere", icon: Award },
  { label: "National Motto", value: "Uhuru na Umoja", icon: Sparkles },
  { label: "Iconic Symbol", value: "Mwenge wa Uhuru (Torch)", icon: Flame },
  { label: "Roof of Africa", value: "Mount Kilimanjaro (5,895m)", icon: MapPin },
  { label: "Flag Colors", value: "Green • Gold • Black • Blue", icon: BookOpen },
  { label: "National Language", value: "Kiswahili & English", icon: Globe2 },
  { label: "National Anthem", value: "Mungu Ibariki Afrika", icon: Music },
];

export function TanzaniaHistoryModal({
  isOpen,
  onClose,
  isDark,
  isPlayingAudio = false,
  onToggleAudio,
}: TanzaniaHistoryModalProps) {
  const [activeTab, setActiveTab] = useState<"timeline" | "symbols" | "anthem" | "languages">("timeline");
  const [anthemLang, setAnthemLang] = useState<"swahili" | "english">("swahili");

  if (!isOpen) return null;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-4 md:p-6 bg-black/80 backdrop-blur-md animate-in fade-in duration-200"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`relative w-full max-w-4xl max-h-[92vh] flex flex-col rounded-3xl border shadow-2xl overflow-hidden transition-all ${
          isDark ? "bg-[#090b0e] border-emerald-900/60 text-zinc-100" : "bg-white border-emerald-200 text-zinc-900"
        }`}
      >
        {/* Top Tanzania Flag Ribbon: Green, Gold, Black, Gold, Blue */}
        <div className="h-2 w-full flex shrink-0">
          <div className="flex-[2] bg-[#1eb53a]" />
          <div className="w-6 bg-[#fcd116]" />
          <div className="flex-1 bg-[#09090b]" />
          <div className="w-6 bg-[#fcd116]" />
          <div className="flex-[2] bg-[#00a3dd]" />
        </div>

        {/* Modal Header */}
        <div
          className={`px-5 sm:px-8 py-5 border-b flex items-center justify-between gap-4 shrink-0 ${
            isDark ? "border-zinc-800/80 bg-zinc-950/70" : "border-zinc-100 bg-zinc-50/80"
          }`}
        >
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl flex items-center justify-center bg-gradient-to-br from-emerald-500/20 via-amber-400/15 to-sky-500/20 border border-emerald-500/30 text-2xl shadow-inner select-none">
              🇹🇿
            </div>
            <div>
              <span className="font-mono text-[11px] font-bold tracking-wider uppercase text-emerald-500">
                9 DECEMBER 1961 • 65 YEARS OF INDEPENDENCE
              </span>
              <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight">
                Tanzania Independence &amp; Heritage
              </h2>
              <p className={`text-xs font-mono ${isDark ? "text-zinc-400" : "text-zinc-600"}`}>
                Motto: &ldquo;Uhuru na Umoja&rdquo; (Freedom and Unity) &bull; The Land of Kilimanjaro
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {onToggleAudio && (
              <button
                type="button"
                onClick={onToggleAudio}
                className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold font-mono border transition-all cursor-pointer ${
                  isPlayingAudio
                    ? "bg-emerald-500/20 border-emerald-500/40 text-emerald-400 animate-pulse"
                    : isDark
                    ? "border-zinc-800 bg-zinc-900/80 hover:bg-zinc-800 text-zinc-300"
                    : "border-zinc-200 bg-white hover:bg-zinc-100 text-zinc-700"
                }`}
              >
                {isPlayingAudio ? (
                  <>
                    <VolumeX className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Pause Anthem</span>
                  </>
                ) : (
                  <>
                    <Volume2 className="w-3.5 h-3.5 text-emerald-500" />
                    <span>Play Anthem</span>
                  </>
                )}
              </button>
            )}

            <button
              type="button"
              onClick={onClose}
              className={`p-2 rounded-full border transition-all cursor-pointer ${
                isDark
                  ? "border-zinc-800 hover:bg-zinc-800 text-zinc-400 hover:text-white"
                  : "border-zinc-200 hover:bg-zinc-100 text-zinc-600 hover:text-zinc-900"
              }`}
              aria-label="Close modal"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Tab Navigation */}
        <div
          className={`flex items-center gap-2 px-5 sm:px-8 border-b shrink-0 overflow-x-auto font-mono text-xs ${
            isDark ? "border-zinc-800/80 bg-zinc-950/40" : "border-zinc-100 bg-white"
          }`}
        >
          {[
            { id: "timeline", label: "Chronicle of Uhuru" },
            { id: "symbols", label: "Flag & Uhuru Torch" },
            { id: "anthem", label: "Mungu Ibariki Afrika" },
            { id: "languages", label: "Kiswahili & Gabvia" },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as typeof activeTab)}
              className={`py-3 px-3 border-b-2 font-semibold transition-all whitespace-nowrap cursor-pointer ${
                activeTab === tab.id
                  ? "border-emerald-500 text-emerald-400"
                  : isDark
                  ? "border-transparent text-zinc-400 hover:text-zinc-200"
                  : "border-transparent text-zinc-600 hover:text-zinc-900"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-8 space-y-6">
          {/* Quick Facts Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {FAST_FACTS.map((fact, idx) => {
              const IconComp = fact.icon;
              return (
                <div
                  key={idx}
                  className={`p-3 rounded-2xl border transition-colors ${
                    isDark ? "border-zinc-800/80 bg-zinc-900/40" : "border-zinc-100 bg-zinc-50"
                  }`}
                >
                  <div className="flex items-center gap-2 mb-1">
                    <IconComp className="w-3.5 h-3.5 text-emerald-500" />
                    <span className="text-[10px] font-mono uppercase tracking-wider text-zinc-400 truncate">
                      {fact.label}
                    </span>
                  </div>
                  <span className={`text-xs sm:text-sm font-bold block truncate ${isDark ? "text-zinc-100" : "text-zinc-900"}`}>
                    {fact.value}
                  </span>
                </div>
              );
            })}
          </div>

          {/* TAB 1: Timeline */}
          {activeTab === "timeline" && (
            <div className="relative pl-6 sm:pl-8 space-y-8 before:absolute before:left-2 sm:before:left-3 before:top-2 before:bottom-2 before:w-0.5 before:bg-gradient-to-b before:from-emerald-500 before:via-amber-400 before:to-sky-500">
              {HISTORICAL_MILESTONES.map((item, idx) => (
                <div key={idx} className="relative group">
                  <div className="absolute -left-[23px] sm:-left-[27px] top-1.5 w-4 h-4 rounded-full border-2 border-emerald-500 bg-zinc-950 flex items-center justify-center">
                    <div className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                  </div>
                  <div
                    className={`p-5 rounded-2xl border transition-all ${
                      isDark ? "border-zinc-800/80 bg-zinc-900/50 hover:border-emerald-500/40" : "border-zinc-200 bg-white hover:border-emerald-300"
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                      <div className="flex items-center gap-2 font-mono text-[11px]">
                        <span className="px-2 py-0.5 rounded-md font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                          {item.year}
                        </span>
                        <span className={isDark ? "text-zinc-400" : "text-zinc-600"}>{item.date}</span>
                      </div>
                      <span className="text-[10px] font-mono tracking-wider px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/20">
                        {item.badge}
                      </span>
                    </div>
                    <h3 className={`text-base sm:text-lg font-bold mb-2 ${isDark ? "text-white" : "text-zinc-950"}`}>
                      {item.title}
                    </h3>
                    <p className={`text-xs sm:text-sm leading-relaxed mb-4 ${isDark ? "text-zinc-300" : "text-zinc-700"}`}>
                      {item.summary}
                    </p>
                    <ul className="space-y-2 pt-3 border-t border-dashed border-zinc-800/60">
                      {item.details.map((detail, dIdx) => (
                        <li key={dIdx} className="flex items-start gap-2 text-xs leading-relaxed">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                          <span className={isDark ? "text-zinc-400" : "text-zinc-600"}>{detail}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* TAB 2: Flag & Symbols */}
          {activeTab === "symbols" && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <div className={`p-4 rounded-xl border ${isDark ? "border-zinc-800 bg-zinc-900/60" : "border-zinc-200 bg-white"}`}>
                  <div className="w-8 h-8 rounded-lg bg-[#1eb53a] mb-2 shadow-sm" />
                  <span className="font-mono text-xs font-bold text-emerald-400 block">EMERALD GREEN</span>
                  <p className="text-xs text-zinc-400 mt-1">
                    Represents Tanzania&apos;s fertile land, natural vegetation, and rich agricultural heritage.
                  </p>
                </div>
                <div className={`p-4 rounded-xl border ${isDark ? "border-zinc-800 bg-zinc-900/60" : "border-zinc-200 bg-white"}`}>
                  <div className="w-8 h-8 rounded-lg bg-[#fcd116] mb-2 shadow-sm" />
                  <span className="font-mono text-xs font-bold text-amber-400 block">GOLDEN YELLOW</span>
                  <p className="text-xs text-zinc-400 mt-1">
                    Symbolizes the country&apos;s abundant mineral wealth — including gold and rare Tanzanite.
                  </p>
                </div>
                <div className={`p-4 rounded-xl border ${isDark ? "border-zinc-800 bg-zinc-900/60" : "border-zinc-200 bg-white"}`}>
                  <div className="w-8 h-8 rounded-lg bg-[#09090b] border border-zinc-700 mb-2 shadow-sm" />
                  <span className="font-mono text-xs font-bold text-zinc-300 block">DIAGONAL BLACK</span>
                  <p className="text-xs text-zinc-400 mt-1">
                    Honors the native Swahili and Tanzanian people, their strength, dignity, and heritage.
                  </p>
                </div>
                <div className={`p-4 rounded-xl border ${isDark ? "border-zinc-800 bg-zinc-900/60" : "border-zinc-200 bg-white"}`}>
                  <div className="w-8 h-8 rounded-lg bg-[#00a3dd] mb-2 shadow-sm" />
                  <span className="font-mono text-xs font-bold text-sky-400 block">INDIAN OCEAN BLUE</span>
                  <p className="text-xs text-zinc-400 mt-1">
                    Celebrates the Indian Ocean, Zanzibar, and Tanzania&apos;s Great Lakes — Victoria, Tanganyika, and Nyasa.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: Anthem */}
          {activeTab === "anthem" && (
            <div className="space-y-4">
              <div className={`flex flex-wrap items-center justify-between gap-3 p-4 rounded-2xl border ${isDark ? "border-zinc-800 bg-zinc-950/60" : "border-zinc-200 bg-zinc-50"}`}>
                <div>
                  <h3 className="text-sm font-bold">Mungu Ibariki Afrika</h3>
                  <p className="text-xs font-mono text-zinc-400">
                    Adopted 1961 &bull; Melody by Enoch Sontonga (1897)
                  </p>
                </div>
                <div className="flex items-center gap-1 font-mono text-xs">
                  {(["swahili", "english"] as const).map((lang) => (
                    <button
                      key={lang}
                      type="button"
                      onClick={() => setAnthemLang(lang)}
                      className={`px-3 py-1 rounded-lg font-semibold transition-all cursor-pointer capitalize ${
                        anthemLang === lang
                          ? "bg-emerald-500 text-black font-bold"
                          : isDark
                          ? "text-zinc-400 hover:text-white"
                          : "text-zinc-600 hover:text-zinc-950"
                      }`}
                    >
                      {lang === "swahili" ? "Kiswahili" : "English"}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {ANTHEM_STANZAS.map((stanza, idx) => (
                  <div
                    key={idx}
                    className={`p-4 rounded-2xl border ${
                      isDark ? "border-zinc-800/80 bg-zinc-900/50" : "border-zinc-200 bg-white"
                    }`}
                  >
                    <div className="flex items-center justify-between mb-3 border-b border-zinc-800/40 pb-2">
                      <span className="font-mono text-xs font-bold text-emerald-400">{stanza.number}</span>
                      <span className="text-[10px] font-mono uppercase tracking-wider text-zinc-500">{stanza.theme}</span>
                    </div>
                    <div className="space-y-1.5 font-sans">
                      {stanza[anthemLang].map((line, lIdx) => (
                        <p key={lIdx} className={`text-xs sm:text-sm leading-relaxed ${isDark ? "text-zinc-200" : "text-zinc-800"}`}>
                          {line}
                        </p>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 4: Kiswahili & Gabvia */}
          {activeTab === "languages" && (
            <div className={`p-6 rounded-2xl border space-y-3 ${isDark ? "border-emerald-500/30 bg-emerald-950/10" : "border-emerald-200 bg-emerald-50/50"}`}>
              <div className="flex items-center gap-2 text-emerald-400 font-bold text-base">
                <Sparkles className="w-4 h-4" />
                <span>Kiswahili Connects East Africa — Gabvia Connects the World</span>
              </div>
              <p className={`text-xs sm:text-sm leading-relaxed ${isDark ? "text-zinc-300" : "text-zinc-700"}`}>
                Tanzania proved that language can unite a nation in peace. With Gabvia&apos;s real-time AI translation and expressive voice playback, Kiswahili speakers in Dar es Salaam, Dodoma, Arusha, Mwanza, Zanzibar, and across the global diaspora can converse naturally with anyone in 40+ languages.
              </p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div
          className={`px-5 sm:px-8 py-4 border-t flex flex-wrap items-center justify-between gap-3 shrink-0 ${
            isDark ? "border-zinc-800 bg-zinc-950/80" : "border-zinc-100 bg-zinc-50"
          }`}
        >
          <span className="text-xs font-mono text-zinc-500">
            Commemorating 65 Years of Tanzanian Independence (1961 — 2026)
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-xl text-xs font-bold bg-[#1eb53a] hover:bg-emerald-600 text-white shadow-md transition-all cursor-pointer"
          >
            Close Archive
          </button>
        </div>
      </div>
    </div>
  );
}
