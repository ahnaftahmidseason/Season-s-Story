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
 * CHAPTER 07 — Discovering AI (#060F17 · Deep Obsidian & Electric Cyan)
 * Unique Mechanic: 3D Perspective Card Unfold + Interactive Cyan Aura
 */
export default function Chapter07({ chapter }: Props) {
  const sectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const ctx = gsap.context(() => {
      el.querySelectorAll<HTMLElement>(".ch07-unfold").forEach((card, idx) => {
        const startRotY = idx % 2 === 0 ? 14 : -14;
        gsap.fromTo(
          card,
          {
            rotateY: startRotY,
            rotateX: 5,
            opacity: 0.25,
            scale: 0.94,
            transformPerspective: 1100,
          },
          {
            rotateY: 0,
            rotateX: 0,
            opacity: 1,
            scale: 1,
            ease: "power2.out",
            scrollTrigger: {
              trigger: card,
              start: "top 86%",
              end: "top 34%",
              scrub: 0.7,
            },
          }
        );
      });
    }, el);

    return () => ctx.revert();
  }, []);

  const handleCardMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty(
      "--aura-x",
      `${(e.clientX - rect.left).toFixed(1)}px`
    );
    e.currentTarget.style.setProperty(
      "--aura-y",
      `${(e.clientY - rect.top).toFixed(1)}px`
    );
  };

  const [p1, p2, p3] = chapter.panels;

  return (
    <section
      id={chapter.id}
      ref={sectionRef}
      data-chapter-zone={chapter.slug}
      data-bg={chapter.bgColor}
      className="relative w-full py-28 md:py-44 px-5 sm:px-8 md:px-14 overflow-x-clip"
    >
      {/* Subtle electric cyan neural glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/3 right-0 w-[560px] h-[560px] rounded-full blur-3xl opacity-25"
        style={{
          background:
            "radial-gradient(circle, rgba(34,211,238,0.34) 0%, rgba(14,116,144,0.12) 55%, transparent 78%)",
        }}
      />

      <div className="relative z-10 max-w-6xl mx-auto">
        <div className="mb-20 md:mb-28">
          <span className="text-[11px] uppercase tracking-[0.34em] text-cyan-400/85">
            {chapter.num} · {chapter.year} · {chapter.titleBn}
          </span>
          <h2 className="mt-4 font-syne font-extrabold text-[clamp(2.5rem,7vw,6.2rem)] leading-[0.95] tracking-[-0.03em] text-[#ecfeff]">
            DISCOVERING{" "}
            <span className="font-serif-italic font-normal text-cyan-300">
              AI
            </span>
          </h2>
        </div>

        {/* 7.1 — Wide 3D Unfold + Cyan Reactive Glass Panel */}
        <div className="ch07-unfold mb-24 md:mb-32 will-change-transform">
          <div
            onMouseMove={handleCardMouseMove}
            className="ch07-aura-card relative grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center p-5 sm:p-8 rounded-3xl bg-[#071521]/65 border border-cyan-400/20 backdrop-blur-xl overflow-hidden"
          >
            <div className="lg:col-span-7 panel-feather-frame aspect-video rounded-2xl overflow-hidden">
              <img src={p1.src} alt={p1.title} loading="lazy" className="w-full h-full object-cover" />
            </div>
            <div className="lg:col-span-5 relative z-10">
              <span className="text-[10px] tracking-[0.28em] uppercase text-cyan-300/85">
                NODE 07.1 · PROMPT ZERO
              </span>
              <h3 className="mt-3 font-bn font-bold text-2xl sm:text-3xl text-[#ecfeff]">
                {p1.title}
              </h3>
              <p className="mt-4 font-bn text-base sm:text-lg leading-[1.9] text-cyan-50/78">
                {p1.story}
              </p>
            </div>
          </div>
        </div>

        {/* 7.2 & 7.3 — Asymmetric Dual 3D Unfold */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* 7.2 Vertical Rabbit Hole */}
          <div
            onMouseMove={handleCardMouseMove}
            className="ch07-unfold ch07-aura-card relative lg:col-span-5 p-5 sm:p-7 rounded-3xl bg-[#071521]/65 border border-cyan-400/20 backdrop-blur-xl overflow-hidden will-change-transform"
          >
            <div className="panel-feather-frame w-full max-w-[360px] mx-auto aspect-[9/16] rounded-2xl overflow-hidden">
              <img src={p2.src} alt={p2.title} loading="lazy" className="w-full h-full object-cover" />
            </div>
            <div className="mt-6 relative z-10">
              <span className="text-[10px] tracking-[0.28em] uppercase text-cyan-300/85">
                NODE 07.2 · RABBIT HOLE
              </span>
              <h3 className="mt-2 font-syne font-bold text-2xl text-[#ecfeff]">
                {p2.title}
              </h3>
              <p className="mt-3 font-bn text-base leading-[1.85] text-cyan-50/78">
                {p2.story}
              </p>
            </div>
          </div>

          {/* 7.3 Fliki AI Automation Spark */}
          <div
            onMouseMove={handleCardMouseMove}
            className="ch07-unfold ch07-aura-card relative lg:col-span-7 lg:mt-20 p-5 sm:p-8 rounded-3xl bg-[#071521]/65 border border-cyan-400/20 backdrop-blur-xl overflow-hidden will-change-transform"
          >
            <div className="panel-feather-frame aspect-[16/10] rounded-2xl overflow-hidden">
              <img src={p3.src} alt={p3.title} loading="lazy" className="w-full h-full object-cover" />
            </div>
            <div className="mt-7 relative z-10">
              <span className="text-[10px] tracking-[0.28em] uppercase text-cyan-300/85">
                NODE 07.3 · AUTOMATION SPARK
              </span>
              <h3 className="mt-2 font-bn font-bold text-2xl sm:text-3xl text-[#ecfeff]">
                {p3.title}
              </h3>
              <p className="mt-4 font-bn text-base sm:text-lg leading-[1.9] text-cyan-50/78">
                {p3.story}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
