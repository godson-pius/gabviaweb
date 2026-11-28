"use client";

import React, { useEffect, useRef, useState, useCallback } from "react";
import * as THREE from "three";
import { Volume2, VolumeX, Compass } from "lucide-react";

interface MauritaniaIndependence3DProps {
  className?: string;
  theme?: "light" | "dark";
  onOpenHistory?: () => void;
  isPlayingAudio?: boolean;
  onToggleAudio?: () => void;
}

// Landmark nodes around Mauritania for the 3D scene
const MAURITANIA_LANDMARKS = [
  {
    name: "Nouakchott (Capital City)",
    desc: "28 Nov 1960 Independence • Place of the Winds",
    angle: 0,
    r: 2.7,
    color: "#22c55e",
  },
  {
    name: "Chinguetti (UNESCO Ksour)",
    desc: "Ancient Desert Libraries & Saharan Scholarship",
    angle: Math.PI * 0.5,
    r: 2.6,
    color: "#facc15",
  },
  {
    name: "Richat Structure (Adrar)",
    desc: "The Eye of the Sahara • 40km Geological Wonder",
    angle: Math.PI,
    r: 2.8,
    color: "#ef4444",
  },
  {
    name: "Banc d'Arguin National Park",
    desc: "Where the Golden Sahara Meets the Atlantic",
    angle: Math.PI * 1.5,
    r: 2.7,
    color: "#38bdf8",
  },
];

/**
 * Helper to draw a crisp 5-pointed star on a 2D canvas context.
 */
function drawFivePointedStar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  outerRadius: number,
  innerRadius: number
) {
  let rot = (Math.PI / 2) * 3;
  const step = Math.PI / 5;
  ctx.beginPath();
  ctx.moveTo(cx, cy - outerRadius);
  for (let i = 0; i < 5; i++) {
    ctx.lineTo(cx + Math.cos(rot) * outerRadius, cy + Math.sin(rot) * outerRadius);
    rot += step;
    ctx.lineTo(cx + Math.cos(rot) * innerRadius, cy + Math.sin(rot) * innerRadius);
    rot += step;
  }
  ctx.lineTo(cx, cy - outerRadius);
  ctx.closePath();
}

/**
 * Creates a high-resolution CanvasTexture representing the Mauritania Independence Medallion.
 * Features:
 * - Rich Mauritanian Emerald Green field (#006233 / #007a3d)
 * - Top and bottom crimson red honor bands (#ce1126) representing the 2017 national flag
 * - Central golden crescent moon and five-pointed star (#ffd700)
 * - Outer brushed gold metallic bezel with embossed circular typography:
 *   "★ MAURITANIA INDEPENDENCE ★ 28 NOVEMBER 1960 ★ HONOR, FRATERNITY, JUSTICE ★"
 */
