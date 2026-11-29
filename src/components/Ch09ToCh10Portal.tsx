"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { CursorChapterId } from "@/data/storyChaptersData";

gsap.registerPlugin(ScrollTrigger);

interface Ch09ToCh10PortalProps {
  onCursorSectionChange?: (section: CursorChapterId) => void;
}

/**
 * Dedicated Pinned Typography Portal Zoom (Chapter 09 -> Chapter 10)
 * - Pinned 100vh stage with +=160% scroll travel (scrub: 1, fully reversible)
 * - Centers ultra-bold condensed `AI SPOILER` (#f4c95d on #0a0908)
 * - Dynamically locks transformOrigin onto the exact center of the letter `O`
 *   so scrolling flies the camera straight through the `O` (scale 0.85 -> 1 -> 14)
 *   into Chapter 10's anodized silver & obsidian studio canvas (#060709).
 */
export default function Ch09ToCh10Portal({
  onCursorSectionChange,
}: Ch09ToCh10PortalProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const bgRef = useRef<HTMLDivElement | null>(null);
  const goldGlowRef = useRef<HTMLDivElement | null>(null);
  const silverGlowRef = useRef<HTMLDivElement | null>(null);
  const eyebrowRef = useRef<HTMLDivElement | null>(null);
  const titleWrapRef = useRef<HTMLDivElement | null>(null);
  const portalORef = useRef<HTMLSpanElement | null>(null);
  const cursorStageRef = useRef<"chapter-09" | "chapter-10">("chapter-09");
  const cursorCbRef = useRef(onCursorSectionChange);
  cursorCbRef.current = onCursorSectionChange;

  useEffect(() => {
    const section = sectionRef.current;
    const bg = bgRef.current;
    const goldGlow = goldGlowRef.current;
    const silverGlow = silverGlowRef.current;
    const eyebrow = eyebrowRef.current;
    const titleWrap = titleWrapRef.current;
    const portalO = portalORef.current;
    if (
      !section ||
      !bg ||
      !goldGlow ||
      !silverGlow ||
      !eyebrow ||
      !titleWrap ||
      !portalO
    ) {
      return;
    }

    const alignOriginToLetterO = () => {
      // Measure unscaled local offset of the letter 'O' inside titleWrap
      const ox = portalO.offsetLeft + portalO.offsetWidth * 0.5;
      const oy = portalO.offsetTop + portalO.offsetHeight * 0.52;
      if (ox > 0 && oy > 0) {
        gsap.set(titleWrap, { transformOrigin: `${ox}px ${oy}px` });
      } else {
        gsap.set(titleWrap, { transformOrigin: "57% 50%" });
      }
    };

    alignOriginToLetterO();

    const ctx = gsap.context(() => {
      gsap.set(titleWrap, {
        scale: 0.85,
        opacity: 0.88,
        force3D: true,
      });
      gsap.set(eyebrow, { opacity: 0.72, y: 8 });
      gsap.set(silverGlow, { opacity: 0 });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: "+=160%",
          pin: true,
          scrub: 1,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onRefreshInit: () => {
            gsap.set(titleWrap, { scale: 1 });
            alignOriginToLetterO();
          },
          onUpdate: (self) => {
            const p = self.progress;
            if (p >= 0.62 && cursorStageRef.current !== "chapter-10") {
              cursorStageRef.current = "chapter-10";
              cursorCbRef.current?.("chapter-10");
            } else if (p < 0.62 && cursorStageRef.current !== "chapter-09") {
              cursorStageRef.current = "chapter-09";
              cursorCbRef.current?.("chapter-09");
            }
          },
          onLeaveBack: () => {
            if (cursorStageRef.current !== "chapter-09") {
              cursorStageRef.current = "chapter-09";
              cursorCbRef.current?.("chapter-09");
            }
          },
        },
      });

      // Phase 1 (0 -> 0.28): Settle into crisp hero scale 1.0
      tl.to(
        titleWrap,
        {
          scale: 1,
          opacity: 1,
          duration: 0.28,
          ease: "power2.out",
          force3D: true,
        },
        0
      );
      tl.to(
        eyebrow,
        {
          opacity: 1,
          y: 0,
          duration: 0.26,
          ease: "power2.out",
        },
        0
      );

      // Phase 2 (0.28 -> 0.92): Fly camera straight through the letter 'O' (scale 1 -> 18)
      tl.to(
        eyebrow,
        {
          opacity: 0,
          y: -22,
          duration: 0.2,
          ease: "power2.in",
        },
        0.26
      );
      tl.to(
        titleWrap,
        {
          scale: 18,
          duration: 0.68,
          ease: "power3.in",
          force3D: true,
        },
        0.28
      );
      // Dissolve golden letterform as it rushes past the lens
      tl.to(
        titleWrap,
        {
          opacity: 0,
          duration: 0.24,
          ease: "power2.in",
        },
        0.72
      );

      // Seamless background cross-fade #0a0908 -> #060709 + gold -> studio silver aura
      tl.to(
        bg,
        {
          backgroundColor: "#060709",
          duration: 0.62,
          ease: "none",
        },
        0.34
      );
      tl.to(
        goldGlow,
        {
          opacity: 0,
          scale: 1.5,
          duration: 0.52,
          ease: "power1.in",
        },
        0.38
      );
      tl.to(
        silverGlow,
        {
          opacity: 1,
          duration: 0.45,
          ease: "power2.out",
        },
        0.55
      );
    }, section);

    window.addEventListener("resize", alignOriginToLetterO);
    return () => {
      window.removeEventListener("resize", alignOriginToLetterO);
      ctx.revert();
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      aria-label="Transition to Chapter 10 — The AI Spoiler Era"
      className="relative w-full h-screen overflow-hidden pointer-events-auto select-none"
      style={{ backgroundColor: "#0a0908" }}
    >
      {/* Animated background plane (#0a0908 -> #060709) */}
      <div
        ref={bgRef}
        className="absolute inset-0"
        style={{ backgroundColor: "#0a0908" }}
      />

      {/* Warm gold aura from Chapter 09 fading out */}
      <div
        ref={goldGlowRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 56% 42% at 50% 50%, rgba(244, 201, 93, 0.14) 0%, rgba(244, 201, 93, 0.03) 48%, rgba(10, 9, 8, 0) 78%)",
        }}
      />

      {/* Cool anodized silver studio glow fading in for Chapter 10 */}
      <div
        ref={silverGlowRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 64% 46% at 50% 50%, rgba(228, 232, 240, 0.08) 0%, rgba(6, 7, 9, 0) 72%)",
        }}
      />

      {/* Centered Typography Portal */}
      <div className="relative z-10 w-full h-full flex flex-col items-center justify-center px-6">
        <div
          ref={eyebrowRef}
          className="mb-5 font-mono text-[10.5px] sm:text-[11px] tracking-[0.42em] uppercase text-[#e4e8f0]/65"
        >
          CHAPTER 10 · SEP 2026
        </div>

        <div
          ref={titleWrapRef}
          className="relative inline-block will-change-transform"
        >
          <h2
            className="font-syne font-extrabold uppercase whitespace-nowrap text-center tracking-[-0.045em] leading-[0.92]"
            style={{
              fontSize: "clamp(2.4rem, 8.8vw, 9.2rem)",
              color: "#f4c95d",
              textShadow: "0 0 60px rgba(244, 201, 93, 0.18)",
            }}
          >
            <span>AI SP</span>
            <span ref={portalORef} className="inline-block">
              O
            </span>
            <span>ILER</span>
          </h2>
        </div>
      </div>
    </section>
  );
}
