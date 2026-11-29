"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { CHAPTER_06_BEATS, type Chapter06Beat } from "@/data/storyChaptersData";

gsap.registerPlugin(ScrollTrigger);

interface Chapter06SecondBeginningProps {
  onSectionActiveChange: (active: boolean) => void;
  onLightboxStateChange: (open: boolean) => void;
}

export default function Chapter06SecondBeginning({
  onSectionActiveChange,
  onLightboxStateChange,
}: Chapter06SecondBeginningProps) {
  const [lightboxBeat, setLightboxBeat] = useState<Chapter06Beat | null>(null);

  const rootRef = useRef<HTMLElement | null>(null);
  const doorsPinRef = useRef<HTMLDivElement | null>(null);
  const leftDoorRef = useRef<HTMLDivElement | null>(null);
  const rightDoorRef = useRef<HTMLDivElement | null>(null);
  const seamRef = useRef<HTMLDivElement | null>(null);
  const doorRevealArtRef = useRef<HTMLDivElement | null>(null);

  const magneticCardRef = useRef<HTMLDivElement | null>(null);
  const magneticSheenRef = useRef<HTMLDivElement | null>(null);

  const beat2WipeRef = useRef<HTMLDivElement | null>(null);
  const beat3WipeRef = useRef<HTMLDivElement | null>(null);

  const openLightbox = useCallback(
    (beat: Chapter06Beat) => {
      setLightboxBeat(beat);
      onLightboxStateChange(true);
    },
    [onLightboxStateChange]
  );

  const closeLightbox = useCallback(() => {
    setLightboxBeat(null);
    onLightboxStateChange(false);
  }, [onLightboxStateChange]);

  useEffect(() => {
    if (!lightboxBeat) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeLightbox();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [closeLightbox, lightboxBeat]);

  // GSAP ScrollTrigger: Section activation + Phase A Pinned Split-Monolith Doors + Phase B Shutter-Wipes
  useEffect(() => {
    const ctx = gsap.context(() => {
      // Switch custom cursor smoothly into Chapter 06 emerald diamond reticle
      if (rootRef.current) {
        ScrollTrigger.create({
          trigger: rootRef.current,
          start: "top 55%",
          end: "bottom bottom",
          onEnter: () => onSectionActiveChange(true),
          onLeaveBack: () => onSectionActiveChange(false),
        });
      }

      // Phase A: Pinned Split-Monolith Door Opening (scrub: 1)
      if (
        doorsPinRef.current &&
        leftDoorRef.current &&
        rightDoorRef.current &&
        seamRef.current &&
        doorRevealArtRef.current
      ) {
        const doorTl = gsap.timeline({
          scrollTrigger: {
            trigger: doorsPinRef.current,
            start: "top top",
            end: "+=140%",
            pin: true,
            scrub: 1,
            anticipatePin: 1,
          },
        });

        doorTl
          .to(
            seamRef.current,
            { opacity: 0, scaleY: 0.4, duration: 0.25, ease: "power2.in" },
            0
          )
          .to(
            leftDoorRef.current,
            { xPercent: -100, duration: 1, ease: "power2.inOut" },
            0.05
          )
          .to(
            rightDoorRef.current,
            { xPercent: 100, duration: 1, ease: "power2.inOut" },
            0.05
          )
          .fromTo(
            doorRevealArtRef.current,
            { scale: 0.92, opacity: 0 },
            { scale: 1, opacity: 1, duration: 0.9, ease: "power2.out" },
            0.12
          );
      }

      // Phase B Beat 02: Crisp Horizontal Shutter-Wipe (inset(0 100% 0 0) -> inset(0 0% 0 0))
      if (beat2WipeRef.current) {
        gsap.fromTo(
          beat2WipeRef.current,
          { clipPath: "inset(0 100% 0 0)", opacity: 0.3 },
          {
            clipPath: "inset(0 0% 0 0)",
            opacity: 1,
            ease: "power2.out",
            scrollTrigger: {
              trigger: beat2WipeRef.current,
              start: "top 84%",
              end: "top 34%",
              scrub: 1,
            },
          }
        );
      }

      // Phase B Beat 03: Smooth Vertical Shutter-Wipe (inset(100% 0 0 0) -> inset(0% 0 0 0))
      if (beat3WipeRef.current) {
        gsap.fromTo(
          beat3WipeRef.current,
          { clipPath: "inset(100% 0 0 0)", opacity: 0.3 },
          {
            clipPath: "inset(0% 0 0 0)",
            opacity: 1,
            ease: "power2.out",
            scrollTrigger: {
              trigger: beat3WipeRef.current,
              start: "top 86%",
              end: "top 36%",
              scrub: 1,
            },
          }
        );
      }
    }, rootRef);

    return () => ctx.revert();
  }, [onSectionActiveChange]);

  // Real-time Damped Spring 3D Magnetic Tilt (±6deg) + Diagonal Specular Sheen (auto-pauses when idle!)
  useEffect(() => {
    const card = magneticCardRef.current;
    const sheen = magneticSheenRef.current;
    if (!card || !sheen) return;

    let targetRx = 0;
    let targetRy = 0;
    let curRx = 0;
    let curRy = 0;
    let targetSheenX = 50;
    let targetSheenY = 50;
    let curSheenX = 50;
    let curSheenY = 50;
    let hoverTarget = 0;
    let hoverCur = 0;
    let rafId = 0;

    const tick = () => {
      curRx += (targetRx - curRx) * 0.1;
      curRy += (targetRy - curRy) * 0.1;
      curSheenX += (targetSheenX - curSheenX) * 0.12;
      curSheenY += (targetSheenY - curSheenY) * 0.12;
      hoverCur += (hoverTarget - hoverCur) * 0.1;

      card.style.transform = `perspective(1100px) rotateX(${curRx.toFixed(2)}deg) rotateY(${curRy.toFixed(2)}deg)`;
      sheen.style.opacity = (hoverCur * 0.42).toFixed(3);
      sheen.style.background = `radial-gradient(circle 280px at ${curSheenX.toFixed(1)}% ${curSheenY.toFixed(1)}%, rgba(242, 244, 239, 0.32), rgba(46, 230, 166, 0.12) 40%, rgba(255, 255, 255, 0) 72%)`;

      const settled =
        hoverTarget === 0 &&
        Math.abs(curRx) < 0.02 &&
        Math.abs(curRy) < 0.02 &&
        hoverCur < 0.005;

      if (settled) {
        rafId = 0;
        card.style.transform = "perspective(1100px) rotateX(0deg) rotateY(0deg)";
        sheen.style.opacity = "0";
        return;
      }
      rafId = requestAnimationFrame(tick);
    };

    const ensureLoop = () => {
      if (!rafId) rafId = requestAnimationFrame(tick);
    };

    const onMove = (e: MouseEvent) => {
      const rect = card.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
      targetRy = nx * 6;
      targetRx = -ny * 6;
      targetSheenX = ((e.clientX - rect.left) / rect.width) * 100;
      targetSheenY = ((e.clientY - rect.top) / rect.height) * 100;
      hoverTarget = 1;
      ensureLoop();
    };

    const onLeave = () => {
      targetRx = 0;
      targetRy = 0;
      hoverTarget = 0;
      ensureLoop();
    };

    card.addEventListener("mousemove", onMove, { passive: true });
    card.addEventListener("mouseleave", onLeave, { passive: true });

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      card.removeEventListener("mousemove", onMove);
      card.removeEventListener("mouseleave", onLeave);
    };
  }, []);

  const beat1 = CHAPTER_06_BEATS[0];
  const beat2 = CHAPTER_06_BEATS[1];
  const beat3 = CHAPTER_06_BEATS[2];

  return (
    <section
      ref={rootRef}
      aria-label="Chapter 06 — The Second Beginning"
      className="relative z-20 pointer-events-auto w-full text-[#f2f4ef]"
      style={{
        background:
          "linear-gradient(180deg, #0a0b0d 0%, #050b0a 8%, #050b0a 100%)",
      }}
    >
      {/* =========================================================
          PHASE A — PINNED SPLIT-MONOLITH DOOR OPENING (100vh)
          ========================================================= */}
      <div
        ref={doorsPinRef}
        className="relative w-full h-screen overflow-hidden flex items-center justify-center bg-[#050b0a]"
      >
        {/* Subtle Emerald-Teal Atmospheric Back Glow Behind Panel 6.1 */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 46% 58% at 50% 50%, rgba(46, 230, 166, 0.11) 0%, rgba(5, 11, 10, 0) 72%)",
          }}
        />

        {/* Unveiled Center Artwork: Panel 6.1 (9:16 Uncropped) */}
        <div
          ref={doorRevealArtRef}
          className="relative z-10 flex flex-col items-center justify-center px-6"
        >
          <button
            type="button"
            data-cursor="inspect"
            onClick={() => openLightbox(beat1)}
            aria-label={`Inspect ${beat1.title} fullscreen`}
            className="bg-transparent p-0 border-0 focus:outline-none"
          >
            <img
              src={beat1.src}
              alt={beat1.alt}
              className="max-h-[82vh] w-auto max-w-[90vw] object-contain block"
              style={{
                boxShadow:
                  "0 36px 90px rgba(0, 0, 0, 0.85), 0 0 48px rgba(46, 230, 166, 0.08)",
              }}
            />
          </button>
          <div className="mt-4 text-[10.5px] font-mono tracking-[0.28em] uppercase text-[#2ee6a6]/75">
            CHAPTER 06 · MID 2024
          </div>
        </div>

        {/* Left Obsidian Monolith Door */}
        <div
          ref={leftDoorRef}
          className="pointer-events-none absolute inset-y-0 left-0 w-1/2 z-20 bg-[#070c0b] flex items-center justify-end pr-4 sm:pr-7 md:pr-10 overflow-hidden"
        >
          <span
            className="font-oswald font-extrabold uppercase tracking-[-0.03em] leading-none text-[#f2f4ef]"
            style={{ fontSize: "clamp(2.8rem, 8vw, 7.5rem)" }}
          >
            SECOND
          </span>
        </div>

        {/* Right Obsidian Monolith Door */}
        <div
          ref={rightDoorRef}
          className="pointer-events-none absolute inset-y-0 right-0 w-1/2 z-20 bg-[#070c0b] flex items-center justify-start pl-4 sm:pl-7 md:pl-10 overflow-hidden"
        >
          <span
            className="font-oswald font-extrabold uppercase tracking-[-0.03em] leading-none text-[#f2f4ef]"
            style={{ fontSize: "clamp(2.8rem, 8vw, 7.5rem)" }}
          >
            BEGINNING
          </span>
        </div>

        {/* Razor-Thin Pulsing Vertical Emerald-Teal Light Seam (1px) */}
        <div
          ref={seamRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-1/2 -translate-x-1/2 w-[1px] z-30 bg-[#2ee6a6]"
          style={{
            animation: "emeraldSeamPulse 2.8s ease-in-out infinite",
          }}
        />
      </div>

      {/* =========================================================
          PHASE B — STICKY 3D MAGNETIC HERO + SHUTTER-WIPE STORY BEATS
          ========================================================= */}
      <div className="relative w-full max-w-[1440px] mx-auto px-6 sm:px-10 md:px-14 lg:px-20 pt-20 sm:pt-28 pb-36 sm:pb-48">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-14 lg:gap-16 items-start">
          {/* Left Column (cols 1–5): Sticky 3D Magnetic Collector Print (Panel 6.1, 9:16 Uncropped) */}
          <div className="lg:col-span-5 lg:sticky lg:top-0 lg:h-screen flex items-center justify-center">
            <div
              ref={magneticCardRef}
              data-cursor="inspect"
              onClick={() => openLightbox(beat1)}
              className="relative inline-block will-change-transform"
              style={{ transformStyle: "preserve-3d" }}
            >
              <img
                src={beat1.src}
                alt={beat1.alt}
                className="max-h-[76vh] lg:max-h-[82vh] w-auto max-w-full object-contain block"
                style={{
                  boxShadow:
                    "0 36px 86px rgba(0, 0, 0, 0.8), 0 0 40px rgba(46, 230, 166, 0.07)",
                }}
              />
              {/* Subtle Diagonal Metallic Specular Sheen Following Cursor */}
              <div
                ref={magneticSheenRef}
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 transition-opacity duration-300"
                style={{ opacity: 0, mixBlendMode: "screen" }}
              />
            </div>
          </div>

          {/* Right Column (cols 6–12): Scrolling Open-Canvas Editorial Story Beats */}
          <div className="lg:col-span-7 flex flex-col gap-28 sm:gap-36 lg:gap-44 lg:pt-24">
            {/* BEAT 01 — The Real Decision */}
            <article className="text-left">
              <div className="text-[11px] font-mono tracking-[0.26em] uppercase text-[#2ee6a6]/85 mb-4">
                {beat1.eyebrow}
              </div>
              <h3 className="font-serif-editorial text-4xl sm:text-5xl lg:text-6xl leading-[1.03] tracking-[-0.01em] text-[#f2f4ef]">
                {beat1.title}
              </h3>
              <p className="mt-6 font-bn text-[17px] sm:text-[18px] leading-[1.95] text-[#c9cfc3] max-w-[46ch]">
                {beat1.storyBn}
              </p>
            </article>

            {/* BEAT 02 — FC Mobile Comeback (Horizontal Shutter-Wipe + Uncropped 16:9) */}
            <article className="text-left">
              <div ref={beat2WipeRef} className="w-full mb-9">
                <button
                  type="button"
                  data-cursor="inspect"
                  onClick={() => openLightbox(beat2)}
                  aria-label={`Inspect ${beat2.title} fullscreen`}
                  className="group block w-full bg-transparent p-0 border-0 focus:outline-none"
                >
                  <img
                    src={beat2.src}
                    alt={beat2.alt}
                    className="w-full h-auto object-contain block transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.012]"
                    style={{
                      boxShadow: "0 30px 76px rgba(0, 0, 0, 0.78)",
                    }}
                  />
                </button>
              </div>

              <div className="text-[11px] font-mono tracking-[0.26em] uppercase text-[#2ee6a6]/85 mb-4">
                {beat2.eyebrow}
              </div>
              <h3 className="font-serif-editorial text-4xl sm:text-5xl lg:text-6xl leading-[1.03] tracking-[-0.01em] text-[#f2f4ef]">
                {beat2.title}
              </h3>
              <p className="mt-6 font-bn text-[17px] sm:text-[18px] leading-[1.95] text-[#c9cfc3] max-w-[46ch]">
                {beat2.storyBn}
              </p>
            </article>

            {/* BEAT 03 — No Card · One Phone Call (Vertical Shutter-Wipe + Warm Gold Ambient Glow + Uncropped 4:5) */}
            <article className="text-left">
              <div className="relative inline-block mb-9">
                {/* Subtle Warm-Amber / Gold Ambient Back-Glow */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -inset-10 sm:-inset-14 rounded-full blur-3xl"
                  style={{
                    background:
                      "radial-gradient(ellipse at center, rgba(242, 210, 131, 0.14) 0%, rgba(242, 210, 131, 0.04) 48%, rgba(5, 11, 10, 0) 76%)",
                  }}
                />
                <div ref={beat3WipeRef} className="relative z-10">
                  <button
                    type="button"
                    data-cursor="inspect"
                    onClick={() => openLightbox(beat3)}
                    aria-label={`Inspect ${beat3.title} fullscreen`}
                    className="group block bg-transparent p-0 border-0 focus:outline-none"
                  >
                    <img
                      src={beat3.src}
                      alt={beat3.alt}
                      className="max-h-[68vh] w-auto max-w-full object-contain block transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.012]"
                      style={{
                        boxShadow: "0 30px 76px rgba(0, 0, 0, 0.8)",
                      }}
                    />
                  </button>
                </div>
              </div>

              <div className="text-[11px] font-mono tracking-[0.26em] uppercase text-[#f2d283]/85 mb-4">
                {beat3.eyebrow}
              </div>
              <h3 className="font-serif-editorial text-4xl sm:text-5xl lg:text-6xl leading-[1.03] tracking-[-0.01em] text-[#f2f4ef]">
                {beat3.title}
              </h3>
              <p className="mt-6 font-bn text-[17px] sm:text-[18px] leading-[1.95] text-[#c9cfc3] max-w-[46ch]">
                {beat3.storyBn}
              </p>
            </article>
          </div>
        </div>
      </div>

      {/* =========================================================
          DISTRACTION-FREE CLICK-TO-INSPECT FULLSCREEN LIGHTBOX
          ========================================================= */}
      <div
        data-overlay="true"
        data-open={lightboxBeat !== null ? "true" : "false"}
        onClick={closeLightbox}
        role="dialog"
        aria-modal="true"
        aria-label={lightboxBeat?.title ?? "Fullscreen artwork inspection"}
        className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#050b0a]/[0.96] backdrop-blur-md px-5 sm:px-10 py-8 transition-all duration-400 data-[open=false]:opacity-0 data-[open=false]:pointer-events-none data-[open=true]:opacity-100 data-[open=true]:pointer-events-auto"
      >
        {lightboxBeat && (
          <>
            <img
              src={lightboxBeat.src}
              alt={lightboxBeat.alt}
              className="max-h-[86vh] max-w-[92vw] w-auto h-auto object-contain block shadow-[0_34px_92px_rgba(0,0,0,0.88)]"
            />
            <div className="mt-5 text-[10.5px] font-mono tracking-[0.26em] uppercase text-[#2ee6a6]/70">
              {lightboxBeat.eyebrow} · CLICK ANYWHERE OR PRESS ESC TO CLOSE
            </div>
          </>
        )}
      </div>
    </section>
  );
}
