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
 * CHAPTER 12 — Zero Is Not The End (#071619 · Dark Teal & Golden Dawn)
 * Unique Mechanic: Crimson-to-Teal Atmospheric Dissolve + Serene Editorial Finale
 */
export default function Chapter12({ chapter }: Props) {
  const sectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const ctx = gsap.context(() => {
      el.querySelectorAll<HTMLElement>(".ch12-serene").forEach((node) => {
        gsap.fromTo(
          node,
          { opacity: 0, y: 44, filter: "blur(12px)" },
          {
            opacity: 1,
            y: 0,
            filter: "blur(0px)",
            duration: 1.25,
            ease: "power3.out",
            scrollTrigger: {
              trigger: node,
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
      className="relative w-full py-32 md:py-48 px-5 sm:px-8 md:px-14 overflow-x-clip"
    >
      {/* Crimson-to-Teal top dissolve bridge + golden dawn bloom */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 inset-x-0 h-56 opacity-70"
        style={{
          background:
            "linear-gradient(to bottom, rgba(22,5,7,0.82) 0%, rgba(7,22,25,0) 100%)",
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-12 left-1/2 -translate-x-1/2 w-[720px] h-[480px] rounded-full blur-3xl opacity-30"
        style={{
          background:
            "radial-gradient(ellipse, rgba(45,212,191,0.28) 0%, rgba(245,208,118,0.18) 45%, transparent 76%)",
        }}
      />

      <div className="relative z-10 max-w-6xl mx-auto">
        <div className="ch12-serene text-center mb-24 md:mb-32">
          <span className="text-[11px] uppercase tracking-[0.36em] text-teal-300/85">
            {chapter.num} · {chapter.year} · {chapter.titleBn}
          </span>
          <h2 className="mt-4 font-syne font-extrabold text-[clamp(2.5rem,7.2vw,6.4rem)] leading-[0.95] tracking-[-0.03em] text-[#f0fdfa]">
            ZERO IS NOT{" "}
            <span className="font-serif-italic font-normal text-amber-200">
              The End
            </span>
          </h2>
        </div>

        {/* 12.1 Wide Serene Horizon */}
        <div className="ch12-serene grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center mb-24 md:mb-36">
          <div className="lg:col-span-7 panel-feather-frame aspect-video rounded-2xl overflow-hidden border border-teal-300/20">
            <img src={p1.src} alt={p1.title} loading="lazy" className="w-full h-full object-cover" />
          </div>
          <div className="lg:col-span-5">
            <span className="text-[10px] tracking-[0.28em] uppercase text-teal-300/80">
              12.1 · SKILLS STAY
            </span>
            <h3 className="mt-3 font-bn font-bold text-2xl sm:text-3xl text-[#f0fdfa]">
              {p1.title}
            </h3>
            <p className="mt-4 font-bn text-base sm:text-lg leading-[1.9] text-teal-50/80">
              {p1.story}
            </p>
          </div>
        </div>

        {/* 12.2 Master Plan with Ishfak */}
        <div className="ch12-serene grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center mb-24 md:mb-36">
          <div className="lg:col-span-5 order-2 lg:order-1">
            <span className="text-[10px] tracking-[0.28em] uppercase text-amber-200/80">
              12.2 · NEW BLUEPRINT
            </span>
            <h3 className="mt-3 font-bn font-bold text-2xl sm:text-3xl text-[#f0fdfa]">
              {p2.title}
            </h3>
            <p className="mt-4 font-bn text-base sm:text-lg leading-[1.9] text-teal-50/80">
              {p2.story}
            </p>
          </div>
          <div className="lg:col-span-7 order-1 lg:order-2 flex justify-center">
            <div className="panel-feather-frame w-full max-w-[540px] aspect-[4/3] rounded-2xl overflow-hidden border border-amber-200/20">
              <img src={p2.src} alt={p2.title} loading="lazy" className="w-full h-full object-cover" />
            </div>
          </div>
        </div>

        {/* 12.3 Vertical Golden Dawn Finale */}
        <div className="ch12-serene grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          <div className="lg:col-span-6 flex justify-center">
            <div className="panel-feather-frame w-full max-w-[380px] aspect-[9/16] rounded-2xl overflow-hidden border border-teal-300/25 shadow-[0_0_70px_rgba(45,212,191,0.18)]">
              <img src={p3.src} alt={p3.title} loading="lazy" className="w-full h-full object-cover" />
            </div>
          </div>
          <div className="lg:col-span-6">
            <span className="text-[10px] tracking-[0.28em] uppercase text-teal-300/85">
              12.3 · STILL WRITING
            </span>
            <h3 className="mt-3 font-bn font-bold text-3xl sm:text-4xl text-[#f0fdfa] leading-snug">
              {p3.title}
            </h3>
            <p className="mt-5 font-bn text-base sm:text-lg leading-[1.95] text-teal-50/82 max-w-xl">
              {p3.story}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
