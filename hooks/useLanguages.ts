"use client";

import { useEffect, useState } from "react";
import { collection, onSnapshot } from "firebase/firestore";
import { db } from "@/lib/firebase";
import {
  LANGUAGES,
  LANGUAGE_METADATA,
  POPULAR_LANGUAGES,
  LanguageInfo,
  getLanguageMetadata,
  registerDynamicLanguageMetadata,
} from "@/lib/constants";

export interface DynamicLanguageOption {
  label: string;
  value: string;
}

interface LanguagesSnapshotState {
  languages: DynamicLanguageOption[];
  popularLanguages: string[];
  loaded: boolean;
}

const DEFAULT_STATE: LanguagesSnapshotState = {
  languages: LANGUAGES.map((l) => ({ label: l.label, value: l.value })),
  popularLanguages: [...POPULAR_LANGUAGES],
  loaded: false,
};

let currentState: LanguagesSnapshotState = DEFAULT_STATE;
const listeners = new Set<(state: LanguagesSnapshotState) => void>();
let firestoreUnsubscribe: (() => void) | null = null;
let initialized = false;

function notifyListeners(next: LanguagesSnapshotState) {
  currentState = next;
  listeners.forEach((fn) => fn(next));
}

function ensureSubscription() {
  if (initialized || typeof window === "undefined") return;
  initialized = true;

  try {
    firestoreUnsubscribe = onSnapshot(
      collection(db, "app_languages"),
      (snapshot) => {
        const mergedMap = new Map<string, DynamicLanguageOption>();
        const popularSet = new Set<string>(POPULAR_LANGUAGES);
        const dynamicMeta: Record<string, LanguageInfo> = {};

        for (const lang of LANGUAGES) {
          mergedMap.set(lang.value.toLowerCase(), { label: lang.label, value: lang.value });
        }

        snapshot.forEach((docSnap) => {
          const data = docSnap.data();
          const value = typeof data.value === "string" ? data.value.trim() : "";
          const label = typeof data.label === "string" ? data.label.trim() : "";
          if (!value || !label) return;

          const key = value.toLowerCase();
          const enabled = data.enabled !== false;

          if (!enabled) {
            mergedMap.delete(key);
            popularSet.delete(value);
            return;
          }

          mergedMap.set(key, { label, value });

          const fallbackMeta = LANGUAGE_METADATA[value];
          dynamicMeta[value] = {
            name: value,
            code: typeof data.code === "string" && data.code.trim() ? data.code.trim() : fallbackMeta?.code || "en",
            flag: typeof data.flag === "string" && data.flag.trim() ? data.flag.trim() : fallbackMeta?.flag || "🌐",
            speechCode:
              typeof data.speechCode === "string" && data.speechCode.trim()
                ? data.speechCode.trim()
                : fallbackMeta?.speechCode || "en-US",
            rtl: typeof data.rtl === "boolean" ? data.rtl : fallbackMeta?.rtl,
          };

          if (data.popular === true) {
            popularSet.add(value);
          } else if (data.popular === false) {
            popularSet.delete(value);
          }
        });

        registerDynamicLanguageMetadata(dynamicMeta);

        const sortedLanguages = Array.from(mergedMap.values()).sort((a, b) =>
          a.label.localeCompare(b.label)
        );
        const activeValues = new Set(sortedLanguages.map((l) => l.value));
        const popularLanguages = Array.from(popularSet).filter((v) => activeValues.has(v));

        notifyListeners({
          languages: sortedLanguages,
          popularLanguages,
          loaded: true,
        });
      },
      (err) => {
        console.warn("[useLanguages] Firestore listener fallback to built-in list:", err);
        notifyListeners({ ...currentState, loaded: true });
      }
    );
  } catch (err) {
    console.warn("[useLanguages] Failed to initialize Firestore listener:", err);
  }
}

export function useLanguages() {
  const [state, setState] = useState<LanguagesSnapshotState>(currentState);

  useEffect(() => {
    ensureSubscription();
    setState(currentState);
    listeners.add(setState);
    return () => {
      listeners.delete(setState);
      if (listeners.size === 0 && firestoreUnsubscribe) {
        firestoreUnsubscribe();
        firestoreUnsubscribe = null;
        initialized = false;
      }
    };
  }, []);

  return {
    languages: state.languages,
    popularLanguages: state.popularLanguages,
    loaded: state.loaded,
    getLanguageMetadata,
  };
}
