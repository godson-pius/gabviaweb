"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronLeft,
  Download,
  Monitor,
  MoreVertical,
  PlusSquare,
  Share,
  Smartphone,
  X,
} from "lucide-react";
import { Sparkles } from "@/components/ui/GabviaSparkIcon";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

type PlatformTab = "ios" | "android" | "desktop";

interface WebAppNewsPopupProps {
  isDark: boolean;
}

const DISMISS_STORAGE_KEY = "gabvia_pwa_news_dismissed_at";
const DISMISS_TTL_MS = 1000 * 60 * 60 * 24 * 3; // 3 days

export function WebAppNewsPopup({ isDark }: WebAppNewsPopupProps) {
  const [showToast, setShowToast] = useState(false);
  const [showGuide, setShowGuide] = useState(false);
  const [isStandalone, setIsStandalone] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [platform, setPlatform] = useState<PlatformTab>("android");
  const [currentStep, setCurrentStep] = useState(0);
  const [installedSuccess, setInstalledSuccess] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;

    // 1. Skip entirely if already running inside the installed PWA
    const standalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone === true;
    if (standalone) {
      setIsStandalone(true);
      return;
    }

    // 2. Detect platform automatically
    const ua = window.navigator.userAgent;
    if (/iPad|iPhone|iPod/.test(ua) && !(window as unknown as { MSStream?: unknown }).MSStream) {
      setPlatform("ios");
    } else if (/Android/i.test(ua)) {
      setPlatform("android");
    } else {
      setPlatform("desktop");
    }

    // 3. Register service worker on landing page so native install prompt is ready
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }

    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    const handleAppInstalled = () => {
      setDeferredPrompt(null);
      setInstalledSuccess(true);
      setShowToast(false);
      setShowGuide(true);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstall);
    window.addEventListener("appinstalled", handleAppInstalled);

    // 4. Show the news popup smoothly after a short delay unless recently dismissed
    let timer: NodeJS.Timeout | null = null;
    try {
      const dismissedAt = localStorage.getItem(DISMISS_STORAGE_KEY);
      const recentlyDismissed =
        dismissedAt && Date.now() - Number(dismissedAt) < DISMISS_TTL_MS;
      if (!recentlyDismissed) {
        timer = setTimeout(() => setShowToast(true), 1600);
      }
    } catch {
      timer = setTimeout(() => setShowToast(true), 1600);
    }

    return () => {
      if (timer) clearTimeout(timer);
      window.removeEventListener("beforeinstallprompt", handleBeforeInstall);
      window.removeEventListener("appinstalled", handleAppInstalled);
    };
  }, []);

  const dismissToast = () => {
    setShowToast(false);
    try {
      localStorage.setItem(DISMISS_STORAGE_KEY, String(Date.now()));
    } catch {}
  };

  const openStepGuide = () => {
    setShowToast(false);
    setCurrentStep(0);
    setShowGuide(true);
  };

  const triggerNativeInstall = async () => {
    if (!deferredPrompt) return;
    try {
      await deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      if (choice.outcome === "accepted") {
        setDeferredPrompt(null);
        setInstalledSuccess(true);
      }
    } catch {
      // Keep user on manual step guide
    }
  };

  if (isStandalone) return null;

  const stepsByPlatform: Record<
    PlatformTab,
    { title: string; desc: string; tip?: string; icon: React.ReactNode; showNativeBtn?: boolean }[]
  > = {
    ios: [
      {
        title: "Open Gabvia in Safari",
        desc: "Make sure you are viewing gabvia.app inside Apple Safari on your iPhone or iPad.",
        tip: "If you opened this link from WhatsApp, Instagram, or Chrome, tap the Safari compass icon to open it in Safari first.",
        icon: <Smartphone className="w-5 h-5 text-sky-400" />,
      },
      {
        title: "Tap the Share button",
        desc: "Look at the bottom toolbar of Safari and tap the Share icon (a square with an upward arrow).",
        icon: <Share className="w-5 h-5 text-sky-400" />,
      },
      {
        title: "Tap 'Add to Home Screen'",
        desc: "Scroll down the Share menu, tap 'Add to Home Screen', then tap 'Add' in the top-right corner.",
        tip: "Gabvia will appear right on your Home Screen and launch full-screen like a native app!",
        icon: <PlusSquare className="w-5 h-5 text-emerald-400" />,
      },
    ],
    android: deferredPrompt
      ? [
          {
            title: "Tap 'Install Gabvia Now'",
            desc: "Your browser supports instant one-tap installation — no Play Store download required.",
            icon: <Download className="w-5 h-5 text-emerald-400" />,
            showNativeBtn: true,
          },
          {
            title: "Confirm 'Install' in the popup",
            desc: "When Chrome asks if you want to install Gabvia, tap 'Install' to add it to your phone.",
            icon: <CheckCircle2 className="w-5 h-5 text-sky-400" />,
          },
          {
            title: "Launch from your Home Screen",
            desc: "Open the Gabvia icon from your home screen or app drawer for full-screen Web Chat & Instant Translator!",
            icon: <Smartphone className="w-5 h-5 text-emerald-400" />,
          },
        ]
      : [
          {
            title: "Tap the Browser Menu (⋮)",
            desc: "In Google Chrome (or Samsung Internet / Edge), tap the three-dot menu icon in the top-right corner.",
            icon: <MoreVertical className="w-5 h-5 text-sky-400" />,
          },
          {
            title: "Tap 'Install app' or 'Add to Home screen'",
            desc: "Scroll through the menu and select 'Install app' (or 'Add to Home screen').",
            icon: <Download className="w-5 h-5 text-emerald-400" />,
          },
          {
            title: "Confirm & Launch Gabvia",
            desc: "Tap 'Install' to confirm. Gabvia will appear on your home screen with both Web Chat and Translator built in!",
            icon: <Smartphone className="w-5 h-5 text-emerald-400" />,
          },
        ],
    desktop: deferredPrompt
      ? [
          {
            title: "Click 'Install Gabvia Now'",
            desc: "Install Gabvia directly as a fast, standalone desktop app right from your browser.",
            icon: <Monitor className="w-5 h-5 text-emerald-400" />,
            showNativeBtn: true,
          },
          {
            title: "Confirm Installation",
            desc: "Click 'Install' in your browser's confirmation dialog.",
            icon: <CheckCircle2 className="w-5 h-5 text-sky-400" />,
          },
          {
            title: "Open Anytime from Your Dock or Start Menu",
            desc: "Gabvia now runs in its own clean window with instant access to Web Chat & Translator.",
            icon: <Sparkles className="w-5 h-5" />,
          },
        ]
      : [
          {
            title: "Click the Install Icon in the Address Bar",
            desc: "Look at the right edge of Chrome or Edge's address bar for the small Install icon (screen with a down arrow).",
            tip: "Or open the browser menu (⋮) → 'Cast, save, and share' → 'Install Gabvia'.",
            icon: <Monitor className="w-5 h-5 text-sky-400" />,
          },
          {
            title: "Click 'Install' in the dialog",
            desc: "Confirm installation so Gabvia gets its own app icon on your computer.",
            icon: <Download className="w-5 h-5 text-emerald-400" />,
          },
          {
            title: "Launch Gabvia Standalone",
            desc: "Open Gabvia from your Applications, Dock, or Start Menu anytime — no browser tabs needed!",
            icon: <Sparkles className="w-5 h-5" />,
          },
        ],
  };

  const steps = stepsByPlatform[platform];
  const stepData = steps[currentStep] || steps[0];
  const isLastStep = currentStep === steps.length - 1;

  return (
    <>
      {/* 1. Floating News Announcement Popup Card */}
      {showToast && !showGuide && (
        <aside
          aria-label="Install Gabvia Web App News"
          className="fixed bottom-4 inset-x-3 sm:inset-x-auto sm:bottom-6 sm:right-6 z-40 sm:w-[370px] animate-in fade-in slide-in-from-bottom-5 duration-300"
        >
          <div
            className={`relative overflow-hidden rounded-2xl border p-4 shadow-2xl backdrop-blur-xl transition-colors ${
              isDark
                ? "bg-zinc-950/95 border-sky-500/35 text-white shadow-black/70"
                : "bg-white/95 border-sky-200 text-zinc-950 shadow-sky-950/15"
            }`}
          >
            {/* Top accent line */}
            <div
              className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-blue-600 via-sky-400 to-cyan-400"
              aria-hidden="true"
            />

            <div className="flex items-start justify-between gap-3 pt-0.5">
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase tracking-wider bg-sky-500/15 text-sky-400 border border-sky-500/30">
                  <span className="w-1.5 h-1.5 rounded-full bg-sky-400 animate-ping" />
                  News · Web App
                </span>
              </div>
              <button
                type="button"
                onClick={dismissToast}
                aria-label="Dismiss announcement"
                className={`p-1 rounded-lg transition-colors cursor-pointer ${
                  isDark
                    ? "text-zinc-400 hover:text-white hover:bg-zinc-800"
                    : "text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100"
                }`}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-start gap-3 mt-3">
              <div
                className={`w-11 h-11 rounded-2xl border p-1.5 flex items-center justify-center shrink-0 shadow-sm ${
                  isDark ? "bg-zinc-900 border-zinc-800" : "bg-sky-50 border-sky-200"
                }`}
              >
                <Image src="/logo.png" alt="Gabvia" width={32} height={32} className="object-contain" />
              </div>

              <div className="min-w-0 space-y-1">
                <h3 className="text-sm font-extrabold tracking-tight leading-snug">
                  Download Gabvia straight to your phone via Web!
                </h3>
                <p className={`text-xs leading-relaxed ${isDark ? "text-zinc-400" : "text-zinc-600"}`}>
                  No app store needed. Install Gabvia on iPhone, Android, or Desktop for instant full-screen Chat &amp; Translator.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 mt-4">
              <button
                type="button"
                onClick={openStepGuide}
                className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 via-sky-500 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-white text-xs font-bold shadow-md shadow-sky-500/25 active:scale-[0.98] transition-all cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>{deferredPrompt ? "Install Now (Guide)" : "Show Me How →"}</span>
              </button>
              <button
                type="button"
                onClick={dismissToast}
                className={`px-3 py-2.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                  isDark
                    ? "border-zinc-800 bg-zinc-900 text-zinc-400 hover:text-white"
                    : "border-zinc-200 bg-zinc-100 text-zinc-600 hover:text-zinc-950"
                }`}
              >
                Later
              </button>
            </div>
          </div>
        </aside>
      )}

      {/* 2. Interactive Step-by-Step Guided Installer Modal */}
      {showGuide && (
        <div
          onClick={() => setShowGuide(false)}
          className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center sm:p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`relative w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl border overflow-hidden shadow-2xl animate-in slide-in-from-bottom-5 sm:zoom-in-95 duration-200 ${
              isDark
                ? "bg-zinc-950 border-zinc-800 text-zinc-100"
                : "bg-white border-zinc-200 text-zinc-950"
            }`}
          >
            {/* Top gradient bar */}
            <div className="h-1.5 w-full bg-gradient-to-r from-blue-600 via-sky-400 to-cyan-400" />

            <div className="p-5 sm:p-6 space-y-5">
              {/* Mobile drag handle */}
              <div className="w-10 h-1 rounded-full bg-zinc-700/60 mx-auto -mt-1 sm:hidden" aria-hidden="true" />

              {/* Header */}
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div
                    className={`w-11 h-11 rounded-2xl border p-1.5 flex items-center justify-center shrink-0 ${
                      isDark ? "bg-zinc-900 border-zinc-800" : "bg-sky-50 border-sky-200"
                    }`}
                  >
                    <Image src="/logo.png" alt="Gabvia" width={32} height={32} className="object-contain" />
                  </div>
                  <div>
                    <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-sky-400 block">
                      Step-by-Step Web Install
                    </span>
                    <h2 className="text-lg font-extrabold tracking-tight leading-tight">
                      Install Gabvia on Your Device
                    </h2>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowGuide(false)}
                  aria-label="Close install guide"
                  className={`p-1.5 rounded-xl transition-colors cursor-pointer ${
                    isDark ? "hover:bg-zinc-800 text-zinc-400 hover:text-white" : "hover:bg-zinc-100 text-zinc-500"
                  }`}
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {installedSuccess ? (
                /* Celebratory Installed State */
                <div className="py-4 text-center space-y-4">
                  <div className="w-16 h-16 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-9 h-9" />
                  </div>
                  <div className="space-y-1">
                    <h3 className="text-xl font-extrabold">Gabvia is Installed!</h3>
                    <p className={`text-sm ${isDark ? "text-zinc-400" : "text-zinc-600"}`}>
                      You can now launch Gabvia directly from your home screen for full-screen Web Chat &amp; Instant Translator.
                    </p>
                  </div>
                  <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
                    <Link
                      href="/chat"
                      onClick={() => setShowGuide(false)}
                      className="flex-1 inline-flex items-center justify-center gap-2 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-sky-500 text-white font-bold text-sm shadow-lg shadow-sky-500/20"
                    >
                      <span>Open Web Chat</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                    <Link
                      href="/translator"
                      onClick={() => setShowGuide(false)}
                      className={`flex-1 inline-flex items-center justify-center gap-2 py-3 rounded-xl border font-semibold text-sm ${
                        isDark
                          ? "border-zinc-800 bg-zinc-900 text-zinc-200 hover:bg-zinc-800"
                          : "border-zinc-200 bg-zinc-100 text-zinc-800 hover:bg-zinc-200"
                      }`}
                    >
                      <span>Open Translator</span>
                    </Link>
                  </div>
                </div>
              ) : (
                <>
                  {/* Device Switcher Tabs */}
                  <div
                    className={`grid grid-cols-3 gap-1 p-1 rounded-xl border text-xs font-semibold ${
                      isDark ? "bg-zinc-900/90 border-zinc-800" : "bg-zinc-100 border-zinc-200"
                    }`}
                  >
                    {(
                      [
                        { id: "ios", label: "iPhone / iOS" },
                        { id: "android", label: "Android" },
                        { id: "desktop", label: "Desktop" },
                      ] as const
                    ).map((tab) => (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => {
                          setPlatform(tab.id);
                          setCurrentStep(0);
                        }}
                        className={`py-2 rounded-lg transition-all cursor-pointer ${
                          platform === tab.id
                            ? isDark
                              ? "bg-zinc-800 text-white shadow-sm"
                              : "bg-white text-zinc-950 shadow-sm"
                            : isDark
                            ? "text-zinc-400 hover:text-zinc-200"
                            : "text-zinc-600 hover:text-zinc-900"
                        }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>

                  {/* Step Progress Bar */}
                  <div className="flex items-center gap-2">
                    {steps.map((_, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setCurrentStep(idx)}
                        aria-label={`Go to step ${idx + 1}`}
                        className={`h-1.5 flex-1 rounded-full transition-all cursor-pointer ${
                          idx <= currentStep
                            ? "bg-gradient-to-r from-blue-500 to-cyan-400"
                            : isDark
                            ? "bg-zinc-800"
                            : "bg-zinc-200"
                        }`}
                      />
                    ))}
                  </div>

                  {/* Active Step Card */}
                  <div
                    className={`p-4 sm:p-5 rounded-2xl border space-y-3 ${
                      isDark
                        ? "border-zinc-800 bg-zinc-900/70"
                        : "border-zinc-200 bg-zinc-50"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-sky-400">
                        Step {currentStep + 1} of {steps.length}
                      </span>
                      <div
                        className={`w-9 h-9 rounded-xl border flex items-center justify-center ${
                          isDark ? "bg-zinc-950 border-zinc-800" : "bg-white border-zinc-200"
                        }`}
                      >
                        {stepData.icon}
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <h3 className="text-base font-extrabold tracking-tight">{stepData.title}</h3>
                      <p className={`text-xs sm:text-sm leading-relaxed ${isDark ? "text-zinc-300" : "text-zinc-700"}`}>
                        {stepData.desc}
                      </p>
                    </div>

                    {stepData.tip && (
                      <div
                        className={`p-3 rounded-xl text-xs leading-relaxed border ${
                          isDark
                            ? "bg-sky-950/30 border-sky-500/20 text-sky-200/90"
                            : "bg-sky-50 border-sky-200 text-sky-900"
                        }`}
                      >
                        <strong>Tip:</strong> {stepData.tip}
                      </div>
                    )}

                    {/* Direct One-Tap Install Button when native prompt is available */}
                    {stepData.showNativeBtn && deferredPrompt && (
                      <button
                        type="button"
                        onClick={triggerNativeInstall}
                        className="w-full mt-1 inline-flex items-center justify-center gap-2 py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-white font-bold text-sm shadow-lg shadow-emerald-500/25 active:scale-[0.98] transition-all cursor-pointer"
                      >
                        <Download className="w-4 h-4" />
                        <span>Install Gabvia Now</span>
                      </button>
                    )}
                  </div>

                  {/* Step Navigation Footer */}
                  <div className="flex items-center justify-between gap-2.5 pt-1">
                    <button
                      type="button"
                      onClick={() => setCurrentStep((prev) => Math.max(0, prev - 1))}
                      disabled={currentStep === 0}
                      className={`inline-flex items-center gap-1 px-3.5 py-2.5 rounded-xl border text-xs font-semibold transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                        isDark
                          ? "border-zinc-800 bg-zinc-900 text-zinc-300 hover:bg-zinc-800"
                          : "border-zinc-200 bg-zinc-100 text-zinc-700 hover:bg-zinc-200"
                      }`}
                    >
                      <ChevronLeft className="w-4 h-4" />
                      <span>Back</span>
                    </button>

                    {!isLastStep ? (
                      <button
                        type="button"
                        onClick={() => setCurrentStep((prev) => Math.min(steps.length - 1, prev + 1))}
                        className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-sky-500 hover:from-blue-500 hover:to-sky-400 text-white text-xs sm:text-sm font-bold shadow-md shadow-sky-500/25 active:scale-[0.98] transition-all cursor-pointer"
                      >
                        <span>Next Step</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setInstalledSuccess(true)}
                        className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-white text-xs sm:text-sm font-bold shadow-md shadow-emerald-500/25 active:scale-[0.98] transition-all cursor-pointer"
                      >
                        <Check className="w-4 h-4" />
                        <span>Done — I Installed It!</span>
                      </button>
                    )}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
