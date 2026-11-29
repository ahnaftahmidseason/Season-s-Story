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
 * CHAPTER 10 — The AI Spoiler Era (#100B08 · Monumental Obsidian & Royal Gold)
 * Unique Mechanic: 3D Z-Space Velocity Showcase (Card-Tunnel Inspired) with Glowing Gold Milestone Stats
 */
export default function Chapter10({ chapter }: Props) {
  const sectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const ctx = gsap.context(() => {
      el.querySelectorAll<HTMLElement>(".ch10-zstage").forEach((stage) => {
        gsap.fromTo(
          stage,
          {
            scale: 0.82,
            y: 80,
            rotateX: 9,
            opacity: 0.15,
            transformPerspective: 1200,
          },
          {
            scale: 1,
            y: 0,
            rotateX: 0,
            opacity: 1,
            ease: "power2.out",
            scrollTrigger: {
              trigger: stage,
              start: "top 90%",
              end: "top 30%",
              scrub: 0.75,
            },
          }
        );
      });
    }, el);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id={chapter.id}
      ref={sectionRef}
      data-chapter-zone={chapter.slug}
      data-bg={chapter.bgColor}
      className="relative w-full py-28 md:py-44 px-5 sm:px-8 md:px-14 overflow-x-clip"
    >
      {/* Monumental royal gold glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-28 left-1/2 -translate-x-1/2 w-[760px] h-[540px] rounded-full blur-3xl opacity-25"
        style={{
          background:
            "radial-gradient(ellipse, rgba(245,196,81,0.34) 0%, rgba(180,115,24,0.14) 55%, transparent 78%)",
        }}
      />

      <div className="relative z-10 max-w-6xl mx-auto">
        <div className="text-center mb-20 md:mb-32">
          <span className="text-[11px] uppercase tracking-[0.36em] text-amber-300/85">
            {chapter.num} · {chapter.year} · {chapter.titleBn}
          </span>
          <h2 className="mt-4 font-syne font-extrabold text-[clamp(2.6rem,7.4vw,6.8rem)] leading-[0.94] tracking-[-0.03em] text-[#fffaf0]">
            THE AI SPOILER{" "}
            <span className="font-serif-italic font-normal text-amber-300">
              Era
            </span>
          </h2>
        </div>

        {/* 4 Forward-Momentum Z-Space Showcases */}
        <div className="flex flex-col gap-20 md:gap-32">
          {chapter.panels.map((panel, idx) => {
            const isVertical = panel.aspect === "9:16";
            const reversed = idx % 2 === 1;

            return (
              <article
                key={panel.id}
                className="ch10-zstage grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center p-6 sm:p-9 rounded-3xl bg-gradient-to-br from-[#1b130b]/80 to-[#0e0a07]/85 border border-amber-300/22 backdrop-blur-xl shadow-[0_32px_90px_rgba(0,0,0,0.65)] will-change-transform"
              >
                <div
                  className={`${
                    isVertical ? "lg:col-span-5" : "lg:col-span-7"
                  } ${reversed ? "lg:order-2" : ""} flex justify-center`}
                >
                  <div
                    data-cursor-zoom="true"
                    className={`panel-feather-frame w-full overflow-hidden rounded-2xl border border-amber-300/28 ${
                      isVertical ? "max-w-[340px] aspect-[9/16]" : "aspect-video"
                    }`}
                  >
                    <img
                      src={panel.src}
                      alt={panel.title}
                      loading="lazy"
                      className="w-full h-full object-cover transition-transform duration-700 hover:scale-[1.04]"
                    />
                  </div>
                </div>

                <div
                  className={`${
                    isVertical ? "lg:col-span-7" : "lg:col-span-5"
                  } ${reversed ? "lg:order-1" : ""}`}
                >
                  {panel.statLabel && (
                    <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-400/12 border border-amber-300/40 text-[10.5px] font-syne font-bold tracking-[0.2em] uppercase text-amber-200 shadow-[0_0_24px_rgba(245,196,81,0.18)] mb-5">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-300" />
                      {panel.statLabel}
                    </div>
                  )}
                  <h3 className="font-bn font-bold text-2xl sm:text-4xl text-[#fffaf0] leading-snug">
                    {panel.title}
                  </h3>
                  <p className="mt-4 font-bn text-base sm:text-lg leading-[1.9] text-amber-50/80">
                    {panel.story}
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
