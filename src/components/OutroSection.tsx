"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { OUTRO_CONFIG } from "@/data/chaptersData";

gsap.registerPlugin(ScrollTrigger);

interface OutroSectionProps {
  onBackToTop: () => void;
}

/**
 * FULL OUTRO VIDEO SECTION (After Chapter 12):
 * 100vh cinematic closing stage playing /videos/dark-teal-water.mp4 with soft #071619 top feather blend,
 * minimal Sound: OFF / ON toggle, giant closing typography ("গল্প এখনো চলছে — STILL FLOWING"),
 * and a clean "Next Chapter · Coming Soon" living-archive marker.
 */
export default function OutroSection({ onBackToTop }: OutroSectionProps) {
  const [soundOn, setSoundOn] = useState(false);
  const sectionRef = useRef<HTMLElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const ctx = gsap.context(() => {
      // Lazy-play the outro water video once the reader approaches the finale
      ScrollTrigger.create({
        trigger: el,
        start: "top 120%",
        onEnter: () => {
          const vid = videoRef.current;
          if (vid && vid.paused) vid.play().catch(() => {});
        },
      });

      gsap.fromTo(
        el.querySelectorAll(".outro-reveal"),
        { opacity: 0, y: 42, filter: "blur(10px)" },
        {
          opacity: 1,
          y: 0,
          filter: "blur(0px)",
          duration: 1.15,
          stagger: 0.14,
          ease: "power4.out",
          scrollTrigger: {
            trigger: el,
            start: "top 72%",
            toggleActions: "play none none reverse",
          },
        }
      );
    }, el);

    return () => ctx.revert();
  }, []);

  const toggleSound = () => {
    const vid = videoRef.current;
    if (!vid) return;
    const next = !soundOn;
    vid.muted = !next;
    if (next) {
      vid.volume = 0.55;
      vid.play().catch(() => {});
    }
    setSoundOn(next);
  };

  return (
    <section
      id="outro"
      ref={sectionRef}
      data-chapter-zone="outro"
      data-bg={OUTRO_CONFIG.topBgColor}
      className="relative w-full min-h-screen flex flex-col items-center justify-center overflow-hidden px-10 sm:px-8 py-24"
    >
      {/* Full-bleed Ambient Dark Teal Water Video */}
      <video
        ref={videoRef}
        src={OUTRO_CONFIG.videoSrc}
        loop
        muted
        playsInline
        preload="none"
        className="absolute inset-0 w-full h-full object-cover scale-105 brightness-[0.58] contrast-[1.12] saturate-[1.12]"
      />

      {/* Soft #071619 top feather blend & subtle radial depth */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "linear-gradient(to bottom, #071619 0%, rgba(7,22,25,0.22) 26%, rgba(6,14,16,0.28) 76%, rgba(4,9,10,0.88) 100%), radial-gradient(ellipse 75% 70% at 50% 50%, transparent 32%, rgba(4,10,12,0.72) 100%)",
        }}
      />

      {/* Minimal Sound: OFF / ON Pill */}
      <button
        type="button"
        onClick={toggleSound}
        aria-label={soundOn ? "Mute outro water sound" : "Unmute outro water sound"}
        className="absolute bottom-6 right-6 z-20 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#071619]/60 border border-white/15 backdrop-blur-xl text-[11px] tracking-[0.16em] uppercase text-[#e6f7f4] hover:border-teal-300/50 transition-colors"
      >
        <span
          className={`w-1.5 h-1.5 rounded-full transition-all ${
            soundOn
              ? "bg-teal-300 shadow-[0_0_10px_rgba(94,234,212,0.95)]"
              : "bg-white/35"
          }`}
        />
        <span>Sound: {soundOn ? "ON" : "OFF"}</span>
      </button>

      {/* Giant Closing Typography & Living Archive Marker */}
      <div className="relative z-10 max-w-4xl mx-auto text-center flex flex-col items-center">
        <span className="outro-reveal inline-flex items-center gap-3 text-[11px] uppercase tracking-[0.34em] text-teal-300/85 mb-6">
          <span className="w-6 h-px bg-teal-300/50" />
          {OUTRO_CONFIG.eyebrow}
          <span className="w-6 h-px bg-teal-300/50" />
        </span>

        <h2 className="outro-reveal font-bn font-extrabold text-[clamp(2.5rem,7.5vw,6.6rem)] leading-[1.02] tracking-[-0.025em] text-[#f3faf8] drop-shadow-[0_12px_36px_rgba(3,10,12,0.8)]">
          {OUTRO_CONFIG.headlineBn}
          <span className="block mt-2 font-serif-italic font-normal text-[0.95em] text-transparent bg-clip-text bg-gradient-to-r from-[#f6f1de] via-[#f5d076] to-[#5eead4]">
            — {OUTRO_CONFIG.headlineEn}
          </span>
        </h2>

        <p className="outro-reveal mt-7 max-w-xl font-bn text-base sm:text-lg leading-[1.9] text-teal-50/80">
          {OUTRO_CONFIG.closingNote}
        </p>

        {/* Living Archive Next Chapter Marker */}
        <div className="outro-reveal mt-10 inline-flex items-center gap-3 px-5 py-2.5 rounded-full bg-[#071619]/55 border border-teal-300/25 backdrop-blur-xl">
          <span className="w-2 h-2 rounded-full bg-teal-300 animate-pulse shadow-[0_0_10px_rgba(94,234,212,0.9)]" />
          <span className="text-[11px] tracking-[0.24em] uppercase text-teal-100/90">
            {OUTRO_CONFIG.nextMarker}
          </span>
        </div>

        <button
          type="button"
          onClick={onBackToTop}
          className="outro-reveal mt-10 px-5 py-2.5 rounded-full bg-white/5 hover:bg-white/10 border border-white/15 text-xs tracking-[0.2em] uppercase text-teal-100/75 transition-all"
        >
          ↑ Return to Beginning
        </button>
      </div>
    </section>
  );
}
