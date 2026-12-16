"use client";

import { Sparkles } from "@/components/ui/GabviaSparkIcon";
import { InstallPwaButton } from "@/components/pwa/InstallPwaButton";
import { useAuth } from "@/context/AuthContext";
import {
  getLanguageMetadata,
  MAX_MESSAGE_LENGTH,
} from "@/lib/constants";
import { useLanguages } from "@/hooks/useLanguages";
import { transcribeAudio, translateText } from "@/lib/translation";
import {
  DEFAULT_WEB_VOICE_ID,
  speakWithElevenLabs,
  stopSpeaking,
  WEB_ELEVENLABS_VOICES,
  type SpeechTone,
} from "@/lib/tts";
import {
  ArrowLeftRight,
  Check,
  ChevronDown,
  Coins,
  Copy,
  Globe,
  History,
  Loader2,
  MessageSquare,
  Mic,
  MicOff,
  Search,
  Trash2,
  Volume2,
  VolumeX,
  X
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

interface TranslationHistoryItem {
  id: string;
  sourceText: string;
  translatedText: string;
  fromLang: string;
  toLang: string;
  timestamp: number;
}

export default function TranslatorPage() {
  const router = useRouter();
  const { user, profile, gabPoints, deductPoints } = useAuth();
  const { languages, popularLanguages } = useLanguages();

  const [fromLang, setFromLang] = useState<string>("English");
  const [toLang, setToLang] = useState<string>("Kinyarwanda");
  const [sourceText, setSourceText] = useState("");
  const [translatedText, setTranslatedText] = useState("");
  const [isTranslating, setIsTranslating] = useState(false);
  const [translationError, setTranslationError] = useState("");

  // Recording & Voice Input State
  const [isRecording, setIsRecording] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const recognitionRef = useRef<any>(null);

  // Audio Playback / TTS State
  const [isPlayingTTS, setIsPlayingTTS] = useState(false);
  const [isPlayingSourceTTS, setIsPlayingSourceTTS] = useState(false);
  const [selectedVoiceId, setSelectedVoiceId] = useState<string>(DEFAULT_WEB_VOICE_ID);
  const [selectedTone, setSelectedTone] = useState<SpeechTone>("auto");

  useEffect(() => {
    return () => {
      stopSpeaking();
    };
  }, []);

  // UI / Modal States
  const [activePicker, setActivePicker] = useState<"from" | "to" | null>(null);
  const [pickerSearch, setPickerSearch] = useState("");
  const [copiedTarget, setCopiedTarget] = useState(false);
  const [copiedSource, setCopiedSource] = useState(false);
  const [autoTranslate, setAutoTranslate] = useState(false);

  // History State
  const [history, setHistory] = useState<TranslationHistoryItem[]>([]);
  const [showHistory, setShowHistory] = useState(false);

  // Audio waveform animation
  const [audioLevel, setAudioLevel] = useState<number[]>([30, 60, 40, 80, 50, 70, 35]);

  // Anti-loop refs
  const lastTranslatedKeyRef = useRef<string>("");
  const isTranslatingRef = useRef(false);
  const userRef = useRef(user);
  const gabPointsRef = useRef(gabPoints);
  const deductPointsRef = useRef(deductPoints);

  useEffect(() => {
    userRef.current = user;
    gabPointsRef.current = gabPoints;
    deductPointsRef.current = deductPoints;
  }, [user, gabPoints, deductPoints]);

  // Pre-fill from URL query parameters (?text=...&to=...&from=...)
  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const qText = params.get("text");
    const qTo = params.get("to");
    const qFrom = params.get("from");

    const resolveLangName = (codeOrName: string): string | null => {
      const lower = codeOrName.trim().toLowerCase();
      const byExact = languages.find((l) => l.value.toLowerCase() === lower);
      if (byExact) return byExact.value;
      const byCode = languages.find(
        (l) => getLanguageMetadata(l.value).code.toLowerCase() === lower
      );
      return byCode ? byCode.value : null;
    };

    if (qFrom) {
      const resolved = resolveLangName(qFrom);
      if (resolved) setFromLang(resolved);
    }
    if (qTo) {
      const resolved = resolveLangName(qTo);
      if (resolved) setToLang(resolved);
    }
    if (qText) {
      setSourceText(qText.slice(0, MAX_MESSAGE_LENGTH));
    }
  }, []);

  // Set default source language to user's native language if available
  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      if (params.get("to") || params.get("from")) return;
    }
    if (profile?.native_language && languages.some((l) => l.value === profile.native_language)) {
      setFromLang(profile.native_language);
      if (profile.native_language === "Kinyarwanda") {
        setToLang("English");
      } else {
        setToLang("Kinyarwanda");
      }
    }
  }, [profile?.native_language, languages]);

  // Load history from localStorage
  useEffect(() => {
    try {
      const stored = localStorage.getItem("gabvia_translator_history");
      if (stored) {
        setHistory(JSON.parse(stored));
      }
    } catch (e) {
      console.warn("Failed to load translator history:", e);
    }
  }, []);

  // Save history to localStorage
  const saveToHistory = useCallback((item: TranslationHistoryItem) => {
    setHistory((prev) => {
      const updated = [item, ...prev.filter((h) => h.sourceText !== item.sourceText).slice(0, 24)];
      try {
        localStorage.setItem("gabvia_translator_history", JSON.stringify(updated));
      } catch (e) {
        console.warn("Failed to save history:", e);
      }
      return updated;
    });
  }, []);

  const clearHistory = () => {
    setHistory([]);
    try {
      localStorage.removeItem("gabvia_translator_history");
    } catch (e) { }
  };

  // Perform translation
  const handleTranslate = useCallback(
    async (textToTranslate?: string, force = false) => {
      const text = (textToTranslate !== undefined ? textToTranslate : sourceText).trim();
      if (!text) {
        setTranslatedText("");
        lastTranslatedKeyRef.current = "";
        return;
      }

      if (fromLang === toLang) {
        setTranslatedText(text);
        lastTranslatedKeyRef.current = `${fromLang}->${toLang}:${text}`;
        return;
      }

      const key = `${fromLang}->${toLang}:${text}`;
      if (!force && lastTranslatedKeyRef.current === key) {
        // Already translated this exact text for these languages
        return;
      }

      if (isTranslatingRef.current) return;

      if (userRef.current && gabPointsRef.current < 1) {
        setTranslationError("You have 0 Gab Points remaining for translations.");
        return;
      }

      isTranslatingRef.current = true;
      setIsTranslating(true);
      setTranslationError("");

      try {
        const result = await translateText(text, toLang, {
          sourceLanguage: fromLang,
        });

        if (result) {
          lastTranslatedKeyRef.current = key;
          setTranslatedText(result);
          // Deduct point if user is logged in
          if (userRef.current && deductPointsRef.current) {
            await deductPointsRef.current(1);
          }

          // Save to history
          saveToHistory({
            id: Date.now().toString(),
            sourceText: text,
            translatedText: result,
            fromLang,
            toLang,
            timestamp: Date.now(),
          });
        } else {
          setTranslationError("Translation failed. Please try again.");
        }
      } catch (err: any) {
        console.error("Translation error:", err);
        setTranslationError(err?.message || "Translation failed. Check your network.");
      } finally {
        isTranslatingRef.current = false;
        setIsTranslating(false);
      }
    },
    [sourceText, fromLang, toLang, saveToHistory]
  );

  // Debounced auto-translate on source text change
  useEffect(() => {
    if (!autoTranslate) return;
    const trimmed = sourceText.trim();
    if (!trimmed) {
      setTranslatedText("");
      lastTranslatedKeyRef.current = "";
      return;
    }

    const key = `${fromLang}->${toLang}:${trimmed}`;
    if (lastTranslatedKeyRef.current === key) return;

    const timer = setTimeout(() => {
      handleTranslate(trimmed);
    }, 600);

    return () => clearTimeout(timer);
  }, [sourceText, fromLang, toLang, autoTranslate, handleTranslate]);

  // Swap Languages
  const handleSwap = () => {
    const prevFrom = fromLang;
    const prevTo = toLang;
    const prevSource = sourceText;
    const prevTarget = translatedText;

    setFromLang(prevTo);
    setToLang(prevFrom);
    setSourceText(prevTarget);
    setTranslatedText(prevSource);

    if (prevTarget.trim()) {
      lastTranslatedKeyRef.current = `${prevTo}->${prevFrom}:${prevTarget.trim()}`;
    }
  };

  // Expressive Text to Speech (ElevenLabs via /api/tts with automatic browser fallback)
  const speakText = (text: string, langName: string, isSource: boolean = false) => {
    if (!text || typeof window === "undefined") return;

    if ((isSource && isPlayingSourceTTS) || (!isSource && isPlayingTTS)) {
      stopSpeaking();
      setIsPlayingSourceTTS(false);
      setIsPlayingTTS(false);
      return;
    }

    setIsPlayingSourceTTS(false);
    setIsPlayingTTS(false);

    const voiceObj = WEB_ELEVENLABS_VOICES.find((v) => v.id === selectedVoiceId);

    void speakWithElevenLabs({
      text,
      langName,
      voiceId: selectedVoiceId,
      gender: voiceObj?.gender || "female",
      tone: selectedTone,
      onStart: () => {
        if (isSource) setIsPlayingSourceTTS(true);
        else setIsPlayingTTS(true);
      },
      onEnd: () => {
        if (isSource) setIsPlayingSourceTTS(false);
        else setIsPlayingTTS(false);
      },
      onError: () => {
        if (isSource) setIsPlayingSourceTTS(false);
        else setIsPlayingTTS(false);
      },
    });
  };

  // Voice Speech-to-Text Recording
  const startRecording = async () => {
    if (isRecording) {
      stopRecording();
      return;
    }

    setTranslationError("");

    // Try Web Speech API SpeechRecognition first for instantaneous response
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (SpeechRecognition) {
      try {
        const recognition = new SpeechRecognition();
        const meta = getLanguageMetadata(fromLang);
        recognition.lang = meta.speechCode || "en-US";
        recognition.continuous = false;
        recognition.interimResults = true;

        recognition.onstart = () => {
          setIsRecording(true);
        };

        recognition.onresult = (event: any) => {
          let interim = "";
          let final = "";
          for (let i = event.resultIndex; i < event.results.length; ++i) {
            if (event.results[i].isFinal) {
              final += event.results[i][0].transcript;
            } else {
              interim += event.results[i][0].transcript;
            }
          }
          const text = final || interim;
          if (text) {
            setSourceText(text);
          }
        };

        recognition.onerror = (e: any) => {
          console.warn("Speech recognition error:", e);
          setIsRecording(false);
          // Fall back to MediaRecorder upload
          startMediaRecorderRecording();
        };

        recognition.onend = () => {
          setIsRecording(false);
        };

        recognitionRef.current = recognition;
        recognition.start();
        return;
      } catch (e) {
        console.warn("Web Speech API failed, falling back to MediaRecorder:", e);
      }
    }

    // Fallback: MediaRecorder sending to Gemini Multimodal Audio
    startMediaRecorderRecording();
  };

  const startMediaRecorderRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = async () => {
        setIsRecording(false);
        setIsTranscribing(true);
        const audioBlob = new Blob(audioChunksRef.current, {
          type: mediaRecorder.mimeType || "audio/webm",
        });

        // Transcribe with Gemini backend
        const transcribed = await transcribeAudio(audioBlob, {
          language: fromLang,
          mimeType: mediaRecorder.mimeType || "audio/webm",
        });

        setIsTranscribing(false);
        stream.getTracks().forEach((track) => track.stop());

        if (transcribed) {
          setSourceText(transcribed);
          handleTranslate(transcribed);
        } else {
          setTranslationError("Could not recognize speech. Please try speaking closer to the microphone.");
        }
      };

      mediaRecorderRef.current = mediaRecorder;
      mediaRecorder.start(250);
      setIsRecording(true);
    } catch (err: any) {
      console.error("Microphone access error:", err);
      setIsRecording(false);
      setTranslationError("Microphone access denied. Please enable mic permissions in your browser.");
    }
  };

  const stopRecording = () => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (e) { }
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === "recording") {
      try {
        mediaRecorderRef.current.stop();
      } catch (e) { }
    }
    setIsRecording(false);
  };

  // Copy helpers
  const handleCopyTarget = () => {
    if (!translatedText) return;
    navigator.clipboard.writeText(translatedText);
    setCopiedTarget(true);
    setTimeout(() => setCopiedTarget(false), 2000);
  };

  const handleCopySource = () => {
    if (!sourceText) return;
    navigator.clipboard.writeText(sourceText);
    setCopiedSource(true);
    setTimeout(() => setCopiedSource(false), 2000);
  };

  const handlePaste = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) {
        setSourceText(text);
      }
    } catch (e) {
      console.warn("Clipboard paste permission denied:", e);
    }
  };

  // Filtered languages for modal picker
  const filteredLanguages = useMemo(() => {
    if (!pickerSearch.trim()) return languages;
    const q = pickerSearch.toLowerCase();
    return languages.filter((l) => l.label.toLowerCase().includes(q) || l.value.toLowerCase().includes(q));
  }, [pickerSearch, languages]);

  const fromMeta = getLanguageMetadata(fromLang);
  const toMeta = getLanguageMetadata(toLang);

  return (
    <div className="min-h-dvh overflow-x-clip bg-slate-950 text-white flex flex-col selection:bg-sky-500/30 selection:text-sky-200">
      {/* Background ambient lighting */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <div className="absolute -top-40 left-1/4 w-[500px] h-[500px] bg-sky-500/10 rounded-full blur-[140px]" />
        <div className="absolute top-1/3 -right-40 w-[420px] h-[420px] bg-blue-600/10 rounded-full blur-[130px]" />
        <div className="absolute bottom-0 left-1/3 w-[500px] h-[420px] bg-cyan-500/5 rounded-full blur-[150px]" />
      </div>

      {/* STICKY TOP HEADER */}
      <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-slate-950/90 backdrop-blur-xl px-3 sm:px-6 lg:px-8 pt-[calc(0.625rem+env(safe-area-inset-top))] pb-2.5 sm:pt-[calc(0.875rem+env(safe-area-inset-top))] sm:pb-3.5">
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-2">
          <Link href="/" className="flex items-center gap-2 sm:gap-2.5 group min-w-0">
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl overflow-hidden border border-slate-700/80 bg-slate-950 shadow-md shrink-0">
              <Image src="/logo.png" alt="Gabvia" width={36} height={36} className="w-full h-full object-cover" />
            </div>
            <div className="flex items-center gap-1.5 min-w-0">
              <span className="font-extrabold text-base sm:text-lg tracking-tight text-white group-hover:text-sky-400 transition-colors truncate">
                Gabvia
              </span>
              <span className="px-1.5 sm:px-2 py-0.5 text-[9px] sm:text-[10px] uppercase font-bold tracking-wider rounded-md bg-sky-500/15 text-sky-400 border border-sky-500/30 shrink-0">
                Translator
              </span>
            </div>
          </Link>

          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            {/* User Points Badge */}
            {user && (
              <div
                title="Your available Gab Points"
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-sky-500/10 border border-sky-500/20 text-sky-400 text-[11px] sm:text-xs font-semibold shadow-inner"
              >
                <Coins className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                <span>{gabPoints}</span>
                <span className="hidden sm:inline">GAB Points</span>
              </div>
            )}

            {/* Install Gabvia PWA */}
            <InstallPwaButton appName="Gabvia" variant="pill" isDark />

            {/* History Toggle */}
            <button
              type="button"
              onClick={() => setShowHistory(!showHistory)}
              className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 min-h-[36px] rounded-xl border text-xs font-semibold transition-all cursor-pointer ${showHistory
                ? "bg-sky-500/20 border-sky-500/50 text-sky-300"
                : "bg-slate-800/70 border-slate-700 text-slate-300 hover:bg-slate-800 hover:text-white"
                }`}
              title="Translation History"
              aria-label="Toggle translation history"
            >
              <History className="w-4 h-4 sm:w-3.5 sm:h-3.5" />
              <span className="hidden sm:inline">History</span>
              {history.length > 0 && (
                <span className="min-w-[18px] h-[18px] px-1 rounded-full bg-sky-500/20 text-[10px] flex items-center justify-center text-sky-400">
                  {history.length}
                </span>
              )}
            </button>

            {/* Open Chat button */}
            <Link
              href="/chat"
              className="flex items-center gap-1.5 px-3 sm:px-3.5 py-1.5 min-h-[36px] rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 text-white font-bold text-xs sm:text-sm hover:from-sky-400 hover:to-blue-500 transition-all shadow-md shadow-blue-500/20"
            >
              <MessageSquare className="w-4 h-4" />
              <span className="hidden sm:inline">Open Chat</span>
            </Link>
          </div>
        </div>
      </header>

      {/* MAIN CONTAINER */}
      <main className="relative z-10 flex-1 max-w-6xl w-full mx-auto px-3 sm:px-6 lg:px-8 pt-3 pb-8 sm:py-6 md:py-8 flex flex-col gap-4 sm:gap-6">
        {/* Desktop Header Banner (compact on mobile so workspace appears immediately above the fold) */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="hidden md:block">
            <h1 className="text-2xl lg:text-3xl font-black text-white tracking-tight flex items-center gap-2.5">
              <span>Gabvia Instant Translator</span>
            </h1>
            <p className="text-sm text-slate-400 mt-1 max-w-xl">
              Translate text and voice across 40+ global &amp; African languages with expressive AI voices.
            </p>
          </div>

          {/* Horizontal Scrollable Popular Languages Strip */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 -mx-1 px-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            <span className="text-[11px] font-semibold text-slate-500 mr-0.5 shrink-0">Popular:</span>
            {popularLanguages.slice(0, 6).map((lang) => {
              const meta = getLanguageMetadata(lang);
              return (
                <button
                  key={lang}
                  type="button"
                  onClick={() => {
                    if (fromLang === lang) {
                      setFromLang(toLang);
                      setToLang(lang);
                    } else {
                      setToLang(lang);
                    }
                  }}
                  className={`px-2.5 py-1.5 rounded-full text-xs font-medium border transition-all cursor-pointer whitespace-nowrap shrink-0 ${toLang === lang
                    ? "bg-sky-500/20 border-sky-500/50 text-sky-300 font-semibold"
                    : "bg-slate-900/70 border-slate-800 text-slate-400 hover:text-white hover:border-slate-700"
                    }`}
                >
                  <span className="mr-1">{meta.flag}</span>
                  {meta.name}
                </button>
              );
            })}
          </div>
        </div>

        {/* TRANSLATOR WORKSPACE CARD */}
        <div className="bg-slate-900/75 border border-slate-800/90 rounded-2xl sm:rounded-3xl p-3 sm:p-5 lg:p-6 shadow-2xl backdrop-blur-2xl flex flex-col gap-3 sm:gap-4">
          {/* SINGLE-ROW LANGUAGE SELECTOR BAR (Works identically on Mobile & Desktop) */}
          <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-1.5 sm:gap-3 p-1.5 sm:p-2 rounded-2xl bg-slate-950/70 border border-slate-800/80">
            {/* SOURCE LANGUAGE BUTTON */}
            <button
              type="button"
              onClick={() => {
                setPickerSearch("");
                setActivePicker("from");
              }}
              className="flex items-center justify-between gap-1.5 sm:gap-2.5 px-2.5 sm:px-4 py-2.5 rounded-xl bg-slate-900/90 border border-slate-700/70 hover:border-sky-500/50 hover:bg-slate-800/80 text-white font-semibold text-xs sm:text-sm transition-all cursor-pointer shadow-sm group min-w-0"
            >
              <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
                <span className="text-base sm:text-lg shrink-0">{fromMeta.flag}</span>
                <span className="truncate">{fromLang}</span>
              </div>
              <ChevronDown className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-slate-400 group-hover:text-sky-400 transition-colors shrink-0" />
            </button>

            {/* SWAP BUTTON */}
            <button
              type="button"
              onClick={handleSwap}
              title="Swap languages"
              aria-label="Swap languages"
              className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-slate-800 hover:bg-gradient-to-r hover:from-sky-500 hover:to-blue-600 text-slate-300 hover:text-white border border-slate-700 hover:border-sky-400 flex items-center justify-center transition-all shadow-md active:scale-90 cursor-pointer group shrink-0"
            >
              <ArrowLeftRight className="w-4 h-4 transition-transform group-hover:rotate-180" />
            </button>

            {/* TARGET LANGUAGE BUTTON */}
            <button
              type="button"
              onClick={() => {
                setPickerSearch("");
                setActivePicker("to");
              }}
              className="flex items-center justify-between gap-1.5 sm:gap-2.5 px-2.5 sm:px-4 py-2.5 rounded-xl bg-slate-900/90 border border-slate-700/70 hover:border-sky-500/50 hover:bg-slate-800/80 text-sky-400 font-semibold text-xs sm:text-sm transition-all cursor-pointer shadow-sm group min-w-0"
            >
              <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
                <span className="text-base sm:text-lg shrink-0">{toMeta.flag}</span>
                <span className="truncate">{toLang}</span>
              </div>
              <ChevronDown className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-slate-400 group-hover:text-sky-400 transition-colors shrink-0" />
            </button>
          </div>

          {/* DUAL WORKSPACE: SOURCE & TARGET */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 sm:gap-4">
            {/* SOURCE TEXT PANEL */}
            <div className="flex flex-col rounded-2xl bg-slate-950/75 border border-slate-800 focus-within:border-sky-500/50 focus-within:ring-1 focus-within:ring-sky-500/20 transition-all p-3.5 sm:p-4 min-h-[170px] sm:min-h-[230px] lg:min-h-[280px] relative">
              <div className="flex items-center justify-between text-xs text-slate-500 pb-2 border-b border-slate-800/50 mb-2">
                <span className="font-semibold text-slate-400 flex items-center gap-1.5 truncate">
                  <span>{fromMeta.flag}</span>
                  <span>{fromLang}</span>
                </span>
                <div className="flex items-center gap-2 shrink-0">
                  {sourceText && (
                    <button
                      type="button"
                      onClick={() => setSourceText("")}
                      className="p-1.5 -m-1 rounded-lg hover:bg-slate-800 hover:text-rose-400 transition-colors cursor-pointer"
                      title="Clear text"
                      aria-label="Clear source text"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                  <span className="tabular-nums text-[11px]">
                    {sourceText.length}/{MAX_MESSAGE_LENGTH}
                  </span>
                </div>
              </div>

              {/* Textarea (16px text-base prevents iOS Safari zoom on focus) */}
              <textarea
                value={sourceText}
                onChange={(e) => setSourceText(e.target.value.slice(0, MAX_MESSAGE_LENGTH))}
                placeholder={`Type, paste, or tap Voice to speak in ${fromLang}...`}
                className="w-full flex-1 bg-transparent resize-none text-white placeholder-slate-500 focus:outline-none text-base leading-relaxed"
                rows={4}
              />

              {/* Source Toolbar */}
              <div className="flex items-center justify-between gap-2 pt-2.5 border-t border-slate-800/50 mt-2">
                <div className="flex items-center gap-2">
                  {/* Microphone / Speech Input */}
                  <button
                    type="button"
                    onClick={startRecording}
                    disabled={isTranscribing}
                    className={`flex items-center gap-1.5 px-3.5 py-2 min-h-[38px] rounded-xl text-xs font-bold transition-all cursor-pointer ${isRecording
                      ? "bg-rose-500 text-white animate-pulse shadow-lg shadow-rose-500/30"
                      : isTranscribing
                        ? "bg-slate-800 text-slate-400 cursor-not-allowed"
                        : "bg-slate-800/90 hover:bg-slate-800 text-slate-200 hover:text-sky-400 border border-slate-700/70"
                      }`}
                    title={isRecording ? "Stop recording" : "Voice input"}
                  >
                    {isRecording ? (
                      <>
                        <MicOff className="w-4 h-4" />
                        <span>Stop</span>
                      </>
                    ) : isTranscribing ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Transcribing...</span>
                      </>
                    ) : (
                      <>
                        <Mic className="w-4 h-4 text-sky-400" />
                        <span>Voice</span>
                      </>
                    )}
                  </button>

                  {/* Paste button */}
                  <button
                    type="button"
                    onClick={handlePaste}
                    className="px-3 py-2 min-h-[38px] rounded-xl bg-slate-800/60 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-700/50 text-xs font-medium transition-colors cursor-pointer"
                    title="Paste from clipboard"
                  >
                    Paste
                  </button>
                </div>

                <div className="flex items-center gap-1.5">
                  {/* Listen Source Audio */}
                  {sourceText && (
                    <button
                      type="button"
                      onClick={() => speakText(sourceText, fromLang, true)}
                      className={`p-2 min-w-[38px] min-h-[38px] flex items-center justify-center rounded-xl border text-xs transition-all cursor-pointer ${isPlayingSourceTTS
                        ? "bg-sky-500/20 text-sky-400 border-sky-500/40 animate-pulse"
                        : "bg-slate-800/60 hover:bg-slate-800 text-slate-300 hover:text-white border-slate-700/50"
                        }`}
                      title={isPlayingSourceTTS ? "Stop voice" : "Listen to source"}
                      aria-label={isPlayingSourceTTS ? "Stop source audio" : "Listen to source text"}
                    >
                      {isPlayingSourceTTS ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                    </button>
                  )}

                  {/* Copy Source */}
                  {sourceText && (
                    <button
                      type="button"
                      onClick={handleCopySource}
                      className="p-2 min-w-[38px] min-h-[38px] flex items-center justify-center rounded-xl bg-slate-800/60 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-700/50 text-xs transition-colors cursor-pointer"
                      title="Copy source text"
                      aria-label="Copy source text"
                    >
                      {copiedSource ? <Check className="w-4 h-4 text-sky-400" /> : <Copy className="w-4 h-4" />}
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* TARGET TRANSLATED PANEL */}
            <div className="flex flex-col rounded-2xl bg-gradient-to-b from-slate-900/95 to-slate-950/95 border border-slate-800 p-3.5 sm:p-4 min-h-[180px] sm:min-h-[230px] lg:min-h-[280px] relative shadow-inner">
              <div className="flex items-center justify-between text-xs text-slate-500 pb-2 border-b border-slate-800/50 mb-2">
                <span className="font-semibold text-sky-400 flex items-center gap-1.5 min-w-0">
                  <span>{toMeta.flag}</span>
                  <span className="truncate">{toLang}</span>
                  {isTranslating && (
                    <span className="inline-flex items-center gap-1 text-[11px] text-amber-400 font-normal ml-1 animate-pulse shrink-0">
                      <Loader2 className="w-3 h-3 animate-spin" />
                      Translating...
                    </span>
                  )}
                </span>
                <span className="text-slate-500 text-[11px] tabular-nums shrink-0">
                  {translatedText.length} chars
                </span>
              </div>

              {/* Target Text Result */}
              <div className="flex-1 w-full overflow-y-auto text-base leading-relaxed text-white min-h-[84px]">
                {translatedText ? (
                  <p className="whitespace-pre-wrap select-text selection:bg-sky-500/40 font-medium">
                    {translatedText}
                  </p>
                ) : isTranslating ? (
                  <div className="space-y-2.5 py-2 animate-pulse">
                    <div className="h-4 bg-slate-800 rounded-md w-3/4" />
                    <div className="h-4 bg-slate-800 rounded-md w-1/2" />
                    <div className="h-4 bg-slate-800 rounded-md w-5/6" />
                  </div>
                ) : (
                  <p className="text-slate-500 italic select-none text-sm sm:text-base">
                    Translation will appear here in real-time...
                  </p>
                )}
              </div>

              {/* Target Toolbar: Clean 2-Tier Mobile-Friendly Controls */}
              <div className="pt-2.5 border-t border-slate-800/50 mt-2 space-y-2.5">
                {/* Row 1: Primary Action Buttons */}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    {/* Listen Translation Audio */}
                    <button
                      type="button"
                      onClick={() => speakText(translatedText, toLang, false)}
                      disabled={!translatedText}
                      className={`flex items-center gap-1.5 px-3.5 py-2 min-h-[38px] rounded-xl text-xs font-bold border transition-all cursor-pointer ${isPlayingTTS
                        ? "bg-gradient-to-r from-sky-500 to-blue-600 text-white border-sky-400 animate-pulse"
                        : translatedText
                          ? "bg-slate-800 hover:bg-slate-700 text-white border-slate-700"
                          : "bg-slate-900 text-slate-600 border-slate-800 cursor-not-allowed"
                        }`}
                      title={isPlayingTTS ? "Stop voice" : "Listen with expressive AI voice"}
                    >
                      {isPlayingTTS ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4 text-sky-400" />}
                      <span>{isPlayingTTS ? "Stop" : "Listen"}</span>
                    </button>

                    {/* Copy Button */}
                    <button
                      type="button"
                      onClick={handleCopyTarget}
                      disabled={!translatedText}
                      className={`flex items-center gap-1.5 px-3.5 py-2 min-h-[38px] rounded-xl text-xs font-semibold border transition-all cursor-pointer ${copiedTarget
                        ? "bg-sky-500/20 border-sky-500 text-sky-400"
                        : translatedText
                          ? "bg-slate-800 hover:bg-slate-700 text-white border-slate-700"
                          : "bg-slate-900 text-slate-600 border-slate-800 cursor-not-allowed"
                        }`}
                      title="Copy translated text"
                    >
                      {copiedTarget ? (
                        <>
                          <Check className="w-4 h-4 text-sky-400" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-4 h-4" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  </div>

                  {/* Send to Chat */}
                  {translatedText && (
                    <Link
                      href={`/chat?insert=${encodeURIComponent(translatedText)}`}
                      className="flex items-center gap-1.5 px-3.5 py-2 min-h-[38px] rounded-xl bg-sky-500/15 hover:bg-sky-500/25 border border-sky-500/30 text-sky-400 text-xs font-semibold transition-all cursor-pointer"
                      title="Take this translation into Chat"
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      <span>Send to Chat</span>
                    </Link>
                  )}
                </div>

                {/* Row 2: Expressive Voice & Tone Controls (2-col grid on mobile, inline on sm+) */}
                <div className="grid grid-cols-2 sm:flex sm:items-center gap-2">
                  <select
                    value={selectedVoiceId}
                    onChange={(e) => setSelectedVoiceId(e.target.value)}
                    aria-label="Select AI voice"
                    title="Select expressive AI voice"
                    className="w-full sm:w-auto min-w-0 px-2.5 py-2 rounded-xl text-xs font-medium bg-slate-900/90 hover:bg-slate-800 text-slate-200 border border-slate-800 outline-none cursor-pointer truncate"
                  >
                    {WEB_ELEVENLABS_VOICES.map((voice) => (
                      <option key={voice.id} value={voice.id} className="bg-slate-900 text-white">
                        {voice.label}
                      </option>
                    ))}
                  </select>

                  <select
                    value={selectedTone}
                    onChange={(e) => setSelectedTone(e.target.value as SpeechTone)}
                    aria-label="Select voice emotion"
                    title="Select voice emotion / tone"
                    className="w-full sm:w-auto min-w-0 px-2.5 py-2 rounded-xl text-xs font-medium bg-slate-900/90 hover:bg-slate-800 text-slate-200 border border-slate-800 outline-none cursor-pointer truncate"
                  >
                    <option value="auto" className="bg-slate-900 text-white">Tone: Auto</option>
                    <option value="neutral" className="bg-slate-900 text-white">Tone: Warm</option>
                    <option value="happy" className="bg-slate-900 text-white">Tone: Joyful</option>
                    <option value="calm" className="bg-slate-900 text-white">Tone: Calm</option>
                    <option value="sad" className="bg-slate-900 text-white">Tone: Empathetic</option>
                    <option value="emergency" className="bg-slate-900 text-white">Tone: Urgent</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          {/* Action Row: Auto-translate & Primary Translate CTA */}
          <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-1">
            <div className="flex flex-wrap items-center justify-between sm:justify-start gap-3 px-1">
              <label className="flex items-center gap-2 text-xs text-slate-400 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={autoTranslate}
                  onChange={(e) => setAutoTranslate(e.target.checked)}
                  className="rounded border-slate-700 text-sky-500 focus:ring-sky-500/20"
                />
                <span>Auto-translate</span>
              </label>

              {user && (
                <span className="text-[11px] text-slate-500 flex items-center gap-1">
                  <Coins className="w-3 h-3 text-amber-400" />1 pt / translation
                </span>
              )}
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full sm:w-auto">
              {translationError && (
                <span className="text-xs text-rose-400 font-medium text-center sm:text-left sm:mr-2">
                  {translationError}
                </span>
              )}

              <button
                type="button"
                onClick={() => handleTranslate(undefined, true)}
                disabled={isTranslating || !sourceText.trim()}
                className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-3 sm:py-2.5 rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 text-white font-extrabold text-sm hover:from-sky-400 hover:to-blue-500 active:scale-[0.98] transition-all shadow-lg shadow-blue-500/25 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
              >
                {isTranslating ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin text-white" />
                    <span>Translating...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 text-white" />
                    <span>Translate Now</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* TRANSLATION HISTORY SECTION */}
        {showHistory && (
          <div className="bg-slate-900/70 border border-slate-800 rounded-2xl sm:rounded-3xl p-4 sm:p-5 shadow-xl backdrop-blur-xl animate-in fade-in slide-in-from-top-4 duration-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800/80 mb-3">
              <div className="flex items-center gap-2">
                <History className="w-4 h-4 text-sky-400" />
                <h3 className="font-bold text-sm text-white">Recent Translations</h3>
                <span className="text-xs text-slate-500">({history.length})</span>
              </div>
              {history.length > 0 && (
                <button
                  type="button"
                  onClick={clearHistory}
                  className="flex items-center gap-1 text-xs text-rose-400 hover:text-rose-300 transition-colors cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Clear All</span>
                </button>
              )}
            </div>

            {history.length === 0 ? (
              <p className="text-xs text-slate-500 py-6 text-center italic">No translation history yet.</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-[350px] overflow-y-auto pr-1">
                {history.map((item) => (
                  <div
                    key={item.id}
                    onClick={() => {
                      setFromLang(item.fromLang);
                      setToLang(item.toLang);
                      setSourceText(item.sourceText);
                      setTranslatedText(item.translatedText);
                      setShowHistory(false);
                    }}
                    className="p-3 rounded-2xl bg-slate-950/60 border border-slate-800 hover:border-sky-500/40 hover:bg-slate-900/80 transition-all cursor-pointer group flex flex-col justify-between gap-2"
                  >
                    <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500">
                      <div className="flex items-center gap-1 font-semibold text-slate-400 min-w-0 truncate">
                        <span>{getLanguageMetadata(item.fromLang).flag}</span>
                        <span className="truncate">{item.fromLang}</span>
                        <span>→</span>
                        <span>{getLanguageMetadata(item.toLang).flag}</span>
                        <span className="text-sky-400 truncate">{item.toLang}</span>
                      </div>
                      <span className="text-[10px] text-slate-600 shrink-0">
                        {new Date(item.timestamp).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </div>

                    <p className="text-xs text-slate-300 line-clamp-2">{item.sourceText}</p>
                    <p className="text-xs text-sky-300 font-medium line-clamp-2 bg-sky-500/5 p-1.5 rounded-lg border border-sky-500/10">
                      {item.translatedText}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>

      {/* LANGUAGE PICKER BOTTOM SHEET (Mobile) / MODAL (Desktop) */}
      {activePicker && (
        <div
          onClick={() => setActivePicker(null)}
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full sm:max-w-md bg-slate-900 border-t sm:border border-slate-800 rounded-t-3xl sm:rounded-3xl p-4 sm:p-5 shadow-2xl flex flex-col max-h-[88dvh] sm:max-h-[82vh] animate-in slide-in-from-bottom-4 sm:zoom-in-95 duration-200"
          >
            {/* Mobile drag handle */}
            <div className="w-10 h-1 rounded-full bg-slate-700 mx-auto mb-3 sm:hidden" aria-hidden="true" />

            {/* Header */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <Globe className="w-5 h-5 text-sky-400" />
                <h3 className="font-extrabold text-base text-white">
                  Select {activePicker === "from" ? "Source" : "Target"} Language
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActivePicker(null)}
                className="p-2 rounded-xl hover:bg-slate-800 text-slate-400 hover:text-white transition-colors cursor-pointer"
                aria-label="Close language picker"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Search Input (16px text-base prevents iOS auto-zoom) */}
            <div className="pt-3 pb-2">
              <div className="relative rounded-xl bg-slate-950 border border-slate-800 focus-within:border-sky-500/50">
                <Search className="w-4 h-4 text-slate-500 absolute left-3 top-3 pointer-events-none" />
                <input
                  type="text"
                  value={pickerSearch}
                  onChange={(e) => setPickerSearch(e.target.value)}
                  placeholder="Search language..."
                  className="w-full bg-transparent pl-9 pr-3 py-2.5 text-base sm:text-sm text-white placeholder-slate-500 focus:outline-none"
                />
              </div>
            </div>

            {/* Popular Languages horizontal strip */}
            <div className="py-2 flex items-center gap-1.5 overflow-x-auto border-b border-slate-800/60 mb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {popularLanguages.map((lang) => {
                const meta = getLanguageMetadata(lang);
                const isSelected = activePicker === "from" ? fromLang === lang : toLang === lang;
                return (
                  <button
                    key={lang}
                    type="button"
                    onClick={() => {
                      if (activePicker === "from") setFromLang(lang);
                      else setToLang(lang);
                      setActivePicker(null);
                    }}
                    className={`px-2.5 py-1.5 rounded-full text-xs font-medium border transition-all cursor-pointer whitespace-nowrap shrink-0 ${isSelected
                      ? "bg-gradient-to-r from-sky-500 to-blue-600 text-white font-bold border-sky-400 shadow-sm"
                      : "bg-slate-950/60 border-slate-800 text-slate-300 hover:border-slate-700"
                      }`}
                  >
                    <span className="mr-1">{meta.flag}</span>
                    {lang}
                  </button>
                );
              })}
            </div>

            {/* Language list */}
            <div className="flex-1 overflow-y-auto space-y-1 pr-1 pb-2">
              {filteredLanguages.map((lang) => {
                const meta = getLanguageMetadata(lang.value);
                const isSelected =
                  activePicker === "from" ? fromLang === lang.value : toLang === lang.value;

                return (
                  <button
                    key={lang.value}
                    type="button"
                    onClick={() => {
                      if (activePicker === "from") setFromLang(lang.value);
                      else setToLang(lang.value);
                      setActivePicker(null);
                    }}
                    className={`w-full flex items-center justify-between px-3 py-3 sm:py-2.5 rounded-xl text-sm font-medium transition-all cursor-pointer ${isSelected
                      ? "bg-sky-500/15 text-sky-400 border border-sky-500/30"
                      : "hover:bg-slate-800/60 text-slate-300 hover:text-white"
                      }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-xl">{meta.flag}</span>
                      <span>{lang.label}</span>
                    </div>
                    {isSelected && <Check className="w-4 h-4 text-sky-400" />}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
