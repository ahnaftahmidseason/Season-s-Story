"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Flip } from "gsap/Flip";
import {
  CHAPTER_10_BEATS,
  type Chapter10Beat,
} from "@/data/storyChaptersData";

gsap.registerPlugin(ScrollTrigger, Flip);

interface Chapter10AiSpoilerProps {
  onSectionActiveChange?: (active: boolean) => void;
  onInspectStateChange?: (open: boolean) => void;
}

/**
 * Chapter 10 — The AI Spoiler Era (September 2026)
 * - Desktop (>= 768px): Pinned 100vh horizontal cinema reel (end: "+=360%", scrub: 1)
 *   with damped gsap.quickTo velocity-reactive skewX (±4.5deg), inner parallax,
 *   1px anodized silver top telemetry hairline, and live updating milestone readout.
 * - Mobile (< 768px): Graceful vertical editorial flow via gsap.matchMedia().
 * - All 4 artworks displayed 100% uncropped with GSAP Flip fullscreen inspection.
 */
export default function Chapter10AiSpoiler({
  onSectionActiveChange,
  onInspectStateChange,
}: Chapter10AiSpoilerProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const skewWrappersRef = useRef<(HTMLDivElement | null)[]>([]);
  const parallaxImgsRef = useRef<(HTMLDivElement | null)[]>([]);
  const mobileBeatsRef = useRef<(HTMLElement | null)[]>([]);

  // GSAP Flip fullscreen inspect refs
  const imgElsRef = useRef<(HTMLImageElement | null)[]>([]);
  const slotElsRef = useRef<(HTMLDivElement | null)[]>([]);
  const theaterOverlayRef = useRef<HTMLDivElement | null>(null);
  const theaterStageRef = useRef<HTMLDivElement | null>(null);
  const theaterCaptionRef = useRef<HTMLDivElement | null>(null);
  const activeInspectIdxRef = useRef<number | null>(null);
  const isFlippingRef = useRef(false);

  const [activeSceneIndex, setActiveSceneIndex] = useState(0);
  const [inspectBeat, setInspectBeat] = useState<Chapter10Beat | null>(null);

  const sectionActiveCbRef = useRef(onSectionActiveChange);
  sectionActiveCbRef.current = onSectionActiveChange;
  const inspectCbRef = useRef(onInspectStateChange);
  inspectCbRef.current = onInspectStateChange;

  // Open GSAP Flip fullscreen inspection
  const openInspect = useCallback((idx: number) => {
    if (isFlippingRef.current || activeInspectIdxRef.current !== null) return;
    const img = imgElsRef.current[idx];
    const overlay = theaterOverlayRef.current;
    const stage = theaterStageRef.current;
    const caption = theaterCaptionRef.current;
    if (!img || !overlay || !stage || !caption) return;

    isFlippingRef.current = true;
    activeInspectIdxRef.current = idx;
    setInspectBeat(CHAPTER_10_BEATS[idx]);
    inspectCbRef.current?.(true);

    const state = Flip.getState(img);

    overlay.style.display = "flex";
    overlay.style.pointerEvents = "auto";
    stage.appendChild(img);

    img.classList.remove("max-h-[68vh]", "max-h-[72vh]");
    img.classList.add("max-h-[78vh]", "max-w-[90vw]");

    gsap.fromTo(
      overlay,
      { opacity: 0 },
      { opacity: 1, duration: 0.4, ease: "power2.out" }
    );

    gsap.fromTo(
      caption,
      { opacity: 0, y: 18 },
      { opacity: 1, y: 0, duration: 0.5, delay: 0.24, ease: "power3.out" }
    );

    Flip.from(state, {
      duration: 0.72,
      ease: "power4.inOut",
      absolute: true,
      zIndex: 95,
      onComplete: () => {
        isFlippingRef.current = false;
      },
    });
  }, []);

  // Close GSAP Flip fullscreen inspection
  const closeInspect = useCallback(() => {
    const idx = activeInspectIdxRef.current;
    if (isFlippingRef.current || idx === null) return;

    const img = imgElsRef.current[idx];
    const slot = slotElsRef.current[idx];
    const overlay = theaterOverlayRef.current;
    const caption = theaterCaptionRef.current;
    if (!img || !slot || !overlay || !caption) return;

    isFlippingRef.current = true;
    const state = Flip.getState(img);

    gsap.to(caption, {
      opacity: 0,
      y: 10,
      duration: 0.22,
      ease: "power2.in",
    });

    slot.appendChild(img);
    img.classList.remove("max-h-[78vh]", "max-w-[90vw]");
    img.classList.add("max-h-[68vh]");

    Flip.from(state, {
      duration: 0.68,
      ease: "power4.inOut",
      absolute: true,
      zIndex: 95,
      onComplete: () => {
        overlay.style.display = "none";
        overlay.style.pointerEvents = "none";
        activeInspectIdxRef.current = null;
        isFlippingRef.current = false;
        setInspectBeat(null);
        inspectCbRef.current?.(false);
      },
    });

    gsap.to(overlay, {
      opacity: 0,
      duration: 0.42,
      delay: 0.14,
      ease: "power2.inOut",
    });
  }, []);

  // ESC key closes Flip inspect
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && activeInspectIdxRef.current !== null) {
        closeInspect();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [closeInspect]);

  // GSAP ScrollTrigger: Desktop Horizontal Velocity-Skew Reel + Mobile Vertical Fallback
  useEffect(() => {
    const section = sectionRef.current;
    const track = trackRef.current;
    const progressBar = progressBarRef.current;
    if (!section || !track) return;

    let lastIdx = 0;

    // Cursor section activation
    const cursorTrigger = ScrollTrigger.create({
      trigger: section,
      start: "top 65%",
      end: "bottom 35%",
      onEnter: () => sectionActiveCbRef.current?.(true),
      onEnterBack: () => sectionActiveCbRef.current?.(true),
      onLeaveBack: () => sectionActiveCbRef.current?.(false),
    });

    const mm = gsap.matchMedia();

    // DESKTOP (>= 768px): Pinned horizontal velocity-skew cinema reel
    mm.add("(min-width: 768px)", () => {
      const skewEls = skewWrappersRef.current.filter(
        (el): el is HTMLDivElement => el !== null
      );
      const parallaxEls = parallaxImgsRef.current.filter(
        (el): el is HTMLDivElement => el !== null
      );

      const skewTo = gsap.quickTo(skewEls, "skewX", {
        duration: 0.42,
        ease: "power3.out",
      });

      let settleTimer: number | null = null;
      const scheduleSkewSettle = () => {
        if (settleTimer !== null) window.clearTimeout(settleTimer);
        settleTimer = window.setTimeout(() => {
          skewTo(0);
        }, 90);
      };

      const getTravelDistance = () =>
        Math.max(0, track.scrollWidth - window.innerWidth);

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: "+=360%",
          pin: true,
          scrub: 1,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            const p = self.progress;
            if (progressBar) {
              progressBar.style.transform = `scaleX(${Math.max(0.015, p)})`;
            }

            // Velocity-reactive skewX clamped to ±4.5deg
            const vel = self.getVelocity();
            const targetSkew = gsap.utils.clamp(-4.5, 4.5, -vel / 420);
            skewTo(targetSkew);
            scheduleSkewSettle();

            // Active scene milestone index (0..3)
            const idx = Math.min(
              CHAPTER_10_BEATS.length - 1,
              Math.max(0, Math.round(p * (CHAPTER_10_BEATS.length - 1)))
            );
            if (idx !== lastIdx) {
              lastIdx = idx;
              setActiveSceneIndex(idx);
            }
          },
          onScrubComplete: () => {
            skewTo(0);
          },
        },
      });

      tl.to(
        track,
        {
          x: () => -getTravelDistance(),
          ease: "none",
          force3D: true,
        },
        0
      );

      // Subtle inner horizontal parallax across each artwork container
      parallaxEls.forEach((el) => {
        tl.fromTo(
          el,
          { x: 26 },
          { x: -26, ease: "none", force3D: true },
          0
        );
      });

      return () => {
        if (settleTimer !== null) window.clearTimeout(settleTimer);
        gsap.set(skewEls, { clearProps: "skewX" });
        gsap.set(parallaxEls, { clearProps: "x" });
        gsap.set(track, { clearProps: "x" });
      };
    });

    // MOBILE (< 768px): Crisp vertical editorial flow with smooth reveals
    mm.add("(max-width: 767px)", () => {
      const beats = mobileBeatsRef.current.filter(
        (el): el is HTMLElement => el !== null
      );

      beats.forEach((beat, idx) => {
        gsap.fromTo(
          beat,
          { opacity: 0, y: 36 },
          {
            opacity: 1,
            y: 0,
            duration: 0.75,
            ease: "power3.out",
            scrollTrigger: {
              trigger: beat,
              start: "top 82%",
              once: true,
            },
          }
        );

        ScrollTrigger.create({
          trigger: beat,
          start: "top 55%",
          end: "bottom 45%",
          onEnter: () => setActiveSceneIndex(idx),
          onEnterBack: () => setActiveSceneIndex(idx),
        });
      });
    });

    return () => {
      cursorTrigger.kill();
      mm.revert();
    };
  }, []);

  const currentBeat = CHAPTER_10_BEATS[activeSceneIndex] ?? CHAPTER_10_BEATS[0];
  const isGoldTelemetry = Boolean(currentBeat.isGoldClimax);

  return (
    <section
      ref={sectionRef}
      id="chapter-10"
      aria-label="Chapter 10 — The AI Spoiler Era (September 2026)"
      className="relative w-full md:h-screen md:overflow-hidden bg-[#060709] text-[#e4e8f0] pointer-events-auto"
    >
      {/* Subtle anodized studio top-light vignette */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 70% 44% at 50% 0%, rgba(228, 232, 240, 0.055) 0%, rgba(6, 7, 9, 0) 68%)",
        }}
      />

      {/* Minimal Top Telemetry Hairline (Zero Cards) */}
      <header className="sticky md:absolute top-0 left-0 right-0 z-30 px-6 md:px-12 pt-5 md:pt-7 pb-3.5 bg-[#060709]/85 md:bg-transparent backdrop-blur-md md:backdrop-blur-none">
        <div className="flex items-center justify-between gap-4 pb-3 font-mono text-[10px] sm:text-[10.5px] tracking-[0.22em] uppercase">
          <span className="text-[#e4e8f0]/75 truncate">
            Chapter 10 · The AI Spoiler Era
          </span>

          <span
            key={currentBeat.telemetry}
            className="text-right transition-colors duration-500 whitespace-nowrap"
            style={{
              color: isGoldTelemetry ? "#f4c95d" : "rgba(228, 232, 240, 0.78)",
              textShadow: isGoldTelemetry
                ? "0 0 22px rgba(244, 201, 93, 0.36)"
                : "none",
            }}
          >
            {currentBeat.telemetry}
          </span>
        </div>

        {/* 1px Silver Hairline + Live Progress Fill */}
        <div className="relative w-full h-px bg-[#e4e8f0]/[0.14] overflow-hidden">
          <div
            ref={progressBarRef}
            className="hidden md:block absolute inset-y-0 left-0 w-full origin-left will-change-transform"
            style={{
              transform: "scaleX(0.015)",
              background: isGoldTelemetry
                ? "linear-gradient(90deg, rgba(228,232,240,0.65) 0%, #f4c95d 100%)"
                : "linear-gradient(90deg, rgba(228,232,240,0.45) 0%, #e4e8f0 100%)",
            }}
          />
        </div>
      </header>

      {/* Horizontal Track on Desktop (4 x 100vw), Vertical Flow on Mobile */}
      <div
        ref={trackRef}
        className="relative z-10 flex flex-col md:flex-row md:h-full md:w-max will-change-transform"
      >
        {CHAPTER_10_BEATS.map((beat, idx) => {
          const isLandscape = beat.orientation === "landscape";

          return (
            <article
              key={beat.id}
              ref={(el) => {
                mobileBeatsRef.current[idx] = el;
              }}
              className="relative w-full md:w-screen md:h-screen shrink-0 flex flex-col md:flex-row items-center justify-center gap-8 md:gap-14 lg:gap-20 px-6 sm:px-10 md:px-14 lg:px-20 pt-14 pb-20 md:py-0"
            >
              {/* Subtle warm gold studio glow behind Scene 04 climax */}
              {beat.isGoldClimax && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0"
                  style={{
                    background:
                      "radial-gradient(ellipse 46% 52% at 44% 52%, rgba(244, 201, 93, 0.085) 0%, rgba(6, 7, 9, 0) 70%)",
                  }}
                />
              )}

              {/* Uncropped Artwork Wrapper (Velocity-Skewed on Desktop) */}
              <div
                ref={(el) => {
                  skewWrappersRef.current[idx] = el;
                }}
                className={`relative z-10 flex items-center justify-center will-change-transform ${
                  isLandscape
                    ? "w-full md:w-[54vw] max-w-[820px]"
                    : "w-full md:w-[34vw] max-w-[440px]"
                }`}
              >
                <div
                  ref={(el) => {
                    parallaxImgsRef.current[idx] = el;
                  }}
                  className="relative w-full flex items-center justify-center will-change-transform"
                >
                  <div
                    ref={(el) => {
                      slotElsRef.current[idx] = el;
                    }}
                    data-cursor="expand"
                    role="button"
                    tabIndex={0}
                    aria-label={`Inspect ${beat.title} fullscreen`}
                    onClick={() => openInspect(idx)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        openInspect(idx);
                      }
                    }}
                    className="group relative inline-flex items-center justify-center focus:outline-none"
                  >
                    <img
                      ref={(el) => {
                        imgElsRef.current[idx] = el;
                      }}
                      src={beat.src}
                      alt={beat.alt}
                      loading="eager"
                      decoding="async"
                      className="block max-h-[68vh] w-auto max-w-full object-contain transition-transform duration-500 ease-out group-hover:scale-[1.015]"
                      style={{
                        boxShadow: beat.isGoldClimax
                          ? "0 0 0 1px rgba(244, 201, 93, 0.28), 0 32px 80px rgba(0, 0, 0, 0.72)"
                          : "0 0 0 1px rgba(228, 232, 240, 0.14), 0 32px 80px rgba(0, 0, 0, 0.7)",
                      }}
                    />
                  </div>
                </div>
              </div>

              {/* Clean Open Editorial Copy Beside Artwork (Zero Boxes) */}
              <div className="relative z-10 w-full md:w-auto max-w-[38ch] flex flex-col items-start">
                <div className="flex items-center gap-3 font-mono text-[10.5px] tracking-[0.26em] uppercase">
                  <span
                    style={{
                      color: beat.isGoldClimax
                        ? "#f4c95d"
                        : "rgba(228, 232, 240, 0.56)",
                    }}
                  >
                    {beat.counter}
                  </span>
                  <span className="w-6 h-px bg-[#e4e8f0]/20" />
                  <span
                    className="md:hidden"
                    style={{
                      color: beat.isGoldClimax
                        ? "#f4c95d"
                        : "rgba(228, 232, 240, 0.65)",
                    }}
                  >
                    {beat.telemetry}
                  </span>
                  <span className="hidden md:inline text-[#e4e8f0]/40">
                    SEP 2026
                  </span>
                </div>

                <h3
                  className="mt-4 font-editorial font-normal tracking-[-0.015em] leading-[1.06]"
                  style={{
                    fontSize: "clamp(2.25rem, 3.8vw, 3.65rem)",
                    color: beat.isGoldClimax ? "#f4c95d" : "#eef1f6",
                  }}
                >
                  {beat.title}
                </h3>

                <p className="mt-5 font-bn text-[16.5px] leading-[1.9] text-[#c8cfd8] max-w-[38ch]">
                  {beat.storyBn}
                </p>
              </div>
            </article>
          );
        })}
      </div>

      {/* Minimal Quiet Scene Counter (Desktop) */}
      <div
        aria-hidden="true"
        className="hidden md:flex absolute bottom-7 right-12 z-20 items-center font-jetbrains text-[10.5px] tracking-[0.26em] uppercase text-[#e4e8f0]/45 pointer-events-none"
      >
        <span>{currentBeat.counter}</span>
      </div>

      {/* GSAP Flip Full-Screen Inspect Theater */}
      <div
        ref={theaterOverlayRef}
        role="dialog"
        aria-modal="true"
        aria-label={inspectBeat ? inspectBeat.title : "Inspect artwork"}
        onClick={closeInspect}
        className="fixed inset-0 z-[90] hidden flex-col items-center justify-center bg-[#040507]/95 backdrop-blur-md px-6 py-8"
        style={{ display: "none", pointerEvents: "none" }}
      >
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            closeInspect();
          }}
          className="absolute top-6 right-7 font-mono text-[10.5px] tracking-[0.26em] uppercase text-[#e4e8f0]/70 hover:text-[#f4c95d] transition-colors"
        >
          CLOSE · ESC
        </button>

        {/* Flip reparenting stage */}
        <div
          ref={theaterStageRef}
          onClick={(e) => e.stopPropagation()}
          className="relative flex items-center justify-center w-full max-w-[92vw] min-h-[54vh]"
        />

        {/* Cinema caption below uncropped artwork */}
        <div
          ref={theaterCaptionRef}
          onClick={(e) => e.stopPropagation()}
          className="mt-6 max-w-2xl text-center px-4"
        >
          {inspectBeat && (
            <>
              <div
                className="font-mono text-[10px] tracking-[0.26em] uppercase mb-2"
                style={{
                  color: inspectBeat.isGoldClimax
                    ? "#f4c95d"
                    : "rgba(228, 232, 240, 0.58)",
                }}
              >
                {inspectBeat.counter} · {inspectBeat.telemetry}
              </div>
              <p className="font-bn text-[15.5px] sm:text-[16.5px] leading-[1.85] text-[#d5dce6]">
                {inspectBeat.storyBn}
              </p>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
