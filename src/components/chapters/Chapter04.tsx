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
 * CHAPTER 04 — My First YouTube Channel (#14090A · Warm Nostalgia -> Crimson Foreshadowing)
 * Unique Mechanic: Split-Shutter Escalation + 3 Glowing Strike Ticks + CRT Shutoff Line
 */
export default function Chapter04({ chapter }: Props) {
  const sectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const ctx = gsap.context(() => {
      // 4.1 Warm nostalgia entrance
      const p1 = el.querySelector(".ch04-p1");
      if (p1) {
        gsap.fromTo(
          p1,
          { opacity: 0, y: 48 },
          {
            opacity: 1,
            y: 0,
            duration: 1.0,
            ease: "power3.out",
            scrollTrigger: {
              trigger: p1,
              start: "top 82%",
              toggleActions: "play none none reverse",
            },
          }
        );
      }

      // 4.2 Vertical split-shutter wipe
      const shutter = el.querySelector(".ch04-shutter");
      if (shutter) {
        gsap.fromTo(
          shutter,
          { clipPath: "inset(0% 50% 0% 50%)", opacity: 0.4 },
          {
            clipPath: "inset(0% 0% 0% 0%)",
            opacity: 1,
            duration: 1.15,
            ease: "power4.out",
            scrollTrigger: {
              trigger: shutter,
              start: "top 80%",
              toggleActions: "play none none reverse",
            },
          }
        );
      }

      // 4.3 Sequential 3 crimson strike ticks
      const strikeTicks = el.querySelectorAll(".ch04-strike-tick");
      if (strikeTicks.length) {
        gsap.fromTo(
          strikeTicks,
          { scale: 0.5, opacity: 0.15 },
          {
            scale: 1,
            opacity: 1,
            stagger: 0.25,
            duration: 0.45,
            ease: "back.out(2)",
            scrollTrigger: {
              trigger: el.querySelector(".ch04-p3"),
              start: "top 75%",
              toggleActions: "play none none reverse",
            },
          }
        );
      }

      // 4.4 Subtle CRT horizontal collapse/re-ignite flicker
      const crt = el.querySelector(".ch04-crt");
      if (crt) {
        gsap.fromTo(
          crt,
          { scaleY: 0.04, filter: "brightness(2.4) saturate(1.8)", opacity: 0 },
          {
            scaleY: 1,
            filter: "brightness(1) saturate(1)",
            opacity: 1,
            duration: 0.85,
            ease: "expo.out",
            scrollTrigger: {
              trigger: crt,
              start: "top 80%",
              toggleActions: "play none none reverse",
            },
          }
        );
      }
    }, el);

    return () => ctx.revert();
  }, []);

  const [p1, p2, p3, p4] = chapter.panels;

  return (
    <section
      id={chapter.id}
      ref={sectionRef}
      data-chapter-zone={chapter.slug}
      data-bg={chapter.bgColor}
      className="relative w-full py-28 md:py-40 px-5 sm:px-8 md:px-14 overflow-x-clip"
    >
      {/* Escalating crimson warning aura toward bottom */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-12 left-1/2 -translate-x-1/2 w-[720px] h-[520px] rounded-full blur-3xl opacity-30"
        style={{
          background:
            "radial-gradient(circle, rgba(239,68,68,0.34) 0%, rgba(127,29,29,0.16) 50%, transparent 75%)",
        }}
      />

      <div className="relative z-10 max-w-6xl mx-auto">
        <div className="mb-20 md:mb-28">
          <span className="text-[11px] uppercase tracking-[0.32em] text-red-400/85">
            {chapter.num} · {chapter.year} · {chapter.titleBn}
          </span>
          <h2 className="mt-4 font-syne font-extrabold text-[clamp(2.4rem,6.8vw,6rem)] leading-[0.95] tracking-[-0.03em] text-[#fdf2f2]">
            MY FIRST{" "}
            <span className="font-serif-italic font-normal text-red-400">
              YouTube Channel
            </span>
          </h2>
        </div>

        {/* 4.1 Warm Nostalgia */}
        <div className="ch04-p1 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center mb-24 md:mb-32">
          <div className="lg:col-span-7 panel-feather-frame aspect-video rounded-2xl overflow-hidden border border-amber-400/15">
            <img src={p1.src} alt={p1.title} loading="lazy" className="w-full h-full object-cover" />
          </div>
          <div className="lg:col-span-5">
            <span className="text-[10px] tracking-[0.26em] uppercase text-amber-300/80">
              04.1 · INNOCENT START
            </span>
            <h3 className="mt-3 font-bn font-bold text-2xl sm:text-3xl text-[#fff4ed]">
              {p1.title}
            </h3>
            <p className="mt-4 font-bn text-base sm:text-lg leading-[1.9] text-stone-300/85">
              {p1.story}
            </p>
          </div>
        </div>

        {/* 4.2 Vertical Split-Shutter Wipe */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center mb-24 md:mb-32">
          <div className="lg:col-span-5 order-2 lg:order-1">
            <span className="text-[10px] tracking-[0.26em] uppercase text-orange-300/80">
              04.2 · THE UPLOAD
            </span>
            <h3 className="mt-3 font-bn font-bold text-2xl sm:text-3xl text-[#fff4ed]">
              {p2.title}
            </h3>
            <p className="mt-4 font-bn text-base sm:text-lg leading-[1.9] text-stone-300/85">
              {p2.story}
            </p>
          </div>
          <div className="lg:col-span-7 order-1 lg:order-2 flex justify-center">
            <div className="ch04-shutter panel-feather-frame w-full max-w-[540px] aspect-[4/3] rounded-2xl overflow-hidden border border-red-400/20">
              <img src={p2.src} alt={p2.title} loading="lazy" className="w-full h-full object-cover" />
            </div>
          </div>
        </div>

        {/* 4.3 3 Glowing Crimson Strike Ticks */}
        <div className="ch04-p3 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center mb-24 md:mb-32">
          <div className="lg:col-span-6 flex justify-center">
            <div className="relative w-full max-w-[370px]">
              <div className="panel-feather-frame aspect-[9/16] rounded-2xl overflow-hidden border border-red-500/35 shadow-[0_0_55px_rgba(239,68,68,0.18)]">
                <img src={p3.src} alt={p3.title} loading="lazy" className="w-full h-full object-cover" />
              </div>
              {/* 3 Crimson Strike Indicators */}
              <div className="absolute top-4 right-4 flex items-center gap-2 px-3 py-1.5 rounded-full bg-black/75 border border-red-500/45 backdrop-blur-md">
                {[1, 2, 3].map((n) => (
                  <span
                    key={n}
                    className="ch04-strike-tick inline-flex items-center justify-center w-6 h-6 rounded-full bg-red-600/25 border border-red-500 text-red-400 text-[11px] font-bold shadow-[0_0_12px_rgba(239,68,68,0.75)]"
                  >
                    !
                  </span>
                ))}
              </div>
            </div>
          </div>
          <div className="lg:col-span-6">
            <span className="inline-flex items-center gap-2 text-[10px] tracking-[0.28em] uppercase text-red-400">
              <span className="w-2 h-2 rounded-full bg-red-500 animate-ping" />
              04.3 · 3 / 3 COPYRIGHT STRIKES
            </span>
            <h3 className="mt-3 font-bn font-bold text-2xl sm:text-4xl text-red-100">
              {p3.title}
            </h3>
            <p className="mt-4 font-bn text-base sm:text-lg leading-[1.9] text-red-100/75 max-w-xl">
              {p3.story}
            </p>
          </div>
        </div>

        {/* 4.4 CRT Shutoff Foreshadowing */}
        <div className="relative rounded-3xl p-6 sm:p-10 bg-red-950/20 border border-red-500/20 backdrop-blur-md">
          <div className="ch04-crt panel-feather-frame aspect-video rounded-2xl overflow-hidden border border-red-500/35 origin-center">
            <img src={p4.src} alt={p4.title} loading="lazy" className="w-full h-full object-cover" />
          </div>
          <div className="mt-8 max-w-3xl mx-auto text-center">
            <span className="text-[10px] tracking-[0.3em] uppercase text-red-400/85">
              04.4 · THE FORESHADOWING
            </span>
            <h3 className="mt-3 font-bn font-bold text-2xl sm:text-4xl text-[#fff0f0]">
              {p4.title}
            </h3>
            <p className="mt-4 font-bn text-base sm:text-lg leading-[1.9] text-red-100/80">
              {p4.story}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
