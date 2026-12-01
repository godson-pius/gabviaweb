"use client";

import React, { useState } from "react";
import { Sparkles } from "@/components/ui/GabviaSparkIcon";
import {
  X,
  Volume2,
  VolumeX,
  Calendar,
  Gift,
  Globe2,
  Star,
  Music,
  CheckCircle2,
  Heart,
  Snowflake,
} from "lucide-react";

interface ChristmasTraditionsModalProps {
  isOpen: boolean;
  onClose: () => void;
  isDark: boolean;
  isPlayingAudio?: boolean;
  onToggleAudio?: () => void;
}

const DECEMBER_MILESTONES = [
  {
    date: "1 December",
    title: "Welcome to December: The Festive Season Begins",
    badge: "SEASON KICKOFF",
    summary:
      "December 1st marks the joyful opening of the Christmas season—calendars open, city streets light up with garlands, and families across the world begin preparing for cherished reunions.",
    details: [
      "Communities from Kigali and Lagos to London, Paris, and New York illuminate festive trees and holiday markets.",
      "Friends and families start sharing seasonal wishes across time zones and languages.",
      "Only 24 days remain until Christmas Day—making every conversation an opportunity to share warmth and gratitude.",
    ],
  },
  {
    date: "Advent Weeks",
    title: "A Season of Reflection, Generosity & Hope",
    badge: "SPIRIT OF GIVING",
    summary:
      "Throughout December, millions celebrate the weeks of Advent with candlelight, charitable giving, and acts of kindness toward neighbors and loved ones.",
    details: [
      "The four traditional themes—Hope, Peace, Joy, and Love—inspire communities worldwide.",
      "Charity drives, shared meals, and heartfelt messages bring people closer together regardless of distance.",
    ],
  },
  {
    date: "24 December",
    title: "Christmas Eve: Midnight Carols & Family Gatherings",
    badge: "SILENT NIGHT",
    summary:
      "As twilight falls on Christmas Eve, candles flicker, carols echo through streets and sanctuaries, and tables are set for traditional holiday feasts.",
    details: [
      "In many cultures across Europe, Latin America, and Africa, Christmas Eve is the heart of the celebration with midnight gatherings and gift exchanges.",
      "Loved ones living abroad call home to share the countdown to Christmas morning.",
    ],
  },
  {
    date: "25 December",
    title: "Christmas Day: Peace on Earth & Goodwill to All",
    badge: "CHRISTMAS DAY",
    summary:
      "Celebrated by over two billion people across the globe, Christmas Day honors love, gratitude, generosity, and the joy of togetherness.",
    details: [
      "From snowy winter mornings in the north to sunlit festive feasts across Africa and the Southern Hemisphere, Christmas unites humanity in celebration.",
      "Gabvia helps every family member—grandparents, siblings, and friends—share holiday greetings effortlessly in their own native language.",
    ],
  },
];

const CAROL_VERSES = [
  {
    number: "Jingle Bells (Chorus)",
    theme: "Festive Cheer",
    english: [
      "Jingle bells, jingle bells, jingle all the way!",
      "Oh, what fun it is to ride in a one-horse open sleigh, hey!",
      "Jingle bells, jingle bells, jingle all the way!",
      "Oh, what fun it is to ride in a one-horse open sleigh!",
    ],
    french: [
      "Vive le vent, vive le vent, vive le vent d'hiver,",
      "Qui s'en va sifflant, soufflant dans les grands sapins verts !",
      "Oh ! Vive le temps, vive le temps, vive le temps d'hiver,",
      "Boule de neige et jour de l'an, et bonne année grand-mère !",
    ],
    spanish: [
      "Navidad, Navidad, hoy es Navidad,",
      "Es un día de alegría y felicidad, ¡hey!",
      "Navidad, Navidad, hoy es Navidad,",
      "Es un día de alegría y felicidad.",
    ],
  },
  {
    number: "We Wish You a Merry Christmas",
    theme: "Warm Greetings",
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
    number: "Silent Night (Stanza 1)",
    theme: "Peace & Wonder",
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
    number: "Joy to the World",
    theme: "Global Celebration",
    english: [
      "Joy to the world, the season's bright,",
      "Let every heart prepare a song,",
      "Let heaven and nature sing,",
      "And peace dwell all year long.",
    ],
    french: [
      "Joie pour le monde en cette saison,",
      "Que chaque cœur chante à l'unisson,",
      "Que le ciel et la terre célèbrent,",
      "La paix et la fraternité.",
    ],
    spanish: [
      "¡Al mundo paz, llegó la luz!",
      "Que cada corazón cante hoy,",
      "Que el cielo y la tierra celebren,",
      "Con amor, paz y unión.",
    ],
  },
];

