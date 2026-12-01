"use client";

import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { Compass } from "lucide-react";

interface Christmas3DProps {
  className?: string;
  theme?: "light" | "dark";
  onOpenModal?: () => void;
  isPlayingAudio?: boolean;
  onToggleAudio?: () => void;
}

const CHRISTMAS_LANDMARKS = [
  {
    name: "Star of Wonder",
    desc: "Guiding Light of Peace, Hope & Goodwill",
    angle: 0,
    r: 2.55,
    color: "#facc15",
  },
  {
    name: "Rovaniemi (Lapland)",
    desc: "Arctic Snowfall & Northern Lights Magic",
    angle: Math.PI * 0.5,
    r: 2.45,
    color: "#38bdf8",
  },
  {
    name: "Festive Markets",
    desc: "Warm Lanterns, Carols & Togetherness",
    angle: Math.PI,
    r: 2.6,
    color: "#ef4444",
  },
  {
    name: "Global Diaspora",
    desc: "Families Connected Across 40+ Languages",
    angle: Math.PI * 1.5,
    r: 2.5,
    color: "#22c55e",
  },
];

/**
 * Creates a high-resolution CanvasTexture for the festive Christmas Ornament Bauble mode.
 */
function createOrnamentTexture(): THREE.CanvasTexture {
  const size = 1024;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");

  if (!ctx) return new THREE.CanvasTexture(canvas);

  // Rich crimson velvet gradient background
  const bg = ctx.createLinearGradient(0, 0, 0, size);
  bg.addColorStop(0, "#7f1d1d");
  bg.addColorStop(0.25, "#dc2626");
  bg.addColorStop(0.5, "#b91c1c");
  bg.addColorStop(0.75, "#dc2626");
  bg.addColorStop(1, "#7f1d1d");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, size, size);

  // Festive pine green & gold equatorial bands
  ctx.fillStyle = "#065f46";
  ctx.fillRect(0, size * 0.36, size, size * 0.28);

  ctx.fillStyle = "#facc15";
  ctx.fillRect(0, size * 0.35, size, 12);
  ctx.fillRect(0, size * 0.64, size, 12);

  // Draw crisp golden snowflakes & stars along the band
  const drawSnowflake = (cx: number, cy: number, r: number, color: string) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.strokeStyle = color;
    ctx.lineWidth = 4;
    ctx.lineCap = "round";
    for (let i = 0; i < 6; i++) {
      ctx.rotate(Math.PI / 3);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, -r);
      ctx.moveTo(0, -r * 0.55);
      ctx.lineTo(-r * 0.22, -r * 0.78);
      ctx.moveTo(0, -r * 0.55);
      ctx.lineTo(r * 0.22, -r * 0.78);
      ctx.stroke();
    }
    ctx.restore();
  };

  for (let i = 0; i < 6; i++) {
    const x = (i + 0.5) * (size / 6);
    drawSnowflake(x, size * 0.5, 48, "#fef08a");
    drawSnowflake(x + 85, size * 0.2, 26, "rgba(255, 255, 255, 0.75)");
    drawSnowflake(x - 45, size * 0.8, 26, "rgba(255, 255, 255, 0.75)");
  }

  // Embossed Merry Christmas typography ribbon
  ctx.font = "bold 28px 'Courier New', monospace, sans-serif";
  ctx.fillStyle = "#fef9c3";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("★ MERRY CHRISTMAS 2026 ★ GABVIA ★ MERRY CHRISTMAS 2026 ★", size / 2, size * 0.31);
  ctx.fillText("★ PEACE • JOY • LOVE ★ DECEMBER 2026 ★ PEACE • JOY • LOVE ★", size / 2, size * 0.69);

  const texture = new THREE.CanvasTexture(canvas);
  texture.anisotropy = 8;
  texture.needsUpdate = true;
  return texture;
}

