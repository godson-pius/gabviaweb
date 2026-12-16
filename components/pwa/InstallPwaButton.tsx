"use client";

import React, { useEffect, useState } from "react";
import { Download, Share, PlusSquare, Smartphone, X, CheckCircle2, ExternalLink, Sparkles } from "lucide-react";

const PLAY_STORE_URL =
  "https://play.google.com/store/apps/details?id=app.gabvia&pcampaignid=web_share";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

interface InstallPwaButtonProps {
  appName?: string;
  variant?: "pill" | "icon";
  isDark?: boolean;
  className?: string;
}

export function InstallPwaButton({
  appName = "Gabvia",
  variant = "pill",
  isDark = true,
  className = "",
}: InstallPwaButtonProps) {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [isIos, setIsIos] = useState(false);
  const [isAndroid, setIsAndroid] = useState(false);
  const [showAndroidPlayModal, setShowAndroidPlayModal] = useState(false);
  const [showGuideModal, setShowGuideModal] = useState(false);
  const [justInstalled, setJustInstalled] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;

    // 1. Detect if already running inside an installed standalone PWA
    const standalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone === true;
    if (standalone) {
      setIsInstalled(true);
      return;
    }

    // 2. Detect iOS Safari & Android
    const ua = window.navigator.userAgent;
    const iosDevice = /iPad|iPhone|iPod/.test(ua) && !(window as unknown as { MSStream?: unknown }).MSStream;
    setIsIos(iosDevice);
    setIsAndroid(/Android/i.test(ua));

    // 3. Register lightweight service worker so Chrome/Edge/Android mark the route installable
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch((err) => {
        console.warn("[PWA] Service worker registration failed:", err);
      });
    }

    // 4. Capture native browser install prompt
    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    const handleInstalled = () => {
      setDeferredPrompt(null);
      setIsInstalled(true);
      setJustInstalled(true);
      setShowGuideModal(false);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstall);
    window.addEventListener("appinstalled", handleInstalled);

    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstall);
      window.removeEventListener("appinstalled", handleInstalled);
    };
  }, []);

  const proceedWithPwaInstall = async () => {
    setShowAndroidPlayModal(false);
    if (deferredPrompt) {
      try {
        await deferredPrompt.prompt();
        const choice = await deferredPrompt.userChoice;
        if (choice.outcome === "accepted") {
          setDeferredPrompt(null);
          setJustInstalled(true);
        }
      } catch {
        setShowGuideModal(true);
      }
      return;
    }

    // Fallback: show clean platform-specific Add to Home Screen instructions
    setShowGuideModal(true);
  };

  const handleInstallClick = async () => {
    if (isAndroid) {
      setShowAndroidPlayModal(true);
      return;
    }
    await proceedWithPwaInstall();
  };

  // Hide button if already running as installed PWA
  if (isInstalled && !justInstalled) return null;

  return (
    <>
      {variant === "icon" ? (
        <button
          type="button"
          onClick={handleInstallClick}
          className={`p-2 rounded-xl border transition-colors cursor-pointer ${
            isDark
              ? "bg-zinc-900 border-zinc-800 text-emerald-400 hover:text-emerald-300 hover:bg-zinc-800"
              : "bg-emerald-50 border-emerald-200 text-emerald-700 hover:bg-emerald-100"
          } ${className}`}
          title={`Install ${appName} App`}
          aria-label={`Install ${appName} App`}
        >
          {justInstalled ? <CheckCircle2 className="w-4 h-4" /> : <Download className="w-4 h-4" />}
        </button>
      ) : (
        <button
          type="button"
          onClick={handleInstallClick}
          className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 min-h-[36px] rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
            justInstalled
              ? "bg-emerald-500/20 border-emerald-500/50 text-emerald-300"
              : isDark
              ? "bg-emerald-500/15 border-emerald-500/35 text-emerald-300 hover:bg-emerald-500/25 hover:text-white"
              : "bg-emerald-50 border-emerald-300 text-emerald-800 hover:bg-emerald-100"
          } ${className}`}
          title={`Install ${appName} as an App`}
          aria-label={`Install ${appName} as an App`}
        >
          {justInstalled ? (
            <>
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Installed</span>
            </>
          ) : (
            <>
              <Download className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Install App</span>
            </>
          )}
        </button>
      )}

      {/* Android Play Store Recommendation Modal (with Continue Installing PWA option) */}
      {showAndroidPlayModal && (
        <div
          onClick={() => setShowAndroidPlayModal(false)}
          className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center sm:p-4 bg-black/75 backdrop-blur-md animate-in fade-in duration-200"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`w-full sm:max-w-sm rounded-t-3xl sm:rounded-3xl border p-5 sm:p-6 shadow-2xl space-y-4 animate-in slide-in-from-bottom-4 sm:zoom-in-95 duration-200 ${
              isDark
                ? "bg-zinc-950 border-zinc-800 text-zinc-100"
                : "bg-white border-zinc-200 text-zinc-900"
            }`}
          >
            <div className="w-10 h-1 rounded-full bg-zinc-700/60 mx-auto sm:hidden" aria-hidden="true" />

            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-blue-500/15 border border-blue-500/30 text-blue-400 flex items-center justify-center shrink-0">
                  <Smartphone className="w-5 h-5" />
                </div>
                <div>
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-blue-400">
                    <Sparkles className="w-3 h-3" />
                    Recommended for Android
                  </span>
                  <h3 className="text-base font-bold leading-tight mt-0.5">
                    Get {appName} on Google Play
                  </h3>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowAndroidPlayModal(false)}
                className={`p-1.5 rounded-xl transition-colors cursor-pointer ${
                  isDark ? "hover:bg-zinc-800 text-zinc-400" : "hover:bg-zinc-100 text-zinc-600"
                }`}
                aria-label="Close Play Store suggestion"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className={`text-xs sm:text-sm leading-relaxed ${isDark ? "text-zinc-300" : "text-zinc-600"}`}>
              For the best experience on Android — including faster performance, native push notifications, and smoother voice calls — we recommend downloading the official {appName} app from Google Play.
            </p>

            <div className="space-y-2.5 pt-1">
              <a
                href={PLAY_STORE_URL}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setShowAndroidPlayModal(false)}
                className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-blue-600 to-sky-500 hover:from-blue-500 hover:to-sky-400 text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-lg shadow-blue-500/25 transition-all"
              >
                <span>Get it on Google Play</span>
                <ExternalLink className="w-4 h-4" />
              </a>

              <button
                type="button"
                onClick={() => void proceedWithPwaInstall()}
                className={`w-full py-2.5 px-4 rounded-xl border text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                  isDark
                    ? "border-zinc-800 bg-zinc-900 text-zinc-300 hover:bg-zinc-800 hover:text-white"
                    : "border-zinc-200 bg-zinc-50 text-zinc-700 hover:bg-zinc-100 hover:text-zinc-950"
                }`}
              >
                <Download className="w-3.5 h-3.5" />
                <span>Continue installing Web App (PWA) anyway</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Platform-Specific Install Guide Modal (iOS Safari & Browsers without native prompt) */}
      {showGuideModal && (
        <div
          onClick={() => setShowGuideModal(false)}
          className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center sm:p-4 bg-black/75 backdrop-blur-md animate-in fade-in duration-200"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`w-full sm:max-w-sm rounded-t-3xl sm:rounded-3xl border p-5 sm:p-6 shadow-2xl space-y-4 animate-in slide-in-from-bottom-4 sm:zoom-in-95 duration-200 ${
              isDark
                ? "bg-zinc-950 border-zinc-800 text-zinc-100"
                : "bg-white border-zinc-200 text-zinc-900"
            }`}
          >
            <div className="w-10 h-1 rounded-full bg-zinc-700/60 mx-auto sm:hidden" aria-hidden="true" />

            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-sky-500/15 border border-sky-500/30 text-sky-400 flex items-center justify-center shrink-0">
                  <Smartphone className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold leading-tight">Install {appName}</h3>
                  <p className={`text-xs mt-0.5 ${isDark ? "text-zinc-400" : "text-zinc-600"}`}>
                    Add to your home screen for full-screen access
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowGuideModal(false)}
                className={`p-1.5 rounded-xl transition-colors cursor-pointer ${
                  isDark ? "hover:bg-zinc-800 text-zinc-400" : "hover:bg-zinc-100 text-zinc-600"
                }`}
                aria-label="Close install guide"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {isIos ? (
              <ol className={`space-y-3 text-xs sm:text-sm ${isDark ? "text-zinc-300" : "text-zinc-700"}`}>
                <li className={`flex items-center gap-3 p-3 rounded-2xl border ${isDark ? "border-zinc-800 bg-zinc-900/60" : "border-zinc-200 bg-zinc-50"}`}>
                  <div className="w-8 h-8 rounded-xl bg-sky-500/15 text-sky-400 flex items-center justify-center shrink-0">
                    <Share className="w-4 h-4" />
                  </div>
                  <span>
                    Tap the <strong>Share</strong> button in Safari&apos;s bottom bar.
                  </span>
                </li>
                <li className={`flex items-center gap-3 p-3 rounded-2xl border ${isDark ? "border-zinc-800 bg-zinc-900/60" : "border-zinc-200 bg-zinc-50"}`}>
                  <div className="w-8 h-8 rounded-xl bg-emerald-500/15 text-emerald-400 flex items-center justify-center shrink-0">
                    <PlusSquare className="w-4 h-4" />
                  </div>
                  <span>
                    Scroll down and tap <strong>Add to Home Screen</strong>, then tap <strong>Add</strong>.
                  </span>
                </li>
              </ol>
            ) : (
              <ol className={`space-y-3 text-xs sm:text-sm ${isDark ? "text-zinc-300" : "text-zinc-700"}`}>
                <li className={`flex items-center gap-3 p-3 rounded-2xl border ${isDark ? "border-zinc-800 bg-zinc-900/60" : "border-zinc-200 bg-zinc-50"}`}>
                  <span className="w-6 h-6 rounded-full bg-sky-500/20 text-sky-400 font-bold text-xs flex items-center justify-center shrink-0">
                    1
                  </span>
                  <span>
                    Open your browser menu (<strong>⋮</strong> or <strong>⋯</strong>) or click the install icon in the address bar.
                  </span>
                </li>
                <li className={`flex items-center gap-3 p-3 rounded-2xl border ${isDark ? "border-zinc-800 bg-zinc-900/60" : "border-zinc-200 bg-zinc-50"}`}>
                  <span className="w-6 h-6 rounded-full bg-emerald-500/20 text-emerald-400 font-bold text-xs flex items-center justify-center shrink-0">
                    2
                  </span>
                  <span>
                    Select <strong>Install app</strong> or <strong>Add to Home screen</strong>.
                  </span>
                </li>
              </ol>
            )}

            <button
              type="button"
              onClick={() => setShowGuideModal(false)}
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-400 hover:to-blue-500 text-white font-bold text-xs sm:text-sm transition-all cursor-pointer"
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </>
  );
}
