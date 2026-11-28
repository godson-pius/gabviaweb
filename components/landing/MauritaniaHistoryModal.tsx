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
} from "lucide-react";

interface MauritaniaHistoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  isDark: boolean;
  isPlayingAudio?: boolean;
  onToggleAudio?: () => void;
}

const HISTORICAL_MILESTONES = [
  {
    year: "1960",
    date: "28 November 1960",
    title: "Proclamation of Independence: The Islamic Republic of Mauritania",
    badge: "FOUNDATIONAL MILESTONE",
    summary:
      "On 28 November 1960, Mauritania officially gained independence from France, establishing the Islamic Republic of Mauritania with Nouakchott as its newly built desert-coast capital.",
    details: [
      "Moktar Ould Daddah became Mauritania's first head of state and guided the young republic through its formative decades of nation-building.",
      "Positioned as a historic cultural bridge between North Africa (the Maghreb) and Sub-Saharan West Africa, Mauritania united diverse desert and river valley communities.",
      "Nouakchott—meaning 'Place of the Winds'—transformed from a small coastal settlement into a vibrant sovereign capital overlooking the Atlantic Ocean.",
    ],
  },
  {
    year: "1960",
    date: "November 1960",
    title: "The Sacred National Motto: 'Honor, Fraternity, Justice'",
    badge: "NATIONAL CREED",
    summary:
      "Adopted at independence in Arabic ('شرف، إخاء، عدل' — Sharaf, Ikhāʾ, ʿAdl) and French ('Honneur, Fraternité, Justice'), the motto anchors Mauritania's civic ideals.",
    details: [
      "Honor reflects the dignity, hospitality, and resilience of Mauritanian nomadic and sedentary traditions.",
      "Fraternity celebrates brotherhood across Hassaniya Arab-Berber, Pulaar, Soninke, and Wolof communities.",
      "Justice affirms the rule of law, fairness, and peaceful coexistence across the republic.",
    ],
  },
  {
    year: "1996",
    date: "UNESCO Heritage",
    title: "Ancient Ksour of Chinguetti, Ouadane, Tichitt & Oualata",
    badge: "SCHOLARLY LEGACY",
    summary:
      "For centuries, Mauritania's caravan cities served as renowned centers of Saharan trade, astronomy, poetry, and manuscript preservation, earning Chinguetti fame as the 'City of Libraries'.",
    details: [
      "Family-guarded desert libraries in Chinguetti preserve thousands of medieval manuscripts in science, jurisprudence, literature, and theology.",
      "Recognized as UNESCO World Heritage Sites, the ancient ksour stand as enduring monuments to West African and Saharan intellectual civilization.",
      "Traditional Mahadra desert universities pioneered mobile scholarship long before modern campuses.",
    ],
  },
  {
    year: "2017",
    date: "August — November 2017",
    title: "Renewed Flag & National Anthem: 'Bilāda l-ʾubāti l-hudāti l-kirām'",
    badge: "MODERN SYMBOLS",
    summary:
      "Following the 2017 constitutional referendum, Mauritania added two crimson red horizontal bands to its green-and-gold flag and unveiled a stirring new national anthem on 28 November 2017.",
    details: [
      "The two red bands honor the blood and sacrifices of Mauritanians who defended the homeland and sovereignty.",
      "The new national anthem, 'Land of the Proud, the Guided, and the Noble', was composed by Egyptian maestro Rageh Daoud with lyrics crafted by a committee of Mauritanian poets.",
      "It was officially performed for the first time during the 57th Independence Day celebrations in Kaédi.",
    ],
  },
  {
    year: "Today",
    date: "66 Years of Sovereignty",
    title: "From the Eye of the Sahara to Multilingual Digital Connection",
    badge: "MODERN MAURITANIA",
    summary:
      "Home to the Richat Structure ('Eye of the Sahara'), Banc d'Arguin's Atlantic sanctuary, and a dynamic youth population, Mauritania enters its 66th year of independence with pride and ambition.",
    details: [
      "The Richat Structure in the Adrar region is a 40-kilometer geological wonder visible to astronauts from orbit.",
      "Mauritania's vibrant multilingual tapestry—spanning Hassaniya Arabic, Pulaar, Soninke, Wolof, and French—connects the Sahel, the Sahara, and the global diaspora.",
      "Gabvia empowers Mauritanians at home and abroad to communicate effortlessly with real-time AI translation, voice notes, and end-to-end encryption.",
    ],
  },
];