function createMauritaniaMedallionTexture(): THREE.CanvasTexture {
  const size = 1024;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");

  if (!ctx) return new THREE.CanvasTexture(canvas);

  const cx = size / 2;
  const cy = size / 2;
  const radius = size * 0.46;

  // Clip inside circular shield
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.clip();

  // 1. Rich Mauritanian Emerald Green Base Field
  const greenGrad = ctx.createRadialGradient(cx, cy, radius * 0.1, cx, cy, radius);
  greenGrad.addColorStop(0, "#009e49");
  greenGrad.addColorStop(0.65, "#006b34");
  greenGrad.addColorStop(1, "#003d1d");
  ctx.fillStyle = greenGrad;
  ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);

  // Subtle circular sunburst rays
  ctx.strokeStyle = "rgba(255, 215, 0, 0.06)";
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 36; i++) {
    const angle = (i * Math.PI) / 18;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(angle) * radius, cy + Math.sin(angle) * radius);
    ctx.stroke();
  }

  // 2. Top & Bottom Crimson Red Stripes (Official 2017 Flag Design)
  const bandHeight = radius * 0.32;
  const redGradTop = ctx.createLinearGradient(0, cy - radius, 0, cy - radius + bandHeight);
  redGradTop.addColorStop(0, "#991b1b");
  redGradTop.addColorStop(0.6, "#ce1126");
  redGradTop.addColorStop(1, "#b91c1c");
  ctx.fillStyle = redGradTop;
  ctx.fillRect(cx - radius, cy - radius, radius * 2, bandHeight);

  const redGradBottom = ctx.createLinearGradient(0, cy + radius - bandHeight, 0, cy + radius);
  redGradBottom.addColorStop(0, "#b91c1c");
  redGradBottom.addColorStop(0.4, "#ce1126");
  redGradBottom.addColorStop(1, "#991b1b");
  ctx.fillStyle = redGradBottom;
  ctx.fillRect(cx - radius, cy + radius - bandHeight, radius * 2, bandHeight);

  // Subtle gold trim lines separating red bands from emerald green field
  ctx.strokeStyle = "rgba(250, 204, 21, 0.55)";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(cx - radius, cy - radius + bandHeight);
  ctx.lineTo(cx + radius, cy - radius + bandHeight);
  ctx.moveTo(cx - radius, cy + radius - bandHeight);
  ctx.lineTo(cx + radius, cy + radius - bandHeight);
  ctx.stroke();

  // 3. Central Golden Crescent & Five-Pointed Star
  ctx.save();
  ctx.translate(cx, cy + 10);

  // Radiant desert gold glow behind emblem
  const emblemGlow = ctx.createRadialGradient(0, 0, 10, 0, 0, 220);
  emblemGlow.addColorStop(0, "rgba(250, 204, 21, 0.38)");
  emblemGlow.addColorStop(0.6, "rgba(234, 179, 8, 0.12)");
  emblemGlow.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = emblemGlow;
  ctx.beginPath();
  ctx.arc(0, 0, 220, 0, Math.PI * 2);
  ctx.fill();

  // Draw the upward-opening Golden Crescent using an offscreen canvas to cut clean inner arc
  const crescentCanvas = document.createElement("canvas");
  crescentCanvas.width = 480;
  crescentCanvas.height = 480;
  const cCtx = crescentCanvas.getContext("2d");
  if (cCtx) {
    const ccx = 240;
    const ccy = 230;
    const goldGrad = cCtx.createLinearGradient(ccx - 160, ccy - 80, ccx + 160, ccy + 160);
    goldGrad.addColorStop(0, "#fef08a");
    goldGrad.addColorStop(0.45, "#facc15");
    goldGrad.addColorStop(0.8, "#eab308");
    goldGrad.addColorStop(1, "#ca8a04");

    cCtx.fillStyle = goldGrad;
    cCtx.beginPath();
    cCtx.arc(ccx, ccy, 155, 0, Math.PI * 2);
    cCtx.fill();

    // Cut out upper circle to form the upward-facing Mauritanian crescent
    cCtx.globalCompositeOperation = "destination-out";
    cCtx.beginPath();
    cCtx.arc(ccx, ccy - 52, 138, 0, Math.PI * 2);
    cCtx.fill();

    ctx.shadowColor = "rgba(0, 0, 0, 0.55)";
    ctx.shadowBlur = 18;
    ctx.drawImage(crescentCanvas, -240, -230);
    ctx.shadowBlur = 0;
  }

  // Five-pointed golden star nestled above the crescent
  const starGrad = ctx.createLinearGradient(0, -145, 0, -25);
  starGrad.addColorStop(0, "#fef9c3");
  starGrad.addColorStop(0.5, "#facc15");
  starGrad.addColorStop(1, "#ca8a04");
  ctx.fillStyle = starGrad;
  ctx.shadowColor = "rgba(0, 0, 0, 0.5)";
  ctx.shadowBlur = 14;
  drawFivePointedStar(ctx, 0, -78, 56, 22);
  ctx.fill();
  ctx.shadowBlur = 0;

  ctx.restore(); // end emblem translate

  // Radial metallic shading for curved coin depth
  const grad = ctx.createRadialGradient(cx, cy, radius * 0.2, cx, cy, radius);
  grad.addColorStop(0, "rgba(255, 255, 255, 0.18)");
  grad.addColorStop(0.65, "rgba(0, 0, 0, 0.05)");
  grad.addColorStop(1, "rgba(0, 0, 0, 0.68)");
  ctx.fillStyle = grad;
  ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);

  ctx.restore(); // end clip

  // 4. Outer Sahara Gold Bezel Ring
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.lineWidth = 36;
  const goldStroke = ctx.createLinearGradient(0, 0, size, size);
  goldStroke.addColorStop(0, "#fef9c3");
  goldStroke.addColorStop(0.25, "#facc15");
  goldStroke.addColorStop(0.5, "#eab308");
  goldStroke.addColorStop(0.75, "#b45309");
  goldStroke.addColorStop(1, "#713f12");
  ctx.strokeStyle = goldStroke;
  ctx.stroke();

  // Inner and outer rim grooves
  ctx.beginPath();
  ctx.arc(cx, cy, radius - 18, 0, Math.PI * 2);
  ctx.strokeStyle = "rgba(0, 0, 0, 0.45)";
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(cx, cy, radius + 18, 0, Math.PI * 2);
  ctx.strokeStyle = "rgba(0, 0, 0, 0.3)";
  ctx.lineWidth = 2;
  ctx.stroke();

  // 5. Circular Typography along the outer rim
  ctx.save();
  ctx.translate(cx, cy);
  const textRadius = radius;
  const bannerText = "★  MAURITANIA INDEPENDENCE  ★  28 NOVEMBER 1960  ★  HONOR, FRATERNITY, JUSTICE  ";
  ctx.font = "bold 18px 'Courier New', monospace, sans-serif";
  ctx.fillStyle = "#1c1917";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  const totalAngle = Math.PI * 2;
  const charStep = totalAngle / bannerText.length;
  for (let i = 0; i < bannerText.length; i++) {
    const angle = i * charStep - Math.PI / 2;
    ctx.save();
    ctx.rotate(angle);
    ctx.translate(0, -textRadius);
    ctx.fillText(bannerText[i], 0, 0);
    ctx.restore();
  }
  ctx.restore();

  const texture = new THREE.CanvasTexture(canvas);
  texture.anisotropy = 8;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Creates a reverse-side texture for the 3D coin.
 * Features:
 * - Brushed Sahara gold plate
 * - Commemorative 1960 • 28th November • 66 Years of Sovereignty
 * - Motto: HONOR • FRATERNITY • JUSTICE (شرف • إخاء • عدل)
 */
