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
 * CHAPTER 03 — The Gaming Era (#110D0A · Lockdown Slate & Fiery Orange)
 * Unique Mechanic: Kinetic Horizontal Filmstrip (Velocity-Skew Reel)
 */
export default function Chapter03({ chapter }: Props) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = sectionRef.current;
    const track = trackRef.current;
    if (!el || !track) return;

    const mm = gsap.matchMedia();

    mm.add("(min-width: 1024px)", () => {
      const getScrollDist = () =>
        Math.max(0, track.scrollWidth - window.innerWidth + 120);

      let skewReset: gsap.core.Tween | null = null;

      gsap.to(track, {
        x: () => -getScrollDist(),
        ease: "none",
        scrollTrigger: {
          trigger: el,
          pin: true,
          scrub: 0.75,
          start: "top top",
          end: () => `+=${Math.max(900, getScrollDist())}`,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            const vel = self.getVelocity();
            const skew = Math.max(-6.5, Math.min(6.5, vel / -340));
            gsap.to(track, {
              skewX: skew,
              duration: 0.25,
              overwrite: "auto",
            });
            skewReset?.kill();
            skewReset = gsap.delayedCall(0.16, () => {
              gsap.to(track, { skewX: 0, duration: 0.5, ease: "power3.out" });
            });
          },
        },
      });
    });

    return () => mm.revert();
  }, []);

  return (
    <section
      id={chapter.id}
      ref={sectionRef}
      data-chapter-zone={chapter.slug}
      data-bg={chapter.bgColor}
      className="relative w-full min-h-screen flex flex-col justify-center py-20 lg:py-0 overflow-hidden"
    >
      {/* Fiery ember glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 right-1/4 w-[620px] h-[340px] rounded-full blur-3xl opacity-30"
        style={{
          background:
            "radial-gradient(ellipse, rgba(251,146,60,0.4) 0%, rgba(234,88,12,0.12) 55%, transparent 78%)",
        }}
      />

      {/* Top Filmstrip Header */}
      <div className="relative z-10 px-5 sm:px-8 md:px-14 mb-8 lg:mb-10 max-w-7xl w-full mx-auto flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="text-[11px] uppercase tracking-[0.32em] text-orange-400/85">
            {chapter.num} · {chapter.year} · {chapter.titleBn}
          </span>
          <h2 className="mt-2 font-syne font-extrabold text-[clamp(2.3rem,5.8vw,5rem)] leading-[0.95] tracking-[-0.03em] text-[#fff6ee]">
            THE GAMING{" "}
            <span className="font-serif-italic font-normal text-orange-400">
              Era
            </span>
          </h2>
        </div>
        <span className="hidden lg:inline-block text-[10px] tracking-[0.26em] uppercase text-orange-200/50 pb-2">
          KINETIC REEL · SCROLL TO ADVANCE →
        </span>
      </div>

      {/* Horizontal Filmstrip Track (vertical stack on mobile/tablet) */}
      <div
        ref={trackRef}
        className="relative z-10 flex flex-col lg:flex-row items-stretch lg:items-center gap-12 lg:gap-16 px-5 sm:px-8 lg:px-16 lg:w-max will-change-transform"
      >
        {chapter.panels.map((panel, idx) => {
          const widthClass =
            panel.aspect === "21:9"
              ? "lg:w-[76vw] max-w-[1020px]"
              : panel.aspect === "9:16"
                ? "lg:w-[48vw] max-w-[680px]"
                : "lg:w-[58vw] max-w-[780px]";

          return (
            <article
              key={panel.id}
              className={`shrink-0 w-full ${widthClass} flex flex-col ${
                panel.aspect === "9:16"
                  ? "lg:flex-row lg:items-center gap-7"
                  : "gap-6"
              }`}
            >
              <div
                className={`panel-feather-frame overflow-hidden rounded-2xl border border-orange-400/20 ${
                  panel.aspect === "21:9"
                    ? "aspect-[21/9] w-full"
                    : panel.aspect === "9:16"
                      ? "aspect-[9/16] w-full max-w-[300px] mx-auto lg:mx-0 shrink-0"
                      : "aspect-[4/3] w-full max-h-[52vh]"
                }`}
              >
                <img
                  src={panel.src}
                  alt={panel.title}
                  loading="lazy"
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="max-w-xl">
                <div className="flex items-center gap-3 text-[10px] tracking-[0.26em] uppercase text-orange-400/80 mb-2">
                  <span>REEL 03.{idx + 1}</span>
                  <span className="w-8 h-px bg-orange-400/40" />
                  <span>{panel.aspect}</span>
                </div>
                <h3 className="font-bn font-bold text-2xl sm:text-3xl text-[#fff5ec]">
                  {panel.title}
                </h3>
                <p className="mt-3 font-bn text-base leading-[1.85] text-orange-100/78">
                  {panel.story}
                </p>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
