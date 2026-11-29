"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { CursorChapterId } from "@/data/storyChaptersData";

gsap.registerPlugin(ScrollTrigger);

interface Ch11ToCh12DawnProps {
  onCursorSectionChange?: (section: CursorChapterId) => void;
}

/**
 * Elevated Split-Editorial Manifesto Dawn Reveal (Chapter 11 -> Chapter 12)
 * - 100vh pinned stage (+=170% scroll travel, scrub: 1, 100% GPU transform/opacity — zero blur lag)
 * - Phase 1 (0% -> 38%): `চ্যানেল ডিলিট করা যায়—` appears in quiet stillness; a whisper-thin crimson
 *   strikethrough crosses `চ্যানেল ডিলিট` as the 2026 loss is acknowledged and left behind
 * - Phase 2 (34% -> 72%): #090304 dissolves into serene nocturnal dark-teal #051114 with warm golden dawn light,
 *   and `স্কিল ডিলিট করা যায় না।` rises in monumental clarity with `স্কিল` illuminated in warm dawn gold (#f4d58d)
 * - Phase 3 (72% -> 100%): Holds a dignified beat above `CHAPTER 12 · ZERO IS NOT THE END`, then opens cleanly into Ch12.
 */
export default function Ch11ToCh12Dawn({
  onCursorSectionChange,
}: Ch11ToCh12DawnProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const bgRef = useRef<HTMLDivElement | null>(null);
  const dawnBloomRef = useRef<HTMLDivElement | null>(null);
  const line1WrapRef = useRef<HTMLDivElement | null>(null);
  const strikeLineRef = useRef<HTMLSpanElement | null>(null);
  const line2WrapRef = useRef<HTMLDivElement | null>(null);
  const chapterTagRef = useRef<HTMLDivElement | null>(null);

  const cursorStageRef = useRef<"chapter-11" | "chapter-12">("chapter-11");
  const cursorCbRef = useRef(onCursorSectionChange);
  cursorCbRef.current = onCursorSectionChange;

  useEffect(() => {
    const section = sectionRef.current;
    const bg = bgRef.current;
    const dawnBloom = dawnBloomRef.current;
    const line1Wrap = line1WrapRef.current;
    const strikeLine = strikeLineRef.current;
    const line2Wrap = line2WrapRef.current;
    const chapterTag = chapterTagRef.current;

    if (
      !section ||
      !bg ||
      !dawnBloom ||
      !line1Wrap ||
      !strikeLine ||
      !line2Wrap ||
      !chapterTag
    ) {
      return;
    }

    const ctx = gsap.context(() => {
      gsap.set(bg, { backgroundColor: "#090304" });
      gsap.set(dawnBloom, { opacity: 0, scale: 0.85 });
      gsap.set(line1Wrap, { opacity: 0, y: 18 });
      gsap.set(strikeLine, { scaleX: 0, transformOrigin: "0% 50%" });
      gsap.set(line2Wrap, { opacity: 0, y: 34, scale: 1.04 });
      gsap.set(chapterTag, { opacity: 0, y: 14 });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: "+=170%",
          pin: true,
          scrub: 1,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            const p = self.progress;
            if (p >= 0.42 && cursorStageRef.current !== "chapter-12") {
              cursorStageRef.current = "chapter-12";
              cursorCbRef.current?.("chapter-12");
            } else if (p < 0.42 && cursorStageRef.current !== "chapter-11") {
              cursorStageRef.current = "chapter-11";
              cursorCbRef.current?.("chapter-11");
            }
          },
          onLeaveBack: () => {
            if (cursorStageRef.current !== "chapter-11") {
              cursorStageRef.current = "chapter-11";
              cursorCbRef.current?.("chapter-11");
            }
          },
        },
      });

      // Phase 1 (0% -> 36%): First clause emerges out of crimson silence, then gets crossed out
      tl.to(
        line1Wrap,
        {
          opacity: 0.92,
          y: 0,
          duration: 0.2,
          ease: "power2.out",
        },
        0
      );
      tl.to(
        strikeLine,
        {
          scaleX: 1,
          duration: 0.18,
          ease: "power2.inOut",
        },
        0.2
      );
      tl.to(
        line1Wrap,
        {
          opacity: 0.34,
          y: -14,
          duration: 0.22,
          ease: "power2.inOut",
        },
        0.36
      );

      // Phase 2 (32% -> 72%): Dawn light rises, #090304 -> #051114, and the truth takes command
      tl.to(
        bg,
        {
          backgroundColor: "#051114",
          duration: 0.42,
          ease: "none",
        },
        0.3
      );
      tl.to(
        dawnBloom,
        {
          opacity: 1,
          scale: 1,
          duration: 0.42,
          ease: "power2.out",
        },
        0.32
      );
      tl.to(
        line2Wrap,
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.28,
          ease: "power3.out",
          force3D: true,
        },
        0.38
      );
      tl.to(
        chapterTag,
        {
          opacity: 1,
          y: 0,
          duration: 0.22,
          ease: "power2.out",
        },
        0.54
      );

      // Phase 3 (78% -> 100%): Hold a quiet beat, then lift smoothly into Chapter 12
      tl.to(
        [line1Wrap, line2Wrap, chapterTag],
        {
          opacity: 0,
          y: -22,
          duration: 0.2,
          ease: "power2.in",
        },
        0.8
      );
    }, section);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      aria-label="Transition to Chapter 12 — Zero Is Not The End"
      className="relative w-full h-screen overflow-hidden pointer-events-auto select-none"
      style={{ backgroundColor: "#090304" }}
    >
      {/* Background cross-fade plane (#090304 -> #051114) */}
      <div
        ref={bgRef}
        className="absolute inset-0"
        style={{ backgroundColor: "#090304" }}
      />

      {/* Serene Dawn Sunrise Bloom (Warm Gold + Soft Dark Teal) */}
      <div
        ref={dawnBloomRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 will-change-transform"
        style={{
          background:
            "radial-gradient(ellipse 68% 46% at 50% 54%, rgba(244, 213, 141, 0.14) 0%, rgba(94, 234, 212, 0.06) 44%, rgba(5, 17, 20, 0) 76%)",
        }}
      />

      {/* Split-Editorial Manifesto Composition (Zero Decorative Lines/Clutter) */}
      <div className="relative z-20 w-full h-full flex flex-col items-center justify-center px-6 sm:px-10 text-center max-w-5xl mx-auto">
        {/* Line 1: The loss acknowledged & quietly crossed out */}
        <div
          ref={line1WrapRef}
          className="font-bn font-normal leading-[1.4] text-[#e5dcde] will-change-transform"
          style={{ fontSize: "clamp(1.3rem, 2.5vw, 2.25rem)" }}
        >
          <span className="relative inline-block">
            চ্যানেল ডিলিট
            <span
              ref={strikeLineRef}
              aria-hidden="true"
              className="pointer-events-none absolute left-[-2%] right-[-2%] top-[54%] h-[1.5px] bg-[#ff4d5a]/85"
            />
          </span>{" "}
          করা যায়—
        </div>

        {/* Line 2: Monumental golden-ivory truth rising out of the dawn */}
        <div
          ref={line2WrapRef}
          className="mt-4 sm:mt-6 font-bn font-bold leading-[1.24] text-[#f5f9f8] will-change-transform"
          style={{
            fontSize: "clamp(2.1rem, 5vw, 4.4rem)",
            textShadow: "0 14px 48px rgba(5, 17, 20, 0.72)",
          }}
        >
          <span
            className="text-[#f4d58d]"
            style={{ textShadow: "0 0 42px rgba(244, 213, 141, 0.28)" }}
          >
            স্কিল
          </span>{" "}
          ডিলিট করা যায় না।
        </div>

        {/* Quiet Chapter 12 Eyebrow */}
        <div
          ref={chapterTagRef}
          className="mt-10 font-jetbrains text-[10px] sm:text-[11px] tracking-[0.38em] uppercase text-[#5eead4]/75"
        >
          CHAPTER 12 · ZERO IS NOT THE END
        </div>
      </div>
    </section>
  );
}
