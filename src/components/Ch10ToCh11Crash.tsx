"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { CursorChapterId } from "@/data/storyChaptersData";

gsap.registerPlugin(ScrollTrigger);

interface Ch10ToCh11CrashProps {
  onCursorSectionChange?: (section: CursorChapterId) => void;
}

/**
 * Haunting Pinned Climax Transition (Chapter 10 -> Chapter 11: The 9:00 PM Refresh Cut)
 * - 0% -> 45% Scroll: JetBrains Mono clock ticks quietly from 08:59 PM -> 09:00 PM (`CHECKING LIVE VIEWS...`)
 * - 45% -> 65% Scroll: Razor-thin 2px crimson browser-refresh bar (#ff3b47) shoots across top edge (0% -> 100%);
 *   at 100%, triggers a brief controlled crimson flash + subtle RGB chromatic split & micro-shake,
 *   killing all warmth and dropping the canvas into ominous #090304.
 * - 65% -> 100% Scroll: Clock fades into silence as `CHAPTER 11 · EVERYTHING DISAPPEARED` emerges cleanly.
 * - 100% reversible on scroll up.
 */
export default function Ch10ToCh11Crash({
  onCursorSectionChange,
}: Ch10ToCh11CrashProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const bgRef = useRef<HTMLDivElement | null>(null);
  const goldRemnantRef = useRef<HTMLDivElement | null>(null);
  const crimsonGlowRef = useRef<HTMLDivElement | null>(null);
  const refreshBarRef = useRef<HTMLDivElement | null>(null);
  const flashRef = useRef<HTMLDivElement | null>(null);
  const clockGroupRef = useRef<HTMLDivElement | null>(null);
  const clockTextRef = useRef<HTMLDivElement | null>(null);
  const statusTextRef = useRef<HTMLDivElement | null>(null);
  const chapterRevealRef = useRef<HTMLDivElement | null>(null);

  const cursorStageRef = useRef<"chapter-10" | "chapter-11">("chapter-10");
  const clockStateRef = useRef<"08:59 PM" | "09:00 PM">("08:59 PM");
  const statusStateRef = useRef<"checking" | "cut">("checking");

  const cursorCbRef = useRef(onCursorSectionChange);
  cursorCbRef.current = onCursorSectionChange;

  useEffect(() => {
    const section = sectionRef.current;
    const bg = bgRef.current;
    const goldRemnant = goldRemnantRef.current;
    const crimsonGlow = crimsonGlowRef.current;
    const refreshBar = refreshBarRef.current;
    const flash = flashRef.current;
    const clockGroup = clockGroupRef.current;
    const clockText = clockTextRef.current;
    const statusText = statusTextRef.current;
    const chapterReveal = chapterRevealRef.current;

    if (
      !section ||
      !bg ||
      !goldRemnant ||
      !crimsonGlow ||
      !refreshBar ||
      !flash ||
      !clockGroup ||
      !clockText ||
      !statusText ||
      !chapterReveal
    ) {
      return;
    }

    const ctx = gsap.context(() => {
      gsap.set(bg, { backgroundColor: "#060709" });
      gsap.set(goldRemnant, { opacity: 0.9 });
      gsap.set(crimsonGlow, { opacity: 0 });
      gsap.set(refreshBar, { scaleX: 0, opacity: 0, transformOrigin: "0% 50%" });
      gsap.set(flash, { opacity: 0 });
      gsap.set(clockGroup, { opacity: 0.72, y: 12, scale: 0.98 });
      gsap.set(chapterReveal, { opacity: 0, y: 18 });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: "+=150%",
          pin: true,
          scrub: 1,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            const p = self.progress;

            // Quietly tick 08:59 PM -> 09:00 PM at 30% scroll
            const nextClock = p >= 0.3 ? "09:00 PM" : "08:59 PM";
            if (nextClock !== clockStateRef.current) {
              clockStateRef.current = nextClock;
              clockText.textContent = nextClock;
            }

            // Status label cut at the exact refresh impact
            const nextStatus = p >= 0.61 ? "cut" : "checking";
            if (nextStatus !== statusStateRef.current) {
              statusStateRef.current = nextStatus;
              statusText.textContent =
                nextStatus === "cut"
                  ? "PAGE REFRESHED · CONNECTION LOST"
                  : "CHECKING LIVE VIEWS...";
              statusText.style.color =
                nextStatus === "cut"
                  ? "rgba(255, 77, 90, 0.85)"
                  : "rgba(228, 232, 240, 0.45)";
            }

            // Morph cursor cleanly at the refresh cut
            if (p >= 0.61 && cursorStageRef.current !== "chapter-11") {
              cursorStageRef.current = "chapter-11";
              cursorCbRef.current?.("chapter-11");
            } else if (p < 0.61 && cursorStageRef.current !== "chapter-10") {
              cursorStageRef.current = "chapter-10";
              cursorCbRef.current?.("chapter-10");
            }
          },
          onLeaveBack: () => {
            if (cursorStageRef.current !== "chapter-10") {
              cursorStageRef.current = "chapter-10";
              cursorCbRef.current?.("chapter-10");
            }
          },
        },
      });

      // PHASE 1 (0% -> 45%): Quiet arrival and clock tick 08:59 PM -> 09:00 PM
      tl.to(
        clockGroup,
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.22,
          ease: "power2.out",
        },
        0
      );
      // Subtle mechanical tick pulse right when 08:59 -> 09:00 flips
      tl.to(
        clockText,
        {
          opacity: 0.55,
          duration: 0.03,
          ease: "none",
        },
        0.285
      ).to(
        clockText,
        {
          opacity: 1,
          duration: 0.05,
          ease: "power2.out",
        },
        0.315
      );

      // PHASE 2 (45% -> 65%): Crimson browser-refresh bar shoots across top edge (0% -> 100%)
      tl.to(
        refreshBar,
        {
          opacity: 1,
          duration: 0.02,
          ease: "none",
        },
        0.44
      );
      tl.to(
        refreshBar,
        {
          scaleX: 1,
          duration: 0.16,
          ease: "power2.in",
        },
        0.45
      );

      // Impact at 61% -> 66%: Controlled crimson flash + RGB chromatic split + micro-shake
      tl.to(
        flash,
        {
          opacity: 0.24,
          duration: 0.025,
          ease: "power4.out",
        },
        0.605
      ).to(
        flash,
        {
          opacity: 0,
          duration: 0.08,
          ease: "power2.out",
        },
        0.63
      );

      tl.to(
        clockText,
        {
          x: -4,
          y: 1.5,
          color: "#ffecee",
          textShadow:
            "-5px 0 rgba(255, 59, 71, 0.92), 5px 0 rgba(70, 224, 255, 0.55)",
          duration: 0.02,
          ease: "none",
        },
        0.605
      )
        .to(
          clockText,
          {
            x: 4.5,
            y: -1.5,
            textShadow:
              "4px 0 rgba(255, 59, 71, 0.85), -4px 0 rgba(70, 224, 255, 0.45)",
            duration: 0.02,
            ease: "none",
          },
          0.625
        )
        .to(
          clockText,
          {
            x: 0,
            y: 0,
            textShadow: "0 0 28px rgba(255, 59, 71, 0.28)",
            duration: 0.035,
            ease: "power2.out",
          },
          0.645
        );

      // Kill all golden warmth and drop canvas into ominous #090304
      tl.to(
        goldRemnant,
        {
          opacity: 0,
          duration: 0.08,
          ease: "power2.in",
        },
        0.58
      );
      tl.to(
        bg,
        {
          backgroundColor: "#090304",
          duration: 0.08,
          ease: "power2.inOut",
        },
        0.6
      );
      tl.to(
        crimsonGlow,
        {
          opacity: 1,
          duration: 0.16,
          ease: "power2.out",
        },
        0.61
      );
      tl.to(
        refreshBar,
        {
          opacity: 0,
          duration: 0.06,
          ease: "power2.out",
        },
        0.63
      );

      // PHASE 3 (65% -> 100%): Clock fades into heavy silence; Chapter 11 title emerges calmly
      tl.to(
        clockGroup,
        {
          opacity: 0,
          scale: 0.96,
          y: -10,
          duration: 0.14,
          ease: "power2.inOut",
        },
        0.68
      );

      tl.to(
        chapterReveal,
        {
          opacity: 1,
          y: 0,
          duration: 0.18,
          ease: "power3.out",
        },
        0.78
      );
    }, section);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      aria-label="Transition to Chapter 11 — Everything Disappeared"
      className="relative w-full h-screen overflow-hidden pointer-events-auto select-none"
      style={{ backgroundColor: "#060709" }}
    >
      {/* Background plane (#060709 -> #090304) */}
      <div
        ref={bgRef}
        className="absolute inset-0"
        style={{ backgroundColor: "#060709" }}
      />

      {/* Fading remnant of Chapter 10 warm gold glow */}
      <div
        ref={goldRemnantRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 52% 38% at 50% 48%, rgba(244, 201, 93, 0.07) 0%, rgba(6, 7, 9, 0) 72%)",
        }}
      />

      {/* Ominous deep crimson ambient void */}
      <div
        ref={crimsonGlowRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 58% 42% at 50% 50%, rgba(230, 46, 61, 0.11) 0%, rgba(9, 3, 4, 0) 74%)",
        }}
      />

      {/* Razor-thin 2px crimson browser-refresh loading line across very top edge */}
      <div
        ref={refreshBarRef}
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-0 right-0 z-40 h-[2px] will-change-transform"
        style={{
          backgroundColor: "#ff3b47",
          boxShadow:
            "0 0 14px rgba(255, 59, 71, 0.95), 0 0 32px rgba(255, 59, 71, 0.5)",
        }}
      />

      {/* Brief controlled crimson flash overlay */}
      <div
        ref={flashRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-30"
        style={{ backgroundColor: "#ff3b47" }}
      />

      {/* Center Stage */}
      <div className="relative z-20 w-full h-full flex items-center justify-center px-6">
        {/* Phase 1 & 2: Minimal JetBrains Mono Clock */}
        <div
          ref={clockGroupRef}
          className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center"
        >
          <div
            ref={clockTextRef}
            className="font-jetbrains font-medium tracking-[-0.03em] text-[#f4f1ea] leading-none will-change-transform"
            style={{ fontSize: "clamp(3.2rem, 8vw, 7rem)" }}
          >
            08:59 PM
          </div>
          <div
            ref={statusTextRef}
            className="mt-5 font-jetbrains text-[10.5px] sm:text-[11px] tracking-[0.34em] uppercase text-[#e4e8f0]/45 transition-colors duration-200"
          >
            CHECKING LIVE VIEWS...
          </div>
        </div>

        {/* Phase 3: Stark Chapter 11 Reveal in Ivory & Crimson */}
        <div
          ref={chapterRevealRef}
          className="flex flex-col items-center justify-center text-center max-w-4xl px-4"
        >
          <span className="font-jetbrains text-[10.5px] sm:text-[11px] tracking-[0.38em] uppercase text-[#ff3b47]">
            CHAPTER 11 · NOVEMBER 2026
          </span>
          <h2
            className="mt-4 font-syne font-extrabold uppercase tracking-[-0.03em] leading-[1.02] text-[#f4f1ea]"
            style={{ fontSize: "clamp(2rem, 5.4vw, 4.8rem)" }}
          >
            EVERYTHING DISAPPEARED
          </h2>
        </div>
      </div>
    </section>
  );
}