function createMauritaniaReverseTexture(): THREE.CanvasTexture {
  const size = 1024;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");

  if (!ctx) return new THREE.CanvasTexture(canvas);

  const cx = size / 2;
  const cy = size / 2;
  const radius = size * 0.46;

  // Background brushed desert gold plate
  const bgGrad = ctx.createRadialGradient(cx, cy, 50, cx, cy, radius);
  bgGrad.addColorStop(0, "#fef9c3");
  bgGrad.addColorStop(0.4, "#facc15");
  bgGrad.addColorStop(0.75, "#ca8a04");
  bgGrad.addColorStop(1, "#713f12");

  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.fillStyle = bgGrad;
  ctx.fill();

  // Inner decorative engraved rings
  ctx.beginPath();
  ctx.arc(cx, cy, radius * 0.88, 0, Math.PI * 2);
  ctx.strokeStyle = "#713f12";
  ctx.lineWidth = 4;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(cx, cy, radius * 0.84, 0, Math.PI * 2);
  ctx.strokeStyle = "#a16207";
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Center Emblem Content
  ctx.save();
  ctx.translate(cx, cy);

  // Commemorative 1960
  ctx.font = "900 86px system-ui, sans-serif";
  ctx.fillStyle = "#422006";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.shadowColor = "rgba(255,255,255,0.5)";
  ctx.shadowOffsetY = 2;
  ctx.fillText("1960", 0, -105);

  ctx.font = "bold 26px system-ui, sans-serif";
  ctx.fillStyle = "#713f12";
  ctx.fillText("28th NOVEMBER", 0, -42);

  // Divider line
  ctx.strokeStyle = "#854d0e";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-170, -12);
  ctx.lineTo(170, -12);
  ctx.stroke();

  // Motto
  ctx.font = "800 22px monospace, sans-serif";
  ctx.fillStyle = "#0c0a09";
  ctx.fillText("HONOR • FRATERNITY • JUSTICE", 0, 24);

  ctx.font = "600 20px system-ui, sans-serif";
  ctx.fillStyle = "#713f12";
  ctx.fillText("66 YEARS OF SOVEREIGNTY", 0, 64);

  ctx.font = "bold 16px monospace, sans-serif";
  ctx.fillStyle = "#422006";
  ctx.fillText("ISLAMIC REPUBLIC OF MAURITANIA", 0, 104);

  // Crescent & Stars motif
  ctx.font = "28px sans-serif";
  ctx.fillStyle = "#006233";
  ctx.fillText("★   ☪   ★", 0, 150);

  ctx.restore();

  const texture = new THREE.CanvasTexture(canvas);
  texture.anisotropy = 8;
  texture.needsUpdate = true;
  return texture;
}

