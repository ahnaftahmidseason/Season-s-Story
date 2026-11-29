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
 * CHAPTER 09 — Learning to Build Alone (#0D0C0A · Neo-Noir Charcoal & Cinema Gold)
 * Unique Mechanic: Diagonal Cinema Projector Wipe (clip-path Reveal)
 */
export default function Chapter09({ chapter }: Props) {
  const sectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const ctx = gsap.context(() => {
      el.querySelectorAll<HTMLElement>(".ch09-wipe").forEach((panel) => {
        gsap.fromTo(
          panel,
          {
            clipPath: "polygon(0% 0%, 15% 0%, 0% 18%, 0% 0%)",
            filter: "brightness(1.35)",
          },
          {
            clipPath: "polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)",
            filter: "brightness(1)",
            duration: 1.25,
            ease: "power4.out",
            scrollTrigger: {
              trigger: panel,
              start: "top 82%",
              toggleActions: "play none none reverse",
            },
          }
        );
      });

      el.querySelectorAll<HTMLElement>(".ch09-text").forEach((txt) => {
        gsap.fromTo(
          txt,
          { opacity: 0, y: 36 },
          {
            opacity: 1,
            y: 0,
            duration: 0.95,
            ease: "power3.out",
            scrollTrigger: {
              trigger: txt,
              start: "top 84%",
              toggleActions: "play none none reverse",
            },
          }
        );
      });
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
      {/* Diagonal cinema projector light beam */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 right-0 w-[68vw] h-[75vh] opacity-20"
        style={{
          background:
            "linear-gradient(218deg, rgba(234,179,8,0.28) 0%, rgba(234,179,8,0.04) 48%, transparent 72%)",
        }}
      />

      <div className="relative z-10 max-w-6xl mx-auto">
        <div className="mb-20 md:mb-28">
          <span className="text-[11px] uppercase tracking-[0.34em] text-yellow-400/85">
            {chapter.num} · {chapter.year} · {chapter.titleBn}
          </span>
          <h2 className="mt-4 font-syne font-extrabold text-[clamp(2.4rem,6.8vw,6rem)] leading-[0.95] tracking-[-0.03em] text-[#faf8f0]">
            LEARNING TO BUILD{" "}
            <span className="font-serif-italic font-normal text-yellow-300">
              Alone
            </span>
          </h2>
        </div>

        {/* 9.1 Full-bleed Diagonal Cinema Frame */}
        <div className="mb-24 md:mb-36">
          <div
            data-cursor-zoom="true"
            className="ch09-wipe panel-feather-frame aspect-video rounded-2xl overflow-hidden border border-yellow-400/20"
          >
            <img
              src={p1.src}
              alt={p1.title}
              loading="lazy"
              className="w-full h-full object-cover transition-transform duration-700 hover:scale-[1.03]"
            />
          </div>
          <div className="ch09-text mt-8 grid grid-cols-1 md:grid-cols-12 gap-4 items-baseline">
            <div className="md:col-span-5">
              <span className="text-[10px] tracking-[0.28em] uppercase text-yellow-400/80">
                REEL 09.1 · 2025
              </span>
              <h3 className="mt-2 font-bn font-bold text-2xl sm:text-3xl text-[#faf8f0]">
                {p1.title}
              </h3>
            </div>
            <p className="md:col-span-7 font-bn text-base sm:text-lg leading-[1.9] text-stone-300/85">
              {p1.story}
            </p>
          </div>
        </div>

        {/* 9.2 Stark Neo-Noir SOLO Poster + Editorial Column */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center mb-24 md:mb-36">
          <div className="lg:col-span-5 flex justify-center">
            <div
              data-cursor-zoom="true"
              className="ch09-wipe panel-feather-frame w-full max-w-[360px] aspect-[9/16] rounded-2xl overflow-hidden border border-white/15"
            >
              <img
                src={p2.src}
                alt={p2.title}
                loading="lazy"
                className="w-full h-full object-cover transition-transform duration-700 hover:scale-[1.03]"
              />
            </div>
          </div>
          <div className="ch09-text lg:col-span-7">
            <span className="text-[10px] tracking-[0.28em] uppercase text-yellow-400/80">
              REEL 09.2 · SOLO GRIND
            </span>
            <h3 className="mt-3 font-bn font-bold text-3xl sm:text-4xl text-[#faf8f0]">
              {p2.title}
            </h3>
            <p className="mt-5 font-bn text-base sm:text-lg leading-[1.95] text-stone-300/85 max-w-xl">
              {p2.story}
            </p>
          </div>
        </div>

        {/* 9.3 Dark Reels Monetized — Golden Projector Payoff */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <div className="ch09-text lg:col-span-5 order-2 lg:order-1">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-yellow-400/12 border border-yellow-400/35 text-[10px] tracking-[0.24em] uppercase text-yellow-300 mb-4">
              MONETIZED · DARK REELS
            </span>
            <h3 className="font-bn font-bold text-2xl sm:text-4xl text-[#faf8f0] leading-snug">
              {p3.title}
            </h3>
            <p className="mt-4 font-bn text-base sm:text-lg leading-[1.9] text-stone-200/85">
              {p3.story}
            </p>
          </div>
          <div className="lg:col-span-7 order-1 lg:order-2">
            <div
              data-cursor-zoom="true"
              className="ch09-wipe panel-feather-frame aspect-video rounded-2xl overflow-hidden border border-yellow-400/30 shadow-[0_0_60px_rgba(234,179,8,0.14)]"
            >
              <img
                src={p3.src}
                alt={p3.title}
                loading="lazy"
                className="w-full h-full object-cover transition-transform duration-700 hover:scale-[1.03]"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