export function Christmas3D({
  className = "",
  theme = "dark",
}: Christmas3DProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const isDark = theme === "dark";

  const [activeLandmark, setActiveLandmark] = useState<number | null>(null);
  const [displayMode, setDisplayMode] = useState<"tree" | "ornament">("tree");
  const [isRotating, setIsRotating] = useState(true);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = container.clientWidth;
    const height = container.clientHeight;

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(isDark ? 0x070a0f : 0xf8fafc, 0.055);

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.set(0, 0.55, 4.6);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    const masterGroup = new THREE.Group();
    scene.add(masterGroup);

    // =========================================================================
    // 1. 3D CHRISTMAS TREE GROUP
    // =========================================================================
    const treeGroup = new THREE.Group();
    treeGroup.position.y = -0.15;
    masterGroup.add(treeGroup);

    // Trunk
    const trunkGeo = new THREE.CylinderGeometry(0.18, 0.24, 0.55, 16);
    const trunkMat = new THREE.MeshStandardMaterial({
      color: 0x5c3a21,
      roughness: 0.85,
      metalness: 0.1,
    });
    const trunk = new THREE.Mesh(trunkGeo, trunkMat);
    trunk.position.y = -1.1;
    treeGroup.add(trunk);

    // Snowy base disc
    const baseGeo = new THREE.CylinderGeometry(1.15, 1.25, 0.14, 48);
    const baseMat = new THREE.MeshStandardMaterial({
      color: isDark ? 0xe2e8f0 : 0xffffff,
      roughness: 0.4,
      metalness: 0.15,
    });
    const snowBase = new THREE.Mesh(baseGeo, baseMat);
    snowBase.position.y = -1.35;
    treeGroup.add(snowBase);

    // Layered pine tiers (4 lush emerald cones)
    const pineMatDark = new THREE.MeshStandardMaterial({
      color: 0x047857,
      roughness: 0.55,
      metalness: 0.15,
    });
    const pineMatLight = new THREE.MeshStandardMaterial({
      color: 0x059669,
      roughness: 0.5,
      metalness: 0.2,
    });

    const tiers = [
      { radius: 1.15, height: 0.95, y: -0.55, mat: pineMatDark },
      { radius: 0.92, height: 0.88, y: 0.0, mat: pineMatLight },
      { radius: 0.68, height: 0.8, y: 0.52, mat: pineMatDark },
      { radius: 0.42, height: 0.68, y: 0.98, mat: pineMatLight },
    ];

    const tierGeos: THREE.ConeGeometry[] = [];
    tiers.forEach((t) => {
      const geo = new THREE.ConeGeometry(t.radius, t.height, 28);
      tierGeos.push(geo);
      const mesh = new THREE.Mesh(geo, t.mat);
      mesh.position.y = t.y;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      treeGroup.add(mesh);
    });

    // Radiant Golden Tree-Topper Star (Octahedron + Halo)
    const starGeo = new THREE.OctahedronGeometry(0.22, 0);
    const starMat = new THREE.MeshStandardMaterial({
      color: 0xfef08a,
      emissive: 0xfacc15,
      emissiveIntensity: 1.2,
      metalness: 0.8,
      roughness: 0.15,
    });
    const starTopper = new THREE.Mesh(starGeo, starMat);
    starTopper.position.y = 1.44;
    treeGroup.add(starTopper);

    // Metallic Bauble Ornaments & Twinkling Fairy Lights spiraling around the tree
    const baubleGeo = new THREE.SphereGeometry(0.075, 16, 16);
    const baublePalette = [0xef4444, 0xfacc15, 0x38bdf8, 0xf97316, 0xffffff, 0xe11d48];
    const baubleMeshes: THREE.Mesh[] = [];
    const baubleMats: THREE.MeshStandardMaterial[] = [];

    for (let i = 0; i < 28; i++) {
      const t = i / 28; // 0 at bottom, 1 near top
      const y = -0.88 + t * 2.02;
      const coneRadiusAtY = 1.08 * (1 - t * 0.78);
      const angle = i * 1.18;
      const colorHex = baublePalette[i % baublePalette.length];

      const mat = new THREE.MeshStandardMaterial({
        color: colorHex,
        emissive: colorHex,
        emissiveIntensity: i % 2 === 0 ? 0.45 : 0.25,
        metalness: 0.85,
        roughness: 0.18,
      });
      baubleMats.push(mat);

      const bauble = new THREE.Mesh(baubleGeo, mat);
      bauble.position.set(
        Math.cos(angle) * coneRadiusAtY,
        y,
        Math.sin(angle) * coneRadiusAtY
      );
      baubleMeshes.push(bauble);
      treeGroup.add(bauble);
    }

    // Small festive gift boxes around the snowy base
    const giftGeo = new THREE.BoxGeometry(0.28, 0.22, 0.28);
    const giftSpecs = [
      { x: 0.62, z: 0.48, color: 0xdc2626, rot: 0.3 },
      { x: -0.66, z: 0.38, color: 0xfacc15, rot: -0.4 },
      { x: 0.18, z: -0.72, color: 0x2563eb, rot: 0.6 },
    ];
    giftSpecs.forEach((g) => {
      const gMat = new THREE.MeshStandardMaterial({
        color: g.color,
        metalness: 0.35,
        roughness: 0.4,
      });
      const gift = new THREE.Mesh(giftGeo, gMat);
      gift.position.set(g.x, -1.17, g.z);
      gift.rotation.y = g.rot;
      treeGroup.add(gift);
    });

    // =========================================================================
    // 2. ALTERNATIVE MODE: 3D CHRISTMAS ORNAMENT BAUBLE
    // =========================================================================
    const ornamentGroup = new THREE.Group();
    const ornamentTex = createOrnamentTexture();
    const ornamentGeo = new THREE.SphereGeometry(1.18, 48, 48);
    const ornamentMat = new THREE.MeshStandardMaterial({
      map: ornamentTex,
      metalness: 0.72,
      roughness: 0.22,
    });
    const ornamentMesh = new THREE.Mesh(ornamentGeo, ornamentMat);
    ornamentGroup.add(ornamentMesh);

    // Golden Crown Cap on top of the bauble
    const capGeo = new THREE.CylinderGeometry(0.24, 0.3, 0.22, 24);
    const capMat = new THREE.MeshStandardMaterial({
      color: 0xfacc15,
      metalness: 0.9,
      roughness: 0.2,
    });
    const capMesh = new THREE.Mesh(capGeo, capMat);
    capMesh.position.y = 1.2;
    ornamentGroup.add(capMesh);

    const ringHookGeo = new THREE.TorusGeometry(0.14, 0.03, 12, 28);
    const ringHook = new THREE.Mesh(ringHookGeo, capMat);
    ringHook.position.y = 1.4;
    ornamentGroup.add(ringHook);

    ornamentGroup.visible = false;
    masterGroup.add(ornamentGroup);

    // =========================================================================
    // 3. ORBITING LANDMARK BEACONS
    // =========================================================================
    const landmarkGroup = new THREE.Group();
    masterGroup.add(landmarkGroup);

    const orbitRingGeo = new THREE.RingGeometry(2.5, 2.54, 64);
    const orbitRingMat = new THREE.MeshBasicMaterial({
      color: isDark ? 0xfacc15 : 0xdc2626,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.2,
    });
    const orbitRing = new THREE.Mesh(orbitRingGeo, orbitRingMat);
    orbitRing.rotation.x = Math.PI / 2.3;
    landmarkGroup.add(orbitRing);

    const beaconMeshes: THREE.Mesh[] = [];
    CHRISTMAS_LANDMARKS.forEach((lm) => {
      const beaconGeo = new THREE.SphereGeometry(0.085, 16, 16);
      const beaconMat = new THREE.MeshStandardMaterial({
        color: new THREE.Color(lm.color),
        emissive: new THREE.Color(lm.color),
        emissiveIntensity: 0.85,
        metalness: 0.5,
        roughness: 0.2,
      });
      const beacon = new THREE.Mesh(beaconGeo, beaconMat);

      const x = Math.cos(lm.angle) * lm.r;
      const z = Math.sin(lm.angle) * lm.r * 0.45;
      const y = Math.sin(lm.angle * 2) * 0.28;
      beacon.position.set(x, y, z);

      const glowGeo = new THREE.RingGeometry(0.12, 0.17, 16);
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

    // =========================================================================
    // 4. 3D FALLING SNOW & GOLDEN STARDUST PARTICLES
    // =========================================================================
    const particleCount = 160;
    const particleGeo = new THREE.BufferGeometry();
    const particlePositions = new Float32Array(particleCount * 3);
    const particleColors = new Float32Array(particleCount * 3);

    const snowPalette = [
      new THREE.Color("#ffffff"),
      new THREE.Color("#e0f2fe"),
      new THREE.Color("#fef08a"),
      new THREE.Color("#fca5a5"),
      new THREE.Color("#86efac"),
    ];

    for (let i = 0; i < particleCount; i++) {
      particlePositions[i * 3] = (Math.random() - 0.5) * 8;
      particlePositions[i * 3 + 1] = (Math.random() - 0.5) * 6;
      particlePositions[i * 3 + 2] = (Math.random() - 0.5) * 6;

      const col = snowPalette[i % 4 === 0 ? Math.floor(Math.random() * snowPalette.length) : 0];
      particleColors[i * 3] = col.r;
      particleColors[i * 3 + 1] = col.g;
      particleColors[i * 3 + 2] = col.b;
    }

    particleGeo.setAttribute("position", new THREE.BufferAttribute(particlePositions, 3));
    particleGeo.setAttribute("color", new THREE.BufferAttribute(particleColors, 3));

    const particleMat = new THREE.PointsMaterial({
      size: 0.055,
      vertexColors: true,
      transparent: true,
      opacity: 0.8,
    });
    const particleSystem = new THREE.Points(particleGeo, particleMat);
    scene.add(particleSystem);

    // =========================================================================
    // 5. WARM HOLIDAY LIGHTING
    // =========================================================================
    const ambientLight = new THREE.AmbientLight(isDark ? 0xffffff : 0xfffbeb, isDark ? 1.25 : 1.5);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(0xfef3c7, 2.4);
    keyLight.position.set(4, 6, 5);
    keyLight.castShadow = true;
    scene.add(keyLight);

    const redFill = new THREE.PointLight(0xef4444, 2.2, 10);
    redFill.position.set(-4, -1, 3);
    scene.add(redFill);

    const greenRim = new THREE.PointLight(0x10b981, 2.2, 10);
    greenRim.position.set(3, 3, -4);
    scene.add(greenRim);

    const starLight = new THREE.PointLight(0xfacc15, 2.0, 6);
    starLight.position.set(0, 1.6, 0.5);
    scene.add(starLight);

    // =========================================================================
    // 6. INTERACTIVE DRAG & ANIMATION LOOP
    // =========================================================================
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
      targetRotX = Math.max(-0.55, Math.min(0.55, targetRotX));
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
      targetRotX = Math.max(-0.55, Math.min(0.55, targetRotX));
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

    // Apply initial display mode
    treeGroup.visible = displayMode === "tree";
    ornamentGroup.visible = displayMode === "ornament";

    let animId: number;
    const clock = new THREE.Clock();

    const animate = () => {
      const delta = clock.getDelta();
      const elapsed = clock.getElapsedTime();

      if (isRotating && !isDragging) {
        targetRotY += delta * 0.48;
      }

      masterGroup.rotation.y += (targetRotY - masterGroup.rotation.y) * 0.08;
      masterGroup.rotation.x += (targetRotX - masterGroup.rotation.x) * 0.08;
      masterGroup.position.y = Math.sin(elapsed * 1.4) * 0.05;

      // Spin the tree topper star & twinkle baubles
      starTopper.rotation.y = elapsed * 1.6;
      const starPulse = 1 + Math.sin(elapsed * 4) * 0.1;
      starTopper.scale.set(starPulse, starPulse, starPulse);

      baubleMats.forEach((mat, idx) => {
        mat.emissiveIntensity = 0.25 + 0.45 * (0.5 + 0.5 * Math.sin(elapsed * 3.2 + idx * 0.9));
      });

      // Gently fall snow particles
      const posArr = particleGeo.attributes.position.array as Float32Array;
      for (let i = 0; i < particleCount; i++) {
        posArr[i * 3 + 1] -= delta * 0.38;
        if (posArr[i * 3 + 1] < -3) {
          posArr[i * 3 + 1] = 3;
        }
      }
      particleGeo.attributes.position.needsUpdate = true;
      particleSystem.rotation.y = elapsed * 0.05;

      beaconMeshes.forEach((b, idx) => {
        const glow = b.children[0] as THREE.Mesh;
        if (glow) {
          const s = 1 + Math.sin(elapsed * 3 + idx) * 0.25;
          glow.scale.set(s, s, s);
          glow.lookAt(camera.position);
        }
      });

      renderer.render(scene, camera);
      animId = requestAnimationFrame(animate);
    };

    animate();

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

      ornamentTex.dispose();
      trunkGeo.dispose();
      baseGeo.dispose();
      tierGeos.forEach((g) => g.dispose());
      starGeo.dispose();
      baubleGeo.dispose();
      giftGeo.dispose();
      ornamentGeo.dispose();
      capGeo.dispose();
      ringHookGeo.dispose();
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
            onClick={() => setDisplayMode((prev) => (prev === "tree" ? "ornament" : "tree"))}
            className={`px-2.5 py-1 rounded-full text-[10px] font-mono font-bold border transition-all cursor-pointer backdrop-blur-md ${
              isDark
                ? "bg-zinc-950/80 border-red-500/40 text-amber-300 hover:bg-zinc-900"
                : "bg-white/90 border-red-300 text-red-900 hover:bg-white"
            }`}
          >
            {displayMode === "tree" ? "3D CHRISTMAS TREE" : "FESTIVE ORNAMENT"}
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
      </div>

      {/* Floating Interactive Holiday Landmarks */}
      <div className="absolute top-14 left-3 flex flex-col gap-1.5 pointer-events-auto z-10 max-w-[215px]">
        {CHRISTMAS_LANDMARKS.map((lm, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => setActiveLandmark(activeLandmark === idx ? null : idx)}
            className={`text-left p-1.5 px-2.5 rounded-xl border text-[10px] font-mono transition-all backdrop-blur-md cursor-pointer ${
              activeLandmark === idx
                ? "border-red-500 bg-red-950/90 text-white shadow-lg shadow-red-950/40"
                : isDark
                ? "border-zinc-800/80 bg-zinc-950/60 text-zinc-400 hover:text-zinc-200 hover:border-zinc-700"
                : "border-zinc-200 bg-white/80 text-zinc-600 hover:text-zinc-950 hover:bg-white"
            }`}
          >
            <div className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ backgroundColor: lm.color }} />
              <span className="font-bold truncate">{lm.name}</span>
            </div>
            {activeLandmark === idx && (
              <p className="mt-1 text-[9px] font-sans leading-tight text-amber-200 animate-in fade-in duration-150">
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
