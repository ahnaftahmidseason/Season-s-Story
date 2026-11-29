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
 * CHAPTER 08 — Untold Expedition (#140F08 · Warm Burnt Amber & Gold)
 * Unique Mechanic: Pinned Stacked Story Deck + Animated Milestone Counters (200 SUBS / 30,000 VIEWS)
 */
export default function Chapter08({ chapter }: Props) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const subsRef = useRef<HTMLSpanElement | null>(null);
  const viewsRef = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const ctx = gsap.context(() => {
      // Depth scale-back compression as each stacked deck card slides over the previous one
      const cards = gsap.utils.toArray<HTMLElement>(".ch08-deck-card", el);
      cards.forEach((card, i) => {
        if (i < cards.length - 1) {
          gsap.to(card, {
            scale: 0.94 - i * 0.015,
            opacity: 0.65,
            ease: "none",
            scrollTrigger: {
              trigger: cards[i + 1],
              start: "top 80%",
              end: "top 22%",
              scrub: true,
            },
          });
        }
      });

      // Animated milestone counters on Panel 8.3
      const triggerCard = cards[2];
      if (triggerCard && subsRef.current && viewsRef.current) {
        const sObj = { val: 0 };
        const vObj = { val: 0 };

        gsap.to(sObj, {
          val: 200,
          duration: 1.6,
          ease: "power3.out",
          scrollTrigger: {
            trigger: triggerCard,
            start: "top 75%",
            once: true,
          },
          onUpdate: () => {
            if (subsRef.current) {
              subsRef.current.textContent = String(Math.round(sObj.val));
            }
          },
        });

        gsap.to(vObj, {
          val: 30000,
          duration: 1.9,
          ease: "power3.out",
          scrollTrigger: {
            trigger: triggerCard,
            start: "top 75%",
            once: true,
          },
          onUpdate: () => {
            if (viewsRef.current) {
              viewsRef.current.textContent = Math.round(vObj.val).toLocaleString("en-US");
            }
          },
        });
      }
    }, el);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id={chapter.id}
      ref={sectionRef}
      data-chapter-zone={chapter.slug}
      data-bg={chapter.bgColor}
      className="relative w-full py-28 md:py-40 px-5 sm:px-8 md:px-14"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-40 left-1/2 -translate-x-1/2 w-[680px] h-[440px] rounded-full blur-3xl opacity-25"
        style={{
          background:
            "radial-gradient(ellipse, rgba(245,158,11,0.34) 0%, rgba(180,83,9,0.14) 55%, transparent 78%)",
        }}
      />

      <div className="relative z-10 max-w-5xl mx-auto">
        <div className="mb-16 md:mb-24">
          <span className="text-[11px] uppercase tracking-[0.34em] text-amber-400/85">
            {chapter.num} · {chapter.year} · {chapter.titleBn}
          </span>
          <h2 className="mt-4 font-syne font-extrabold text-[clamp(2.4rem,6.8vw,6rem)] leading-[0.95] tracking-[-0.03em] text-[#fff8eb]">
            UNTOLD{" "}
            <span className="font-serif-italic font-normal text-amber-300">
              Expedition
            </span>
          </h2>
        </div>

        {/* Stacked Liquid-Glass Deck */}
        <div className="flex flex-col gap-10 md:gap-16 pb-16">
          {chapter.panels.map((panel, idx) => (
            <article
              key={panel.id}
              style={{ top: `calc(10vh + ${idx * 24}px)` }}
              className="ch08-deck-card lg:sticky grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-10 items-center p-6 sm:p-9 rounded-3xl bg-[#1a1309]/82 border border-amber-400/22 backdrop-blur-2xl shadow-[0_30px_80px_rgba(0,0,0,0.62)] origin-top will-change-transform"
            >
              <div className="lg:col-span-6 flex justify-center">
                <div
                  className={`panel-feather-frame w-full overflow-hidden rounded-2xl border border-amber-300/20 ${
                    panel.aspect === "9:16"
                      ? "max-w-[290px] aspect-[9/16]"
                      : panel.aspect === "4:5"
                        ? "max-w-[440px] aspect-[4/3]"
                        : "aspect-video"
                  }`}
                >
                  <img
                    src={panel.src}
                    alt={panel.title}
                    loading="lazy"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>

              <div className="lg:col-span-6">
                <span className="text-[10px] tracking-[0.28em] uppercase text-amber-400/85">
                  DECK 08.{idx + 1} · UNTOLD EXPEDITION
                </span>
                <h3 className="mt-3 font-bn font-bold text-2xl sm:text-3xl text-[#fff8eb]">
                  {panel.title}
                </h3>
                <p className="mt-4 font-bn text-base sm:text-lg leading-[1.9] text-amber-100/80">
                  {panel.story}
                </p>

                {/* Animated Milestone Counters on Panel 8.3 */}
                {idx === 2 && (
                  <div className="mt-7 grid grid-cols-2 gap-4 pt-6 border-t border-amber-400/20">
                    <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-400/25">
                      <div className="font-syne font-extrabold text-3xl sm:text-4xl text-amber-300">
                        <span ref={subsRef}>200</span>
                      </div>
                      <div className="mt-1 text-[10px] tracking-[0.24em] uppercase text-amber-200/70">
                        SUBS
                      </div>
                    </div>
                    <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-400/25">
                      <div className="font-syne font-extrabold text-3xl sm:text-4xl text-amber-300">
                        <span ref={viewsRef}>30,000</span>
                      </div>
                      <div className="mt-1 text-[10px] tracking-[0.24em] uppercase text-amber-200/70">
                        VIEWS
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