const FAST_FACTS = [
  { label: "Season Start", value: "1 December 2026", icon: Calendar },
  { label: "Christmas Day", value: "25 December 2026", icon: Star },
  { label: "Holiday Spirit", value: "Peace, Joy & Love", icon: Heart },
  { label: "Festive Colors", value: "Crimson • Pine • Gold", icon: Sparkles },
  { label: "Tradition", value: "Carols, Lights & Giving", icon: Gift },
  { label: "Global Reach", value: "160+ Countries Celebrate", icon: Globe2 },
  { label: "Winter Icon", value: "Evergreen Tree & Star", icon: Snowflake },
  { label: "Featured Tune", value: "Jingle Bells Chime", icon: Music },
];

export function ChristmasTraditionsModal({
  isOpen,
  onClose,
  isDark,
  isPlayingAudio = false,
  onToggleAudio,
}: ChristmasTraditionsModalProps) {
  const [activeTab, setActiveTab] = useState<"season" | "symbols" | "carols" | "global">("season");
  const [carolLang, setCarolLang] = useState<"english" | "french" | "spanish">("english");

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 md:p-6 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
      <div
        className={`relative w-full max-w-4xl max-h-[92vh] flex flex-col rounded-3xl border shadow-2xl overflow-hidden transition-all ${
          isDark ? "bg-[#090b0e] border-red-900/50 text-zinc-100" : "bg-white border-red-200 text-zinc-900"
        }`}
      >
        {/* Top Festive Ribbon: Crimson, Pine, Gold, Pine, Crimson */}
        <div className="h-2 w-full flex shrink-0">
          <div className="flex-1 bg-[#dc2626]" />
          <div className="flex-[2] bg-[#047857]" />
          <div className="flex-1 bg-[#facc15]" />
          <div className="flex-[2] bg-[#047857]" />
          <div className="flex-1 bg-[#dc2626]" />
        </div>

        {/* Modal Header */}
        <div
          className={`px-5 sm:px-8 py-5 border-b flex items-center justify-between gap-4 shrink-0 ${
            isDark ? "border-zinc-800/80 bg-zinc-950/70" : "border-zinc-100 bg-zinc-50/80"
          }`}
        >
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl flex items-center justify-center bg-gradient-to-br from-red-500/20 via-amber-400/15 to-emerald-500/20 border border-red-500/30 text-2xl shadow-inner select-none">
              🎄
            </div>
            <div>
              <span className="font-mono text-[11px] font-bold tracking-wider uppercase text-red-400">
                1 DECEMBER 2026 • CHRISTMAS SEASON CELEBRATION
              </span>
              <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight">
                Christmas Traditions &amp; Holiday Guide
              </h2>
              <p className={`text-xs font-mono ${isDark ? "text-zinc-400" : "text-zinc-600"}`}>
                Peace, Joy &amp; Warmth Across Every Language &bull; Gabvia Holiday Edition
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {onToggleAudio && (
              <button
                onClick={onToggleAudio}
                className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold font-mono border transition-all cursor-pointer ${
                  isPlayingAudio
                    ? "bg-red-500/20 border-red-500/40 text-red-400 shadow-sm animate-pulse"
                    : isDark
                    ? "border-zinc-800 bg-zinc-900/80 hover:bg-zinc-800 text-zinc-300"
                    : "border-zinc-200 bg-white hover:bg-zinc-100 text-zinc-700"
                }`}
                title={isPlayingAudio ? "Pause Holiday Chime" : "Play Holiday Carol"}
              >
                {isPlayingAudio ? (
                  <>
                    <VolumeX className="w-3.5 h-3.5 text-red-400" />
                    <span>Pause Carol</span>
                  </>
                ) : (
                  <>
                    <Volume2 className="w-3.5 h-3.5 text-emerald-500" />
                    <span>Play Carol</span>
                  </>
                )}
              </button>
            )}

            <button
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
          className={`flex items-center gap-2 px-5 sm:px-8 border-b shrink-0 overflow-x-auto no-scrollbar font-mono text-xs ${
            isDark ? "border-zinc-800/80 bg-zinc-950/40" : "border-zinc-100 bg-white"
          }`}
        >
          {[
            { id: "season", label: "December Countdown" },
            { id: "symbols", label: "Holiday Symbols" },
            { id: "carols", label: "Classic Carol Lyrics" },
            { id: "global", label: "Global Wishes & Gabvia" },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as typeof activeTab)}
              className={`py-3 px-3 border-b-2 font-semibold transition-all whitespace-nowrap cursor-pointer ${
                activeTab === tab.id
                  ? "border-red-500 text-red-400"
                  : isDark
                  ? "border-transparent text-zinc-400 hover:text-zinc-200"
                  : "border-transparent text-zinc-600 hover:text-zinc-900"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Scrollable Body */}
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
                    <IconComp className="w-3.5 h-3.5 text-red-400" />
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

          {/* TAB 1: December Countdown */}
          {activeTab === "season" && (
            <div className="space-y-6">
              <div className="relative pl-6 sm:pl-8 space-y-8 before:absolute before:left-2 sm:before:left-3 before:top-2 before:bottom-2 before:w-0.5 before:bg-gradient-to-b before:from-red-500 before:via-amber-400 before:to-emerald-500">
                {DECEMBER_MILESTONES.map((item, idx) => (
                  <div key={idx} className="relative group">
                    <div className="absolute -left-[23px] sm:-left-[27px] top-1.5 w-4 h-4 rounded-full border-2 border-red-500 bg-zinc-950 flex items-center justify-center">
                      <div className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                    </div>

                    <div
                      className={`p-5 rounded-2xl border transition-all ${
                        isDark ? "border-zinc-800/80 bg-zinc-900/50 hover:border-red-500/40" : "border-zinc-200 bg-white hover:border-red-300"
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                        <span className="px-2 py-0.5 rounded-md font-mono text-[11px] font-bold bg-red-500/20 text-red-400 border border-red-500/30">
                          {item.date}
                        </span>
                        <span className="text-[10px] font-mono tracking-wider px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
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
            </div>
          )}

          {/* TAB 2: Holiday Symbols */}
          {activeTab === "symbols" && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className={`p-4 rounded-xl border ${isDark ? "border-zinc-800 bg-zinc-900/60" : "border-zinc-200 bg-white"}`}>
                  <div className="w-8 h-8 rounded-lg bg-[#047857] mb-2 shadow-sm flex items-center justify-center text-white">🎄</div>
                  <span className="font-mono text-xs font-bold text-emerald-400 block">EVERGREEN PINE</span>
                  <p className="text-xs text-zinc-400 mt-1">
                    Staying vibrant even through winter, the evergreen tree symbolizes enduring life, renewal, and hope.
                  </p>
                </div>

                <div className={`p-4 rounded-xl border ${isDark ? "border-zinc-800 bg-zinc-900/60" : "border-zinc-200 bg-white"}`}>
                  <div className="w-8 h-8 rounded-lg bg-[#dc2626] mb-2 shadow-sm flex items-center justify-center text-white">❤️</div>
                  <span className="font-mono text-xs font-bold text-red-400 block">FESTIVE CRIMSON</span>
                  <p className="text-xs text-zinc-400 mt-1">
                    Represents warmth, hearthside hospitality, deep affection, and the generous spirit of giving.
                  </p>
                </div>

                <div className={`p-4 rounded-xl border ${isDark ? "border-zinc-800 bg-zinc-900/60" : "border-zinc-200 bg-white"}`}>
                  <div className="w-8 h-8 rounded-lg bg-[#facc15] mb-2 shadow-sm flex items-center justify-center text-black">⭐</div>
                  <span className="font-mono text-xs font-bold text-amber-400 block">STARLIGHT GOLD</span>
                  <p className="text-xs text-zinc-400 mt-1">
                    Evokes the guiding winter star, candlelight, and the luminous joy that lights up December nights.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: Classic Carol Lyrics */}
          {activeTab === "carols" && (
            <div className="space-y-6">
              <div className={`flex flex-wrap items-center justify-between gap-3 p-4 rounded-2xl border ${isDark ? "border-zinc-800 bg-zinc-950/60" : "border-zinc-200 bg-zinc-50"}`}>
                <div>
                  <h3 className="text-sm font-bold">Classic Holiday Carols</h3>
                  <p className="text-xs font-mono text-zinc-400">
                    Sing along in English, French, or Spanish
                  </p>
                </div>
                <div className="flex items-center gap-1 font-mono text-xs">
                  {(["english", "french", "spanish"] as const).map((lang) => (
                    <button
                      key={lang}
                      onClick={() => setCarolLang(lang)}
                      className={`px-3 py-1 rounded-lg font-semibold transition-all cursor-pointer capitalize ${
                        carolLang === lang
                          ? "bg-red-500 text-white font-bold"
                          : isDark
                          ? "text-zinc-400 hover:text-white"
                          : "text-zinc-600 hover:text-zinc-950"
                      }`}
                    >
                      {lang === "french" ? "Français" : lang === "spanish" ? "Español" : "English"}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {CAROL_VERSES.map((stanza, idx) => (
                  <div
                    key={idx}
                    className={`p-4 rounded-2xl border transition-all ${
                      isDark ? "border-zinc-800/80 bg-zinc-900/50" : "border-zinc-200 bg-white"
                    }`}
                  >
                    <div className="flex items-center justify-between mb-3 border-b border-zinc-800/40 pb-2">
                      <span className="font-mono text-xs font-bold text-red-400">{stanza.number}</span>
                      <span className="text-[10px] font-mono uppercase tracking-wider text-zinc-500">{stanza.theme}</span>
                    </div>
                    <div className="space-y-1.5 font-sans">
                      {stanza[carolLang].map((line, lIdx) => (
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

          {/* TAB 4: Global Wishes & Gabvia */}
          {activeTab === "global" && (
            <div className="space-y-6">
              <div
                className={`p-6 rounded-2xl border ${
                  isDark ? "border-emerald-500/30 bg-emerald-950/10" : "border-emerald-200 bg-emerald-50/50"
                }`}
              >
                <div className="flex items-center gap-2 mb-2 text-emerald-400 font-bold text-base">
                  <Sparkles className="w-4 h-4" />
                  <span>Bringing Families Closer Across 40+ Languages</span>
                </div>
                <p className={`text-xs sm:text-sm leading-relaxed ${isDark ? "text-zinc-300" : "text-zinc-700"}`}>
                  The holidays are about connection. Whether your loved ones say &ldquo;Merry Christmas&rdquo;, &ldquo;Joyeux Noël&rdquo;, &ldquo;Feliz Navidad&rdquo;, &ldquo;Krismasi Njema&rdquo;, or &ldquo;عيد ميلاد مجيد&rdquo;, Gabvia translates every message and voice note in real time with end-to-end encryption—so distance and language never stand in the way of holiday warmth.
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div
          className={`px-5 sm:px-8 py-4 border-t flex flex-wrap items-center justify-between gap-3 shrink-0 ${
            isDark ? "border-zinc-800 bg-zinc-950/80" : "border-zinc-100 bg-zinc-50"
          }`}
        >
          <span className="text-xs font-mono text-zinc-500">
            Wishing You a Magical December &amp; Merry Christmas 2026
          </span>
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl text-xs font-bold bg-[#dc2626] hover:bg-red-700 text-white shadow-md transition-all cursor-pointer"
          >
            Close Holiday Guide
          </button>
        </div>
      </div>
    </div>
  );
}
