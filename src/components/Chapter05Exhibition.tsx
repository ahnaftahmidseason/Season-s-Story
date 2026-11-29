"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  CHAPTER_05_EXHIBITION,
  type Chapter05Beat,
} from "@/data/storyChaptersData";

gsap.registerPlugin(ScrollTrigger);

interface Chapter05ExhibitionProps {
  onLightboxStateChange: (open: boolean) => void;
}

export default function Chapter05Exhibition({
  onLightboxStateChange,
}: Chapter05ExhibitionProps) {
  const [lightboxBeat, setLightboxBeat] = useState<Chapter05Beat | null>(null);
  const sectionRef = useRef<HTMLElement | null>(null);
  const beat1ArtRef = useRef<HTMLDivElement | null>(null);
  const beat1TextRef = useRef<HTMLDivElement | null>(null);
  const beat2ArtRef = useRef<HTMLDivElement | null>(null);
  const beat2TextRef = useRef<HTMLDivElement | null>(null);

  const openLightbox = useCallback(
    (beat: Chapter05Beat) => {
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

  // Smooth GSAP ScrollTrigger entrance & subtle vertical parallax for both uncropped artworks
  useEffect(() => {
    const ctx = gsap.context(() => {
      if (beat1ArtRef.current) {
        gsap.fromTo(
          beat1ArtRef.current,
          { y: 56, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 1.05,
            ease: "power3.out",
            scrollTrigger: {
              trigger: beat1ArtRef.current,
              start: "top 86%",
              end: "top 38%",
              scrub: 0.9,
            },
          }
        );
      }
      if (beat1TextRef.current) {
        gsap.fromTo(
          beat1TextRef.current,
          { y: 36, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 1,
            ease: "power3.out",
            scrollTrigger: {
              trigger: beat1TextRef.current,
              start: "top 86%",
              end: "top 44%",
              scrub: 0.9,
            },
          }
        );
      }
      if (beat2ArtRef.current) {
        gsap.fromTo(
          beat2ArtRef.current,
          { y: 56, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 1.05,
            ease: "power3.out",
            scrollTrigger: {
              trigger: beat2ArtRef.current,
              start: "top 88%",
              end: "top 40%",
              scrub: 0.9,
            },
          }
        );
      }
      if (beat2TextRef.current) {
        gsap.fromTo(
          beat2TextRef.current,
          { y: 36, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 1,
            ease: "power3.out",
            scrollTrigger: {
              trigger: beat2TextRef.current,
              start: "top 88%",
              end: "top 48%",
              scrub: 0.9,
            },
          }
        );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const beat1 = CHAPTER_05_EXHIBITION[0];
  const beat2 = CHAPTER_05_EXHIBITION[1];

  return (
    <section
      ref={sectionRef}
      aria-label="Chapter 05 Dual-Panel Exhibition"
      className="relative z-20 pointer-events-auto w-full bg-[#0a0b0d] text-[#f2f0ea] px-6 sm:px-12 md:px-16 lg:px-24 pt-28 sm:pt-36 pb-36 sm:pb-48"
    >
      <div className="max-w-7xl mx-auto flex flex-col gap-32 sm:gap-44 lg:gap-52">
        {/* =========================================================
            BEAT 01 — LEFT-WEIGHTED ASYMMETRIC SPLIT (9:16 Vertical Poster)
            ========================================================= */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          {/* Uncropped 9:16 Vertical Artwork */}
          <div
            ref={beat1ArtRef}
            className="lg:col-span-6 flex justify-center lg:justify-start"
          >
            <button
              type="button"
              data-cursor="view"
              onClick={() => openLightbox(beat1)}
              aria-label={`Inspect ${beat1.title} fullscreen`}
              className="group relative block bg-transparent p-0 border-0 focus:outline-none"
            >
              <img
                src={beat1.src}
                alt={beat1.alt}
                className="max-h-[78vh] w-auto max-w-full object-contain block transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.015]"
                style={{
                  boxShadow: "0 34px 80px rgba(0, 0, 0, 0.72)",
                }}
              />
            </button>
          </div>

          {/* Open-Canvas Editorial Story */}
          <div ref={beat1TextRef} className="lg:col-span-6 lg:pl-6 text-left">
            <div className="text-[11px] font-mono tracking-[0.26em] uppercase text-[#f2f0ea]/50 mb-4">
              {beat1.eyebrow}
            </div>
            <h3 className="font-serif-editorial text-4xl sm:text-5xl lg:text-6xl leading-[1.03] tracking-[-0.01em] text-[#f2f0ea]">
              {beat1.title}
            </h3>
            <p className="mt-6 font-bn text-[17px] sm:text-[18px] leading-[1.95] text-[#f2f0ea]/78 max-w-[42ch]">
              {beat1.storyBn}
            </p>
          </div>
        </div>

        {/* =========================================================
            BEAT 02 — RIGHT-WEIGHTED WIDESCREEN FOLLOW-UP (16:9 Frame)
            ========================================================= */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-center">
          {/* Open-Canvas Editorial Story (Left on Desktop, Below on Mobile) */}
          <div
            ref={beat2TextRef}
            className="order-2 lg:order-1 lg:col-span-5 text-left"
          >
            <div className="text-[11px] font-mono tracking-[0.26em] uppercase text-[#e6c26e]/75 mb-4">
              {beat2.eyebrow}
            </div>
            <h3 className="font-serif-editorial text-4xl sm:text-5xl lg:text-6xl leading-[1.03] tracking-[-0.01em] text-[#f2f0ea]">
              {beat2.title}
            </h3>
            <p className="mt-6 font-bn text-[17px] sm:text-[18px] leading-[1.95] text-[#f2f0ea]/78 max-w-[40ch]">
              {beat2.storyBn}
            </p>
          </div>

          {/* Uncropped 16:9 Widescreen Artwork with Subtle Warm Amber Ambient Glow */}
          <div
            ref={beat2ArtRef}
            className="order-1 lg:order-2 lg:col-span-7 relative flex justify-center lg:justify-end"
          >
            {/* Soft Warm Amber Ambient Glow Behind Artwork */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-10 sm:-inset-14 rounded-full blur-3xl"
              style={{
                background:
                  "radial-gradient(ellipse at center, rgba(230, 194, 110, 0.12) 0%, rgba(230, 194, 110, 0.04) 48%, rgba(10, 11, 13, 0) 76%)",
              }}
            />
            <button
              type="button"
              data-cursor="view"
              onClick={() => openLightbox(beat2)}
              aria-label={`Inspect ${beat2.title} fullscreen`}
              className="group relative z-10 block w-full max-w-3xl bg-transparent p-0 border-0 focus:outline-none"
            >
              <img
                src={beat2.src}
                alt={beat2.alt}
                className="w-full h-auto object-contain block transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.015]"
                style={{
                  boxShadow: "0 34px 80px rgba(0, 0, 0, 0.72)",
                }}
              />
            </button>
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
        className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#0a0b0d]/[0.96] backdrop-blur-md px-5 sm:px-10 py-8 transition-all duration-400 data-[open=false]:opacity-0 data-[open=false]:pointer-events-none data-[open=true]:opacity-100 data-[open=true]:pointer-events-auto"
      >
        {lightboxBeat && (
          <>
            <img
              src={lightboxBeat.src}
              alt={lightboxBeat.alt}
              className="max-h-[86vh] max-w-[92vw] w-auto h-auto object-contain block shadow-[0_32px_90px_rgba(0,0,0,0.85)]"
            />
            <div className="mt-5 text-[10.5px] font-mono tracking-[0.26em] uppercase text-[#f2f0ea]/48">
              {lightboxBeat.eyebrow} · CLICK ANYWHERE OR PRESS ESC TO CLOSE
            </div>
          </>
        )}
      </div>
    </section>
  );
}
