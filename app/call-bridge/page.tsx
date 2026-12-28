"use client";

import Script from "next/script";
import { useEffect, useRef, useState } from "react";

declare global {
  interface Window {
    LivekitClient?: any;
    ReactNativeWebView?: {
      postMessage: (data: string) => void;
    };
    __gabviaSetMuted?: (muted: boolean) => void;
    __gabviaDisconnect?: () => void;
  }
}

function postToNative(payload: Record<string, unknown>) {
  try {
    window.ReactNativeWebView?.postMessage(JSON.stringify(payload));
  } catch {}
}

export default function CallBridgePage() {
  const [sdkLoaded, setSdkLoaded] = useState(false);
  const [status, setStatus] = useState("Initializing...");
  const roomRef = useRef<any>(null);
  const audioContainerRef = useRef<HTMLDivElement | null>(null);
  const startedRef = useRef(false);

  useEffect(() => {
    if (!sdkLoaded || startedRef.current) return;
    startedRef.current = true;

    let cancelled = false;

    async function startBridge() {
      try {
        const params = new URLSearchParams(window.location.search);
        const roomName = params.get("room") || "";
        const identity = params.get("identity") || "";
        const name = params.get("name") || identity;
        const initialMuted = params.get("muted") === "1";

        if (!roomName || !identity) {
          throw new Error("Missing room or identity parameter.");
        }

        const LK = window.LivekitClient;
        if (!LK || !LK.Room) {
          throw new Error("LiveKit client SDK failed to load.");
        }

        setStatus("Fetching token...");
        const tokenRes = await fetch("/api/calls/token", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ roomName, identity, name }),
        });

        const tokenData = await tokenRes.json().catch(() => ({}));
        if (!tokenRes.ok || !tokenData?.ok || !tokenData?.token || !tokenData?.url) {
          throw new Error(tokenData?.error || `Token request failed (${tokenRes.status})`);
        }

        if (cancelled) return;

        setStatus("Connecting...");
        const room = new LK.Room({
          adaptiveStream: true,
          dynacast: true,
        });
        roomRef.current = room;

        const attachTrack = (track: any) => {
          if (track.kind !== LK.Track.Kind.Audio) return;
          const el = track.attach();
          el.autoplay = true;
          el.playsInline = true;
          el.volume = 1.0;
          audioContainerRef.current?.appendChild(el);
          el.play?.().catch(() => {});
        };

        room.on(LK.RoomEvent.TrackSubscribed, (track: any) => {
          attachTrack(track);
        });

        room.on(LK.RoomEvent.TrackUnsubscribed, (track: any) => {
          try {
            track.detach().forEach((el: HTMLElement) => el.remove());
          } catch {}
        });

        room.on(LK.RoomEvent.ActiveSpeakersChanged, (speakers: any[]) => {
          const localSpeaker = speakers.find((p) => p.identity === identity);
          const remoteSpeaker = speakers.find((p) => p.identity !== identity);
          const level = localSpeaker
            ? Math.max(0.28, Math.min(1, (localSpeaker.audioLevel ?? 0.5) * 1.4))
            : remoteSpeaker
              ? Math.max(0.25, Math.min(1, (remoteSpeaker.audioLevel ?? 0.5) * 1.4))
              : 0.12;

          postToNative({
            type: "speaking",
            localSpeaking: Boolean(localSpeaker),
            remoteSpeaking: Boolean(remoteSpeaker),
            remoteIdentity: remoteSpeaker?.identity || null,
            level,
          });
        });

        room.on(LK.RoomEvent.Disconnected, () => {
          setStatus("Disconnected");
          postToNative({ type: "disconnected" });
        });

        window.__gabviaSetMuted = (muted: boolean) => {
          try {
            room.localParticipant.setMicrophoneEnabled(!muted);
          } catch {}
        };

        window.__gabviaDisconnect = () => {
          try {
            room.disconnect(true);
          } catch {}
        };

        await room.connect(tokenData.url, tokenData.token);
        if (cancelled) {
          room.disconnect(true);
          return;
        }

        // Attach any remote audio tracks already published before we joined
        room.remoteParticipants.forEach((participant: any) => {
          participant.audioTrackPublications.forEach((pub: any) => {
            if (pub.track) attachTrack(pub.track);
          });
        });

        await room.localParticipant.setMicrophoneEnabled(!initialMuted, {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        });

        setStatus("Connected");
        postToNative({ type: "connected" });
      } catch (err: any) {
        const message = err?.message || "Could not connect LiveKit audio bridge.";
        setStatus(`Error: ${message}`);
        postToNative({ type: "error", message });
      }
    }

    void startBridge();

    return () => {
      cancelled = true;
      try {
        roomRef.current?.disconnect(true);
      } catch {}
      roomRef.current = null;
    };
  }, [sdkLoaded]);

  return (
    <main style={{ background: "#000", color: "#fff", padding: 12, fontFamily: "sans-serif", fontSize: 12 }}>
      <Script
        src="https://cdn.jsdelivr.net/npm/livekit-client@2.11.4/dist/livekit-client.umd.min.js"
        strategy="afterInteractive"
        onLoad={() => setSdkLoaded(true)}
        onError={() => {
          setStatus("Error: Failed to load LiveKit SDK");
          postToNative({ type: "error", message: "Failed to load LiveKit SDK in WebView." });
        }}
      />
      <div>Gabvia LiveKit Bridge: {status}</div>
      <div ref={audioContainerRef} />
    </main>
  );
}
