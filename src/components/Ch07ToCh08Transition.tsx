"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { CursorChapterId } from "@/data/storyChaptersData";

gsap.registerPlugin(ScrollTrigger);

interface Ch07ToCh08TransitionProps {
  onCursorSectionChange: (section: CursorChapterId) => void;
}

/**
 * Pinned Typography Portal Zoom (Chapter 07 -> Chapter 08: UNTOLD EXPEDITION)
 * - Matches the buttery 60 FPS craft of the AI SPOILER Typography Portal (zero particle clutter, zero blur lag)
 * - Shifts seamlessly from Chapter 07 cosmic cyan (#03080e) -> Chapter 08 obsidian-bronze (#080604)
 * - Dynamically locks transformOrigin onto the exact center of the letter `O` in `UNTOLD`,
 *   flying the camera smoothly straight through the `O` (scale 0.85 -> 1.0 -> 20) into Chapter 08.
 */
export default function Ch07ToCh08Transition({
  onCursorSectionChange,
}: Ch07ToCh08TransitionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const bgRef = useRef<HTMLDivElement | null>(null);
  const cyanGlowRef = useRef<HTMLDivElement | null>(null);
  const goldGlowRef = useRef<HTMLDivElement | null>(null);
  const eyebrowRef = useRef<HTMLDivElement | null>(null);
  const subtitleRef = useRef<HTMLDivElement | null>(null);
  const titleWrapRef = useRef<HTMLDivElement | null>(null);
  const titleHeadingRef = useRef<HTMLHeadingElement | null>(null);
  const portalORef = useRef<HTMLSpanElement | null>(null);

  const cursorStageRef = useRef<"chapter-07" | "chapter-08">("chapter-07");
  const cursorCbRef = useRef(onCursorSectionChange);
  cursorCbRef.current = onCursorSectionChange;

  useEffect(() => {
    const section = sectionRef.current;
    const bg = bgRef.current;
    const cyanGlow = cyanGlowRef.current;
    const goldGlow = goldGlowRef.current;
    const eyebrow = eyebrowRef.current;
    const subtitle = subtitleRef.current;
    const titleWrap = titleWrapRef.current;
    const titleHeading = titleHeadingRef.current;
    const portalO = portalORef.current;

    if (
      !section ||
      !bg ||
      !cyanGlow ||
      !goldGlow ||
      !eyebrow ||
      !subtitle ||
      !titleWrap ||
      !titleHeading ||
      !portalO
    ) {
      return;
    }

    const alignOriginToLetterO = () => {
      const ox = portalO.offsetLeft + portalO.offsetWidth * 0.5;
      const oy = portalO.offsetTop + portalO.offsetHeight * 0.52;
      if (ox > 0 && oy > 0) {
        gsap.set(titleWrap, { transformOrigin: `${ox}px ${oy}px` });
      } else {
        gsap.set(titleWrap, { transformOrigin: "58% 50%" });
      }
    };

    alignOriginToLetterO();

    const ctx = gsap.context(() => {
      gsap.set(bg, { backgroundColor: "#03080e" });
      gsap.set(cyanGlow, { opacity: 0.9 });
      gsap.set(goldGlow, { opacity: 0 });
      gsap.set(titleWrap, { scale: 0.85, opacity: 0.86, force3D: true });
      gsap.set(titleHeading, { color: "#8eeeff" });
      gsap.set(eyebrow, { opacity: 0.72, y: 8 });
      gsap.set(subtitle, { opacity: 0.65, y: 8 });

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
            if (p >= 0.62 && cursorStageRef.current !== "chapter-08") {
              cursorStageRef.current = "chapter-08";
              cursorCbRef.current?.("chapter-08");
            } else if (p < 0.62 && cursorStageRef.current !== "chapter-07") {
              cursorStageRef.current = "chapter-07";
              cursorCbRef.current?.("chapter-07");
            }
          },
          onLeaveBack: () => {
            if (cursorStageRef.current !== "chapter-07") {
              cursorStageRef.current = "chapter-07";
              cursorCbRef.current?.("chapter-07");
            }
          },
        },
      });

      // Phase 1 (0 -> 0.28): Settle into crisp display scale 1.0 & shift cyan -> warm antique gold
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
        titleHeading,
        {
          color: "#e8be6b",
          duration: 0.36,
          ease: "power1.inOut",
        },
        0.04
      );
      tl.to(
        [eyebrow, subtitle],
        {
          opacity: 1,
          y: 0,
          duration: 0.26,
          ease: "power2.out",
        },
        0
      );

      // Phase 2 (0.28 -> 0.94): Fly camera straight through the hollow `O` in `UNTOLD`
      tl.to(
        eyebrow,
        {
          opacity: 0,
          y: -18,
          duration: 0.18,
          ease: "power2.in",
        },
        0.26
      );
      tl.to(
        subtitle,
        {
          opacity: 0,
          y: 18,
          duration: 0.18,
          ease: "power2.in",
        },
        0.26
      );
      tl.to(
        titleWrap,
        {
          scale: 20,
          duration: 0.68,
          ease: "power3.in",
          force3D: true,
        },
        0.28
      );
      tl.to(
        titleWrap,
        {
          opacity: 0,
          duration: 0.22,
          ease: "power2.in",
        },
        0.74
      );

      // Seamless background cross-fade #03080e -> #080604 + cyan -> golden expedition aura
      tl.to(
        bg,
        {
          backgroundColor: "#080604",
          duration: 0.58,
          ease: "none",
        },
        0.28
      );
      tl.to(
        cyanGlow,
        {
          opacity: 0,
          scale: 1.4,
          duration: 0.45,
          ease: "power1.in",
        },
        0.28
      );
      tl.to(
        goldGlow,
        {
          opacity: 1,
          duration: 0.48,
          ease: "power2.out",
        },
        0.48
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
      aria-label="Transition to Chapter 08 — Untold Expedition"
      className="relative w-full h-screen overflow-hidden pointer-events-auto select-none"
      style={{ backgroundColor: "#03080e" }}
    >
      {/* Background plane (#03080e -> #080604) */}
      <div
        ref={bgRef}
        className="absolute inset-0"
        style={{ backgroundColor: "#03080e" }}
      />

      {/* Fading electric-cyan glow from Chapter 07 */}
      <div
        ref={cyanGlowRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 56% 42% at 50% 50%, rgba(56, 232, 255, 0.13) 0%, rgba(3, 8, 14, 0) 74%)",
        }}
      />

      {/* Emerging antique-gold expedition glow for Chapter 08 */}
      <div
        ref={goldGlowRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 60% 44% at 50% 50%, rgba(232, 190, 107, 0.11) 0%, rgba(8, 6, 4, 0) 74%)",
        }}
      />

      {/* Centered Typography Portal */}
      <div className="relative z-10 w-full h-full flex flex-col items-center justify-center px-6">
        <div
          ref={eyebrowRef}
          className="mb-4 font-jetbrains text-[10.5px] sm:text-[11px] tracking-[0.42em] uppercase text-[#e8be6b]/72"
        >
          CHAPTER 08 · 2024
        </div>

        <div
          ref={titleWrapRef}
          className="relative inline-block will-change-transform"
        >
          <h2
            ref={titleHeadingRef}
            className="font-syne font-extrabold uppercase whitespace-nowrap text-center tracking-[-0.04em] leading-[0.92]"
            style={{
              fontSize: "clamp(3rem, 11vw, 10.5rem)",
              color: "#8eeeff",
              textShadow: "0 0 56px rgba(232, 190, 107, 0.18)",
            }}
          >
            <span>UNT</span>
            <span ref={portalORef} className="inline-block">
              O
            </span>
            <span>LD</span>
          </h2>
        </div>

        <div
          ref={subtitleRef}
          className="mt-5 font-editorial italic text-[#e8be6b]/85 tracking-[0.14em]"
          style={{ fontSize: "clamp(1.2rem, 2.2vw, 1.9rem)" }}
        >
          Expedition
        </div>
      </div>
    </section>
  );
}
