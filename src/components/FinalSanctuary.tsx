"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

interface FinalSanctuaryProps {
  onSectionActiveChange?: (active: boolean) => void;
  onReplayToTop?: () => void;
}

/**
 * Final Closing Sanctuary (`FinalSanctuary.tsx`)
 * Includes a seamless pinned Cinema Aperture Unveil directly out of CompleteArchiveGallery (#050607):
 * - 0% -> 58%: Full-bleed Bangladesh rooftop painting (`/story/final-rooftop.jpg`) smoothly expands
 *   from a centered cinema aperture (`inset(26% 20% 26% 20% round 14px)`) into full-bleed `100vw x 100vh`
 *   while gliding `scale(1.12 -> 1.04)` — zero hard cut, 100% reversible on scroll up!
 * - 52% -> 88%: Upper-right open-sky editorial typography (`The Journey Continues.` + Bangla closing line +
 *   quiet `Chapter 13 · Writing in real life`) and bottom-right magnetic `↑ REPLAY` circle glide cleanly in
 * - Live damped ±12px mouse parallax + magnetic cursor snap on `↑ REPLAY` -> Lenis 2.2s glide back to `ParticleHero`
 */
export default function FinalSanctuary({
  onSectionActiveChange,
  onReplayToTop,
}: FinalSanctuaryProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const apertureRef = useRef<HTMLDivElement | null>(null);
  const bgParallaxRef = useRef<HTMLDivElement | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const preTitleRef = useRef<HTMLDivElement | null>(null);
  const editorialRef = useRef<HTMLDivElement | null>(null);
  const replayWrapRef = useRef<HTMLDivElement | null>(null);
  const magneticBtnRef = useRef<HTMLButtonElement | null>(null);
  const signatureRef = useRef<HTMLDivElement | null>(null);

  const sectionActiveCbRef = useRef(onSectionActiveChange);
  sectionActiveCbRef.current = onSectionActiveChange;

  // Pinned Cinema Aperture Unveil + Cursor Handoff + Damped ±12px Mouse Parallax
  useEffect(() => {
    const section = sectionRef.current;
    const aperture = apertureRef.current;
    const bgParallax = bgParallaxRef.current;
    const img = imgRef.current;
    const preTitle = preTitleRef.current;
    const editorial = editorialRef.current;
    const replayWrap = replayWrapRef.current;
    const signature = signatureRef.current;
    if (
      !section ||
      !aperture ||
      !img ||
      !preTitle ||
      !editorial ||
      !replayWrap ||
      !signature
    ) {
      return;
    }

    const cursorTrigger = ScrollTrigger.create({
      trigger: section,
      start: "top 65%",
      end: "bottom bottom",
      onEnter: () => sectionActiveCbRef.current?.(true),
      onEnterBack: () => sectionActiveCbRef.current?.(true),
      onLeaveBack: () => sectionActiveCbRef.current?.(false),
    });

    const ctx = gsap.context(() => {
      gsap.set(aperture, {
        clipPath: "inset(24% 18% 24% 18% round 14px)",
      });
      gsap.set(img, { scale: 1.12, force3D: true });
      gsap.set(preTitle, { opacity: 0.9, y: 0 });
      gsap.set(editorial, { opacity: 0, y: 24 });
      gsap.set(replayWrap, { opacity: 0, scale: 0.88 });
      gsap.set(signature, { opacity: 0 });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: "+=140%",
          pin: true,
          scrub: 1,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      });

      // 0% -> 58%: Cinema aperture expands smoothly out of #050607 into full-bleed rooftop sunset
      tl.to(
        preTitle,
        {
          opacity: 0,
          y: -18,
          duration: 0.24,
          ease: "power2.in",
        },
        0.04
      );
      tl.to(
        aperture,
        {
          clipPath: "inset(0% 0% 0% 0% round 0px)",
          duration: 0.58,
          ease: "power2.inOut",
        },
        0
      );
      tl.to(
        img,
        {
          scale: 1.04,
          duration: 0.62,
          ease: "power2.out",
          force3D: true,
        },
        0
      );

      // 52% -> 86%: Upper-right open-sky typography & magnetic ↑ REPLAY settle calmly into frame
      tl.to(
        editorial,
        {
          opacity: 1,
          y: 0,
          duration: 0.34,
          ease: "power3.out",
        },
        0.52
      );
      tl.to(
        replayWrap,
        {
          opacity: 1,
          scale: 1,
          duration: 0.3,
          ease: "power3.out",
        },
        0.62
      );
      tl.to(
        signature,
        {
          opacity: 1,
          duration: 0.25,
          ease: "power2.out",
        },
        0.66
      );
      // Quiet breath at full-bleed before releasing
      tl.to({}, { duration: 0.14 }, 0.86);
    }, section);

    // Subtle damped mouse parallax (±12px) over the full-bleed rooftop painting
    let cleanupParallax: (() => void) | undefined;
    if (bgParallax) {
      const xTo = gsap.quickTo(bgParallax, "x", {
        duration: 1.0,
        ease: "power3.out",
      });
      const yTo = gsap.quickTo(bgParallax, "y", {
        duration: 1.0,
        ease: "power3.out",
      });

      const onMove = (e: PointerEvent) => {
        const rect = section.getBoundingClientRect();
        const nx =
          ((e.clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 2;
        const ny =
          ((e.clientY - rect.top) / Math.max(1, rect.height) - 0.5) * 2;
        xTo(-nx * 12);
        yTo(-ny * 12);
      };

      const onLeave = () => {
        xTo(0);
        yTo(0);
      };

      section.addEventListener("pointermove", onMove, { passive: true });
      section.addEventListener("pointerleave", onLeave, { passive: true });
      cleanupParallax = () => {
        section.removeEventListener("pointermove", onMove);
        section.removeEventListener("pointerleave", onLeave);
      };
    }

    return () => {
      cleanupParallax?.();
      cursorTrigger.kill();
      ctx.revert();
    };
  }, []);

  // Magnetic circular `↑ REPLAY` button attraction within 70px radius
  useEffect(() => {
    const wrap = replayWrapRef.current;
    const btn = magneticBtnRef.current;
    if (!wrap || !btn) return;

    const xTo = gsap.quickTo(btn, "x", { duration: 0.48, ease: "power3.out" });
    const yTo = gsap.quickTo(btn, "y", { duration: 0.48, ease: "power3.out" });

    const onMove = (e: PointerEvent) => {
      const rect = wrap.getBoundingClientRect();
      const cx = rect.left + rect.width * 0.5;
      const cy = rect.top + rect.height * 0.5;
      const dx = e.clientX - cx;
      const dy = e.clientY - cy;
      const dist = Math.hypot(dx, dy);
      const radius = rect.width * 0.5 + 70;

      if (dist < radius) {
        const pull = 1 - dist / radius;
        xTo(dx * 0.28 * (0.45 + pull * 0.55));
        yTo(dy * 0.28 * (0.45 + pull * 0.55));
      } else {
        xTo(0);
        yTo(0);
      }
    };

    const onLeave = () => {
      xTo(0);
      yTo(0);
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("mouseleave", onLeave, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("mouseleave", onLeave);
    };
  }, []);

  return (
    <footer
      ref={sectionRef}
      id="final-sanctuary"
      aria-label="Final Closing Sanctuary — The Journey Continues"
      className="relative w-full h-screen min-h-[680px] bg-[#050607] text-[#fffaf0] overflow-hidden pointer-events-auto select-none"
    >
      {/* Pre-Unveil Quiet Title Centered on #050607 Before Aperture Opens */}
      <div
        ref={preTitleRef}
        aria-hidden="true"
        className="pointer-events-none absolute top-10 sm:top-12 inset-x-6 z-20 flex flex-col items-center text-center"
      >
        <span className="font-jetbrains text-[10px] tracking-[0.36em] uppercase text-[#f4d58d]/75">
          PRESENT DAY · ROOFTOP
        </span>
      </div>

      {/* Expanding Cinema Aperture Holding the Full-Bleed Rooftop Painting */}
      <div
        ref={apertureRef}
        className="absolute inset-0 overflow-hidden will-change-[clip-path]"
      >
        <div
          ref={bgParallaxRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 will-change-transform"
        >
          <img
            ref={imgRef}
            src="/story/final-rooftop.jpg"
            alt="Looking over the rooftop at golden sunset — The Journey Continues"
            loading="eager"
            decoding="async"
            className="w-full h-full object-cover object-[22%_center] md:object-center"
          />
        </div>

        {/* Seamless Top #050607 Linear-Gradient Feather */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 inset-x-0 h-32 sm:h-40 z-10"
          style={{
            background:
              "linear-gradient(180deg, rgba(5, 6, 7, 0.72) 0%, rgba(5, 6, 7, 0.25) 48%, rgba(5, 6, 7, 0) 100%)",
          }}
        />

        {/* Whisper-Subtle Upper-Right Sky Contrast Veil (Zero Boxes, AAA Legibility) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10"
          style={{
            background:
              "radial-gradient(ellipse 62% 52% at 86% 18%, rgba(12, 18, 24, 0.42) 0%, rgba(12, 18, 24, 0.14) 55%, rgba(12, 18, 24, 0) 82%)",
          }}
        />

        {/* Whisper-Subtle Warm Golden Dawn Glow Along the Right Horizon */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10"
          style={{
            background:
              "radial-gradient(ellipse 52% 38% at 78% 48%, rgba(255, 214, 142, 0.14) 0%, rgba(255, 184, 108, 0.04) 48%, rgba(0, 0, 0, 0) 76%)",
          }}
        />

        {/* Gentle 3% Animated Film Grain */}
        <div
          aria-hidden="true"
          className="rooftop-grain pointer-events-none absolute -inset-6 z-20 opacity-[0.03] mix-blend-overlay"
          style={{
            backgroundImage:
              "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='r'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23r)'/%3E%3C/svg%3E\")",
          }}
        />

        {/* =========================================================
            UPPER-RIGHT EDITORIAL TYPOGRAPHY IN THE OPEN SKY (ZERO BOXES)
           ========================================================= */}
        <div
          ref={editorialRef}
          className="relative z-30 ml-auto pt-14 sm:pt-16 md:pt-20 pr-6 sm:pr-10 md:pr-14 pl-6 max-w-xl flex flex-col items-end text-right"
        >
          <span
            className="font-jetbrains text-[11px] sm:text-[12px] tracking-[0.22em] uppercase text-[#e8e4da]"
            style={{ textShadow: "0 2px 14px rgba(10, 12, 16, 0.65)" }}
          >
            2020 — PRESENT
          </span>

          <h2
            className="mt-3 font-editorial italic font-normal leading-[1.02] text-[#fffaf0]"
            style={{
              fontSize: "clamp(2.8rem, 5.8vw, 5.2rem)",
              textShadow:
                "0 6px 32px rgba(10, 12, 16, 0.52), 0 2px 10px rgba(10, 12, 16, 0.35)",
            }}
          >
            The Journey Continues.
          </h2>

          <p
            className="mt-5 font-bn text-[15.5px] sm:text-[16.5px] leading-[1.85] text-[#f0eadc] max-w-[40ch]"
            style={{
              textShadow:
                "0 2px 18px rgba(10, 12, 16, 0.72), 0 1px 6px rgba(10, 12, 16, 0.55)",
            }}
          >
            এই পর্যন্ত ছিল আমার ৬ বছরের গল্প। সামনে জীবনে যা যা নতুন ঘটবে, প্রতিটা
            অধ্যায় ধীরে ধীরে এই ওয়েবসাইটেই যুক্ত হতে থাকবে।
          </p>

          {/* Quiet Living Indicator */}
          <div
            className="mt-5 flex items-center justify-end gap-2.5"
            style={{ textShadow: "0 2px 14px rgba(10, 12, 16, 0.7)" }}
          >
            <span
              aria-hidden="true"
              className="rooftop-gold-pulse inline-block w-[6px] h-[6px] rounded-full bg-[#ffe082]"
              style={{ boxShadow: "0 0 12px rgba(255, 224, 130, 0.9)" }}
            />
            <span className="font-editorial italic text-[17px] sm:text-[18.5px] text-[#f4ede0]">
              Chapter 13 · Writing in real life
            </span>
          </div>
        </div>

        {/* Subtle Bottom-Left Documentary Signature */}
        <div
          ref={signatureRef}
          className="pointer-events-none absolute bottom-7 sm:bottom-10 left-6 sm:left-10 z-30 font-bn text-[13px] tracking-[0.04em] text-[#fff8e7]/65"
          style={{ textShadow: "0 2px 12px rgba(0, 0, 0, 0.65)" }}
        >
          আমার গল্প
        </div>

        {/* =========================================================
            BOTTOM-RIGHT MAGNETIC "↑ REPLAY" CIRCLE (104px x 104px)
           ========================================================= */}
        <div
          ref={replayWrapRef}
          className="absolute bottom-7 right-6 sm:bottom-10 sm:right-10 z-30 flex items-center justify-center"
        >
          <button
            ref={magneticBtnRef}
            type="button"
            data-cursor="replay-snap"
            data-cursor-snap="true"
            aria-label="Replay story from the beginning"
            onClick={() => onReplayToTop?.()}
            className="group relative flex items-center justify-center w-[104px] h-[104px] rounded-full text-center transition-all duration-300 hover:scale-[1.03] focus:outline-none will-change-transform"
            style={{
              border: "1px solid rgba(255, 244, 214, 0.55)",
              background: "rgba(12, 10, 10, 0.24)",
              backdropFilter: "blur(4px)",
              WebkitBackdropFilter: "blur(4px)",
              boxShadow: "0 12px 36px rgba(0, 0, 0, 0.35)",
            }}
          >
            <span
              className="font-jetbrains text-[11px] font-medium tracking-[0.16em] uppercase text-[#fff8e7] transition-transform duration-300 group-hover:-translate-y-0.5"
              style={{ textShadow: "0 2px 10px rgba(0, 0, 0, 0.5)" }}
            >
              ↑ REPLAY
            </span>
          </button>
        </div>
      </div>

      <style jsx>{`
        @keyframes rooftopGoldPulse {
          0%,
          100% {
            opacity: 0.45;
            transform: scale(0.92);
          }
          50% {
            opacity: 1;
            transform: scale(1.2);
          }
        }
        @keyframes rooftopGrainShift {
          0% {
            transform: translate3d(0, 0, 0);
          }
          25% {
            transform: translate3d(-1.5%, 1%, 0);
          }
          50% {
            transform: translate3d(1%, -1.5%, 0);
          }
          75% {
            transform: translate3d(-1%, -1%, 0);
          }
          100% {
            transform: translate3d(0, 0, 0);
          }
        }
        .rooftop-gold-pulse {
          animation: rooftopGoldPulse 3.4s ease-in-out infinite;
        }
        .rooftop-grain {
          animation: rooftopGrainShift 0.8s steps(2) infinite;
        }
      `}</style>
    </footer>
  );
}