const ANTHEM_STANZAS = [
  {
    number: "Verse 1",
    theme: "Land of the Proud & Noble",
    arabic: [
      "بِلَادَ الْأُبَاةِ الْهُدَاةِ الْكِرَامْ",
      "وَحِصْنَ الْكِتَابِ الَّذِي لَا يُضَامْ",
      "أَيَا مُورِيتَانِ رَبِيعَ الْوِئَامْ",
      "وَرُكْنَ السَّمَاحَةِ ثَغْرَ السَّلَامْ",
    ],
    english: [
      "Land of the proud, the guided and the noble,",
      "Fortress of the Book that can never be subdued,",
      "O Mauritania, the spring of harmony,",
      "Pillar of tolerance, haven of peace.",
    ],
    french: [
      "Pays des fiers, des nobles guides,",
      "Et forteresse du Livre inviolable,",
      "Ô Mauritanie, printemps de l'harmonie,",
      "Pilier de la tolérance et sourire de la paix.",
    ],
  },
  {
    number: "Chorus",
    theme: "Pledge of Protection & Hope",
    arabic: [
      "سَنَحْمِي حِمَاكِ وَنَحْنُ فِدَاكِ",
      "وَنَكْسُو رُبَاكِ بِلَوْنِ الْأَمَلْ",
      "وَعِنْدَ نِدَاكِ نُلَبِّي أَجَلْ",
    ],
    english: [
      "We will protect your land and give ourselves for you,",
      "And clothe your hills in the color of hope,",
      "And when you call us, 'Yes!' is our answer.",
    ],
    french: [
      "Nous protègerons ta terre et serons ton sacrifice,",
      "Et revêtirons tes collines des couleurs de l'espoir,",
      "Et à ton appel, nous répondrons présents.",
    ],
  },
  {
    number: "Verse 2",
    theme: "Bridge of the Arab World & Africa",
    arabic: [
      "بُدُورُ سَمَائِكِ لَمْ تُحْجَبِ",
      "وَشَمْسُ جَبِينِكِ لَمْ تَغْرُبِ",
      "نَمَاكِ الْأَمَاجِدُ مِنْ يَعْرُبِ",
      "لِإِفْرِيقِيَّا الْمَنْبَعِ الْأَعْذَبِ",
    ],
    english: [
      "The full moons in your sky have never been veiled,",
      "And the sun upon your brow has never set,",
      "The noble heritage of Arabia enriched you,",
      "Together with Africa, the purest spring.",
    ],
    french: [
      "Les lunes de ton ciel ne sont jamais voilées,",
      "Et le soleil sur ton front ne s'est jamais couché,",
      "Les nobles d'Arabie t'ont enrichie,",
      "Avec l'Afrique, source la plus pure.",
    ],
  },
  {
    number: "Verse 6 & Finale",
    theme: "A Pact for Rising Generations",
    arabic: [
      "أَخَذْنَاكِ عَهْدًا حَمَلْنَاكِ وَعْدًا",
      "وَنُهْدِيكِ سَعْدًا لِجِيلٍ أَطَلْ",
      "سَنَحْمِي حِمَاكِ وَنَحْنُ فِدَاكِ",
      "وَعِنْدَ نِدَاكِ نُلَبِّي أَجَلْ",
    ],
    english: [
      "We took you as a covenant, we carried you as a promise,",
      "And we gift you joy for a dawning generation.",
      "We will protect your sanctuary with our lives,",
      "And when you call, 'Yes!' is our answer.",
    ],
    french: [
      "Nous t'avons prise pour pacte et portée comme promesse,",
      "Et nous t'offrons le bonheur pour la génération qui vient.",
      "Nous protègerons ta terre et serons ton sacrifice,",
      "Et à ton appel, nous répondrons présents.",
    ],
  },
];

const FAST_FACTS = [
  { label: "Date of Independence", value: "28 November 1960", icon: Calendar },
  { label: "First President", value: "Moktar Ould Daddah", icon: Award },
  { label: "National Motto", value: "Honor, Fraternity, Justice", icon: Sparkles },
  { label: "Capital City", value: "Nouakchott", icon: MapPin },
  { label: "Flag Colors", value: "Green • Gold • Crimson Red", icon: BookOpen },
  { label: "National Emblem", value: "Golden Crescent & Star", icon: Globe2 },
  { label: "Natural Wonder", value: "Richat Structure (Eye of Sahara)", icon: MapPin },
  { label: "National Anthem", value: "Bilāda l-ʾubāti (Rageh Daoud)", icon: Music },
];

