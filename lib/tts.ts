"use client";

import { getLanguageMetadata } from "./constants";

export type SpeechTone = "auto" | "neutral" | "happy" | "sad" | "angry" | "calm" | "emergency";
export type VoiceGender = "female" | "male";

export const WEB_ELEVENLABS_VOICES = [
  { id: "EXAVITQu4vr4xnSDxMaL", name: "Sarah", label: "Sarah · Warm Female", gender: "female" as VoiceGender },
  { id: "JBFqnCBsd6RMkjVDRZzb", name: "George", label: "George · Warm Male", gender: "male" as VoiceGender },
  { id: "pFZP5JQG7iQjIQuC4Bku", name: "Lily", label: "Lily · Expressive Female", gender: "female" as VoiceGender },
  { id: "onwK4e9ZLuTAKqWW03F9", name: "Daniel", label: "Daniel · Deep Male", gender: "male" as VoiceGender },
] as const;

export const DEFAULT_WEB_VOICE_ID = WEB_ELEVENLABS_VOICES[0].id;

export interface SpeakOptions {
  text: string;
  langName?: string;
  voiceId?: string;
  gender?: VoiceGender;
  tone?: SpeechTone;
  onStart?: () => void;
  onEnd?: () => void;
  onError?: () => void;
}

// In-memory cache of synthesized audio Blob URLs so replays are instant and free
const MAX_CACHE_ENTRIES = 40;
const audioCache = new Map<string, string>();

let activeAudio: HTMLAudioElement | null = null;
let activeAbortController: AbortController | null = null;

function buildCacheKey(text: string, voiceId: string, tone: SpeechTone): string {
  return `${voiceId}|${tone}|${text.trim()}`;
}

function putInCache(key: string, blobUrl: string) {
  if (audioCache.size >= MAX_CACHE_ENTRIES) {
    const oldestKey = audioCache.keys().next().value;
    if (oldestKey) {
      const oldUrl = audioCache.get(oldestKey);
      if (oldUrl) URL.revokeObjectURL(oldUrl);
      audioCache.delete(oldestKey);
    }
  }
  audioCache.set(key, blobUrl);
}

/**
 * Stops any currently playing ElevenLabs audio or browser speechSynthesis utterance.
 */
export function stopSpeaking() {
  if (activeAbortController) {
    activeAbortController.abort();
    activeAbortController = null;
  }
  if (activeAudio) {
    activeAudio.pause();
    activeAudio.currentTime = 0;
    activeAudio.onended = null;
    activeAudio.onerror = null;
    activeAudio = null;
  }
  if (typeof window !== "undefined" && "speechSynthesis" in window && window.speechSynthesis.speaking) {
    window.speechSynthesis.cancel();
  }
}

/**
 * Selects the most natural-sounding browser voice available as a last-resort fallback.
 */
function pickBestBrowserVoice(
  voices: SpeechSynthesisVoice[],
  speechCode: string,
  langCode: string,
  langName?: string
): SpeechSynthesisVoice | undefined {
  const candidates = voices.filter(
    (v) =>
      v.lang.toLowerCase() === speechCode.toLowerCase() ||
      v.lang.toLowerCase().startsWith(langCode.toLowerCase()) ||
      (langName && v.name.toLowerCase().includes(langName.toLowerCase()))
  );
  if (candidates.length === 0) return undefined;

  // Prefer neural / natural / enhanced / Google / Apple premium voices over basic robotic ones
  const preferredKeywords = ["natural", "neural", "enhanced", "premium", "google", "samantha", "daniel", "siri"];
  const ranked = candidates.find((v) =>
    preferredKeywords.some((kw) => v.name.toLowerCase().includes(kw))
  );
  return ranked || candidates[0];
}

function speakWithBrowserFallback(options: SpeakOptions) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) {
    options.onError?.();
    return;
  }

  const meta = options.langName ? getLanguageMetadata(options.langName) : null;
  const speechCode = meta?.speechCode || "en-US";
  const langCode = meta?.code || "en";

  const utterance = new SpeechSynthesisUtterance(options.text);
  utterance.lang = speechCode;
  utterance.rate = 0.98;
  utterance.pitch = 1.02;

  const voices = window.speechSynthesis.getVoices();
  const matched = pickBestBrowserVoice(voices, speechCode, langCode, options.langName);
  if (matched) {
    utterance.voice = matched;
  }

  utterance.onstart = () => options.onStart?.();
  utterance.onend = () => options.onEnd?.();
  utterance.onerror = () => options.onError?.();

  window.speechSynthesis.speak(utterance);
}

/**
 * Synthesizes and plays expressive speech via /api/tts (ElevenLabs) with
 * in-memory caching and automatic browser fallback if ElevenLabs is unavailable.
 */
export async function speakWithElevenLabs(options: SpeakOptions): Promise<void> {
  const trimmed = options.text?.trim();
  if (!trimmed) return;

  stopSpeaking();

  const voiceId = options.voiceId || DEFAULT_WEB_VOICE_ID;
  const tone: SpeechTone = options.tone || "auto";
  const cacheKey = buildCacheKey(trimmed, voiceId, tone);

  const playBlobUrl = (url: string) => {
    const audio = new Audio(url);
    activeAudio = audio;

    audio.onplay = () => options.onStart?.();
    audio.onended = () => {
      if (activeAudio === audio) activeAudio = null;
      options.onEnd?.();
    };
    audio.onerror = () => {
      if (activeAudio === audio) activeAudio = null;
      speakWithBrowserFallback(options);
    };

    audio.play().catch(() => {
      if (activeAudio === audio) activeAudio = null;
      speakWithBrowserFallback(options);
    });
  };

  // 1. Instant playback from in-memory cache
  const cachedUrl = audioCache.get(cacheKey);
  if (cachedUrl) {
    playBlobUrl(cachedUrl);
    return;
  }

  // 2. Request expressive MP3 from server-side /api/tts (ElevenLabs)
  const controller = new AbortController();
  activeAbortController = controller;

  try {
    options.onStart?.();

    const response = await fetch("/api/tts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        text: trimmed,
        voiceId,
        gender: options.gender,
        tone,
      }),
      signal: controller.signal,
    });

    if (controller.signal.aborted) return;

    if (!response.ok) {
      throw new Error(`TTS API returned ${response.status}`);
    }

    const blob = await response.blob();
    if (!blob || blob.size < 200) {
      throw new Error("Empty audio response");
    }

    const blobUrl = URL.createObjectURL(blob);
    putInCache(cacheKey, blobUrl);

    if (activeAbortController === controller) {
      activeAbortController = null;
    }

    playBlobUrl(blobUrl);
  } catch (err: any) {
    if (err?.name === "AbortError") {
      options.onEnd?.();
      return;
    }
    console.warn("[Web TTS] ElevenLabs unavailable, falling back to browser speech:", err);
    speakWithBrowserFallback(options);
  }
}
