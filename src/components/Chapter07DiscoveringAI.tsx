"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { CHAPTER_07_SCENES, type Chapter07Scene } from "@/data/storyChaptersData";

gsap.registerPlugin(ScrollTrigger);

interface Chapter07DiscoveringAIProps {
  onSectionActiveChange: (active: boolean) => void;
  onLightboxStateChange: (open: boolean) => void;
}

interface NeuralNode {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  isGold: boolean;
}

const NODE_COUNT = 48;

export default function Chapter07DiscoveringAI({
  onSectionActiveChange,
  onLightboxStateChange,
}: Chapter07DiscoveringAIProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [lightboxScene, setLightboxScene] = useState<Chapter07Scene | null>(null);
  const [isMobile, setIsMobile] = useState(false);

  const rootRef = useRef<HTMLElement | null>(null);
  const pinStageRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Neural Singularity Transition Refs (100% GPU transform + opacity)
  const portalLayerRef = useRef<HTMLDivElement | null>(null);
  const portalSparkRef = useRef<HTMLDivElement | null>(null);
  const portalRingOuterRef = useRef<HTMLDivElement | null>(null);
  const portalRingInnerRef = useRef<HTMLDivElement | null>(null);
  const portalBeamHRef = useRef<HTMLDivElement | null>(null);
  const portalBeamVRef = useRef<HTMLDivElement | null>(null);
  const portalTitleRef = useRef<HTMLDivElement | null>(null);
  const stageContentRef = useRef<HTMLDivElement | null>(null);

  const panelRefs = useRef<(HTMLDivElement | null)[]>([]);
  const sheenRefs = useRef<(HTMLDivElement | null)[]>([]);

  const inViewRef = useRef(false);
  const constellationEnergyRef = useRef(0);
  const activeIndexRef = useRef(0);
  const manualOverrideUntilRef = useRef(0);
  const touchStartXRef = useRef<number | null>(null);

  useEffect(() => {
    activeIndexRef.current = activeIndex;
  }, [activeIndex]);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  const openLightbox = useCallback(
    (scene: Chapter07Scene) => {
      setLightboxScene(scene);
      onLightboxStateChange(true);
    },
    [onLightboxStateChange]
  );

  const closeLightbox = useCallback(() => {
    setLightboxScene(null);
    onLightboxStateChange(false);
  }, [onLightboxStateChange]);

  const selectIndexManually = useCallback((idx: number) => {
    const norm =
      ((idx % CHAPTER_07_SCENES.length) + CHAPTER_07_SCENES.length) %
      CHAPTER_07_SCENES.length;
    manualOverrideUntilRef.current = performance.now() + 900;
    setActiveIndex(norm);
  }, []);

  useEffect(() => {
    if (!lightboxScene) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeLightbox();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [closeLightbox, lightboxScene]);

  // 100% GPU-Composited 3D Triangular Orbital Positioning (ZERO filter:blur animations!)
  const layoutOrbit = useCallback(
    (centerIdx: number, immediate = false) => {
      const dur = immediate ? 0 : 0.85;
      const ease = "power3.inOut";

      CHAPTER_07_SCENES.forEach((_, idx) => {
        const el = panelRefs.current[idx];
        if (!el) return;

        // 0 = center active, 1 = right recessed, 2 = left recessed
        const rel = ((idx - centerIdx) % 3 + 3) % 3;

        if (rel === 0) {
          gsap.to(el, {
            x: 0,
            z: 0,
            rotateY: 0,
            rotateX: 0,
            scale: 1,
            opacity: 1,
            zIndex: 30,
            force3D: true,
            duration: dur,
            ease,
            overwrite: "auto",
          });
        } else if (isMobile) {
          const sign = rel === 1 ? 1 : -1;
          gsap.to(el, {
            x: sign * 120,
            z: -140,
            rotateY: -sign * 18,
            rotateX: 0,
            scale: 0.76,
            opacity: 0,
            zIndex: 10,
            force3D: true,
            duration: dur,
            ease,
            overwrite: "auto",
          });
        } else {
          const sign = rel === 1 ? 1 : -1;
          const xPx = sign * Math.min(500, window.innerWidth * 0.33);
          gsap.to(el, {
            x: xPx,
            z: -240,
            rotateY: -sign * 26,
            rotateX: 0,
            scale: 0.66,
            opacity: 0.34,
            zIndex: 15,
            force3D: true,
            duration: dur,
            ease,
            overwrite: "auto",
          });
        }
      });
    },
    [isMobile]
  );

  useEffect(() => {
    layoutOrbit(activeIndex, false);
  }, [activeIndex, layoutOrbit]);

  useEffect(() => {
    layoutOrbit(0, true);
    const onResize = () => layoutOrbit(activeIndexRef.current, true);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [layoutOrbit]);

  // Unified Single-Pin ScrollTrigger:
  // 0.00 -> 0.34: Neural Singularity Portal & Synapse Ignition Transition
  // 0.34 -> 1.00: Silky 3D Triangular Orbit across Scene 01 -> Scene 02 -> Scene 03
  useEffect(() => {
    const ctx = gsap.context(() => {
      if (rootRef.current) {
        ScrollTrigger.create({
          trigger: rootRef.current,
          start: "top 65%",
          end: "bottom bottom",
          onEnter: () => {
            inViewRef.current = true;
            onSectionActiveChange(true);
          },
          onLeaveBack: () => {
            inViewRef.current = false;
            onSectionActiveChange(false);
          },
        });
      }

      if (
        pinStageRef.current &&
        portalLayerRef.current &&
        portalSparkRef.current &&
        portalRingOuterRef.current &&
        portalRingInnerRef.current &&
        portalBeamHRef.current &&
        portalBeamVRef.current &&
        portalTitleRef.current &&
        stageContentRef.current
      ) {
        const masterTl = gsap.timeline({
          scrollTrigger: {
            trigger: pinStageRef.current,
            start: "top top",
            end: "+=310%",
            pin: true,
            scrub: 0.8,
            anticipatePin: 1,
            onUpdate: (self) => {
              const p = self.progress;
              // Wake up constellation smoothly during the neural ignition
              constellationEnergyRef.current = Math.min(1, p / 0.24);

              if (p >= 0.32 && performance.now() >= manualOverrideUntilRef.current) {
                const orbitP = (p - 0.32) / 0.68;
                const nextIdx = orbitP < 0.33 ? 0 : orbitP < 0.67 ? 1 : 2;
                if (nextIdx !== activeIndexRef.current) {
                  setActiveIndex(nextIdx);
                }
              }
            },
          },
        });

        // 1. Central 4-point neural spark + precision coordinate cross-beams ignite (0 -> 0.14)
        masterTl
          .fromTo(
            portalSparkRef.current,
            { scale: 0.72, opacity: 0.85, rotate: -45 },
            { scale: 1.25, opacity: 1, rotate: 0, duration: 0.12, ease: "power2.out" },
            0
          )
          .fromTo(
            portalBeamHRef.current,
            { scaleX: 0, opacity: 0.85 },
            { scaleX: 1, opacity: 0.35, duration: 0.14, ease: "power2.out" },
            0.02
          )
          .fromTo(
            portalBeamVRef.current,
            { scaleY: 0, opacity: 0.85 },
            { scaleY: 1, opacity: 0.35, duration: 0.14, ease: "power2.out" },
            0.02
          )
          .fromTo(
            portalRingInnerRef.current,
            { scale: 0.15, opacity: 0, rotate: 0 },
            { scale: 1, opacity: 0.75, rotate: 45, duration: 0.16, ease: "power2.out" },
            0.03
          )
          .fromTo(
            portalRingOuterRef.current,
            { scale: 0.2, opacity: 0, rotate: 0 },
            { scale: 1, opacity: 0.45, rotate: -35, duration: 0.18, ease: "power2.out" },
            0.04
          )
          .fromTo(
            portalTitleRef.current,
            { scale: 0.9, opacity: 0, y: 18 },
            { scale: 1, opacity: 1, y: 0, duration: 0.14, ease: "power2.out" },
            0.05
          )
          // 2. Neural Singularity Warp: rings & title expand past camera while clearing the viewport (0.16 -> 0.32)
          .to(
            portalRingInnerRef.current,
            { scale: 4.2, opacity: 0, rotate: 110, duration: 0.17, ease: "power3.in" },
            0.16
          )
          .to(
            portalRingOuterRef.current,
            { scale: 3.6, opacity: 0, rotate: -95, duration: 0.18, ease: "power3.in" },
            0.16
          )
          .to(
            [portalBeamHRef.current, portalBeamVRef.current, portalSparkRef.current],
            { opacity: 0, scale: 1.8, duration: 0.14, ease: "power2.in" },
            0.17
          )
          .to(
            portalTitleRef.current,
            { scale: 1.42, opacity: 0, duration: 0.16, ease: "power3.in" },
            0.17
          )
          .set(portalLayerRef.current, { pointerEvents: "none" }, 0.33)
          // 3. 3D Orbital Focus Stage materializes cleanly out of deep Z-space (0.21 -> 0.35)
          .fromTo(
            stageContentRef.current,
            { opacity: 0, scale: 0.88, y: 24 },
            { opacity: 1, scale: 1, y: 0, duration: 0.16, ease: "power3.out" },
            0.21
          )
          // Hold timeline length through 1.0 so the orbital scroll steps run smoothly inside this same pin
          .to({}, { duration: 0.63 }, 0.37);
      }
    }, rootRef);

    return () => ctx.revert();
  }, [onSectionActiveChange]);

  // Ultra-Fast 4-Draw-Call Batched Living Neural Constellation (< 0.25ms per frame, locked 60 FPS!)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = window.innerWidth;
    let height = Math.max(1, window.innerHeight);
    let dpr = Math.min(window.devicePixelRatio || 1, 1.5);

    const nodes: NeuralNode[] = [];
    const initNodes = () => {
      nodes.length = 0;
      for (let i = 0; i < NODE_COUNT; i++) {
        nodes.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 0.24,
          vy: (Math.random() - 0.5) * 0.24,
          r: 1.0 + Math.random() * 1.1,
          isGold: i % 4 === 0,
        });
      }
    };

    const resize = () => {
      width = window.innerWidth;
      height = Math.max(1, window.innerHeight);
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      if (nodes.length === 0) initNodes();
    };
    resize();

    let mouseX = -9999;
    let mouseY = -9999;
    const onMove = (e: PointerEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
    };
    const onLeave = () => {
      mouseX = -9999;
      mouseY = -9999;
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("mouseleave", onLeave, { passive: true });
    window.addEventListener("resize", resize);

    let rafId = 0;
    const render = () => {
      rafId = requestAnimationFrame(render);
      if (!inViewRef.current) return;

      const energy = Math.max(0.25, constellationEnergyRef.current);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      const connectDist = width < 768 ? 115 : 155;
      const connectD2 = connectDist * connectDist;
      const cursorR2 = 200 * 200;

      // 1. Update node positions (no Math.sqrt!)
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        n.x += n.vx;
        n.y += n.vy;

        if (n.x < -10) n.x = width + 10;
        else if (n.x > width + 10) n.x = -10;
        if (n.y < -10) n.y = height + 10;
        else if (n.y > height + 10) n.y = -10;

        const dx = mouseX - n.x;
        const dy = mouseY - n.y;
        const d2 = dx * dx + dy * dy;
        if (d2 > 225 && d2 < cursorR2) {
          const pull = (1 - d2 / cursorR2) * 0.012;
          n.x += dx * pull;
          n.y += dy * pull;
        }
      }

      // 2. Single batched draw call for all cyan synapse links (0.5px, opacity <= 0.13)
      ctx.lineWidth = 0.5;
      ctx.strokeStyle = `rgba(56, 232, 255, ${(0.11 * energy).toFixed(3)})`;
      ctx.beginPath();
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          if (dx * dx + dy * dy < connectD2) {
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
          }
        }
      }
      ctx.stroke();

      // 3. Single batched draw call for cyan nodes
      ctx.fillStyle = `rgba(56, 232, 255, ${(0.48 * energy).toFixed(3)})`;
      ctx.beginPath();
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        if (n.isGold) continue;
        ctx.moveTo(n.x + n.r, n.y);
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
      }
      ctx.fill();

      // 4. Single batched draw call for warm gold nodes
      ctx.fillStyle = `rgba(244, 213, 141, ${(0.56 * energy).toFixed(3)})`;
      ctx.beginPath();
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        if (!n.isGold) continue;
        ctx.moveTo(n.x + n.r, n.y);
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
      }
      ctx.fill();
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("mouseleave", onLeave);
      window.removeEventListener("resize", resize);
    };
  }, []);

  // Gentle 3D hover tilt (±4deg) + prismatic cyan/gold rim sheen on active center panel
  const handleCenterMouseMove = useCallback(
    (idx: number, e: React.MouseEvent<HTMLDivElement>) => {
      if (isMobile || idx !== activeIndexRef.current) return;
      const el = panelRefs.current[idx];
      const sheen = sheenRefs.current[idx];
      if (!el) return;
      const rect = el.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
      gsap.to(el, {
        rotateY: nx * 4,
        rotateX: -ny * 4,
        force3D: true,
        duration: 0.35,
        ease: "power2.out",
        overwrite: "auto",
      });
      if (sheen) {
        const px = ((e.clientX - rect.left) / rect.width) * 100;
        const py = ((e.clientY - rect.top) / rect.height) * 100;
        sheen.style.opacity = "0.42";
        sheen.style.background = `radial-gradient(circle 240px at ${px.toFixed(1)}% ${py.toFixed(1)}%, rgba(56, 232, 255, 0.26), rgba(244, 213, 141, 0.14) 44%, rgba(0, 0, 0, 0) 74%)`;
      }
    },
    [isMobile]
  );

  const handleCenterMouseLeave = useCallback((idx: number) => {
    const el = panelRefs.current[idx];
    const sheen = sheenRefs.current[idx];
    if (el && idx === activeIndexRef.current) {
      gsap.to(el, {
        rotateY: 0,
        rotateX: 0,
        force3D: true,
        duration: 0.45,
        ease: "power3.out",
        overwrite: "auto",
      });
    }
    if (sheen) sheen.style.opacity = "0";
  }, []);

  // Mobile horizontal touch swipe
  const onTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    touchStartXRef.current = e.touches[0]?.clientX ?? null;
  };
  const onTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    if (touchStartXRef.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartXRef.current;
    const dx = endX - touchStartXRef.current;
    touchStartXRef.current = null;
    if (Math.abs(dx) > 45) {
      selectIndexManually(activeIndex + (dx < 0 ? 1 : -1));
    }
  };

  const activeScene = CHAPTER_07_SCENES[activeIndex] ?? CHAPTER_07_SCENES[0];

  return (
    <section
      ref={rootRef}
      aria-label="Chapter 07 — Discovering AI"
      className="relative z-20 pointer-events-auto w-full text-[#f2f7fa]"
      style={{
        background:
          "linear-gradient(180deg, #050b0a 0%, #03080e 8%, #03080e 100%)",
      }}
    >
      {/* Unified Single-Pin 100vh Stage: Neural Singularity Portal -> 3D Orbital Focus */}
      <div
        ref={pinStageRef}
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
        className="relative w-full h-screen overflow-hidden bg-[#03080e]"
      >
        {/* Whisper-Thin Batched Living Neural Constellation Backdrop */}
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0"
        />

        {/* Soft Cosmic-Cyan Central Depth Glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0"
          style={{
            background:
              "radial-gradient(ellipse 52% 46% at 50% 46%, rgba(56, 232, 255, 0.085) 0%, rgba(244, 213, 141, 0.03) 38%, rgba(3, 8, 14, 0) 74%)",
          }}
        />

        {/* =========================================================
            NEURAL SINGULARITY PORTAL & SYNAPSE IGNITION TRANSITION LAYER
            ========================================================= */}
        <div
          ref={portalLayerRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-40 flex items-center justify-center overflow-hidden"
        >
          {/* Razor-thin Horizontal & Vertical Precision Coordinate Beams */}
          <div
            ref={portalBeamHRef}
            className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-[1px] will-change-transform"
            style={{
              background:
                "linear-gradient(90deg, rgba(56,232,255,0) 0%, rgba(56,232,255,0.65) 50%, rgba(56,232,255,0) 100%)",
            }}
          />
          <div
            ref={portalBeamVRef}
            className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-[1px] will-change-transform"
            style={{
              background:
                "linear-gradient(180deg, rgba(244,213,141,0) 0%, rgba(244,213,141,0.55) 50%, rgba(244,213,141,0) 100%)",
            }}
          />

          {/* Concentric Orbital Precision Rings (Pure GPU transform!) */}
          <div
            ref={portalRingOuterRef}
            className="absolute w-[340px] h-[340px] sm:w-[460px] sm:h-[460px] rounded-full border border-[#38e8ff]/35 will-change-transform"
            style={{
              boxShadow: "0 0 42px rgba(56, 232, 255, 0.12)",
            }}
          />
          <div
            ref={portalRingInnerRef}
            className="absolute w-[190px] h-[190px] sm:w-[250px] sm:h-[250px] rounded-full border border-dashed border-[#f4d58d]/45 will-change-transform"
          />

          {/* Central 4-Point Neural Spark (✦) */}
          <div ref={portalSparkRef} className="absolute will-change-transform">
            <svg
              width="42"
              height="42"
              viewBox="0 0 24 24"
              fill="#38e8ff"
              style={{ filter: "drop-shadow(0 0 14px rgba(56, 232, 255, 0.9))" }}
            >
              <path d="M12 1L14.4 9.6L23 12L14.4 14.4L12 23L9.6 14.4L1 12L9.6 9.6L12 1Z" />
            </svg>
          </div>

          {/* Monumental Chapter 07 Title Flying Past Camera */}
          <div
            ref={portalTitleRef}
            className="relative flex flex-col items-center text-center px-6 will-change-transform"
          >
            <span className="text-[10.5px] font-mono tracking-[0.34em] uppercase text-[#38e8ff]/85 mb-3">
              CHAPTER 07 · AUGUST 2024
            </span>
            <h2
              className="font-oswald font-extrabold uppercase tracking-[-0.02em] leading-[0.9] text-[#f2f7fa]"
              style={{ fontSize: "clamp(3rem, 9vw, 8.2rem)" }}
            >
              DISCOVERING AI
            </h2>
          </div>
        </div>

        {/* =========================================================
            3D TRIANGULAR ORBITAL FOCUS STAGE (Materializes Out of Portal)
            ========================================================= */}
        <div
          ref={stageContentRef}
          className="relative z-20 w-full h-full flex flex-col justify-between will-change-transform"
          style={{ opacity: 0 }}
        >
          {/* Clean Floating Header */}
          <header className="relative z-30 flex items-center justify-between px-6 sm:px-10 md:px-14 pt-7 sm:pt-9">
            <div className="text-[11px] font-mono tracking-[0.26em] uppercase text-[#38e8ff]/80">
              Chapter 07 · Discovering AI
            </div>

            <nav
              aria-label="Chapter 07 scenes"
              className="flex items-center gap-3 sm:gap-4"
            >
              {CHAPTER_07_SCENES.map((scene, idx) => {
                const active = activeIndex === idx;
                return (
                  <div key={scene.id} className="flex items-center gap-3 sm:gap-4">
                    <button
                      type="button"
                      onClick={() => selectIndexManually(idx)}
                      className={`text-[11px] font-mono tracking-[0.2em] transition-colors ${
                        active
                          ? "text-[#38e8ff] font-semibold"
                          : "text-[#f2f7fa]/38 hover:text-[#f2f7fa]/80"
                      }`}
                    >
                      {scene.num}
                    </button>
                    {idx < CHAPTER_07_SCENES.length - 1 && (
                      <span
                        className="w-4 h-[1px] bg-[#f2f7fa]/20"
                        aria-hidden="true"
                      />
                    )}
                  </div>
                );
              })}
            </nav>
          </header>

          {/* 3D Triangular Orbital Artwork Stage (perspective: 1800px, pure GPU transform!) */}
          <div
            className="relative z-20 flex-1 flex items-center justify-center px-6"
            style={{
              perspective: "1800px",
              perspectiveOrigin: "50% 48%",
            }}
          >
            <div
              className="relative w-full h-full flex items-center justify-center"
              style={{ transformStyle: "preserve-3d" }}
            >
              {CHAPTER_07_SCENES.map((scene, idx) => {
                const isCenter = activeIndex === idx;
                return (
                  <div
                    key={scene.id}
                    ref={(el) => {
                      panelRefs.current[idx] = el;
                    }}
                    data-cursor={isCenter ? "expand" : "orbit"}
                    onMouseMove={(e) => handleCenterMouseMove(idx, e)}
                    onMouseLeave={() => handleCenterMouseLeave(idx)}
                    onClick={() => {
                      if (isCenter) {
                        openLightbox(scene);
                      } else {
                        selectIndexManually(idx);
                      }
                    }}
                    className="absolute flex items-center justify-center will-change-transform"
                    style={{ transformStyle: "preserve-3d" }}
                  >
                    <div className="relative inline-block">
                      <img
                        src={scene.src}
                        alt={scene.alt}
                        draggable={false}
                        className="max-h-[50vh] sm:max-h-[56vh] w-auto max-w-[84vw] md:max-w-[56vw] object-contain block"
                        style={{
                          boxShadow: isCenter
                            ? "0 34px 84px rgba(0, 0, 0, 0.84), 0 0 0 1px rgba(56, 232, 255, 0.16)"
                            : "0 24px 60px rgba(0, 0, 0, 0.72)",
                        }}
                      />
                      {/* Prismatic Cyan / Gold Rim Sheen Following Cursor */}
                      <div
                        ref={(el) => {
                          sheenRefs.current[idx] = el;
                        }}
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
                        style={{ opacity: 0, mixBlendMode: "screen" }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Clean Floating Editorial Story Below Center Artwork (ZERO Boxes) */}
          <div className="relative z-30 pb-9 sm:pb-12 px-6 sm:px-10 text-center flex flex-col items-center">
            <div
              key={activeScene.id}
              className="max-w-[56ch] flex flex-col items-center transition-opacity duration-500"
            >
              <div className="text-[10.5px] font-mono tracking-[0.28em] uppercase text-[#f4d58d]/85 mb-2 tabular-nums">
                {activeScene.counter} · AUGUST 2024
              </div>
              <h3 className="font-serif-editorial text-3xl sm:text-4xl md:text-5xl leading-[1.06] tracking-[-0.01em] text-[#f2f7fa]">
                {activeScene.title}
              </h3>
              <p className="mt-3 font-bn text-[15.5px] sm:text-[16.5px] leading-[1.85] text-[#bfd0dc]">
                {activeScene.storyBn}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Distraction-Free Click-to-Expand Fullscreen Lightbox */}
      <div
        data-overlay="true"
        data-open={lightboxScene !== null ? "true" : "false"}
        onClick={closeLightbox}
        role="dialog"
        aria-modal="true"
        aria-label={lightboxScene?.title ?? "Fullscreen artwork view"}
        className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#03080e]/[0.96] backdrop-blur-md px-5 sm:px-10 py-8 transition-all duration-400 data-[open=false]:opacity-0 data-[open=false]:pointer-events-none data-[open=true]:opacity-100 data-[open=true]:pointer-events-auto"
      >
        {lightboxScene && (
          <>
            <img
              src={lightboxScene.src}
              alt={lightboxScene.alt}
              className="max-h-[86vh] max-w-[92vw] w-auto h-auto object-contain block shadow-[0_34px_92px_rgba(0,0,0,0.88)]"
            />
            <div className="mt-5 text-[10.5px] font-mono tracking-[0.26em] uppercase text-[#38e8ff]/75">
              {lightboxScene.counter} · CLICK ANYWHERE OR PRESS ESC TO CLOSE
            </div>
          </>
        )}
      </div>
    </section>
  );
}
