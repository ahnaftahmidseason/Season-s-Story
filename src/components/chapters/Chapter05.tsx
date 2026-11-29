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
 * CHAPTER 05 — Two Years Away (#0A0B0D · Deep Matte Charcoal)
 * Unique Mechanic: Meditative Slow-Dissolve Void
 */
export default function Chapter05({ chapter }: Props) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const firstRef = useRef<HTMLDivElement | null>(null);
  const secondRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const ctx = gsap.context(() => {
      if (firstRef.current) {
        gsap.to(firstRef.current, {
          opacity: 0.22,
          filter: "blur(5px)",
          y: -30,
          ease: "none",
          scrollTrigger: {
            trigger: firstRef.current,
            start: "center 45%",
            end: "bottom 10%",
            scrub: 0.9,
          },
        });
      }

      if (secondRef.current) {
        gsap.fromTo(
          secondRef.current,
          { opacity: 0, scale: 1.05, filter: "blur(10px)" },
          {
            opacity: 1,
            scale: 1,
            filter: "blur(0px)",
            ease: "power2.out",
            scrollTrigger: {
              trigger: secondRef.current,
              start: "top 82%",
              end: "top 30%",
              scrub: 0.8,
            },
          }
        );
      }
    }, el);

    return () => ctx.revert();
  }, []);

  const [p1, p2] = chapter.panels;

  return (
    <section
      id={chapter.id}
      ref={sectionRef}
      data-chapter-zone={chapter.slug}
      data-bg={chapter.bgColor}
      className="relative w-full py-36 md:py-56 px-5 sm:px-8 md:px-14"
    >
      <div className="max-w-5xl mx-auto">
        {/* Quiet, high-contrast minimal header */}
        <div className="text-center mb-28 md:mb-40">
          <span className="text-[10px] uppercase tracking-[0.42em] text-zinc-400/75">
            {chapter.num} · {chapter.year} · {chapter.titleBn}
          </span>
          <h2 className="mt-6 font-serif-italic text-[clamp(2.8rem,7.2vw,6.4rem)] leading-[0.98] text-zinc-100/95">
            Two Years Away.
          </h2>
          <p className="mt-4 text-xs tracking-[0.35em] uppercase text-zinc-500">
            2022 ————— 2024
          </p>
        </div>

        {/* Panel 5.1 — Quiet Vertical Dissolve */}
        <div
          ref={firstRef}
          className="flex flex-col items-center text-center mb-36 md:mb-52 will-change-transform"
        >
          <div className="panel-feather-frame w-full max-w-[360px] aspect-[9/16] rounded-2xl overflow-hidden border border-white/10">
            <img
              src={p1.src}
              alt={p1.title}
              loading="lazy"
              className="w-full h-full object-cover"
            />
          </div>
          <h3 className="mt-10 font-bn font-bold text-2xl sm:text-3xl text-zinc-100">
            {p1.title}
          </h3>
          <p className="mt-4 font-bn text-base sm:text-lg leading-[1.95] text-zinc-400 max-w-xl">
            {p1.story}
          </p>
        </div>

        {/* Panel 5.2 — Slow Emergence from Silence */}
        <div
          ref={secondRef}
          className="flex flex-col items-center text-center will-change-transform"
        >
          <div className="panel-feather-frame w-full max-w-4xl aspect-video rounded-2xl overflow-hidden border border-white/12">
            <img
              src={p2.src}
              alt={p2.title}
              loading="lazy"
              className="w-full h-full object-cover"
            />
          </div>
          <h3 className="mt-10 font-bn font-bold text-2xl sm:text-4xl text-zinc-100">
            {p2.title}
          </h3>
          <p className="mt-4 font-bn text-base sm:text-lg leading-[1.95] text-zinc-300/80 max-w-xl">
            {p2.story}
          </p>
        </div>
      </div>
    </section>
  );
}
