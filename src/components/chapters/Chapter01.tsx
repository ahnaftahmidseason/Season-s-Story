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
 * CHAPTER 01 — Before Everything (#0B0D12 · Warm Amber & Monsoon Indigo)
 * Unique Mechanic: Pinned Cinematic Curtain & Lantern Reveal
 */
export default function Chapter01({ chapter }: Props) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const curtainLeftRef = useRef<HTMLSpanElement | null>(null);
  const curtainRightRef = useRef<HTMLSpanElement | null>(null);
  const lanternRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const ctx = gsap.context(() => {
      // Theater-curtain headline split reveal
      if (curtainLeftRef.current && curtainRightRef.current) {
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: el.querySelector(".ch01-curtain-stage"),
            start: "top 80%",
            end: "bottom 35%",
            scrub: 0.7,
          },
        });
        tl.to(curtainLeftRef.current, { xPercent: -16, opacity: 0.92, ease: "none" }, 0)
          .to(curtainRightRef.current, { xPercent: 16, opacity: 0.92, ease: "none" }, 0);
        if (lanternRef.current) {
          tl.fromTo(
            lanternRef.current,
            { scale: 0.6, opacity: 0.15 },
            { scale: 1.25, opacity: 0.75, ease: "none" },
            0
          );
        }
      }

      // Opposite-side slide + Ken Burns zoom on each panel
      el.querySelectorAll<HTMLElement>(".ch01-beat").forEach((beat, idx) => {
        const img = beat.querySelector<HTMLElement>(".ch01-kenburns");
        const copy = beat.querySelector<HTMLElement>(".ch01-copy");
        const dir = idx % 2 === 0 ? 1 : -1;

        if (img) {
          gsap.fromTo(
            img,
            { scale: 1.14, opacity: 0 },
            {
              scale: 1,
              opacity: 1,
              duration: 1.2,
              ease: "power3.out",
              scrollTrigger: {
                trigger: beat,
                start: "top 82%",
                toggleActions: "play none none reverse",
              },
            }
          );
        }

        if (copy) {
          gsap.fromTo(
            copy,
            { x: dir * 52, opacity: 0, filter: "blur(8px)" },
            {
              x: 0,
              opacity: 1,
              filter: "blur(0px)",
              duration: 1.05,
              ease: "power4.out",
              scrollTrigger: {
                trigger: beat,
                start: "top 80%",
                toggleActions: "play none none reverse",
              },
            }
          );
        }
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
      className="relative w-full py-28 md:py-40 px-5 sm:px-8 md:px-14 overflow-x-clip"
    >
      {/* Warm monsoon amber lantern radial glow */}
      <div
        ref={lanternRef}
        aria-hidden="true"
        className="pointer-events-none absolute top-24 left-1/2 -translate-x-1/2 w-[560px] h-[560px] rounded-full opacity-35 blur-3xl"
        style={{
          background:
            "radial-gradient(circle, rgba(242,184,102,0.28) 0%, rgba(45,62,95,0.16) 48%, transparent 75%)",
        }}
      />

      <div className="relative z-10 max-w-6xl mx-auto">
        {/* Curtain Headline Stage */}
        <div className="ch01-curtain-stage flex flex-col items-center text-center mb-24 md:mb-36">
          <span className="text-[11px] uppercase tracking-[0.34em] text-amber-300/80 mb-5">
            {chapter.num} · {chapter.year} · {chapter.titleBn}
          </span>
          <h2 className="font-syne font-extrabold text-[clamp(2.4rem,7.2vw,6.8rem)] leading-[0.95] tracking-[-0.03em] text-[#f5f1e6] flex flex-wrap items-center justify-center gap-x-5">
            <span ref={curtainLeftRef} className="inline-block">
              01 · BEFORE
            </span>
            <span
              ref={curtainRightRef}
              className="inline-block font-serif-italic font-normal text-amber-200/95"
            >
              Everything
            </span>
          </h2>
          <div className="mt-8 w-24 h-px bg-gradient-to-r from-transparent via-amber-300/60 to-transparent" />
        </div>

        {/* Panel 1.1 (16:9) — Wide Cinema Opener */}
        <div className="ch01-beat grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center mb-24 md:mb-36">
          <div className="lg:col-span-7 panel-feather-frame aspect-video overflow-hidden rounded-2xl">
            <img
              src={p1.src}
              alt={p1.title}
              loading="lazy"
              className="ch01-kenburns w-full h-full object-cover"
            />
          </div>
          <div className="ch01-copy lg:col-span-5 lg:pl-4">
            <span className="text-[10px] tracking-[0.28em] uppercase text-amber-300/70">
              PANEL 01.1 · 2020
            </span>
            <h3 className="mt-3 font-bn font-bold text-2xl sm:text-3xl text-[#f7f2e7] leading-snug">
              {p1.title}
            </h3>
            <p className="mt-4 font-bn text-base sm:text-lg leading-[1.9] text-[#dfd9cc]/80">
              {p1.story}
            </p>
          </div>
        </div>

        {/* Panel 1.2 (4:5) — Lantern Reversed Split */}
        <div className="ch01-beat grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center mb-24 md:mb-36">
          <div className="ch01-copy lg:col-span-5 order-2 lg:order-1 lg:pr-4">
            <span className="text-[10px] tracking-[0.28em] uppercase text-amber-300/70">
              PANEL 01.2 · FEVER NIGHT
            </span>
            <h3 className="mt-3 font-bn font-bold text-2xl sm:text-3xl text-[#f7f2e7] leading-snug">
              {p2.title}
            </h3>
            <p className="mt-4 font-bn text-base sm:text-lg leading-[1.9] text-[#dfd9cc]/80">
              {p2.story}
            </p>
          </div>
          <div className="lg:col-span-7 order-1 lg:order-2 flex justify-center">
            <div className="panel-feather-frame w-full max-w-[540px] aspect-[4/3] overflow-hidden rounded-2xl">
              <img
                src={p2.src}
                alt={p2.title}
                loading="lazy"
                className="ch01-kenburns w-full h-full object-cover"
              />
            </div>
          </div>
        </div>

        {/* Panel 1.3 (9:16) — Vertical Portrait Focal Reveal */}
        <div className="ch01-beat grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-center">
          <div className="lg:col-span-6 flex justify-center">
            <div className="panel-feather-frame w-full max-w-[380px] aspect-[9/16] overflow-hidden rounded-2xl">
              <img
                src={p3.src}
                alt={p3.title}
                loading="lazy"
                className="ch01-kenburns w-full h-full object-cover"
              />
            </div>
          </div>
          <div className="ch01-copy lg:col-span-6">
            <span className="text-[10px] tracking-[0.28em] uppercase text-amber-300/70">
              PANEL 01.3 · VICE CITY
            </span>
            <h3 className="mt-3 font-serif-italic text-3xl sm:text-5xl text-amber-200 leading-tight">
              {p3.title}
            </h3>
            <p className="mt-5 font-bn text-base sm:text-lg leading-[1.9] text-[#dfd9cc]/82 max-w-xl">
              {p3.story}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
