"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Flip } from "gsap/Flip";
import { CHAPTER_09_BEATS, type Chapter09Beat } from "@/data/storyChaptersData";

gsap.registerPlugin(ScrollTrigger, Flip);

interface Chapter09BuildingAloneProps {
  onSectionActiveChange: (active: boolean) => void;
  onTheaterStateChange: (open: boolean) => void;
}

const SHUTTER_STRIPS = [0, 1, 2, 3, 4];

const CLIP_LAYERS = [
  { initClip: "inset(36% 0% 36% 0%)", initScale: 1.18, initOpacity: 0.55 },
  { initClip: "inset(22% 8% 22% 8%)", initScale: 1.12, initOpacity: 0.72 },
  { initClip: "inset(12% 16% 12% 16%)", initScale: 1.06, initOpacity: 0.88 },
  { initClip: "inset(48% 0% 48% 0%)", initScale: 1.0, initOpacity: 1.0 },
];

export default function Chapter09BuildingAlone({
  onSectionActiveChange,
  onTheaterStateChange,
}: Chapter09BuildingAloneProps) {
  const [theaterIndex, setTheaterIndex] = useState<number | null>(null);

  const rootRef = useRef<HTMLElement | null>(null);
  const shutterPinRef = useRef<HTMLDivElement | null>(null);
  const stripRefs = useRef<(HTMLDivElement | null)[]>([]);
  const shutterTitleRef = useRef<HTMLDivElement | null>(null);
  const soloWordRef = useRef<HTMLDivElement | null>(null);

  // Refs for the 3 multi-layer clip-path shutter stacks
  const stackRefs = useRef<(HTMLDivElement | null)[]>([]);
  // Refs for GSAP Flip reparenting (original slot container + actual live <img>)
  const flipSlotRefs = useRef<(HTMLDivElement | null)[]>([]);
  const flipImgRefs = useRef<(HTMLImageElement | null)[]>([]);
  const theaterOverlayRef = useRef<HTMLDivElement | null>(null);
  const theaterMountRef = useRef<HTMLDivElement | null>(null);
  const theaterActiveIdxRef = useRef<number | null>(null);
  const isFlippingRef = useRef(false);

  // Open Director's Cut Theater via GSAP Flip (physically morphs the exact <img>!)
  const openDirectorsCut = useCallback(
    (idx: number) => {
      if (isFlippingRef.current || theaterActiveIdxRef.current !== null) return;
      const imgEl = flipImgRefs.current[idx];
      const mountEl = theaterMountRef.current;
      if (!imgEl || !mountEl) return;

      isFlippingRef.current = true;
      theaterActiveIdxRef.current = idx;
      setTheaterIndex(idx);
      onTheaterStateChange(true);

      const state = Flip.getState(imgEl);
      mountEl.appendChild(imgEl);
      imgEl.style.maxHeight = "76vh";
      imgEl.style.maxWidth = "90vw";
      imgEl.style.width = "auto";
      imgEl.style.height = "auto";

      Flip.from(state, {
        duration: 0.75,
        ease: "power4.inOut",
        absolute: true,
        scale: true,
        onComplete: () => {
          isFlippingRef.current = false;
        },
      });
    },
    [onTheaterStateChange]
  );

  // Reverse GSAP Flip back into the exact editorial slot
  const closeDirectorsCut = useCallback(() => {
    const idx = theaterActiveIdxRef.current;
    if (isFlippingRef.current || idx === null) return;
    const imgEl = flipImgRefs.current[idx];
    const slotEl = flipSlotRefs.current[idx];
    if (!imgEl || !slotEl) return;

    isFlippingRef.current = true;
    const state = Flip.getState(imgEl);

    slotEl.appendChild(imgEl);
    imgEl.style.maxHeight = "";
    imgEl.style.maxWidth = "";
    imgEl.style.width = "";
    imgEl.style.height = "";

    Flip.from(state, {
      duration: 0.72,
      ease: "power4.inOut",
      absolute: true,
      scale: true,
      onComplete: () => {
        theaterActiveIdxRef.current = null;
        setTheaterIndex(null);
        onTheaterStateChange(false);
        isFlippingRef.current = false;
      },
    });
  }, [onTheaterStateChange]);

  useEffect(() => {
    if (theaterIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeDirectorsCut();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [closeDirectorsCut, theaterIndex]);

  // GSAP ScrollTrigger: 5-Strip Cinema Shutter Transition + Gliding "SOLO" + 4-Layer Clip-Path Stacks
  useEffect(() => {
    const ctx = gsap.context(() => {
      if (rootRef.current) {
        ScrollTrigger.create({
          trigger: rootRef.current,
          start: "top 65%",
          end: "bottom bottom",
          onEnter: () => onSectionActiveChange(true),
          onLeaveBack: () => onSectionActiveChange(false),
        });
      }

      // 1. Seamless 5-Strip Vertical Cinema Shutter Transition (Ch08 -> Ch09)
      if (shutterPinRef.current) {
        const strips = stripRefs.current.filter(Boolean) as HTMLDivElement[];
        const shutterTl = gsap.timeline({
          scrollTrigger: {
            trigger: shutterPinRef.current,
            start: "top top",
            end: "+=110%",
            pin: true,
            scrub: 1,
            anticipatePin: 1,
          },
        });

        if (shutterTitleRef.current) {
          shutterTl
            .fromTo(
              shutterTitleRef.current,
              { opacity: 0, y: 24, force3D: true },
              { opacity: 1, y: 0, duration: 0.3, ease: "power2.out", force3D: true },
              0
            )
            .to(
              shutterTitleRef.current,
              { opacity: 0, y: -28, duration: 0.28, ease: "power2.in", force3D: true },
              0.42
            );
        }

        if (strips.length > 0) {
          shutterTl.fromTo(
            strips,
            { yPercent: 0, force3D: true },
            {
              yPercent: -100,
              stagger: 0.08,
              duration: 0.55,
              ease: "power3.inOut",
              force3D: true,
            },
            0.42
          );
        }
      }

      // 2. Whisper-Subtle Horizontal Kinetic Display Word "SOLO"
      if (soloWordRef.current && rootRef.current) {
        gsap.fromTo(
          soloWordRef.current,
          { xPercent: 18, force3D: true },
          {
            xPercent: -24,
            ease: "none",
            force3D: true,
            scrollTrigger: {
              trigger: rootRef.current,
              start: "top bottom",
              end: "bottom top",
              scrub: 1,
            },
          }
        );
      }

      // 3. Codrops 4-Layer Synchronized clip-path Shutter Convergence for all 3 artworks
      stackRefs.current.forEach((stackEl) => {
        if (!stackEl) return;
        const layers = stackEl.querySelectorAll<HTMLElement>(".ch09-shutter-layer");
        if (layers.length === 0) return;

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: stackEl,
            start: "top 88%",
            end: "top 26%",
            scrub: 1,
          },
        });

        layers.forEach((layer, lIdx) => {
          const cfg = CLIP_LAYERS[lIdx] ?? CLIP_LAYERS[3];
          tl.fromTo(
            layer,
            {
              clipPath: cfg.initClip,
              scale: cfg.initScale,
              opacity: cfg.initOpacity,
              force3D: true,
            },
            {
              clipPath: "inset(0% 0% 0% 0%)",
              scale: 1,
              opacity: 1,
              ease: "none",
              force3D: true,
            },
            0
          );
        });
      });
    }, rootRef);

    return () => ctx.revert();
  }, [onSectionActiveChange]);

  const beat1 = CHAPTER_09_BEATS[0];
  const beat2 = CHAPTER_09_BEATS[1];
  const beat3 = CHAPTER_09_BEATS[2];
  const activeTheaterBeat: Chapter09Beat | null =
    theaterIndex !== null ? CHAPTER_09_BEATS[theaterIndex] ?? null : null;

  /** Helper to render each artwork's 4-layer clip-path shutter stack + live Flip-target <img> */
  const renderShutterArtwork = (
    beat: Chapter09Beat,
    idx: number,
    imgClassName: string
  ) => (
    <div
      ref={(el) => {
        stackRefs.current[idx] = el;
      }}
      data-cursor="play-frame"
      onClick={() => openDirectorsCut(idx)}
      className="relative inline-block overflow-hidden"
    >
      {/* Base slot holding the live GSAP Flip <img> (establishes exact uncropped natural size) */}
      <div
        ref={(el) => {
          flipSlotRefs.current[idx] = el;
        }}
        className="relative z-10"
      >
        <img
          ref={(el) => {
            flipImgRefs.current[idx] = el;
          }}
          src={beat.src}
          alt={beat.alt}
          draggable={false}
          className={`${imgClassName} object-contain block`}
          style={{
            boxShadow: "0 32px 84px rgba(0, 0, 0, 0.82)",
          }}
        />
      </div>

      {/* 4 Synchronized clip-path Shutter Layers Converging on Scroll */}
      {CLIP_LAYERS.map((_, lIdx) => (
        <div
          key={`${beat.id}-layer-${lIdx}`}
          aria-hidden="true"
          className="ch09-shutter-layer pointer-events-none absolute inset-0 z-20 will-change-transform"
          style={{
            opacity: theaterIndex === idx ? 0 : 1,
          }}
        >
          <img
            src={beat.src}
            alt=""
            draggable={false}
            className="w-full h-full object-contain block"
          />
        </div>
      ))}
    </div>
  );

  return (
    <section
      ref={rootRef}
      aria-label="Chapter 09 — Learning to Build Alone"
      className="relative z-20 pointer-events-auto w-full bg-[#0a0908] text-[#f3efe6] overflow-x-clip"
    >
      {/* =========================================================
          1. SEAMLESS 5-STRIP CINEMA SHUTTER TRANSITION (Ch08 -> Ch09)
          ========================================================= */}
      <div
        ref={shutterPinRef}
        className="relative w-full h-screen overflow-hidden bg-[#0a0908] flex items-center justify-center"
      >
        {/* Subtle Neo-Noir Preview Behind Parting 5-Strip Shutters */}
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center px-6">
          <span className="text-[10.5px] font-mono tracking-[0.34em] uppercase text-[#e6b95c]/75 mb-3">
            CHAPTER 09 · 2025
          </span>
          <h2
            className="font-serif-editorial text-5xl sm:text-7xl md:text-8xl tracking-[-0.02em] text-[#f3efe6]"
          >
            Learning to Build Alone
          </h2>
        </div>

        {/* 5 Staggered Vertical Black Cinema Shutters */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-20 flex"
        >
          {SHUTTER_STRIPS.map((idx) => (
            <div
              key={`shutter-${idx}`}
              ref={(el) => {
                stripRefs.current[idx] = el;
              }}
              className="w-1/5 h-full bg-[#080604] border-r border-[#e6b95c]/[0.08] last:border-r-0 will-change-transform"
            />
          ))}
        </div>

        {/* Quiet Title Riding Over Shutters Before They Sweep Up */}
        <div
          ref={shutterTitleRef}
          aria-hidden="true"
          className="pointer-events-none relative z-30 flex flex-col items-center text-center px-6 will-change-transform"
          style={{ opacity: 0 }}
        >
          <span className="text-[10.5px] font-mono tracking-[0.36em] uppercase text-[#e6b95c] mb-3">
            REEL 09 · 2025
          </span>
          <div className="font-syne font-extrabold uppercase text-3xl sm:text-5xl md:text-6xl tracking-[0.06em] text-[#f3efe6]">
            WALKING SOLO
          </div>
        </div>
      </div>

      {/* =========================================================
          2. WHISPER-SUBTLE HORIZONTAL KINETIC "SOLO" WATERMARK
          ========================================================= */}
      <div
        aria-hidden="true"
        className="pointer-events-none sticky top-1/2 -translate-y-1/2 h-0 z-0 overflow-visible flex items-center justify-center"
      >
        <div
          ref={soloWordRef}
          className="font-syne font-extrabold uppercase leading-none text-[#f3efe6] whitespace-nowrap will-change-transform"
          style={{ fontSize: "24vw", opacity: 0.045 }}
        >
          SOLO
        </div>
      </div>

      {/* =========================================================
          3. THREE ASYMMETRIC NEO-NOIR EDITORIAL BEATS (ZERO CARDS)
          ========================================================= */}
      <div className="relative z-10 max-w-[1400px] mx-auto px-6 sm:px-10 md:px-16 lg:px-20 pt-10 pb-36 sm:pb-48 flex flex-col gap-36 sm:gap-48 lg:gap-56">
        {/* BEAT 01 — Left-Weighted Widescreen (/story/ch09-1.jpg, 16:9 uncropped) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          <div className="lg:col-span-7 flex justify-center lg:justify-start">
            {renderShutterArtwork(beat1, 0, "w-full max-w-3xl h-auto")}
          </div>

          <div className="lg:col-span-5 text-left">
            <div className="text-[11px] font-mono tracking-[0.26em] uppercase text-[#e6b95c]/80 mb-4">
              {beat1.eyebrow}
            </div>
            <h3 className="font-serif-editorial text-4xl sm:text-5xl lg:text-6xl leading-[1.03] tracking-[-0.01em] text-[#f3efe6]">
              {beat1.title}
            </h3>
            <p className="mt-6 font-bn text-[17px] sm:text-[17.5px] leading-[1.95] text-[#cbc5bc] max-w-[42ch]">
              {beat1.storyBn}
            </p>
          </div>
        </div>

        {/* BEAT 02 — Centered Dramatic Monolith (/story/ch09-2.jpg, 9:16 uncropped, max-h 82vh) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-center">
          <div className="order-2 lg:order-1 lg:col-span-4 text-left">
            <div className="text-[11px] font-mono tracking-[0.26em] uppercase text-[#e6b95c]/80 mb-4">
              {beat2.eyebrow}
            </div>
            <h3 className="font-serif-editorial text-4xl sm:text-5xl lg:text-6xl leading-[1.03] tracking-[-0.01em] text-[#f3efe6]">
              {beat2.title}
            </h3>
            <p className="mt-6 font-bn text-[17px] sm:text-[17.5px] leading-[1.95] text-[#cbc5bc] max-w-[38ch]">
              {beat2.storyBn}
            </p>
          </div>

          <div className="order-1 lg:order-2 lg:col-span-8 flex justify-center">
            {renderShutterArtwork(beat2, 1, "max-h-[82vh] w-auto max-w-full")}
          </div>
        </div>

        {/* BEAT 03 — Full-Width Golden Climax (/story/ch09-3.jpg, 16:9 uncropped, max-w-5xl) */}
        <div className="relative flex flex-col items-center text-center pt-6">
          {/* Subtle Cinema-Projector Radial Gold Glow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-x-10 -top-16 -bottom-16 rounded-full blur-3xl z-0"
            style={{
              background:
                "radial-gradient(ellipse 65% 55% at 50% 42%, rgba(230, 185, 92, 0.09) 0%, rgba(230, 185, 92, 0.02) 52%, rgba(10, 9, 8, 0) 78%)",
            }}
          />

          <div className="relative z-10 w-full flex justify-center">
            {renderShutterArtwork(beat3, 2, "w-full max-w-5xl h-auto")}
          </div>

          <div className="relative z-10 mt-12 max-w-[54ch] flex flex-col items-center">
            <div className="text-[11px] font-mono tracking-[0.28em] uppercase text-[#e6b95c] mb-3.5">
              {beat3.eyebrow}
            </div>
            <h3 className="font-serif-editorial text-4xl sm:text-5xl lg:text-6xl leading-[1.03] tracking-[-0.01em] text-[#f2d283]">
              {beat3.title}
            </h3>
            <p className="mt-5 font-bn text-[17px] sm:text-[18px] leading-[1.95] text-[#cbc5bc]">
              {beat3.storyBn}
            </p>
          </div>
        </div>
      </div>

      {/* =========================================================
          4. GSAP FLIP DIRECTOR'S CUT FULLSCREEN THEATER OVERLAY
          ========================================================= */}
      <div
        ref={theaterOverlayRef}
        data-overlay="true"
        data-open={theaterIndex !== null ? "true" : "false"}
        onClick={closeDirectorsCut}
        role="dialog"
        aria-modal="true"
        aria-label={activeTheaterBeat?.title ?? "Director's Cut Theater"}
        className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#050404]/[0.97] px-5 sm:px-10 py-8 transition-opacity duration-500 data-[open=false]:opacity-0 data-[open=false]:pointer-events-none data-[open=true]:opacity-100 data-[open=true]:pointer-events-auto"
      >
        {/* Top-Right Close Cue */}
        <div className="fixed top-7 right-7 sm:right-12 text-[10px] font-mono tracking-[0.26em] uppercase text-[#f3efe6]/45">
          ESC OR CLICK TO EXIT THEATER
        </div>

        {/* GSAP Flip Reparenting Mount Target */}
        <div
          ref={theaterMountRef}
          className="relative flex items-center justify-center min-h-[50vh]"
        />

        {/* Cinema Subtitles at Bottom */}
        {activeTheaterBeat && (
          <div className="mt-7 max-w-[58ch] text-center px-4">
            <div className="text-[10px] font-mono tracking-[0.28em] uppercase text-[#e6b95c]/80 mb-2">
              {activeTheaterBeat.eyebrow} · {activeTheaterBeat.title}
            </div>
            <p className="font-bn text-[16px] sm:text-[17.5px] leading-[1.85] text-[#f3efe6]/90">
              {activeTheaterBeat.storyBn}
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