export function MauritaniaHistoryModal({
  isOpen,
  onClose,
  isDark,
  isPlayingAudio = false,
  onToggleAudio,
}: MauritaniaHistoryModalProps) {
  const [activeTab, setActiveTab] = useState<"timeline" | "symbols" | "anthem" | "languages">("timeline");
  const [anthemLang, setAnthemLang] = useState<"english" | "arabic" | "french">("english");

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 md:p-6 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
      <div
        className={`relative w-full max-w-4xl max-h-[92vh] flex flex-col rounded-3xl border shadow-2xl overflow-hidden transition-all ${
          isDark ? "bg-[#090b0e] border-emerald-900/60 text-zinc-100" : "bg-white border-emerald-200 text-zinc-900"
        }`}
      >
        {/* Top Flag Ribbon: Mauritania Red, Green, Gold, Green, Red */}
        <div className="h-2 w-full flex shrink-0">
          <div className="flex-1 bg-[#ce1126]" />
          <div className="flex-[2] bg-[#006233]" />
          <div className="flex-1 bg-[#facc15]" />
          <div className="flex-[2] bg-[#006233]" />
          <div className="flex-1 bg-[#ce1126]" />
        </div>

        {/* Modal Header */}
        <div
          className={`px-5 sm:px-8 py-5 border-b flex items-center justify-between gap-4 shrink-0 ${
            isDark ? "border-zinc-800/80 bg-zinc-950/70" : "border-zinc-100 bg-zinc-50/80"
          }`}
        >
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl flex items-center justify-center bg-gradient-to-br from-emerald-500/20 via-amber-400/15 to-red-500/20 border border-emerald-500/30 text-2xl shadow-inner select-none">
              🇲🇷
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-[11px] font-bold tracking-wider uppercase text-emerald-500">
                  28 NOVEMBER 1960 • 66 YEARS OF SOVEREIGNTY
                </span>
              </div>
              <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight flex items-center gap-2">
                <span>Mauritania Independence &amp; Heritage</span>
              </h2>
              <p className={`text-xs font-mono ${isDark ? "text-zinc-400" : "text-zinc-600"}`}>
                Motto: &ldquo;Honor, Fraternity, Justice&rdquo; &bull; Bridge Between the Sahara &amp; West Africa
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {onToggleAudio && (
              <button
                onClick={onToggleAudio}
                className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold font-mono border transition-all cursor-pointer ${
                  isPlayingAudio
                    ? "bg-emerald-500/20 border-emerald-500/40 text-emerald-400 shadow-sm shadow-emerald-500/20 animate-pulse"
                    : isDark
                    ? "border-zinc-800 bg-zinc-900/80 hover:bg-zinc-800 text-zinc-300"
                    : "border-zinc-200 bg-white hover:bg-zinc-100 text-zinc-700"
                }`}
                title={isPlayingAudio ? "Pause National Anthem" : "Play Mauritania National Anthem"}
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
          <button
            onClick={() => setActiveTab("timeline")}
            className={`py-3 px-3 border-b-2 font-semibold transition-all whitespace-nowrap cursor-pointer ${
              activeTab === "timeline"
                ? "border-emerald-500 text-emerald-400"
                : isDark
                ? "border-transparent text-zinc-400 hover:text-zinc-200"
                : "border-transparent text-zinc-600 hover:text-zinc-900"
            }`}
          >
            Chronicle of Freedom
          </button>
          <button
            onClick={() => setActiveTab("symbols")}
            className={`py-3 px-3 border-b-2 font-semibold transition-all whitespace-nowrap cursor-pointer ${
              activeTab === "symbols"
                ? "border-emerald-500 text-emerald-400"
                : isDark
                ? "border-transparent text-zinc-400 hover:text-zinc-200"
                : "border-transparent text-zinc-600 hover:text-zinc-900"
            }`}
          >
            National Symbols &amp; Flag
          </button>
          <button
            onClick={() => setActiveTab("anthem")}
            className={`py-3 px-3 border-b-2 font-semibold transition-all whitespace-nowrap cursor-pointer ${
              activeTab === "anthem"
                ? "border-emerald-500 text-emerald-400"
                : isDark
                ? "border-transparent text-zinc-400 hover:text-zinc-200"
                : "border-transparent text-zinc-600 hover:text-zinc-900"
            }`}
          >
            National Anthem Lyrics
          </button>
          <button
            onClick={() => setActiveTab("languages")}
            className={`py-3 px-3 border-b-2 font-semibold transition-all whitespace-nowrap cursor-pointer ${
              activeTab === "languages"
                ? "border-emerald-500 text-emerald-400"
                : isDark
                ? "border-transparent text-zinc-400 hover:text-zinc-200"
                : "border-transparent text-zinc-600 hover:text-zinc-900"
            }`}
          >
            Linguistic Heritage &amp; Gabvia
          </button>
        </div>

        {/* Modal Scrollable Body */}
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

          {/* TAB 1: Chronicle of Freedom */}
          {activeTab === "timeline" && (
            <div className="space-y-6">
              <div className="relative pl-6 sm:pl-8 space-y-8 before:absolute before:left-2 sm:before:left-3 before:top-2 before:bottom-2 before:w-0.5 before:bg-gradient-to-b before:from-emerald-500 before:via-amber-400 before:to-red-500">
                {HISTORICAL_MILESTONES.map((item, idx) => (
                  <div key={idx} className="relative group">
                    <div className="absolute -left-[23px] sm:-left-[27px] top-1.5 w-4 h-4 rounded-full border-2 border-[#006233] bg-zinc-950 flex items-center justify-center">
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
            </div>
          )}

          {/* TAB 2: National Symbols & Flag */}
          {activeTab === "symbols" && (
            <div className="space-y-6">
              <div
                className={`p-6 rounded-2xl border ${
                  isDark ? "border-emerald-500/30 bg-emerald-950/10" : "border-emerald-200 bg-emerald-50/50"
                }`}
              >
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 rounded-xl bg-[#006233] flex items-center justify-center text-amber-300 font-bold text-xl shadow-md">
                    ☪
                  </div>
                  <div>
                    <h3 className="text-base font-bold">The National Flag of Mauritania</h3>
                    <p className={`text-xs font-mono ${isDark ? "text-zinc-400" : "text-zinc-600"}`}>
                      Original design 1959 &bull; Updated with Crimson Bands on 15 August 2017
                    </p>
                  </div>
                </div>
                <p className={`text-xs sm:text-sm leading-relaxed ${isDark ? "text-zinc-300" : "text-zinc-700"}`}>
                  Mauritania&apos;s flag pairs a deep emerald green field with a radiant golden crescent and five-pointed star at its heart, framed by two horizontal crimson bands added in 2017 to honor national sacrifice and sovereignty.
                </p>
              </div>

              {/* Color breakdown cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className={`p-4 rounded-xl border ${isDark ? "border-zinc-800 bg-zinc-900/60" : "border-zinc-200 bg-white"}`}>
                  <div className="w-8 h-8 rounded-lg bg-[#006233] mb-2 shadow-sm" />
                  <span className="font-mono text-xs font-bold text-emerald-400 block">EMERALD GREEN FIELD</span>
                  <p className="text-xs text-zinc-400 mt-1">
                    Symbolizes Islam, hope, renewal, and the bright, prosperous future of the Mauritanian people.
                  </p>
                </div>

                <div className={`p-4 rounded-xl border ${isDark ? "border-zinc-800 bg-zinc-900/60" : "border-zinc-200 bg-white"}`}>
                  <div className="w-8 h-8 rounded-lg bg-[#facc15] mb-2 shadow-sm" />
                  <span className="font-mono text-xs font-bold text-amber-400 block">SAHARA GOLD CRESCENT &amp; STAR</span>
                  <p className="text-xs text-zinc-400 mt-1">
                    Gold evokes the vast golden dunes of the Sahara Desert, while the upward crescent and star embody faith, guidance, and unity.
                  </p>
                </div>

                <div className={`p-4 rounded-xl border ${isDark ? "border-zinc-800 bg-zinc-900/60" : "border-zinc-200 bg-white"}`}>
                  <div className="w-8 h-8 rounded-lg bg-[#ce1126] mb-2 shadow-sm" />
                  <span className="font-mono text-xs font-bold text-red-400 block">CRIMSON RED BANDS</span>
                  <p className="text-xs text-zinc-400 mt-1">
                    Added in 2017 to commemorate the courage, efforts, and sacrifices of patriots who defended Mauritania&apos;s soil and independence.
                  </p>
                </div>
              </div>

              {/* National Seal & Motto Detail */}
              <div
                className={`p-5 rounded-2xl border ${
                  isDark ? "border-zinc-800 bg-zinc-900/40" : "border-zinc-200 bg-zinc-50"
                }`}
              >
                <h4 className="text-sm font-bold flex items-center gap-2 mb-2">
                  <Sparkles className="w-4 h-4 text-amber-400" />
                  <span>The National Seal: Palm, Millet &amp; Crescent</span>
                </h4>
                <p className={`text-xs leading-relaxed mb-3 ${isDark ? "text-zinc-300" : "text-zinc-700"}`}>
                  Mauritania&apos;s national seal unites the golden crescent and star with a date palm tree (symbolizing the oasis heritage of the Sahara) and ears of millet (representing the fertile Senegal River valley), embodying the harmony between desert and river communities.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-mono">
                  <div className={`p-2.5 rounded-lg border ${isDark ? "border-zinc-800 bg-zinc-950" : "border-zinc-200 bg-white"}`}>
                    <span className="text-zinc-500 block text-[10px]">NATIONAL MOTTO (ARABIC)</span>
                    <span className="font-bold text-emerald-400">شرف • إخاء • عدل (Sharaf, Ikhāʾ, ʿAdl)</span>
                  </div>
                  <div className={`p-2.5 rounded-lg border ${isDark ? "border-zinc-800 bg-zinc-950" : "border-zinc-200 bg-white"}`}>
                    <span className="text-zinc-500 block text-[10px]">NATIONAL MOTTO (EN / FR)</span>
                    <span className="font-bold text-amber-400">Honor, Fraternity, Justice</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: National Anthem Lyrics */}
          {activeTab === "anthem" && (
            <div className="space-y-6">
              <div className={`flex flex-wrap items-center justify-between gap-3 p-4 rounded-2xl border ${isDark ? "border-zinc-800 bg-zinc-950/60" : "border-zinc-200 bg-zinc-50"}`}>
                <div>
                  <h3 className="text-sm font-bold">Bilāda l-ʾubāti l-hudāti l-kirām</h3>
                  <p className="text-xs font-mono text-zinc-400">
                    Adopted 28 November 2017 &bull; Composed by Rageh Daoud
                  </p>
                </div>
                <div className="flex items-center gap-1 font-mono text-xs">
                  <button
                    onClick={() => setAnthemLang("english")}
                    className={`px-3 py-1 rounded-lg font-semibold transition-all cursor-pointer ${
                      anthemLang === "english"
                        ? "bg-emerald-500 text-black font-bold"
                        : isDark
                        ? "text-zinc-400 hover:text-white"
                        : "text-zinc-600 hover:text-zinc-950"
                    }`}
                  >
                    English
                  </button>
                  <button
                    onClick={() => setAnthemLang("arabic")}
                    className={`px-3 py-1 rounded-lg font-semibold transition-all cursor-pointer ${
                      anthemLang === "arabic"
                        ? "bg-emerald-500 text-black font-bold"
                        : isDark
                        ? "text-zinc-400 hover:text-white"
                        : "text-zinc-600 hover:text-zinc-950"
                    }`}
                  >
                    Arabic (العربية)
                  </button>
                  <button
                    onClick={() => setAnthemLang("french")}
                    className={`px-3 py-1 rounded-lg font-semibold transition-all cursor-pointer ${
                      anthemLang === "french"
                        ? "bg-emerald-500 text-black font-bold"
                        : isDark
                        ? "text-zinc-400 hover:text-white"
                        : "text-zinc-600 hover:text-zinc-950"
                    }`}
                  >
                    Français
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {ANTHEM_STANZAS.map((stanza, idx) => (
                  <div
                    key={idx}
                    className={`p-4 rounded-2xl border transition-all ${
                      isDark ? "border-zinc-800/80 bg-zinc-900/50" : "border-zinc-200 bg-white"
                    }`}
                  >
                    <div className="flex items-center justify-between mb-3 border-b border-zinc-800/40 pb-2">
                      <span className="font-mono text-xs font-bold text-emerald-400">{stanza.number}</span>
                      <span className="text-[10px] font-mono uppercase tracking-wider text-zinc-500">{stanza.theme}</span>
                    </div>
                    <div className={`space-y-1.5 font-sans ${anthemLang === "arabic" ? "text-right" : "text-left"}`} dir={anthemLang === "arabic" ? "rtl" : "ltr"}>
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

          {/* TAB 4: Linguistic Heritage & Gabvia */}
          {activeTab === "languages" && (
            <div className="space-y-6">
              <div
                className={`p-6 rounded-2xl border ${
                  isDark ? "border-emerald-500/30 bg-emerald-950/10" : "border-emerald-200 bg-emerald-50/50"
                }`}
              >
                <h3 className="text-base font-bold mb-2">Mauritania: Where Saharan &amp; Sahelian Voices Meet</h3>
                <p className={`text-xs sm:text-sm leading-relaxed ${isDark ? "text-zinc-300" : "text-zinc-700"}`}>
                  Mauritania stands at the crossroads of the Maghreb and West Africa. Arabic is the official language, while Hassaniya Arabic, Pulaar, Soninke, and Wolof are cherished national languages alongside French in education, business, and diplomacy.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className={`p-4 rounded-xl border ${isDark ? "border-zinc-800 bg-zinc-900/60" : "border-zinc-200 bg-white"}`}>
                  <span className="font-mono text-xs font-bold text-emerald-400">HASSANIYA ARABIC (الحسانية)</span>
                  <span className="text-[11px] text-zinc-500 block">Nationwide • Nouakchott, Adrar, Tagant, Hodh</span>
                  <p className="text-xs text-zinc-400 mt-2">
                    A poetic Maghrebi Arabic variety celebrated for its rich oral literature, traditional desert verse, and unifying role across Mauritania.
                  </p>
                </div>

                <div className={`p-4 rounded-xl border ${isDark ? "border-zinc-800 bg-zinc-900/60" : "border-zinc-200 bg-white"}`}>
                  <span className="font-mono text-xs font-bold text-amber-400">PULAAR (FULA)</span>
                  <span className="text-[11px] text-zinc-500 block">Senegal River Valley • Brakna, Gorgol, Trarza</span>
                  <p className="text-xs text-zinc-400 mt-2">
                    Spoken by Halpulaar communities along the Senegal River and across West Africa, famed for its proverbs, eloquence, and deep cultural heritage.
                  </p>
                </div>

                <div className={`p-4 rounded-xl border ${isDark ? "border-zinc-800 bg-zinc-900/60" : "border-zinc-200 bg-white"}`}>
                  <span className="font-mono text-xs font-bold text-red-400">SONINKE (SOONINKE)</span>
                  <span className="text-[11px] text-zinc-500 block">Guidimaka, Assaba, Kaédi &amp; Sélibaby</span>
                  <p className="text-xs text-zinc-400 mt-2">
                    Heirs to the historic Ghana (Wagadou) Empire, Soninke speakers bridge Mauritania with Mali, Senegal, and an expansive global diaspora.
                  </p>
                </div>

                <div className={`p-4 rounded-xl border ${isDark ? "border-zinc-800 bg-zinc-900/60" : "border-zinc-200 bg-white"}`}>
                  <span className="font-mono text-xs font-bold text-sky-400">WOLOF &amp; FRENCH</span>
                  <span className="text-[11px] text-zinc-500 block">Rosso, Trarza, Nouadhibou &amp; Nouakchott</span>
                  <p className="text-xs text-zinc-400 mt-2">
                    Wolof thrives along the Atlantic coast and southern river corridor, while French connects Mauritanian commerce, academia, and international partners.
                  </p>
                </div>
              </div>

              <div
                className={`p-5 rounded-2xl border ${
                  isDark ? "border-zinc-800 bg-zinc-900/40" : "border-zinc-200 bg-zinc-50"
                }`}
              >
                <div className="flex items-center gap-2 mb-2 text-emerald-400 font-bold text-sm">
                  <Sparkles className="w-4 h-4" />
                  <span>How Gabvia Connects Mauritania to the World</span>
                </div>
                <p className={`text-xs leading-relaxed ${isDark ? "text-zinc-300" : "text-zinc-700"}`}>
                  Gabvia empowers Mauritanians in Nouakchott, Nouadhibou, Kaédi, and across the global diaspora to chat and send voice notes effortlessly. Whether you communicate in Arabic, French, English, or 40+ global languages, Gabvia translates in real time with end-to-end privacy.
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
            Commemorating 66 Years of Mauritanian Sovereignty (1960 — 2026)
          </span>
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl text-xs font-bold bg-[#006233] hover:bg-emerald-700 text-white shadow-md transition-all cursor-pointer"
          >
            Close Archive
          </button>
        </div>
      </div>
    </div>
  );
}
