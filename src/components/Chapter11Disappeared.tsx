"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  CHAPTER_11_BEATS,
  type Chapter11Beat,
} from "@/data/storyChaptersData";

gsap.registerPlugin(ScrollTrigger);

interface Chapter11DisappearedProps {
  onSectionActiveChange?: (active: boolean) => void;
  onLightboxStateChange?: (open: boolean) => void;
}

/**
 * Chapter 11 — Everything Disappeared (November 2026)
 * Stark A24 / Igloo Inc. emotional restraint on #090304:
 * - Beat 01: Calm before the storm (/story/ch11-1.jpg 16:9 uncropped) with scroll-driven warm -> desaturated shift
 * - Beat 02: Pinned ultra-wide gut-punch (/story/ch11-2.jpg 21:9 uncropped) with subtle crimson backlight
 *   and `YOUR CHANNEL HAS BEEN REMOVED` single RGB split into total stillness
 * - Animated vertical crimson SVG thread scrubbed on scroll (2026 -> 2022 · CIRCUMVENTION POLICY)
 * - Beat 03: The Ghost of 2022 (/story/ch11-3.jpg 9:16 uncropped, max-h-[82vh])
 * - Distraction-free click-to-inspect fullscreen uncropped lightbox
 */
export default function Chapter11Disappeared({
  onSectionActiveChange,
  onLightboxStateChange,
}: Chapter11DisappearedProps) {
  const sectionRef = useRef<HTMLElement | null>(null);

  // Beat 01 refs
  const beat1Ref = useRef<HTMLDivElement | null>(null);
  const beat1WarmOverlayRef = useRef<HTMLDivElement | null>(null);
  const beat1ColdOverlayRef = useRef<HTMLDivElement | null>(null);

  // Beat 02 (pinned climax) refs
  const beat2Ref = useRef<HTMLDivElement | null>(null);
  const beat2HeadlineRef = useRef<HTMLHeadingElement | null>(null);
  const beat2ArtRef = useRef<HTMLDivElement | null>(null);
  const beat2CopyRef = useRef<HTMLDivElement | null>(null);

  // Scrubbed crimson SVG thread refs (2026 -> 2022)
  const threadZoneRef = useRef<HTMLDivElement | null>(null);
  const threadPathRef = useRef<SVGLineElement | null>(null);
  const threadEndNodeRef = useRef<HTMLDivElement | null>(null);

  // Beat 03 refs
  const beat3Ref = useRef<HTMLDivElement | null>(null);

  const [lightboxBeat, setLightboxBeat] = useState<Chapter11Beat | null>(null);

  const sectionActiveCbRef = useRef(onSectionActiveChange);
  sectionActiveCbRef.current = onSectionActiveChange;
  const lightboxCbRef = useRef(onLightboxStateChange);
  lightboxCbRef.current = onLightboxStateChange;

  const openLightbox = useCallback((beat: Chapter11Beat) => {
    setLightboxBeat(beat);
    lightboxCbRef.current?.(true);
  }, []);

  const closeLightbox = useCallback(() => {
    setLightboxBeat(null);
    lightboxCbRef.current?.(false);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && lightboxBeat) {
        closeLightbox();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [lightboxBeat, closeLightbox]);

  useEffect(() => {
    const section = sectionRef.current;
    const beat1 = beat1Ref.current;
    const beat1Warm = beat1WarmOverlayRef.current;
    const beat1Cold = beat1ColdOverlayRef.current;
    const beat2 = beat2Ref.current;
    const beat2Headline = beat2HeadlineRef.current;
    const beat2Art = beat2ArtRef.current;
    const beat2Copy = beat2CopyRef.current;
    const threadZone = threadZoneRef.current;
    const threadPath = threadPathRef.current;
    const threadEndNode = threadEndNodeRef.current;
    const beat3 = beat3Ref.current;

    if (!section) return;

    const cursorTrigger = ScrollTrigger.create({
      trigger: section,
      start: "top 65%",
      end: "bottom 35%",
      onEnter: () => sectionActiveCbRef.current?.(true),
      onEnterBack: () => sectionActiveCbRef.current?.(true),
      onLeaveBack: () => sectionActiveCbRef.current?.(false),
    });

    const ctx = gsap.context(() => {
      // Beat 01: Warm evening tint -> desaturated chill on scroll
      if (beat1 && beat1Warm && beat1Cold) {
        gsap.fromTo(
          beat1,
          { opacity: 0, y: 36 },
          {
            opacity: 1,
            y: 0,
            duration: 0.9,
            ease: "power3.out",
            scrollTrigger: {
              trigger: beat1,
              start: "top 80%",
              once: true,
            },
          }
        );

        const desatTl = gsap.timeline({
          scrollTrigger: {
            trigger: beat1,
            start: "top 45%",
            end: "bottom 25%",
            scrub: 1,
          },
        });
        desatTl
          .fromTo(beat1Warm, { opacity: 1 }, { opacity: 0, ease: "none" }, 0)
          .fromTo(beat1Cold, { opacity: 0 }, { opacity: 1, ease: "none" }, 0);
      }

      // Animated Crimson SVG Thread (2026 -> 2022 · CIRCUMVENTION POLICY)
      if (threadZone && threadPath && threadEndNode) {
        const lineLen = 220;
        gsap.set(threadPath, {
          strokeDasharray: lineLen,
          strokeDashoffset: lineLen,
        });
        gsap.set(threadEndNode, { opacity: 0.25, scale: 0.85 });

        const threadTl = gsap.timeline({
          scrollTrigger: {
            trigger: threadZone,
            start: "top 78%",
            end: "bottom 52%",
            scrub: 1,
          },
        });

        threadTl
          .to(
            threadPath,
            {
              strokeDashoffset: 0,
              duration: 0.85,
              ease: "none",
            },
            0
          )
          .to(
            threadEndNode,
            {
              opacity: 1,
              scale: 1,
              duration: 0.25,
              ease: "power2.out",
            },
            0.75
          );
      }

      // Beat 03: Quiet reveal
      if (beat3) {
        gsap.fromTo(
          beat3,
          { opacity: 0, y: 40 },
          {
            opacity: 1,
            y: 0,
            duration: 0.95,
            ease: "power3.out",
            scrollTrigger: {
              trigger: beat3,
              start: "top 80%",
              once: true,
            },
          }
        );
      }
    }, section);

    // Beat 02: Pinned ultra-wide gut-punch on desktop, clean stacked flow on mobile
    const mm = gsap.matchMedia();

    mm.add("(min-width: 768px)", () => {
      if (!beat2 || !beat2Headline || !beat2Art || !beat2Copy) return;

      gsap.set(beat2Headline, { opacity: 0, y: 12 });
      gsap.set(beat2Art, { opacity: 0.72, scale: 0.985 });
      gsap.set(beat2Copy, { opacity: 0, y: 14 });

      const climaxTl = gsap.timeline({
        scrollTrigger: {
          trigger: beat2,
          start: "top top",
          end: "+=110%",
          pin: true,
          scrub: 1,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      });

      // Artwork settles into complete focus
      climaxTl.to(
        beat2Art,
        {
          opacity: 1,
          scale: 1,
          duration: 0.28,
          ease: "power2.out",
        },
        0
      );

      // Headline enters with a single brief controlled RGB chromatic split, then locks into razor stillness
      climaxTl
        .to(
          beat2Headline,
          {
            opacity: 1,
            y: 0,
            textShadow:
              "-5px 0 rgba(255, 59, 71, 0.95), 5px 0 rgba(70, 224, 255, 0.5)",
            duration: 0.14,
            ease: "power3.out",
          },
          0.1
        )
        .to(
          beat2Headline,
          {
            textShadow: "0 0 30px rgba(255, 77, 90, 0.22)",
            duration: 0.12,
            ease: "power2.out",
          },
          0.24
        );

      // Bangla story enters quietly below, then holds in silence for the remainder of the pin
      climaxTl.to(
        beat2Copy,
        {
          opacity: 1,
          y: 0,
          duration: 0.22,
          ease: "power2.out",
        },
        0.34
      );

      // Hold stillness from 0.56 -> 1.0
      climaxTl.to({}, { duration: 0.44 }, 0.56);
    });

    mm.add("(max-width: 767px)", () => {
      if (!beat2 || !beat2Headline || !beat2Art || !beat2Copy) return;
      gsap.fromTo(
        [beat2Headline, beat2Art, beat2Copy],
        { opacity: 0, y: 24 },
        {
          opacity: 1,
          y: 0,
          duration: 0.8,
          stagger: 0.12,
          ease: "power3.out",
          scrollTrigger: {
            trigger: beat2,
            start: "top 80%",
            once: true,
          },
        }
      );
    });

    return () => {
      cursorTrigger.kill();
      mm.revert();
      ctx.revert();
    };
  }, []);

  const beat1 = CHAPTER_11_BEATS[0];
  const beat2 = CHAPTER_11_BEATS[1];
  const beat3 = CHAPTER_11_BEATS[2];

  return (
    <section
      ref={sectionRef}
      id="chapter-11"
      aria-label="Chapter 11 — Everything Disappeared (November 2026)"
      className="relative w-full bg-[#090304] text-[#f4f1ea] pointer-events-auto overflow-x-clip"
    >
      {/* Subtle quiet top crimson horizon */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[#ff3b47]/20 to-transparent"
      />

      {/* =========================================================
          BEAT 01 — Calm Before the Storm (/story/ch11-1.jpg, 16:9)
         ========================================================= */}
      <div
        ref={beat1Ref}
        className="relative mx-auto max-w-7xl px-6 sm:px-10 md:px-14 pt-24 sm:pt-32 pb-28 sm:pb-36"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center">
          {/* Uncropped 16:9 Artwork with Warm -> Desaturated Scroll Veils */}
          <div className="lg:col-span-7 flex justify-center lg:justify-start">
            <div
              data-cursor="inspect"
              role="button"
              tabIndex={0}
              aria-label={`Inspect ${beat1.title} fullscreen`}
              onClick={() => openLightbox(beat1)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  openLightbox(beat1);
                }
              }}
              className="group relative inline-block overflow-hidden focus:outline-none"
              style={{
                boxShadow:
                  "0 0 0 1px rgba(244, 241, 234, 0.08), 0 30px 90px rgba(0, 0, 0, 0.78)",
              }}
            >
              <img
                src={beat1.src}
                alt={beat1.alt}
                loading="eager"
                decoding="async"
                className="block max-h-[68vh] w-auto max-w-full object-contain transition-transform duration-700 ease-out group-hover:scale-[1.012]"
              />
              {/* Warm low-key evening tint fading out on scroll */}
              <div
                ref={beat1WarmOverlayRef}
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{
                  background:
                    "linear-gradient(135deg, rgba(235, 168, 92, 0.24) 0%, rgba(180, 110, 62, 0.1) 100%)",
                  mixBlendMode: "soft-light",
                }}
              />
              {/* Cold desaturating veil fading in on scroll */}
              <div
                ref={beat1ColdOverlayRef}
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{
                  backgroundColor: "rgba(22, 16, 18, 0.72)",
                  mixBlendMode: "saturation",
                  opacity: 0,
                }}
              />
            </div>
          </div>

          {/* Open-Canvas Typography Beside Artwork */}
          <div className="lg:col-span-5 flex flex-col items-start">
            <div className="font-jetbrains text-[10.5px] tracking-[0.28em] uppercase text-[#ff4d5a]/80">
              {beat1.eyebrow}
            </div>
            <h3
              className="mt-4 font-editorial font-normal tracking-[-0.015em] leading-[1.06] text-[#f4f1ea]"
              style={{ fontSize: "clamp(2.4rem, 4.2vw, 3.8rem)" }}
            >
              {beat1.title}
            </h3>
            <p className="mt-6 font-bn text-[17px] leading-[1.92] text-[#c9bfc0] max-w-[38ch]">
              {beat1.storyBn}
            </p>
          </div>
        </div>
      </div>

      {/* =========================================================
          BEAT 02 — Pinned Ultra-Wide Gut-Punch (/story/ch11-2.jpg, 21:9)
         ========================================================= */}
      <div
        ref={beat2Ref}
        className="relative w-full md:h-screen flex flex-col items-center justify-center px-6 sm:px-10 md:px-14 py-20 md:py-0"
      >
        {/* Subtle deep crimson ambient backlight behind the 21:9 frame */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 68% 44% at 50% 50%, rgba(230, 46, 61, 0.14) 0%, rgba(9, 3, 4, 0) 70%)",
          }}
        />

        <div className="relative z-10 w-full max-w-6xl flex flex-col items-center text-center">
          {/* Stark Condensed Headline with Single Controlled RGB Split on Entry */}
          <h3
            ref={beat2HeadlineRef}
            className="font-syne font-extrabold uppercase tracking-[-0.025em] leading-[1.05] text-[#ff4d5a] mb-7 sm:mb-9"
            style={{ fontSize: "clamp(1.35rem, 3.3vw, 2.85rem)" }}
          >
            {beat2.title}
          </h3>

          {/* 21:9 Ultra-Wide Uncropped Artwork */}
          <div
            ref={beat2ArtRef}
            className="w-full flex items-center justify-center"
          >
            <div
              data-cursor="inspect"
              role="button"
              tabIndex={0}
              aria-label={`Inspect ${beat2.title} fullscreen`}
              onClick={() => openLightbox(beat2)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  openLightbox(beat2);
                }
              }}
              className="group relative inline-flex items-center justify-center w-full max-w-6xl focus:outline-none"
            >
              <img
                src={beat2.src}
                alt={beat2.alt}
                loading="eager"
                decoding="async"
                className="block w-full max-w-6xl max-h-[52vh] object-contain transition-transform duration-700 ease-out group-hover:scale-[1.008]"
                style={{
                  boxShadow:
                    "0 0 0 1px rgba(255, 59, 71, 0.22), 0 36px 100px rgba(0, 0, 0, 0.85)",
                }}
              />
            </div>
          </div>

          {/* Quiet Bangla Story Below in Total Stillness */}
          <div ref={beat2CopyRef} className="mt-8 sm:mt-10 max-w-2xl px-2">
            <p className="font-bn text-[16.5px] sm:text-[17.5px] leading-[1.92] text-[#d6cbcc]">
              {beat2.storyBn}
            </p>
          </div>
        </div>
      </div>

      {/* =========================================================
          SCRUBBED CRIMSON SVG THREAD (2026 -> 2022 · CIRCUMVENTION POLICY)
         ========================================================= */}
      <div
        ref={threadZoneRef}
        aria-hidden="true"
        className="relative mx-auto max-w-7xl px-6 sm:px-10 md:px-14 pt-6 pb-8 flex flex-col items-center"
      >
        <div className="font-jetbrains text-[10px] tracking-[0.34em] uppercase text-[#f4f1ea]/45 mb-3">
          2026
        </div>

        <svg
          width="16"
          height="220"
          viewBox="0 0 16 220"
          fill="none"
          className="overflow-visible"
          style={{
            filter: "drop-shadow(0 0 8px rgba(255, 59, 71, 0.65))",
          }}
        >
          {/* Faint guide line */}
          <line
            x1="8"
            y1="0"
            x2="8"
            y2="220"
            stroke="rgba(255, 59, 71, 0.12)"
            strokeWidth="1"
          />
          {/* Scrubbed glowing crimson thread */}
          <line
            ref={threadPathRef}
            x1="8"
            y1="0"
            x2="8"
            y2="220"
            stroke="#ff3b47"
            strokeWidth="1.35"
            strokeLinecap="round"
          />
        </svg>

        <div
          ref={threadEndNodeRef}
          className="mt-3 flex flex-col items-center gap-2.5"
        >
          <span
            className="block w-2 h-2 rounded-full bg-[#ff3b47]"
            style={{ boxShadow: "0 0 16px rgba(255, 59, 71, 0.9)" }}
          />
          <span className="font-jetbrains text-[10.5px] tracking-[0.3em] uppercase text-[#ff4d5a]">
            2022 · CIRCUMVENTION POLICY
          </span>
        </div>
      </div>

      {/* =========================================================
          BEAT 03 — The Ghost of 2022 (/story/ch11-3.jpg, 9:16 uncropped)
         ========================================================= */}
      <div
        ref={beat3Ref}
        className="relative mx-auto max-w-6xl px-6 sm:px-10 md:px-14 pt-12 pb-32 sm:pb-44"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          {/* Open-Canvas Story + Thin Vertical Crimson Echo */}
          <div className="lg:col-span-5 order-2 lg:order-1 flex flex-col items-start">
            <div className="flex items-center gap-3 font-jetbrains text-[10.5px] tracking-[0.28em] uppercase text-[#ff4d5a]/85">
              <span>{beat3.eyebrow}</span>
            </div>

            <h3
              className="mt-4 font-editorial font-normal tracking-[-0.015em] leading-[1.06] text-[#f4f1ea]"
              style={{ fontSize: "clamp(2.4rem, 4.2vw, 3.8rem)" }}
            >
              {beat3.title}
            </h3>

            <div className="mt-6 pl-5 border-l border-[#ff3b47]/40">
              <p className="font-bn text-[17px] leading-[1.92] text-[#c9bfc0] max-w-[36ch]">
                {beat3.storyBn}
              </p>
            </div>
          </div>

          {/* Tall Uncropped 9:16 Artwork (max-h-[82vh], zero crop) */}
          <div className="lg:col-span-7 order-1 lg:order-2 flex justify-center lg:justify-end">
            <div
              data-cursor="inspect"
              role="button"
              tabIndex={0}
              aria-label={`Inspect ${beat3.title} fullscreen`}
              onClick={() => openLightbox(beat3)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  openLightbox(beat3);
                }
              }}
              className="group relative inline-flex items-center justify-center focus:outline-none"
            >
              <img
                src={beat3.src}
                alt={beat3.alt}
                loading="eager"
                decoding="async"
                className="block max-h-[82vh] w-auto max-w-full object-contain transition-transform duration-700 ease-out group-hover:scale-[1.012]"
                style={{
                  boxShadow:
                    "0 0 0 1px rgba(255, 59, 71, 0.18), 0 36px 95px rgba(0, 0, 0, 0.85)",
                }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* =========================================================
          DISTRACTION-FREE FULLSCREEN UNCROPPED LIGHTBOX
         ========================================================= */}
      {lightboxBeat && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={lightboxBeat.title}
          onClick={closeLightbox}
          className="fixed inset-0 z-[95] flex flex-col items-center justify-center bg-[#050203]/96 backdrop-blur-md px-6 py-8"
        >
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              closeLightbox();
            }}
            className="absolute top-6 right-7 font-jetbrains text-[10.5px] tracking-[0.26em] uppercase text-[#f4f1ea]/65 hover:text-[#ff4d5a] transition-colors"
          >
            CLOSE · ESC
          </button>

          <div
            onClick={(e) => e.stopPropagation()}
            className="flex flex-col items-center max-w-[92vw]"
          >
            <img
              src={lightboxBeat.src}
              alt={lightboxBeat.alt}
              className="max-h-[76vh] max-w-[90vw] w-auto object-contain"
              style={{
                boxShadow:
                  "0 0 0 1px rgba(255, 59, 71, 0.22), 0 40px 100px rgba(0, 0, 0, 0.9)",
              }}
            />

            <div className="mt-6 max-w-2xl text-center px-3">
              <div className="font-jetbrains text-[10px] tracking-[0.28em] uppercase text-[#ff4d5a]/85 mb-2">
                {lightboxBeat.eyebrow}
              </div>
              <p className="font-bn text-[15.5px] sm:text-[16.5px] leading-[1.88] text-[#d6cbcc]">
                {lightboxBeat.storyBn}
              </p>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
