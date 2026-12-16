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
  ExternalLink,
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
type PopupMode = "hidden" | "hero" | "minimized";

interface WebAppNewsPopupProps {
  isDark: boolean;
}

const DISMISS_STORAGE_KEY = "gabvia_pwa_news_dismissed_at";
const DISMISS_TTL_MS = 1000 * 60 * 60 * 24 * 3; // 3 days
const PLAY_STORE_URL =
  "https://play.google.com/store/apps/details?id=app.gabvia&pcampaignid=web_share";

export function WebAppNewsPopup({ isDark }: WebAppNewsPopupProps) {
  const [popupMode, setPopupMode] = useState<PopupMode>("hidden");
  const [isCollapsing, setIsCollapsing] = useState(false);
  const [justMinimized, setJustMinimized] = useState(false);
  const [showGuide, setShowGuide] = useState(false);
  const [isStandalone, setIsStandalone] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [platform, setPlatform] = useState<PlatformTab>("android");
  const [androidContinuePwa, setAndroidContinuePwa] = useState(false);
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
      setPopupMode("hidden");
      setShowGuide(true);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstall);
    window.addEventListener("appinstalled", handleAppInstalled);

    // 4. Show bold centered hero modal unless recently dismissed (then show compact left pill)
    let timer: NodeJS.Timeout | null = null;
    try {
      const dismissedAt = localStorage.getItem(DISMISS_STORAGE_KEY);
      const recentlyDismissed =
        dismissedAt && Date.now() - Number(dismissedAt) < DISMISS_TTL_MS;
      if (!recentlyDismissed) {
        timer = setTimeout(() => setPopupMode("hero"), 1400);
      } else {
        setPopupMode("minimized");
      }
    } catch {
      timer = setTimeout(() => setPopupMode("hero"), 1400);
    }

    return () => {
      if (timer) clearTimeout(timer);
      window.removeEventListener("beforeinstallprompt", handleBeforeInstall);
      window.removeEventListener("appinstalled", handleAppInstalled);
    };
  }, []);

  const collapseToLeft = () => {
    if (isCollapsing) return;
    setIsCollapsing(true);
    try {
      localStorage.setItem(DISMISS_STORAGE_KEY, String(Date.now()));
    } catch {}
    window.setTimeout(() => {
      setIsCollapsing(false);
      setShowGuide(false);
      setPopupMode("minimized");
      setJustMinimized(true);
      window.setTimeout(() => setJustMinimized(false), 1100);
    }, 300);
  };

  const hideCompletely = () => {
    setPopupMode("hidden");
    try {
      localStorage.setItem(DISMISS_STORAGE_KEY, String(Date.now()));
    } catch {}
  };

  const openStepGuide = () => {
    setPopupMode("minimized");
    setCurrentStep(0);
    setAndroidContinuePwa(false);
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
      <style>{`
        @keyframes gabviaMorphToLeft {
          0% {
            transform: translate3d(0, 0, 0) scale(1);
            border-radius: 24px;
            opacity: 1;
          }
          80% {
            opacity: 0.88;
          }
          100% {
            transform: translate3d(-40vw, 40vh, 0) scale(0.16);
            border-radius: 9999px;
            opacity: 0;
          }
        }
        @keyframes gabviaPillLand {
          0% {
            transform: scale(0.82);
            opacity: 0.4;
          }
          65% {
            transform: scale(1.05);
            opacity: 1;
          }
          100% {
            transform: scale(1);
            opacity: 1;
          }
        }
      `}</style>

      {/* 1A. Bold Centered Hero News Modal (blurs everything behind it, morphs to bottom-left on close) */}
      {popupMode === "hero" && !showGuide && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Install Gabvia Web App News"
          onClick={collapseToLeft}
          className={`fixed inset-0 z-[95] flex items-center justify-center p-4 sm:p-6 transition-all duration-400 ease-out ${
            isCollapsing
              ? "bg-black/0 backdrop-blur-none pointer-events-none"
              : "bg-black/70 backdrop-blur-md"
          }`}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={
              isCollapsing
                ? {
                    animation: "gabviaMorphToLeft 330ms cubic-bezier(0.4, 0, 0.2, 1) forwards",
                  }
                : undefined
            }
            className={`relative w-full max-w-md overflow-hidden rounded-3xl border shadow-2xl will-change-transform ${
              isDark
                ? "bg-zinc-950 border-sky-500/35 text-white shadow-black/80"
                : "bg-white border-sky-200 text-zinc-950 shadow-sky-950/20"
            }`}
          >
            {/* Top accent gradient bar */}
            <div
              className="h-1.5 w-full bg-gradient-to-r from-blue-600 via-sky-400 to-cyan-400"
              aria-hidden="true"
            />

            {/* Close / Collapse to left button */}
            <button
              type="button"
              onClick={collapseToLeft}
              aria-label="Close and minimize to bottom-left"
              className={`absolute top-4 right-4 p-2 rounded-full border transition-colors cursor-pointer ${
                isDark
                  ? "border-zinc-800 bg-zinc-900/90 text-zinc-400 hover:text-white hover:bg-zinc-800"
                  : "border-zinc-200 bg-zinc-100 text-zinc-600 hover:text-zinc-950 hover:bg-zinc-200"
              }`}
            >
              <X className="w-4 h-4" />
            </button>

            <div className="p-6 sm:p-7 space-y-5">
              {/* Top badge + Logo */}
              <div className="flex flex-col items-center text-center space-y-3 pt-1">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-mono font-bold uppercase tracking-wider bg-blue-500/15 text-sky-400 border border-sky-500/30">
                  <span className="w-2 h-2 rounded-full bg-sky-400 animate-ping" />
                  News · Gabvia Web App
                </span>

                <div
                  className={`w-16 h-16 rounded-3xl border p-2.5 flex items-center justify-center shadow-lg ${
                    isDark ? "bg-zinc-900 border-zinc-800" : "bg-sky-50 border-sky-200"
                  }`}
                >
                  <Image src="/logo.png" alt="Gabvia" width={44} height={44} className="object-contain" />
                </div>

                <div className="space-y-1.5">
                  <h2 className="text-xl sm:text-2xl font-black tracking-tight leading-tight">
                    Download Gabvia straight to your phone via Web!
                  </h2>
                  <p className={`text-xs sm:text-sm leading-relaxed max-w-sm mx-auto ${isDark ? "text-zinc-400" : "text-zinc-600"}`}>
                    Install Gabvia on iPhone, Android, or Desktop in seconds for full-screen Web Chat &amp; Instant Translator — right from your home screen.
                  </p>
                </div>
              </div>

              {/* Compact Feature Pills */}
              <div className="grid grid-cols-3 gap-2 text-center">
                {[
                  { label: "Full-Screen", sub: "Native feel" },
                  { label: "Chat & Voice", sub: "120+ languages" },
                  { label: "Instant", sub: "1-tap install" },
                ].map((feat) => (
                  <div
                    key={feat.label}
                    className={`rounded-2xl border px-2.5 py-2.5 ${
                      isDark ? "bg-zinc-900/70 border-zinc-800" : "bg-zinc-50 border-zinc-200"
                    }`}
                  >
                    <div className="text-xs font-bold leading-tight">{feat.label}</div>
                    <div className={`text-[10.5px] mt-0.5 ${isDark ? "text-zinc-400" : "text-zinc-500"}`}>{feat.sub}</div>
                  </div>
                ))}
              </div>

              {/* Primary + Secondary CTAs */}
              <div className="space-y-2.5 pt-1">
                <button
                  type="button"
                  onClick={openStepGuide}
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-2xl bg-gradient-to-r from-blue-600 via-sky-500 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-white text-sm font-extrabold shadow-lg shadow-blue-600/30 active:scale-[0.98] transition-all cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>{deferredPrompt ? "Install Gabvia Now" : "Get the App — Show Me How →"}</span>
                </button>
                <button
                  type="button"
                  onClick={collapseToLeft}
                  className={`w-full py-2.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                    isDark
                      ? "text-zinc-400 hover:text-zinc-200"
                      : "text-zinc-500 hover:text-zinc-900"
                  }`}
                >
                  Maybe later (minimize to corner)
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 1B. Collapsed Small Floating Popup on the Bottom-Left */}
      {popupMode === "minimized" && !showGuide && (
        <aside
          aria-label="Install Gabvia Web App shortcut"
          style={
            justMinimized
              ? { animation: "gabviaPillLand 240ms cubic-bezier(0.22, 1, 0.36, 1) forwards" }
              : undefined
          }
          className="fixed bottom-4 left-4 sm:bottom-6 sm:left-6 z-40"
        >
          <div
            className={`relative flex items-center gap-2.5 pl-2.5 pr-2 py-2 rounded-full border shadow-xl backdrop-blur-xl transition-all duration-300 ${
              justMinimized ? "ring-4 ring-blue-500/40 scale-105" : "scale-100"
            } ${
              isDark
                ? "bg-zinc-950/95 border-sky-500/35 text-white shadow-black/60"
                : "bg-white/95 border-sky-200 text-zinc-950 shadow-sky-950/15"
            }`}
          >
            <button
              type="button"
              onClick={openStepGuide}
              className="flex items-center gap-2.5 text-left cursor-pointer group"
            >
              <div
                className={`relative w-8 h-8 rounded-full border p-1 flex items-center justify-center shrink-0 ${
                  isDark ? "bg-zinc-900 border-zinc-800" : "bg-sky-50 border-sky-200"
                }`}
              >
                <Image src="/logo.png" alt="Gabvia" width={22} height={22} className="object-contain" />
                <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-blue-500 ring-2 ring-zinc-950" />
              </div>
              <div className="pr-1">
                <span className="block text-xs font-extrabold leading-tight group-hover:text-sky-400 transition-colors">
                  Get Web App
                </span>
                <span className={`block text-[10px] leading-tight ${isDark ? "text-zinc-400" : "text-zinc-500"}`}>
                  Install Gabvia
                </span>
              </div>
            </button>
            <button
              type="button"
              onClick={hideCompletely}
              aria-label="Hide Web App shortcut"
              className={`p-1.5 rounded-full transition-colors cursor-pointer ${
                isDark
                  ? "text-zinc-500 hover:text-white hover:bg-zinc-800"
                  : "text-zinc-400 hover:text-zinc-900 hover:bg-zinc-100"
              }`}
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </aside>
      )}

      {/* 2. Interactive Step-by-Step Guided Installer Modal */}
      {showGuide && (
        <div
          onClick={collapseToLeft}
          className={`fixed inset-0 z-[100] flex items-end sm:items-center justify-center sm:p-4 transition-all duration-400 ease-out ${
            isCollapsing
              ? "bg-black/0 backdrop-blur-none pointer-events-none"
              : "bg-black/80 backdrop-blur-md"
          }`}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={
              isCollapsing
                ? {
                    animation: "gabviaMorphToLeft 330ms cubic-bezier(0.4, 0, 0.2, 1) forwards",
                  }
                : undefined
            }
            className={`relative w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl border overflow-hidden shadow-2xl will-change-transform ${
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
                  onClick={collapseToLeft}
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
                          if (tab.id === "android") setAndroidContinuePwa(false);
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

                  {platform === "android" && !androidContinuePwa ? (
                    <div
                      className={`p-4 sm:p-5 rounded-2xl border space-y-4 ${
                        isDark
                          ? "border-blue-500/30 bg-blue-950/20"
                          : "border-blue-200 bg-blue-50/70"
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <div className="w-10 h-10 rounded-xl bg-blue-500/15 border border-blue-500/30 text-blue-400 flex items-center justify-center shrink-0">
                          <Smartphone className="w-5 h-5" />
                        </div>
                        <div className="space-y-1">
                          <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-blue-400 block">
                            Recommended for Android
                          </span>
                          <h3 className="text-base font-extrabold tracking-tight">
                            Get Gabvia on Google Play
                          </h3>
                          <p className={`text-xs sm:text-sm leading-relaxed ${isDark ? "text-zinc-300" : "text-zinc-700"}`}>
                            The native Android app gives you faster performance, reliable push notifications, and smoother voice calls.
                          </p>
                        </div>
                      </div>

                      <div className="space-y-2.5">
                        <a
                          href={PLAY_STORE_URL}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() => setShowGuide(false)}
                          className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-blue-600 to-sky-500 hover:from-blue-500 hover:to-sky-400 text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-lg shadow-blue-500/25 transition-all"
                        >
                          <span>Get it on Google Play</span>
                          <ExternalLink className="w-4 h-4" />
                        </a>

                        <button
                          type="button"
                          onClick={() => {
                            setAndroidContinuePwa(true);
                            setCurrentStep(0);
                          }}
                          className={`w-full py-2.5 px-4 rounded-xl border text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                            isDark
                              ? "border-zinc-800 bg-zinc-900 text-zinc-300 hover:bg-zinc-800 hover:text-white"
                              : "border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-100 hover:text-zinc-950"
                          }`}
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>Continue installing Web App (PWA) anyway</span>
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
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
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
