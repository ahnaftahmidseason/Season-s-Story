"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  CHAPTER_12_BEATS,
  type Chapter12Beat,
} from "@/data/storyChaptersData";
import FinaleOutroFilm from "@/components/FinaleOutroFilm";

gsap.registerPlugin(ScrollTrigger);

interface Chapter12FinaleProps {
  onSectionActiveChange?: (active: boolean) => void;
  onLightboxStateChange?: (open: boolean) => void;
  onReplayToTop?: () => void;
  onFilmStart?: () => void;
  onFilmEnd?: () => void;
}

/**
 * Grand Finale: Chapter 12 — Zero Is Not The End (Present & Future)
 * + Cinema-Grade Short-Film Theater (`FinaleOutroFilm.tsx`)
 */
export default function Chapter12Finale({
  onSectionActiveChange,
  onLightboxStateChange,
  onReplayToTop,
  onFilmStart,
  onFilmEnd,
}: Chapter12FinaleProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const beat1ArtRef = useRef<HTMLDivElement | null>(null);
  const beat1CopyRef = useRef<HTMLDivElement | null>(null);
  const beat2Ref = useRef<HTMLDivElement | null>(null);
  const beat3Ref = useRef<HTMLDivElement | null>(null);

  const [lightboxBeat, setLightboxBeat] = useState<Chapter12Beat | null>(null);

  const sectionActiveCbRef = useRef(onSectionActiveChange);
  sectionActiveCbRef.current = onSectionActiveChange;
  const lightboxCbRef = useRef(onLightboxStateChange);
  lightboxCbRef.current = onLightboxStateChange;

  const openLightbox = useCallback((beat: Chapter12Beat) => {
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
    const beat1Art = beat1ArtRef.current;
    const beat1Copy = beat1CopyRef.current;
    const beat2 = beat2Ref.current;
    const beat3 = beat3Ref.current;
    if (!section) return;

    const cursorTrigger = ScrollTrigger.create({
      trigger: section,
      start: "top 65%",
      end: "bottom bottom",
      onEnter: () => sectionActiveCbRef.current?.(true),
      onEnterBack: () => sectionActiveCbRef.current?.(true),
      onLeaveBack: () => sectionActiveCbRef.current?.(false),
    });

    const ctx = gsap.context(() => {
      // Beat 01: Silky blur(10px) -> 0px & scale(1.04 -> 1.0) one-shot reveal
      if (beat1Art && beat1Copy) {
        gsap.fromTo(
          beat1Art,
          { opacity: 0, scale: 1.04, filter: "blur(10px)" },
          {
            opacity: 1,
            scale: 1,
            filter: "blur(0px)",
            duration: 1.15,
            ease: "power3.out",
            clearProps: "filter",
            scrollTrigger: {
              trigger: beat1Art,
              start: "top 80%",
              once: true,
            },
          }
        );

        gsap.fromTo(
          beat1Copy,
          { opacity: 0, y: 28 },
          {
            opacity: 1,
            y: 0,
            duration: 0.95,
            delay: 0.12,
            ease: "power3.out",
            scrollTrigger: {
              trigger: beat1Art,
              start: "top 80%",
              once: true,
            },
          }
        );
      }

      // Beat 02: Calm unhurried glide
      if (beat2) {
        gsap.fromTo(
          beat2,
          { opacity: 0, y: 40 },
          {
            opacity: 1,
            y: 0,
            duration: 1.0,
            ease: "power3.out",
            scrollTrigger: {
              trigger: beat2,
              start: "top 80%",
              once: true,
            },
          }
        );
      }

      // Beat 03: Centered monumental closing poster
      if (beat3) {
        gsap.fromTo(
          beat3,
          { opacity: 0, y: 44 },
          {
            opacity: 1,
            y: 0,
            duration: 1.05,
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

    return () => {
      cursorTrigger.kill();
      ctx.revert();
    };
  }, []);

  const beat1 = CHAPTER_12_BEATS[0];
  const beat2 = CHAPTER_12_BEATS[1];
  const beat3 = CHAPTER_12_BEATS[2];

  return (
    <section
      ref={sectionRef}
      id="chapter-12"
      aria-label="Chapter 12 — Zero Is Not The End & Outro"
      className="relative w-full bg-[#051114] text-[#f2f6f5] pointer-events-auto overflow-x-clip"
    >
      {/* Subtle serene teal/gold ambient depth across Chapter 12 */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 inset-x-0 h-[70vh]"
        style={{
          background:
            "radial-gradient(ellipse 68% 46% at 50% 0%, rgba(94, 234, 212, 0.06) 0%, rgba(5, 17, 20, 0) 72%)",
        }}
      />

      {/* =========================================================
          BEAT 01 — Left-Weighted Widescreen (/story/ch12-1.jpg, 16:9)
         ========================================================= */}
      <div className="relative z-10 mx-auto max-w-7xl px-6 sm:px-10 md:px-14 pt-28 sm:pt-36 pb-28 sm:pb-40">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center">
          {/* Uncropped 16:9 Artwork with blur(10px) -> 0px & scale(1.04 -> 1.0) */}
          <div className="lg:col-span-7 flex justify-center lg:justify-start">
            <div
              ref={beat1ArtRef}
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
              className="group relative inline-block focus:outline-none will-change-transform"
            >
              <img
                src={beat1.src}
                alt={beat1.alt}
                loading="eager"
                decoding="async"
                className="block max-h-[68vh] w-auto max-w-full object-contain transition-transform duration-700 ease-out group-hover:scale-[1.012]"
                style={{
                  boxShadow: "0 32px 90px rgba(0, 0, 0, 0.65)",
                }}
              />
            </div>
          </div>

          {/* Open-Canvas Typography Beside Artwork */}
          <div ref={beat1CopyRef} className="lg:col-span-5 flex flex-col items-start">
            <div className="font-jetbrains text-[10.5px] tracking-[0.28em] uppercase text-[#5eead4]/80">
              {beat1.eyebrow}
            </div>
            <h3
              className="mt-4 font-editorial font-normal tracking-[-0.015em] leading-[1.06] text-[#f2f6f5]"
              style={{ fontSize: "clamp(2.35rem, 4vw, 3.7rem)" }}
            >
              {beat1.title}
            </h3>
            <p className="mt-6 font-bn text-[17px] leading-[1.92] text-[#c8d6d8] max-w-[38ch]">
              {beat1.storyBn}
            </p>
          </div>
        </div>
      </div>

      {/* =========================================================
          BEAT 02 — Right-Weighted Portrait (/story/ch12-2.jpg, 4:5)
         ========================================================= */}
      <div
        ref={beat2Ref}
        className="relative z-10 mx-auto max-w-7xl px-6 sm:px-10 md:px-14 py-24 sm:py-36"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          {/* Open-Canvas Story */}
          <div className="lg:col-span-5 order-2 lg:order-1 flex flex-col items-start">
            <div className="font-jetbrains text-[10.5px] tracking-[0.28em] uppercase text-[#f4d58d]/85">
              {beat2.eyebrow}
            </div>
            <h3
              className="mt-4 font-editorial font-normal tracking-[-0.015em] leading-[1.06] text-[#f2f6f5]"
              style={{ fontSize: "clamp(2.35rem, 4vw, 3.7rem)" }}
            >
              {beat2.title}
            </h3>
            <p className="mt-6 font-bn text-[17px] leading-[1.92] text-[#c8d6d8] max-w-[38ch]">
              {beat2.storyBn}
            </p>
          </div>

          {/* Uncropped 4:5 Portrait with Subtle Warm Golden Ambient Backlight */}
          <div className="relative lg:col-span-7 order-1 lg:order-2 flex justify-center lg:justify-end">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-12 sm:-inset-20"
              style={{
                background:
                  "radial-gradient(ellipse 56% 56% at 56% 50%, rgba(244, 213, 141, 0.1) 0%, rgba(5, 17, 20, 0) 72%)",
              }}
            />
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
              className="group relative z-10 inline-flex items-center justify-center focus:outline-none"
            >
              <img
                src={beat2.src}
                alt={beat2.alt}
                loading="eager"
                decoding="async"
                className="block max-h-[74vh] w-auto max-w-full object-contain transition-transform duration-700 ease-out group-hover:scale-[1.012]"
                style={{
                  boxShadow: "0 34px 95px rgba(0, 0, 0, 0.68)",
                }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* =========================================================
          BEAT 03 — Monumental Centered Closing Poster (/story/ch12-3.jpg, 9:16)
         ========================================================= */}
      <div
        ref={beat3Ref}
        className="relative z-10 mx-auto max-w-5xl px-6 sm:px-10 md:px-14 pt-24 sm:pt-32 pb-28 sm:pb-40 flex flex-col items-center text-center"
      >
        {/* Subtle Horizon Glow Behind Closing Poster */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 h-[58vh]"
          style={{
            background:
              "radial-gradient(ellipse 58% 48% at 50% 50%, rgba(94, 234, 212, 0.085) 0%, rgba(244, 213, 141, 0.05) 38%, rgba(5, 17, 20, 0) 74%)",
          }}
        />

        <div className="relative z-10 font-jetbrains text-[10.5px] tracking-[0.3em] uppercase text-[#5eead4]/80">
          {beat3.eyebrow}
        </div>
        <h3
          className="relative z-10 mt-4 font-editorial font-normal tracking-[-0.015em] leading-[1.06] text-[#f2f6f5]"
          style={{ fontSize: "clamp(2.5rem, 4.6vw, 4.1rem)" }}
        >
          {beat3.title}
        </h3>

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
          className="group relative z-10 mt-10 sm:mt-12 inline-flex items-center justify-center focus:outline-none"
        >
          <img
            src={beat3.src}
            alt={beat3.alt}
            loading="eager"
            decoding="async"
            className="block max-h-[84vh] w-auto max-w-full object-contain transition-transform duration-700 ease-out group-hover:scale-[1.01]"
            style={{
              boxShadow: "0 38px 110px rgba(0, 0, 0, 0.72)",
            }}
          />
        </div>

        <p className="relative z-10 mt-10 sm:mt-12 font-bn text-[17px] leading-[1.92] text-[#c8d6d8] max-w-[44ch]">
          {beat3.storyBn}
        </p>
      </div>

      {/* =========================================================
          GRAND FINALE SHORT-FILM THEATER (27s ANIMATED FILM)
         ========================================================= */}
      <FinaleOutroFilm
        onReplayToTop={onReplayToTop}
        onTheaterModeChange={onLightboxStateChange}
        onWatchWithSoundStart={onFilmStart}
        onFilmEnded={onFilmEnd}
      />

      {/* =========================================================
          DISTRACTION-FREE FULLSCREEN UNCROPPED LIGHTBOX
         ========================================================= */}
      {lightboxBeat && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={lightboxBeat.title}
          onClick={closeLightbox}
          className="fixed inset-0 z-[95] flex flex-col items-center justify-center bg-[#030a0c]/96 backdrop-blur-md px-6 py-8"
        >
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              closeLightbox();
            }}
            className="absolute top-6 right-7 font-jetbrains text-[10.5px] tracking-[0.26em] uppercase text-[#f2f6f5]/65 hover:text-[#5eead4] transition-colors"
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
                boxShadow: "0 40px 110px rgba(0, 0, 0, 0.85)",
              }}
            />

            <div className="mt-6 max-w-2xl text-center px-3">
              <div className="font-jetbrains text-[10px] tracking-[0.28em] uppercase text-[#5eead4]/80 mb-2">
                {lightboxBeat.eyebrow}
              </div>
              <p className="font-bn text-[15.5px] sm:text-[16.5px] leading-[1.88] text-[#d3e2e4]">
                {lightboxBeat.storyBn}
              </p>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
