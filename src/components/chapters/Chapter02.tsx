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
 * CHAPTER 02 — Discovering the Internet (#07111A · Midnight Blue & Electric Cyan)
 * Unique Mechanic: Asymmetric Magazine Parallax + Self-Drawing Circuit Line
 */
export default function Chapter02({ chapter }: Props) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const pathRef = useRef<SVGPathElement | null>(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const ctx = gsap.context(() => {
      // Self-drawing glowing cyan circuit spine
      const path = pathRef.current;
      if (path) {
        const len = path.getTotalLength();
        gsap.set(path, { strokeDasharray: len, strokeDashoffset: len });
        gsap.to(path, {
          strokeDashoffset: 0,
          ease: "none",
          scrollTrigger: {
            trigger: el,
            start: "top 65%",
            end: "bottom 70%",
            scrub: 0.6,
          },
        });
      }

      // Staggered vertical parallax on panels
      el.querySelectorAll<HTMLElement>(".ch02-parallax").forEach((node) => {
        const speed = Number(node.dataset.speed || 45);
        gsap.fromTo(
          node,
          { y: speed },
          {
            y: -speed,
            ease: "none",
            scrollTrigger: {
              trigger: node,
              start: "top bottom",
              end: "bottom top",
              scrub: true,
            },
          }
        );
      });

      el.querySelectorAll<HTMLElement>(".ch02-fade").forEach((node) => {
        gsap.fromTo(
          node,
          { opacity: 0, y: 36, filter: "blur(8px)" },
          {
            opacity: 1,
            y: 0,
            filter: "blur(0px)",
            duration: 0.95,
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
      className="relative w-full py-28 md:py-44 px-5 sm:px-8 md:px-14 overflow-x-clip"
    >
      {/* Self-drawing glowing cyan circuit spine down center (desktop) */}
      <svg
        aria-hidden="true"
        className="pointer-events-none hidden lg:block absolute left-1/2 -translate-x-1/2 top-44 bottom-24 w-24 h-[calc(100%-16rem)] z-0 opacity-75"
        viewBox="0 0 100 1200"
        preserveAspectRatio="none"
        fill="none"
      >
        <path
          ref={pathRef}
          d="M50 0 L50 260 L78 310 L78 590 L24 650 L24 960 L50 1020 L50 1200"
          stroke="#38bdf8"
          strokeWidth="1.6"
          style={{ filter: "drop-shadow(0 0 8px rgba(56,189,248,0.85))" }}
        />
      </svg>

      <div className="relative z-10 max-w-6xl mx-auto">
        {/* Chapter Header */}
        <div className="ch02-fade mb-24 md:mb-32">
          <span className="text-[11px] uppercase tracking-[0.32em] text-sky-400/80">
            {chapter.num} · {chapter.year} · {chapter.titleBn}
          </span>
          <h2 className="mt-4 font-syne font-extrabold text-[clamp(2.5rem,7vw,6.2rem)] leading-[0.95] tracking-[-0.03em] text-[#eef7ff]">
            DISCOVERING{" "}
            <span className="font-serif-italic font-normal text-sky-300">
              the Internet
            </span>
          </h2>
        </div>

        {/* Row 1: Wide left-anchored panel + right floating note */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center mb-28 md:mb-40">
          <div
            className="ch02-parallax lg:col-span-7 panel-feather-frame aspect-video rounded-2xl overflow-hidden border border-sky-400/15"
            data-speed="35"
          >
            <img
              src={p1.src}
              alt={p1.title}
              loading="lazy"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="ch02-fade lg:col-span-5 lg:pl-10">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sky-500/10 border border-sky-400/25 text-[10px] tracking-[0.22em] uppercase text-sky-300 mb-4">
              <span className="w-1.5 h-1.5 rounded-full bg-sky-400 animate-pulse" />
              SIGNAL 02.1
            </div>
            <h3 className="font-bn font-bold text-2xl sm:text-3xl text-[#eef7ff]">
              {p1.title}
            </h3>
            <p className="mt-4 font-bn text-base sm:text-lg leading-[1.9] text-sky-100/75">
              {p1.story}
            </p>
          </div>
        </div>

        {/* Row 2: Offset right 4:3 panel + left floating editorial block */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center mb-28 md:mb-40">
          <div className="ch02-fade lg:col-span-5 order-2 lg:order-1 lg:pr-10 lg:text-right">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sky-500/10 border border-sky-400/25 text-[10px] tracking-[0.22em] uppercase text-sky-300 mb-4">
              SIGNAL 02.2 · EDGE BROWSER
            </div>
            <h3 className="font-bn font-bold text-2xl sm:text-3xl text-[#eef7ff]">
              {p2.title}
            </h3>
            <p className="mt-4 font-bn text-base sm:text-lg leading-[1.9] text-sky-100/75">
              {p2.story}
            </p>
          </div>
          <div
            className="ch02-parallax lg:col-span-7 order-1 lg:order-2 flex justify-center lg:justify-end"
            data-speed="65"
          >
            <div className="panel-feather-frame w-full max-w-[520px] aspect-[4/3] rounded-2xl overflow-hidden border border-sky-400/15">
              <img
                src={p2.src}
                alt={p2.title}
                loading="lazy"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>

        {/* Row 3: Tall 9:16 Doraemon search panel */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <div
            className="ch02-parallax lg:col-span-6 flex justify-center lg:justify-start"
            data-speed="48"
          >
            <div className="panel-feather-frame w-full max-w-[370px] aspect-[9/16] rounded-2xl overflow-hidden border border-sky-400/20 shadow-[0_0_60px_rgba(56,189,248,0.12)]">
              <img
                src={p3.src}
                alt={p3.title}
                loading="lazy"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
          <div className="ch02-fade lg:col-span-6 lg:pl-8">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sky-500/10 border border-sky-400/25 text-[10px] tracking-[0.22em] uppercase text-sky-300 mb-4">
              SIGNAL 02.3 · FIRST SEARCH
            </div>
            <h3 className="font-bn font-bold text-2xl sm:text-4xl text-[#eef7ff] leading-snug">
              {p3.title}
            </h3>
            <p className="mt-5 font-bn text-base sm:text-lg leading-[1.9] text-sky-100/78 max-w-xl">
              {p3.story}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
