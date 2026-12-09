"use client";

import { useEffect } from "react";

const DEVICE_ID_KEY = "gabvia_pwa_device_id";
const RECORDED_KEY = "gabvia_pwa_verified_recorded_v1";

function getOrCreateDeviceId(): string {
  try {
    const existing = localStorage.getItem(DEVICE_ID_KEY);
    if (existing && existing.length >= 12) return existing;
    const generated =
      typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
        ? `pwa_${crypto.randomUUID().replace(/-/g, "")}`
        : `pwa_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 12)}`;
    localStorage.setItem(DEVICE_ID_KEY, generated);
    return generated;
  } catch {
    return `pwa_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 12)}`;
  }
}

function detectPlatform(): "ios" | "android" | "desktop" {
  const ua = window.navigator.userAgent;
  if (/iPad|iPhone|iPod/.test(ua) && !(window as unknown as { MSStream?: unknown }).MSStream) {
    return "ios";
  }
  if (/Android/i.test(ua)) {
    return "android";
  }
  return "desktop";
}

async function reportVerifiedInstall(source: "appinstalled" | "standalone_launch") {
  try {
    if (localStorage.getItem(RECORDED_KEY) === "1") return;
    const deviceId = getOrCreateDeviceId();
    const platform = detectPlatform();

    const res = await fetch("/api/pwa/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        deviceId,
        source,
        platform,
        path: window.location.pathname,
      }),
    });

    if (res.ok) {
      localStorage.setItem(RECORDED_KEY, "1");
    }
  } catch {
    // Non-blocking telemetry
  }
}

/**
 * Globally tracks ONLY verified PWA installs:
 * 1. Native `appinstalled` browser event (Android Chrome & Desktop Chrome/Edge)
 * 2. Real standalone PWA launch from Home Screen / Dock (iOS Safari, Android, Desktop)
 * Never counts self-reported button clicks.
 */
export function PwaInstallTracker() {
  useEffect(() => {
    if (typeof window === "undefined") return;

    // 1. Verified standalone launch (real Home Screen / Dock open)
    const isStandalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone === true;

    if (isStandalone) {
      void reportVerifiedInstall("standalone_launch");
    }

    // 2. Verified native OS install event
    const handleAppInstalled = () => {
      void reportVerifiedInstall("appinstalled");
    };

    window.addEventListener("appinstalled", handleAppInstalled);
    return () => {
      window.removeEventListener("appinstalled", handleAppInstalled);
    };
  }, []);

  return null;
}
