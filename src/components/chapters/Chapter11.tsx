"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { ChapterData } from "@/data/chaptersData";

gsap.registerPlugin(ScrollTrigger);

interface Props {
  chapter: ChapterData;
}

/**
 * CHAPTER 11 — Everything Disappeared (#160507 · Pitch Black -> Stark Crimson Shock)
 * Unique Mechanic: The 9:00 PM Freeze-Frame & Crimson Glitch Cut
 */
export default function Chapter11({ chapter }: Props) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const shockWrapRef = useRef<HTMLDivElement | null>(null);
  const flashRef = useRef<HTMLDivElement | null>(null);
  const glitchFrameRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const ctx = gsap.context(() => {
      // 11.2 Sudden Crimson Shockwave Flash + Micro-Glitch Shake
      if (shockWrapRef.current && flashRef.current && glitchFrameRef.current) {
        const shockTl = gsap.timeline({
          scrollTrigger: {
            trigger: shockWrapRef.current,
            start: "top 68%",
            toggleActions: "play none none reverse",
          },
        });

        shockTl
          .fromTo(
            flashRef.current,
            { opacity: 0 },
            { opacity: 0.65, duration: 0.08, ease: "power4.in" }
          )
          .to(flashRef.current, { opacity: 0, duration: 0.55, ease: "power2.out" })
          .fromTo(
            glitchFrameRef.current,
            { x: -10, filter: "contrast(1.8) saturate(1.8)" },
            {
              keyframes: [
                { x: 10, duration: 0.05 },
                { x: -8, duration: 0.05 },
                { x: 6, duration: 0.05 },
                { x: -3, duration: 0.05 },
                { x: 0, filter: "contrast(1.08) saturate(1.1)", duration: 0.35 },
              ],
            },
            0
          );
      }

      // 11.3 Haunting Circumvention Twist
      const twist = el.querySelector(".ch11-twist");
      if (twist) {
        gsap.fromTo(
          twist,
          { opacity: 0, y: 50, filter: "blur(10px)" },
          {
            opacity: 1,
            y: 0,
            filter: "blur(0px)",
            duration: 1.1,
            ease: "power3.out",
            scrollTrigger: {
              trigger: twist,
              start: "top 80%",
              toggleActions: "play none none reverse",
            },
          }
        );
      }
    }, el);

    return () => ctx.revert();
  }, []);

  const [p1, p2, p3] = chapter.panels;

  return (
    <section
      id={chapter.id}
      ref={sectionRef}
      data-chapter-zone={chapter.slug}
      data-bg={chapter.bgColor}
      className="relative w-full py-28 md:py-44 px-5 sm:px-8 md:px-14 overflow-x-clip"
    >
      {/* Full-section momentary crimson shockwave flash */}
      <div
        ref={flashRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-20 opacity-0 bg-red-600/50 mix-blend-screen"
      />

      <div className="relative z-10 max-w-6xl mx-auto">
        <div className="mb-20 md:mb-28">
          <span className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.34em] text-red-400">
            <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
            {chapter.num} · {chapter.year} · {chapter.titleBn}
          </span>
          <h2 className="mt-4 font-syne font-extrabold text-[clamp(2.4rem,7vw,6.4rem)] leading-[0.94] tracking-[-0.03em] text-[#fff1f2]">
            EVERYTHING{" "}
            <span className="font-serif-italic font-normal text-red-500">
              Disappeared
            </span>
          </h2>
        </div>

        {/* 11.1 Calm Before the Storm (9:00 PM) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center mb-24 md:mb-36">
          <div className="lg:col-span-7 panel-feather-frame aspect-video rounded-2xl overflow-hidden border border-white/10">
            <img src={p1.src} alt={p1.title} loading="lazy" className="w-full h-full object-cover" />
          </div>
          <div className="lg:col-span-5">
            <span className="text-[10px] tracking-[0.28em] uppercase text-red-300/75">
              11.1 · 9:00 PM
            </span>
            <h3 className="mt-3 font-bn font-bold text-2xl sm:text-3xl text-[#fff3f3]">
              {p1.title}
            </h3>
            <p className="mt-4 font-bn text-base sm:text-lg leading-[1.9] text-red-100/75">
              {p1.story}
            </p>
          </div>
        </div>

        {/* 11.2 Stark Crimson Freeze-Frame Glitch Cut (21:9) */}
        <div
          ref={shockWrapRef}
          className="relative mb-28 md:mb-40 py-8 sm:py-12 px-4 sm:px-8 rounded-3xl bg-black/75 border border-red-500/40 shadow-[0_0_90px_rgba(239,68,68,0.22)]"
        >
          <div
            ref={glitchFrameRef}
            className="panel-feather-frame aspect-[21/9] rounded-xl overflow-hidden border border-red-500/50 will-change-transform"
          >
            <img src={p2.src} alt={p2.title} loading="lazy" className="w-full h-full object-cover" />
          </div>
          <div className="mt-8 text-center max-w-3xl mx-auto">
            <p className="font-syne font-bold text-xs sm:text-sm tracking-[0.34em] uppercase text-red-500 mb-3">
              CHANNEL TERMINATED · SILENCE
            </p>
            <h3 className="font-bn font-extrabold text-2xl sm:text-4xl text-[#fff0f2]">
              {p2.title}
            </h3>
            <p className="mt-4 font-bn text-base sm:text-lg leading-[1.9] text-red-100/82">
              {p2.story}
            </p>
          </div>
        </div>

        {/* 11.3 Haunting 2022 Circumvention Twist (9:16) */}
        <div className="ch11-twist grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          <div className="lg:col-span-5 flex justify-center">
            <div className="panel-feather-frame w-full max-w-[360px] aspect-[9/16] rounded-2xl overflow-hidden border border-red-500/30 shadow-[0_0_60px_rgba(220,38,38,0.2)]">
              <img src={p3.src} alt={p3.title} loading="lazy" className="w-full h-full object-cover" />
            </div>
          </div>
          <div className="lg:col-span-7">
            <span className="text-[10px] tracking-[0.28em] uppercase text-red-400">
              11.3 · THE 2022 CONNECTION
            </span>
            <h3 className="mt-3 font-bn font-bold text-2xl sm:text-4xl text-[#fff0f2] leading-snug">
              {p3.title}
            </h3>
            <p className="mt-5 font-bn text-base sm:text-lg leading-[1.95] text-red-100/80 max-w-xl">
              {p3.story}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
