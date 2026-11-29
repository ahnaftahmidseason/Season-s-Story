"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { CHAPTER_05_SCENES } from "@/data/storyChaptersData";

interface Chapter05InkRevealProps {
  visible: boolean;
  onFloodStateChange: (flooded: boolean) => void;
}

interface InkBlob {
  x: number;
  y: number;
  vx: number;
  vy: number;
  baseR: number;
  age: number;
  life: number;
  angle: number;
  stretch: number;
  seed: number;
  isSplatter: boolean;
}

const MASK_SCALE = 0.45; // Half-res metaball field -> ultra-smooth liquid edges & <0.6ms threshold pass
const MAX_BLOBS = 135;

export default function Chapter05InkReveal({
  visible,
  onFloodStateChange,
}: Chapter05InkRevealProps) {
  const [activeSceneIdx, setActiveSceneIdx] = useState(0);
  const [isFlooded, setIsFlooded] = useState(false);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const displayCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const headlineRef = useRef<HTMLHeadingElement | null>(null);

  const visibleRef = useRef(visible);
  const activeSceneRef = useRef(activeSceneIdx);
  const isFloodedRef = useRef(isFlooded);
  const floodStateRef = useRef({ progress: 0 });

  useEffect(() => {
    visibleRef.current = visible;
  }, [visible]);

  useEffect(() => {
    activeSceneRef.current = activeSceneIdx;
  }, [activeSceneIdx]);

  useEffect(() => {
    isFloodedRef.current = isFlooded;
  }, [isFlooded]);

  const triggerFullFlood = useCallback(() => {
    setIsFlooded(true);
    onFloodStateChange(true);
    gsap.killTweensOf(floodStateRef.current);
    gsap.to(floodStateRef.current, {
      progress: 1,
      duration: 0.9,
      ease: "power3.inOut",
    });
  }, [onFloodStateChange]);

  const exitFullFlood = useCallback(() => {
    setIsFlooded(false);
    onFloodStateChange(false);
    gsap.killTweensOf(floodStateRef.current);
    gsap.to(floodStateRef.current, {
      progress: 0,
      duration: 0.85,
      ease: "power3.inOut",
    });
  }, [onFloodStateChange]);

  // ESC key exits Full Flood Reveal back to liquid ink mode
  useEffect(() => {
    if (!visible) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isFloodedRef.current) {
        exitFullFlood();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [exitFullFlood, visible]);

  // 60 FPS Organic Liquid-Ink Metaball Reveal + Pixel-Exact Text Inversion Engine
  useEffect(() => {
    const displayCanvas = displayCanvasRef.current;
    if (!displayCanvas) return;
    const ctx = displayCanvas.getContext("2d");
    if (!ctx) return;

    const maskCanvas = document.createElement("canvas");
    const maskCtx = maskCanvas.getContext("2d", { willReadFrequently: true });
    if (!maskCtx) return;

    // Preload Chapter 05 comic images
    const images: (HTMLImageElement | null)[] = CHAPTER_05_SCENES.map((s) => {
      const img = new Image();
      img.decoding = "async";
      img.src = s.src;
      return img;
    });

    let width = window.innerWidth;
    let height = Math.max(1, window.innerHeight);
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let maskW = Math.max(1, Math.round(width * MASK_SCALE));
    let maskH = Math.max(1, Math.round(height * MASK_SCALE));

    let cachedTextCenterX = width * 0.5;
    let cachedTextCenterY = height * 0.5;
    let cachedFont = '800 160px "Oswald", sans-serif';
    let cachedLetterSpacing = "-0.04em";

    const syncHeadlineMetrics = () => {
      const hEl = headlineRef.current;
      if (!hEl) return;
      const rect = hEl.getBoundingClientRect();
      const cs = window.getComputedStyle(hEl);
      cachedTextCenterX = rect.left + rect.width * 0.5;
      cachedTextCenterY = rect.top + rect.height * 0.5;
      cachedFont = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
      cachedLetterSpacing = cs.letterSpacing || "-0.04em";
    };

    const resize = () => {
      width = window.innerWidth;
      height = Math.max(1, window.innerHeight);
      dpr = Math.min(window.devicePixelRatio || 1, 2);

      displayCanvas.width = Math.round(width * dpr);
      displayCanvas.height = Math.round(height * dpr);
      displayCanvas.style.width = `${width}px`;
      displayCanvas.style.height = `${height}px`;

      maskW = Math.max(1, Math.round(width * MASK_SCALE));
      maskH = Math.max(1, Math.round(height * MASK_SCALE));
      maskCanvas.width = maskW;
      maskCanvas.height = maskH;

      syncHeadlineMetrics();
    };
    resize();

    if (typeof document !== "undefined" && document.fonts?.ready) {
      document.fonts.ready.then(syncHeadlineMetrics);
    }

    const blobs: InkBlob[] = [];
    let lastPointerX = width * 0.5;
    let lastPointerY = height * 0.5;
    let hasPointer = false;
    let lastPointerMoveAt = performance.now() - 2600; // Start autonomous drift smoothly if idle
    let smoothParallaxX = 0;
    let smoothParallaxY = 0;
    let targetParallaxX = 0;
    let targetParallaxY = 0;
    let autoSpawnAcc = 0;

    const spawnBlob = (
      x: number,
      y: number,
      vx: number,
      vy: number,
      speed: number,
      isSplatter = false
    ) => {
      if (blobs.length >= MAX_BLOBS) blobs.shift();
      const angle = Math.atan2(vy, vx);
      const baseR = isSplatter
        ? 4 + Math.random() * 6.5
        : (width < 768 ? 44 : 62) + Math.min(44, speed * 0.85) + (Math.random() - 0.5) * 16;

      blobs.push({
        x,
        y,
        vx: isSplatter
          ? vx * 0.24 + (Math.random() - 0.5) * 65
          : vx * 0.04 + (Math.random() - 0.5) * 12,
        vy: isSplatter
          ? vy * 0.24 + (Math.random() - 0.5) * 65
          : vy * 0.04 + (Math.random() - 0.5) * 12,
        baseR,
        age: 0,
        life: isSplatter ? 0.85 + Math.random() * 0.55 : 1.8 + (Math.random() - 0.5) * 0.25,
        angle,
        stretch: isSplatter ? 1.15 : 1 + Math.min(0.75, speed * 0.022),
        seed: Math.random() * 100,
        isSplatter,
      });
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!visibleRef.current) return;
      const x = e.clientX;
      const y = e.clientY;
      targetParallaxX = ((x / width) * 2 - 1) * -18;
      targetParallaxY = ((y / height) * 2 - 1) * -14;

      if (!hasPointer) {
        lastPointerX = x;
        lastPointerY = y;
        hasPointer = true;
      }

      const dx = x - lastPointerX;
      const dy = y - lastPointerY;
      const dist = Math.hypot(dx, dy);

      if (dist > 3) {
        lastPointerMoveAt = performance.now();
        const steps = Math.min(4, Math.max(1, Math.floor(dist / 24)));
        for (let s = 1; s <= steps; s++) {
          const t = s / steps;
          spawnBlob(lastPointerX + dx * t, lastPointerY + dy * t, dx, dy, dist, false);
        }
        // Tiny secondary ink splatter droplets flaking off during fast sweeps (4–10px)
        if (dist > 14) {
          const splats = dist > 36 ? 3 : 1;
          for (let k = 0; k < splats; k++) {
            const perp = Math.atan2(dy, dx) + (Math.random() > 0.5 ? 1 : -1) * (0.6 + Math.random() * 1.0);
            const off = 18 + Math.random() * 28;
            spawnBlob(
              x + Math.cos(perp) * off,
              y + Math.sin(perp) * off,
              dx,
              dy,
              dist,
              true
            );
          }
        }
        lastPointerX = x;
        lastPointerY = y;
      }
    };

    const onTouchMove = (e: TouchEvent) => {
      if (!visibleRef.current || e.touches.length === 0) return;
      const touch = e.touches[0];
      const x = touch.clientX;
      const y = touch.clientY;
      const dx = x - lastPointerX;
      const dy = y - lastPointerY;
      const dist = Math.hypot(dx, dy);
      lastPointerMoveAt = performance.now();
      if (dist > 4) {
        spawnBlob(x, y, dx, dy, dist, false);
        lastPointerX = x;
        lastPointerY = y;
      }
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: true });
    window.addEventListener("resize", resize);

    let rafId = 0;
    let prevNow = performance.now();

    // Organic flood centers for the 0.9s expanding liquid-ink Full Flood Reveal
    const floodSeeds = [
      { rx: 0.14, ry: 0.88, delay: 0.0, scale: 1.25 },
      { rx: 0.50, ry: 0.52, delay: 0.08, scale: 1.35 },
      { rx: 0.28, ry: 0.36, delay: 0.14, scale: 1.15 },
      { rx: 0.78, ry: 0.68, delay: 0.16, scale: 1.22 },
      { rx: 0.82, ry: 0.24, delay: 0.22, scale: 1.18 },
      { rx: 0.45, ry: 0.18, delay: 0.20, scale: 1.15 },
    ];

    const render = (now: number) => {
      rafId = requestAnimationFrame(render);
      const dt = Math.min(0.05, (now - prevNow) * 0.001);
      prevNow = now;

      if (!visibleRef.current) return;

      const flood = floodStateRef.current.progress;
      smoothParallaxX += (targetParallaxX - smoothParallaxX) * 0.08;
      smoothParallaxY += (targetParallaxY - smoothParallaxY) * 0.08;

      // Autonomous organic ink brush drift after 2.5s of idle (or on touch/mobile)
      const idleMs = now - lastPointerMoveAt;
      if (idleMs > 2500 && flood < 0.05) {
        autoSpawnAcc += dt;
        if (autoSpawnAcc >= 0.065) {
          autoSpawnAcc = 0;
          const t = now * 0.00072;
          const ax = width * (0.5 + Math.sin(t) * 0.27);
          const ay = height * (0.5 + Math.sin(t * 2.0) * 0.11);
          const avx = Math.cos(t) * 28;
          const avy = Math.cos(t * 2.0) * 18;
          spawnBlob(ax, ay, avx, avy, 18, false);
        }
      }

      // 1. Update & draw metaball field onto half-res maskCanvas
      maskCtx.clearRect(0, 0, maskW, maskH);
      let hasMaskPixels = flood > 0.004;

      for (let i = blobs.length - 1; i >= 0; i--) {
        const b = blobs[i];
        b.age += dt;
        if (b.age >= b.life) {
          blobs.splice(i, 1);
          continue;
        }
        hasMaskPixels = true;

        // Subtle curl/drift noise motion
        const curlX = Math.sin(now * 0.0016 + b.seed + b.y * 0.008) * 14;
        const curlY = Math.cos(now * 0.0014 + b.seed * 1.3 + b.x * 0.008) * 14;
        b.x += (b.vx + curlX) * dt;
        b.y += (b.vy + curlY) * dt;
        b.vx *= 0.93;
        b.vy *= 0.93;

        const norm = b.age / b.life;
        // Organic ink bleed-in (0..12%), then slow shrink-and-evaporate (12%..100%)
        const growth = norm < 0.12 ? 0.55 + (norm / 0.12) * 0.52 : 1.07 - ((norm - 0.12) / 0.88) * 0.82;
        const alpha = norm < 0.1 ? norm / 0.1 : Math.pow(1 - (norm - 0.1) / 0.9, 1.25);

        const r = Math.max(2, b.baseR * growth * MASK_SCALE);
        const mx = b.x * MASK_SCALE;
        const my = b.y * MASK_SCALE;

        maskCtx.save();
        maskCtx.translate(mx, my);
        maskCtx.rotate(b.angle);
        maskCtx.scale(b.stretch, 1 / Math.sqrt(b.stretch));

        const grad = maskCtx.createRadialGradient(0, 0, r * 0.08, 0, 0, r);
        grad.addColorStop(0, `rgba(0, 0, 0, ${Math.min(1, alpha * 0.96).toFixed(3)})`);
        grad.addColorStop(0.55, `rgba(0, 0, 0, ${(alpha * 0.45).toFixed(3)})`);
        grad.addColorStop(1, "rgba(0, 0, 0, 0)");

        maskCtx.fillStyle = grad;
        maskCtx.beginPath();
        maskCtx.arc(0, 0, r, 0, Math.PI * 2);
        maskCtx.fill();
        maskCtx.restore();
      }

      // Expanding organic liquid-ink flood blooms when REVEAL FULL MEMORY is triggered
      if (flood > 0.004) {
        const diag = Math.hypot(maskW, maskH);
        for (const fs of floodSeeds) {
          const localT = Math.max(0, Math.min(1, (flood - fs.delay) / (1 - fs.delay)));
          if (localT <= 0) continue;
          const r = localT * localT * diag * 0.72 * fs.scale + localT * 60;
          const fx = fs.rx * maskW;
          const fy = fs.ry * maskH;
          const grad = maskCtx.createRadialGradient(fx, fy, r * 0.45, fx, fy, r);
          grad.addColorStop(0, "rgba(0, 0, 0, 1)");
          grad.addColorStop(0.75, "rgba(0, 0, 0, 0.82)");
          grad.addColorStop(1, "rgba(0, 0, 0, 0)");
          maskCtx.fillStyle = grad;
          maskCtx.beginPath();
          maskCtx.arc(fx, fy, r, 0, Math.PI * 2);
          maskCtx.fill();
        }
      }

      // 2. Fast Metaball Alpha-Threshold Pass (turns soft overlapping blobs into organic liquid ink!)
      if (hasMaskPixels && flood < 0.995) {
        const imgData = maskCtx.getImageData(0, 0, maskW, maskH);
        const data = imgData.data;
        const low = 82; // ~0.32
        const high = 128; // ~0.50
        const invRange = 1 / (high - low);

        for (let p = 3; p < data.length; p += 4) {
          const a = data[p];
          if (a <= low) {
            data[p] = 0;
          } else if (a >= high) {
            data[p] = 255;
          } else {
            const t = (a - low) * invRange;
            // Smoothstep for anti-aliased liquid ink meniscus
            data[p] = Math.round(t * t * (3 - 2 * t) * 255);
          }
        }
        maskCtx.putImageData(imgData, 0, 0);
      }

      // 3. Render Hidden Memory Artwork + Inverted Luminous Ivory "TWO YEARS" onto displayCanvas
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.globalCompositeOperation = "source-over";
      ctx.clearRect(0, 0, width, height);

      if (!hasMaskPixels) return;

      const activeImg = images[activeSceneRef.current];
      if (activeImg && activeImg.complete && activeImg.naturalWidth > 0) {
        // Full-bleed object-cover + subtle mouse parallax
        const pad = 42;
        const targetW = width + pad * 2;
        const targetH = height + pad * 2;
        const imgAspect = activeImg.naturalWidth / activeImg.naturalHeight;
        const boxAspect = targetW / targetH;
        let drawW = targetW;
        let drawH = targetH;
        if (imgAspect > boxAspect) {
          drawW = targetH * imgAspect;
        } else {
          drawH = targetW / imgAspect;
        }
        const drawX = (width - drawW) * 0.5 + smoothParallaxX * (1 - flood * 0.5);
        const drawY = (height - drawH) * 0.5 + smoothParallaxY * (1 - flood * 0.5);
        ctx.drawImage(activeImg, drawX, drawY, drawW, drawH);
      } else {
        ctx.fillStyle = "#161618";
        ctx.fillRect(0, 0, width, height);
      }

      // Subtle atmospheric scrim inside ink so inverted ivory typography pops cleanly
      const scrimAlpha = 0.28 * (1 - flood * 0.78);
      if (scrimAlpha > 0.01) {
        ctx.fillStyle = `rgba(14, 13, 12, ${scrimAlpha.toFixed(3)})`;
        ctx.fillRect(0, 0, width, height);
      }

      // Exact pixel-aligned inverted luminous ivory "TWO YEARS" headline
      const textOpacity = Math.max(0, 1 - flood * 1.45);
      if (textOpacity > 0.01) {
        ctx.save();
        ctx.font = cachedFont;
        if ("letterSpacing" in ctx) {
          (ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing =
            cachedLetterSpacing;
        }
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillStyle = `rgba(247, 245, 239, ${textOpacity.toFixed(3)})`;
        ctx.fillText("TWO YEARS", cachedTextCenterX, cachedTextCenterY + 2);
        ctx.restore();
      }

      // 4. Mask the hidden memory + inverted text strictly through the organic liquid-ink metaballs
      if (flood < 0.995) {
        ctx.globalCompositeOperation = "destination-in";
        ctx.imageSmoothingEnabled = true;
        ctx.drawImage(maskCanvas, 0, 0, width, height);
        ctx.globalCompositeOperation = "source-over";
      }
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("resize", resize);
    };
  }, []);

  const activeScene = CHAPTER_05_SCENES[activeSceneIdx] ?? CHAPTER_05_SCENES[0];

  return (
    <div
      ref={stageRef}
      className="relative w-full h-full overflow-hidden bg-[#eceae4] text-[#111214] select-none"
    >
      {/* Front Silent Layer: Stark Matte Stone-Paper Canvas + Massive Condensed "TWO YEARS" */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <h2
          ref={headlineRef}
          className="font-oswald font-extrabold uppercase tracking-[-0.04em] leading-[0.88] text-[#111214] whitespace-nowrap"
          style={{ fontSize: "clamp(4.2rem, 13vw, 13.5rem)" }}
        >
          TWO YEARS
        </h2>
      </div>

      {/* Liquid-Ink Metaball Reveal Layer (Hidden Comic Artwork + Inverted Ivory "TWO YEARS") */}
      <canvas
        ref={displayCanvasRef}
        className="absolute inset-0 z-10 pointer-events-none"
        aria-hidden="true"
      />

      {/* Minimal Floating Editorial Controls (ZERO Cards, ZERO Borders) */}
      {/* Top-Left: Chapter 05 · 2022–2024 + 2-Line Bangla Story */}
      <div
        className={`fixed top-7 sm:top-9 left-6 sm:left-10 md:left-12 z-20 max-w-[340px] sm:max-w-[420px] transition-all duration-500 ${
          isFlooded
            ? "text-[#f7f5ef] drop-shadow-[0_2px_12px_rgba(0,0,0,0.65)]"
            : "text-[#111214]"
        }`}
      >
        <div className="text-[10.5px] font-mono tracking-[0.24em] uppercase opacity-65 mb-2">
          Chapter 05 · 2022–2024
        </div>
        <p className="font-bn text-[15px] sm:text-[16.5px] leading-[1.7] opacity-90">
          {activeScene.captionBn}
        </p>
      </div>

      {/* Top-Right: Minimal 2-Item Switcher (01 · The Silence / 02 · Still Alive) */}
      <nav
        aria-label="Chapter 05 memories"
        className={`fixed top-7 sm:top-9 right-6 sm:right-10 md:right-12 z-20 flex flex-col items-end gap-1.5 transition-colors duration-500 ${
          isFlooded
            ? "text-[#f7f5ef] drop-shadow-[0_2px_10px_rgba(0,0,0,0.6)]"
            : "text-[#111214]"
        }`}
      >
        {CHAPTER_05_SCENES.map((scene, idx) => {
          const active = activeSceneIdx === idx;
          return (
            <button
              key={scene.id}
              type="button"
              onClick={() => setActiveSceneIdx(idx)}
              className={`text-[11px] font-mono tracking-[0.14em] uppercase text-right transition-opacity duration-300 ${
                active ? "opacity-100 font-semibold" : "opacity-42 hover:opacity-80"
              }`}
            >
              {scene.switchLabel}
            </button>
          );
        })}
      </nav>

      {/* Bottom-Left: Clean Dark Pill "REVEAL FULL MEMORY →" / "← Back to Ink" */}
      <div className="fixed bottom-7 sm:bottom-9 left-6 sm:left-10 md:left-12 z-20">
        {!isFlooded ? (
          <button
            type="button"
            onClick={triggerFullFlood}
            className="px-5 py-2.5 rounded-full bg-[#111214] text-[#f7f5ef] text-[10.5px] font-mono font-medium tracking-[0.2em] uppercase hover:bg-[#24262b] transition-colors"
          >
            REVEAL FULL MEMORY →
          </button>
        ) : (
          <button
            type="button"
            onClick={exitFullFlood}
            className="px-5 py-2.5 rounded-full bg-[#f7f5ef]/92 text-[#111214] text-[10.5px] font-mono font-medium tracking-[0.2em] uppercase hover:bg-white transition-colors shadow-[0_10px_28px_rgba(0,0,0,0.35)]"
          >
            ← Back to Ink
          </button>
        )}
      </div>

      {/* Bottom-Right: Tiny Muted Hint (11px, 50% opacity) */}
      <div
        className={`fixed bottom-8 sm:bottom-10 right-6 sm:right-10 md:right-12 z-20 text-[11px] tracking-[0.06em] pointer-events-none transition-opacity duration-500 ${
          isFlooded ? "opacity-0" : "text-[#111214]/50 opacity-100"
        }`}
      >
        Move cursor to unveil
      </div>
    </div>
  );
}
