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
 * CHAPTER 06 — The Second Beginning (#071210 · Emerald-Teal & Crisp White)
 * Unique Mechanic: Sticky Hero Poster (9:16) on Left + Scrolling Narrative Beats on Right
 */
export default function Chapter06({ chapter }: Props) {
  const sectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const ctx = gsap.context(() => {
      el.querySelectorAll<HTMLElement>(".ch06-beat").forEach((beat) => {
        gsap.fromTo(
          beat,
          { opacity: 0, y: 54, filter: "blur(8px)" },
          {
            opacity: 1,
            y: 0,
            filter: "blur(0px)",
            duration: 1.0,
            ease: "power3.out",
            scrollTrigger: {
              trigger: beat,
              start: "top 82%",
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
      className="relative w-full py-28 md:py-40 px-5 sm:px-8 md:px-14"
    >
      {/* Emerald-teal radial light */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-24 left-10 w-[520px] h-[520px] rounded-full blur-3xl opacity-25"
        style={{
          background:
            "radial-gradient(circle, rgba(45,212,191,0.34) 0%, rgba(15,118,110,0.12) 55%, transparent 78%)",
        }}
      />

      <div className="relative z-10 max-w-6xl mx-auto">
        <div className="mb-16 md:mb-24">
          <span className="text-[11px] uppercase tracking-[0.32em] text-teal-300/85">
            {chapter.num} · {chapter.year} · {chapter.titleBn}
          </span>
          <h2 className="mt-4 font-syne font-extrabold text-[clamp(2.4rem,6.8vw,6rem)] leading-[0.95] tracking-[-0.03em] text-[#f2fffc]">
            THE SECOND{" "}
            <span className="font-serif-italic font-normal text-teal-300">
              Beginning
            </span>
          </h2>
        </div>

        {/* Sticky Left Poster + Scrolling Right Column */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-start">
          {/* Sticky 9:16 Hero Poster */}
          <div className="lg:col-span-5 lg:sticky lg:top-16">
            <div className="panel-feather-frame w-full max-w-[390px] mx-auto lg:mx-0 aspect-[9/16] rounded-2xl overflow-hidden border border-teal-400/25 shadow-[0_24px_70px_rgba(4,20,18,0.75)]">
              <img
                src={p1.src}
                alt={p1.title}
                loading="lazy"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="mt-6 max-w-[390px] mx-auto lg:mx-0">
              <span className="text-[10px] tracking-[0.28em] uppercase text-teal-300/80">
                06.1 · THE DECISION
              </span>
              <h3 className="mt-2 font-syne font-bold text-2xl text-[#f2fffc]">
                {p1.title}
              </h3>
              <p className="mt-3 font-bn text-base leading-[1.85] text-teal-50/80">
                {p1.story}
              </p>
            </div>
          </div>

          {/* Right Scrolling Narrative Beats (6.2 & 6.3) */}
          <div className="lg:col-span-7 flex flex-col gap-20 lg:gap-28 lg:pt-12">
            <article className="ch06-beat">
              <div className="panel-feather-frame aspect-video rounded-2xl overflow-hidden border border-teal-400/20">
                <img
                  src={p2.src}
                  alt={p2.title}
                  loading="lazy"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="mt-6">
                <span className="text-[10px] tracking-[0.28em] uppercase text-teal-300/80">
                  06.2 · BACK IN THE ARENA
                </span>
                <h3 className="mt-2 font-bn font-bold text-2xl sm:text-3xl text-[#f2fffc]">
                  {p2.title}
                </h3>
                <p className="mt-3 font-bn text-base sm:text-lg leading-[1.9] text-teal-50/78">
                  {p2.story}
                </p>
              </div>
            </article>

            <article className="ch06-beat">
              <div className="panel-feather-frame w-full max-w-[560px] aspect-[4/3] rounded-2xl overflow-hidden border border-teal-400/20">
                <img
                  src={p3.src}
                  alt={p3.title}
                  loading="lazy"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="mt-6 max-w-xl">
                <span className="text-[10px] tracking-[0.28em] uppercase text-teal-300/80">
                  06.3 · THE PHONE CALL
                </span>
                <h3 className="mt-2 font-bn font-bold text-2xl sm:text-3xl text-[#f2fffc]">
                  {p3.title}
                </h3>
                <p className="mt-3 font-bn text-base sm:text-lg leading-[1.9] text-teal-50/78">
                  {p3.story}
                </p>
              </div>
            </article>
          </div>
        </div>
      </div>
    </section>
  );
}