export function MauritaniaIndependence3D({
  className = "",
  theme = "dark",
  isPlayingAudio,
  onToggleAudio,
}: MauritaniaIndependence3DProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const isDark = theme === "dark";

  // Interaction States
  const [isPlayingAnthem, setIsPlayingAnthem] = useState(false);
  const [activeLandmark, setActiveLandmark] = useState<number | null>(null);
  const [displayMode, setDisplayMode] = useState<"medallion" | "heritage">("medallion");
  const [isRotating, setIsRotating] = useState(true);

  // Web Audio Context & Oscillator Refs for Mauritania Anthem Fallback Synthesizer
  const audioCtxRef = useRef<AudioContext | null>(null);
  const anthemTimeoutRef = useRef<NodeJS.Timeout[]>([]);

  const stopAnthem = useCallback(() => {
    anthemTimeoutRef.current.forEach((t) => clearTimeout(t));
    anthemTimeoutRef.current = [];
    if (audioCtxRef.current && audioCtxRef.current.state !== "closed") {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
    setIsPlayingAnthem(false);
  }, []);

  // Synthesize ceremonial brass/chime motif inspired by Mauritania's National Anthem
  const toggleAnthemSynth = useCallback(() => {
    if (isPlayingAnthem) {
      stopAnthem();
      return;
    }

    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioCtx();
      audioCtxRef.current = ctx;
      setIsPlayingAnthem(true);

      const notes: { freq: number; dur: number; bassFreq?: number }[] = [
        // Opening stately march motif (D minor / ceremonial brass cadence)
        { freq: 293.66, dur: 0.45, bassFreq: 146.83 }, // D4
        { freq: 349.23, dur: 0.45, bassFreq: 174.61 }, // F4
        { freq: 440.0, dur: 0.65, bassFreq: 220.0 },   // A4
        { freq: 440.0, dur: 0.45, bassFreq: 220.0 },   // A4
        { freq: 466.16, dur: 0.5, bassFreq: 233.08 },  // Bb4
        { freq: 440.0, dur: 0.45, bassFreq: 220.0 },   // A4
        { freq: 392.0, dur: 0.5, bassFreq: 196.0 },    // G4
        { freq: 349.23, dur: 0.8, bassFreq: 174.61 },  // F4

        // Second phrase
        { freq: 329.63, dur: 0.45, bassFreq: 164.81 }, // E4
        { freq: 349.23, dur: 0.45, bassFreq: 174.61 }, // F4
        { freq: 392.0, dur: 0.65, bassFreq: 196.0 },   // G4
        { freq: 440.0, dur: 0.5, bassFreq: 220.0 },    // A4
        { freq: 392.0, dur: 0.45, bassFreq: 196.0 },   // G4
        { freq: 349.23, dur: 0.45, bassFreq: 174.61 }, // F4
        { freq: 329.63, dur: 0.5, bassFreq: 164.81 },  // E4
        { freq: 293.66, dur: 0.9, bassFreq: 146.83 },  // D4

        // Triumphant chorus rise
        { freq: 440.0, dur: 0.5, bassFreq: 220.0 },    // A4
        { freq: 523.25, dur: 0.5, bassFreq: 261.63 },  // C5
        { freq: 587.33, dur: 0.75, bassFreq: 293.66 }, // D5
        { freq: 523.25, dur: 0.45, bassFreq: 261.63 }, // C5
        { freq: 466.16, dur: 0.5, bassFreq: 233.08 },  // Bb4
        { freq: 440.0, dur: 0.75, bassFreq: 220.0 },   // A4
        { freq: 392.0, dur: 0.45, bassFreq: 196.0 },   // G4
        { freq: 440.0, dur: 0.5, bassFreq: 220.0 },    // A4
        { freq: 587.33, dur: 1.2, bassFreq: 146.83 },  // D5
      ];

      let startTime = ctx.currentTime + 0.1;

      notes.forEach((note) => {
        const osc = ctx.createOscillator();
        const oscSub = ctx.createOscillator();
        const gainNode = ctx.createGain();

        osc.type = "sine";
        osc.frequency.setValueAtTime(note.freq, startTime);

        oscSub.type = "triangle";
        oscSub.frequency.setValueAtTime(note.freq * 0.5, startTime);

        gainNode.gain.setValueAtTime(0, startTime);
        gainNode.gain.linearRampToValueAtTime(0.18, startTime + 0.05);
        gainNode.gain.exponentialRampToValueAtTime(0.001, startTime + note.dur - 0.04);

        osc.connect(gainNode);
        oscSub.connect(gainNode);

        if (note.bassFreq) {
          const bassOsc = ctx.createOscillator();
          const bassGain = ctx.createGain();
          bassOsc.type = "sine";
          bassOsc.frequency.setValueAtTime(note.bassFreq, startTime);
          bassGain.gain.setValueAtTime(0.11, startTime);
          bassGain.gain.exponentialRampToValueAtTime(0.001, startTime + note.dur - 0.04);
          bassOsc.connect(bassGain);
          bassGain.connect(ctx.destination);
          bassOsc.start(startTime);
          bassOsc.stop(startTime + note.dur);
        }

        gainNode.connect(ctx.destination);
        osc.start(startTime);
        oscSub.start(startTime);
        osc.stop(startTime + note.dur);
        oscSub.stop(startTime + note.dur);

        startTime += note.dur;
      });

      const totalDuration = (startTime - ctx.currentTime) * 1000;
      const timeoutId = setTimeout(() => {
        stopAnthem();
      }, totalDuration);
      anthemTimeoutRef.current.push(timeoutId);
    } catch (e) {
      console.warn("Web Audio API synthesis not supported:", e);
      setIsPlayingAnthem(false);
    }
  }, [isPlayingAnthem, stopAnthem]);

  useEffect(() => {
    return () => {
      stopAnthem();
    };
  }, [stopAnthem]);

  // Three.js Scene Setup & Render Loop
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = container.clientWidth;
    const height = container.clientHeight;

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(isDark ? 0x090b0e : 0xfcfcfd, 0.06);

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.set(0, 0.4, 4.2);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    const masterGroup = new THREE.Group();
    scene.add(masterGroup);

    // 1. Textures & Medallion Geometry
    const frontTex = createMauritaniaMedallionTexture();
    const backTex = createMauritaniaReverseTexture();

    const coinGeo = new THREE.CylinderGeometry(1.35, 1.35, 0.1, 64);

    // Brushed Sahara gold rim material
    const rimMat = new THREE.MeshStandardMaterial({
      color: 0xeab308,
      metalness: 0.88,
      roughness: 0.25,
    });

    const faceMatFront = new THREE.MeshStandardMaterial({
      map: frontTex,
      metalness: 0.65,
      roughness: 0.32,
    });
    const faceMatBack = new THREE.MeshStandardMaterial({
      map: backTex,
      metalness: 0.78,
      roughness: 0.28,
    });

    const coinMesh = new THREE.Mesh(coinGeo, [rimMat, faceMatFront, faceMatBack]);
    coinMesh.rotation.x = Math.PI / 2;
    coinMesh.castShadow = true;
    coinMesh.receiveShadow = true;

    const coinGroup = new THREE.Group();
    coinGroup.add(coinMesh);
    masterGroup.add(coinGroup);

    // 2. Alternative "Heritage Sphere" (Sahara & Crescent Orb)
    const sphereGeo = new THREE.SphereGeometry(1.15, 48, 48);
    const sphereMat = new THREE.MeshStandardMaterial({
      map: frontTex,
      metalness: 0.75,
      roughness: 0.25,
    });
    const sphereMesh = new THREE.Mesh(sphereGeo, sphereMat);
    sphereMesh.visible = false;
    masterGroup.add(sphereMesh);

    // 3. Orbiting Landmark Beacon Nodes
    const landmarkGroup = new THREE.Group();
    masterGroup.add(landmarkGroup);

    const orbitRingGeo = new THREE.RingGeometry(2.65, 2.7, 64);
    const orbitRingMat = new THREE.MeshBasicMaterial({
      color: isDark ? 0xfacc15 : 0x006233,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.22,
    });
    const orbitRing = new THREE.Mesh(orbitRingGeo, orbitRingMat);
    orbitRing.rotation.x = Math.PI / 2.3;
    landmarkGroup.add(orbitRing);

    const beaconMeshes: THREE.Mesh[] = [];
    MAURITANIA_LANDMARKS.forEach((lm) => {
      const beaconGeo = new THREE.SphereGeometry(0.09, 16, 16);
      const beaconMat = new THREE.MeshStandardMaterial({
        color: new THREE.Color(lm.color),
        emissive: new THREE.Color(lm.color),
        emissiveIntensity: 0.8,
        metalness: 0.5,
        roughness: 0.2,
      });
      const beacon = new THREE.Mesh(beaconGeo, beaconMat);

      const x = Math.cos(lm.angle) * lm.r;
      const z = Math.sin(lm.angle) * lm.r * 0.45;
      const y = Math.sin(lm.angle * 2) * 0.25;
      beacon.position.set(x, y, z);

      const glowGeo = new THREE.RingGeometry(0.12, 0.18, 16);
      const glowMat = new THREE.MeshBasicMaterial({
        color: new THREE.Color(lm.color),
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.6,
      });
      const glow = new THREE.Mesh(glowGeo, glowMat);
      beacon.add(glow);

      beaconMeshes.push(beacon);
      landmarkGroup.add(beacon);
    });

    // 4. Stardust Particles in Mauritania Colors (Emerald Green, Sahara Gold, Crimson Red, White)
    const particleCount = 120;
    const particleGeo = new THREE.BufferGeometry();
    const particlePositions = new Float32Array(particleCount * 3);
    const particleColors = new Float32Array(particleCount * 3);

    const flagPalette = [
      new THREE.Color("#009e49"), // Mauritanian Green
      new THREE.Color("#facc15"), // Sahara Gold
      new THREE.Color("#ce1126"), // Crimson Red
      new THREE.Color("#fef08a"), // Soft Gold
      new THREE.Color("#ffffff"), // Starlight White
    ];

    for (let i = 0; i < particleCount; i++) {
      particlePositions[i * 3] = (Math.random() - 0.5) * 8;
      particlePositions[i * 3 + 1] = (Math.random() - 0.5) * 6;
      particlePositions[i * 3 + 2] = (Math.random() - 0.5) * 6;

      const col = flagPalette[Math.floor(Math.random() * flagPalette.length)];
      particleColors[i * 3] = col.r;
      particleColors[i * 3 + 1] = col.g;
      particleColors[i * 3 + 2] = col.b;
    }

    particleGeo.setAttribute("position", new THREE.BufferAttribute(particlePositions, 3));
    particleGeo.setAttribute("color", new THREE.BufferAttribute(particleColors, 3));

    const particleMat = new THREE.PointsMaterial({
      size: 0.05,
      vertexColors: true,
      transparent: true,
      opacity: 0.68,
    });
    const particleSystem = new THREE.Points(particleGeo, particleMat);
    scene.add(particleSystem);

    // 5. Lighting
    const ambientLight = new THREE.AmbientLight(isDark ? 0xffffff : 0xfef3c7, isDark ? 1.25 : 1.45);
    scene.add(ambientLight);

    // Key Light (Warm Desert Gold Glow)
    const keyLight = new THREE.DirectionalLight(0xfef08a, 2.5);
    keyLight.position.set(4, 5, 5);
    keyLight.castShadow = true;
    scene.add(keyLight);

    // Fill Light (Emerald Green Accent)
    const fillLight = new THREE.PointLight(0x10b981, 2.3, 10);
    fillLight.position.set(-4, -2, 2);
    scene.add(fillLight);

    // Rim Light (Crimson Red Accent)
    const rimLight = new THREE.PointLight(0xef4444, 2.2, 10);
    rimLight.position.set(0, 4, -4);
    scene.add(rimLight);

    // 6. Interactive Drag & Mouse Handling
    let isDragging = false;
    let prevMouseX = 0;
    let prevMouseY = 0;
    let targetRotY = 0;
    let targetRotX = 0;

    const onMouseDown = (e: MouseEvent) => {
      isDragging = true;
      prevMouseX = e.clientX;
      prevMouseY = e.clientY;
    };

    const onMouseMove = (e: MouseEvent) => {
      if (!isDragging) return;
      const deltaX = e.clientX - prevMouseX;
      const deltaY = e.clientY - prevMouseY;
      prevMouseX = e.clientX;
      prevMouseY = e.clientY;

      targetRotY += deltaX * 0.01;
      targetRotX += deltaY * 0.01;
      targetRotX = Math.max(-0.6, Math.min(0.6, targetRotX));
    };

    const onMouseUp = () => {
      isDragging = false;
    };

    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length === 1) {
        isDragging = true;
        prevMouseX = e.touches[0].clientX;
        prevMouseY = e.touches[0].clientY;
      }
    };

    const onTouchMove = (e: TouchEvent) => {
      if (!isDragging || e.touches.length !== 1) return;
      const deltaX = e.touches[0].clientX - prevMouseX;
      const deltaY = e.touches[0].clientY - prevMouseY;
      prevMouseX = e.touches[0].clientX;
      prevMouseY = e.touches[0].clientY;

      targetRotY += deltaX * 0.01;
      targetRotX += deltaY * 0.01;
      targetRotX = Math.max(-0.6, Math.min(0.6, targetRotX));
    };

    const onTouchEnd = () => {
      isDragging = false;
    };

    const dom = renderer.domElement;
    dom.addEventListener("mousedown", onMouseDown);
    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("mouseup", onMouseUp);
    dom.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: true });
    window.addEventListener("touchend", onTouchEnd);

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", onResize);

    // Animation Loop
    let animId: number;
    const clock = new THREE.Clock();

    const animate = () => {
      const delta = clock.getDelta();
      const elapsed = clock.getElapsedTime();

      if (isRotating && !isDragging) {
        targetRotY += delta * 0.5;
      }

      masterGroup.rotation.y += (targetRotY - masterGroup.rotation.y) * 0.08;
      masterGroup.rotation.x += (targetRotX - masterGroup.rotation.x) * 0.08;
      masterGroup.position.y = Math.sin(elapsed * 1.5) * 0.06;

      beaconMeshes.forEach((b, idx) => {
        const glow = b.children[0] as THREE.Mesh;
        if (glow) {
          const s = 1 + Math.sin(elapsed * 3 + idx) * 0.25;
          glow.scale.set(s, s, s);
          glow.lookAt(camera.position);
        }
      });

      particleSystem.rotation.y = elapsed * 0.04;

      renderer.render(scene, camera);
      animId = requestAnimationFrame(animate);
    };

    animate();

    // Mode Switcher
    if (displayMode === "medallion") {
      coinMesh.visible = true;
      sphereMesh.visible = false;
    } else {
      coinMesh.visible = false;
      sphereMesh.visible = true;
    }

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", onResize);
      dom.removeEventListener("mousedown", onMouseDown);
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mouseup", onMouseUp);
      dom.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("touchend", onTouchEnd);

      if (container && dom && container.contains(dom)) {
        container.removeChild(dom);
      }

      frontTex.dispose();
      backTex.dispose();
      coinGeo.dispose();
      sphereGeo.dispose();
      particleGeo.dispose();
      orbitRingGeo.dispose();
      renderer.dispose();
    };
  }, [isDark, isRotating, displayMode]);

  return (
    <div className={`relative w-full h-full select-none ${className}`}>
      {/* 3D WebGL Canvas Container */}
      <div ref={containerRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

      {/* Top Floating Controls */}
      <div className="absolute top-3 left-3 right-3 flex items-center justify-between pointer-events-none z-10">
        <div className="flex items-center gap-1.5 pointer-events-auto">
          <button
            type="button"
            onClick={() => setDisplayMode((prev) => (prev === "medallion" ? "heritage" : "medallion"))}
            className={`px-2.5 py-1 rounded-full text-[10px] font-mono font-bold border transition-all cursor-pointer backdrop-blur-md ${
              isDark
                ? "bg-zinc-950/80 border-emerald-500/40 text-emerald-300 hover:bg-zinc-900"
                : "bg-white/90 border-emerald-300 text-emerald-900 hover:bg-white"
            }`}
          >
            {displayMode === "medallion" ? "MEDALLION 3D" : "HERITAGE SPHERE"}
          </button>

          <button
            type="button"
            onClick={() => setIsRotating((prev) => !prev)}
            className={`p-1.5 rounded-full border transition-all cursor-pointer backdrop-blur-md ${
              isRotating
                ? "bg-emerald-500/20 border-emerald-500/40 text-emerald-400"
                : isDark
                ? "bg-zinc-950/80 border-zinc-800 text-zinc-400"
                : "bg-white/90 border-zinc-300 text-zinc-600"
            }`}
            title={isRotating ? "Pause auto-rotation" : "Resume auto-rotation"}
          >
            <Compass className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Synthesizer Melody Fallback (if real player toggle not supplied) */}
        {!onToggleAudio && (
          <button
            type="button"
            onClick={toggleAnthemSynth}
            className={`pointer-events-auto inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-mono font-semibold border transition-all cursor-pointer backdrop-blur-md ${
              isPlayingAnthem || isPlayingAudio
                ? "bg-emerald-500/20 border-emerald-500/50 text-emerald-400 animate-pulse"
                : isDark
                ? "bg-zinc-950/80 border-zinc-800 text-zinc-300 hover:text-white"
                : "bg-white/90 border-zinc-200 text-zinc-700 hover:bg-white"
            }`}
          >
            {isPlayingAnthem ? (
              <>
                <VolumeX className="w-3.5 h-3.5 text-emerald-400" />
                <span>Stop Synth</span>
              </>
            ) : (
              <>
                <Volume2 className="w-3.5 h-3.5 text-emerald-500" />
                <span>Anthem Chime</span>
              </>
            )}
          </button>
        )}
      </div>

      {/* Floating Interactive Landmark Cards */}
      <div className="absolute top-14 left-3 flex flex-col gap-1.5 pointer-events-auto z-10 max-w-[220px]">
        {MAURITANIA_LANDMARKS.map((lm, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => setActiveLandmark(activeLandmark === idx ? null : idx)}
            className={`text-left p-1.5 px-2.5 rounded-xl border text-[10px] font-mono transition-all backdrop-blur-md cursor-pointer ${
              activeLandmark === idx
                ? "border-emerald-500 bg-emerald-950/90 text-white shadow-lg shadow-emerald-950/40"
                : isDark
                ? "border-zinc-800/80 bg-zinc-950/60 text-zinc-400 hover:text-zinc-200 hover:border-zinc-700"
                : "border-zinc-200 bg-white/75 text-zinc-600 hover:text-zinc-950 hover:bg-white"
            }`}
          >
            <div className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ backgroundColor: lm.color }} />
              <span className="font-bold truncate">{lm.name}</span>
            </div>
            {activeLandmark === idx && (
              <p className="mt-1 text-[9px] font-sans leading-tight text-emerald-200 animate-in fade-in duration-150">
                {lm.desc}
              </p>
            )}
          </button>
        ))}
      </div>

      {/* Watermark / Drag Hint */}
      <div className="absolute bottom-20 right-3 pointer-events-none text-right font-mono text-[9px] text-zinc-500/70 select-none hidden sm:block">
        DRAG TO ROTATE &bull; 3D WEBGL
      </div>
    </div>
  );
}
