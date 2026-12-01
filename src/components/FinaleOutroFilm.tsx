"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { FUTURE_CHAPTERS } from "@/data/futureChapters";

gsap.registerPlugin(ScrollTrigger);

interface FinaleOutroFilmProps {
  onReplayToTop?: () => void;
  onTheaterModeChange?: (active: boolean) => void;
  onWatchWithSoundStart?: () => void;
  onFilmEnded?: () => void;
}

const SKY_TITLE_TRIGGER_SEC = 22.0;

/**
 * Finale Short Film — Scroll-to-Expand IMAX Cinema Theater (`FinaleOutroFilm.tsx`)
 * - Pinned 180vh GSAP ScrollTrigger (`pin: true, scrub: 1`) directly below Chapter 12
 * - Video `/videos/cinematic_website_video.mp4` is already playing silently (`autoPlay muted loop playsInline`)
 *   inside a sleek centered frame (`width: 48vw`, `border-radius: 14px`) on entry
 * - Scrolling (`progress 0 -> 0.7`) physically expands the frame seamlessly into full-bleed `100vw x 100vh`
 *   IMAX cinema (`border-radius: 0px`) while subtle dark letterbox bars glide cleanly along top & bottom edges
 * - Center magnetic circular translucent ivory lens (`▶ WATCH WITH SOUND`) fades out once clicked and
 *   restarts the film cleanly from `0:00` unmuted with full cinema audio
 * - Keeps the exact `22.0s` sky-tilt title sync (`আমার গল্প` · `2020 — Still Flowing`) plus
 *   ultra-minimal auto-hiding `Sound / Replay` controls on mouse move and post-film Living Future Archive
 */
export default function FinaleOutroFilm({
  onReplayToTop,
  onTheaterModeChange,
  onWatchWithSoundStart,
  onFilmEnded,
}: FinaleOutroFilmProps) {
  const sectionRef = useRef<HTMLDivElement | null>(null);
  const frameRef = useRef<HTMLDivElement | null>(null);
  const topBarRef = useRef<HTMLDivElement | null>(null);
  const bottomBarRef = useRef<HTMLDivElement | null>(null);
  const eyebrowRef = useRef<HTMLDivElement | null>(null);
  const magneticBtnRef = useRef<HTMLButtonElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const hideTimerRef = useRef<number | null>(null);
  const rafRef = useRef<number>(0);

  const [watchingWithSound, setWatchingWithSound] = useState(false);
  const [soundOn, setSoundOn] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [isEnded, setIsEnded] = useState(false);
  const [controlsVisible, setControlsVisible] = useState(false);
  const [showSkyTitle, setShowSkyTitle] = useState(false);

  const skyShownRef = useRef(false);
  const inViewRef = useRef(false);
  const theaterCbRef = useRef(onTheaterModeChange);
  theaterCbRef.current = onTheaterModeChange;
  const watchStartCbRef = useRef(onWatchWithSoundStart);
  watchStartCbRef.current = onWatchWithSoundStart;
  const filmEndedCbRef = useRef(onFilmEnded);
  filmEndedCbRef.current = onFilmEnded;

  const clearHideTimer = useCallback(() => {
    if (hideTimerRef.current !== null) {
      window.clearTimeout(hideTimerRef.current);
      hideTimerRef.current = null;
    }
  }, []);

  const revealControlsTemporarily = useCallback(() => {
    setControlsVisible(true);
    clearHideTimer();
    hideTimerRef.current = window.setTimeout(() => {
      setControlsVisible(false);
    }, 2200);
  }, [clearHideTimer]);

  // Ensure silent ambient preview plays smoothly while in viewport & pauses when far away
  useEffect(() => {
    const section = sectionRef.current;
    const vid = videoRef.current;
    if (!section || !vid) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        inViewRef.current = entry.isIntersecting;
        if (entry.isIntersecting) {
          if (!isEnded && !isPaused) {
            void vid.play().catch(() => {});
          }
        } else {
          // If scrolled away, softly mute & pause so audio never leaks into other sections
          if (!vid.paused) vid.pause();
          if (!vid.muted) {
            vid.muted = true;
            setSoundOn(false);
          }
        }
      },
      { rootMargin: "200px 0px" }
    );

    observer.observe(section);
    return () => observer.disconnect();
  }, [isEnded, isPaused]);

  // GSAP Pinned 180vh Scroll-to-Expand IMAX Choreography
  useEffect(() => {
    const section = sectionRef.current;
    const frame = frameRef.current;
    const topBar = topBarRef.current;
    const bottomBar = bottomBarRef.current;
    const eyebrow = eyebrowRef.current;
    if (!section || !frame || !topBar || !bottomBar || !eyebrow) return;

    const mm = gsap.matchMedia();

    mm.add("(min-width: 768px)", () => {
      gsap.set(frame, {
        width: "48vw",
        height: "28vw",
        borderRadius: "14px",
        force3D: true,
      });
      gsap.set([topBar, bottomBar], { scaleY: 0 });
      gsap.set(eyebrow, { opacity: 0.9, y: 0 });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: "+=180%",
          pin: true,
          scrub: 1,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      });

      // 0% -> 70%: Expand sleek centered 48vw frame into full-bleed 100vw x 100vh IMAX
      tl.to(
        frame,
        {
          width: "100vw",
          height: "100vh",
          borderRadius: "0px",
          duration: 0.7,
          ease: "power2.inOut",
          force3D: true,
        },
        0
      );

      // Subtle eyebrow fades away cleanly as IMAX engulfs the viewport
      tl.to(
        eyebrow,
        {
          opacity: 0,
          y: -18,
          duration: 0.28,
          ease: "power2.in",
        },
        0.08
      );

      // Dark cinema letterbox bars glide cleanly along top & bottom edges
      tl.to(
        [topBar, bottomBar],
        {
          scaleY: 1,
          duration: 0.34,
          ease: "power3.out",
        },
        0.42
      );

      // 70% -> 100%: Hold full-bleed IMAX stillness cleanly before releasing to Spatial Archive
      tl.to({}, { duration: 0.3 }, 0.7);
    });

    mm.add("(max-width: 767px)", () => {
      gsap.set(frame, {
        width: "88vw",
        height: "52vh",
        borderRadius: "14px",
      });
      gsap.set([topBar, bottomBar], { scaleY: 0 });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: "+=130%",
          pin: true,
          scrub: 1,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      });

      tl.to(
        frame,
        {
          width: "100vw",
          height: "100vh",
          borderRadius: "0px",
          duration: 0.7,
          ease: "power2.inOut",
        },
        0
      );
      tl.to(eyebrow, { opacity: 0, duration: 0.25 }, 0.08);
      tl.to([topBar, bottomBar], { scaleY: 1, duration: 0.3 }, 0.45);
      tl.to({}, { duration: 0.3 }, 0.7);
    });

    return () => mm.revert();
  }, []);

  // Magnetic circular lens cursor attraction
  useEffect(() => {
    const btn = magneticBtnRef.current;
    if (!btn || watchingWithSound) return;

    const xTo = gsap.quickTo(btn, "x", { duration: 0.45, ease: "power3.out" });
    const yTo = gsap.quickTo(btn, "y", { duration: 0.45, ease: "power3.out" });

    const onMove = (e: PointerEvent) => {
      const rect = btn.getBoundingClientRect();
      const dx = e.clientX - (rect.left + rect.width * 0.5);
      const dy = e.clientY - (rect.top + rect.height * 0.5);
      const dist = Math.hypot(dx, dy);
      if (dist < 150) {
        xTo(dx * 0.26);
        yTo(dy * 0.26);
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
    btn.addEventListener("pointerleave", onLeave, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      btn.removeEventListener("pointerleave", onLeave);
    };
  }, [watchingWithSound]);

  // Click center magnetic lens -> restart cleanly from 0:00 unmuted with full cinema audio
  const handleWatchWithSound = useCallback(() => {
    const vid = videoRef.current;
    if (!vid) return;

    // Unlock & pre-seek the 27.0s continuation audio right inside this user gesture
    watchStartCbRef.current?.();

    skyShownRef.current = false;
    setShowSkyTitle(false);
    setIsEnded(false);
    setIsPaused(false);
    setWatchingWithSound(true);

    vid.loop = false;
    vid.currentTime = 0;
    vid.muted = false;
    vid.volume = 1;
    setSoundOn(true);

    if (progressBarRef.current) {
      progressBarRef.current.style.transform = "scaleX(0)";
    }

    const p = vid.play();
    if (p) {
      p.catch(() => {
        vid.muted = true;
        setSoundOn(false);
        void vid.play().catch(() => {});
      });
    }

    revealControlsTemporarily();
  }, [revealControlsTemporarily]);

  const toggleSound = useCallback(() => {
    const vid = videoRef.current;
    if (!vid) return;
    const next = !soundOn;
    vid.muted = !next;
    if (next) vid.volume = 1;
    setSoundOn(next);
    revealControlsTemporarily();
  }, [soundOn, revealControlsTemporarily]);

  const togglePlayPause = useCallback(() => {
    const vid = videoRef.current;
    if (!vid || !watchingWithSound || isEnded) return;
    if (vid.paused) {
      void vid.play().catch(() => {});
      setIsPaused(false);
      revealControlsTemporarily();
    } else {
      vid.pause();
      setIsPaused(true);
      clearHideTimer();
      setControlsVisible(true);
    }
  }, [watchingWithSound, isEnded, revealControlsTemporarily, clearHideTimer]);

  // Exact 22.0s sky-tilt title sync & 60 FPS bottom golden progress line
  const syncPlaybackState = useCallback(() => {
    const vid = videoRef.current;
    if (!vid) return;
    const t = vid.currentTime || 0;
    const dur = vid.duration || 27;

    if (progressBarRef.current && dur > 0) {
      const ratio = Math.min(1, Math.max(0, t / dur));
      progressBarRef.current.style.transform = `scaleX(${ratio.toFixed(4)})`;
    }

    if (t >= SKY_TITLE_TRIGGER_SEC && !skyShownRef.current) {
      skyShownRef.current = true;
      setShowSkyTitle(true);
    } else if (t < SKY_TITLE_TRIGGER_SEC - 0.2 && skyShownRef.current) {
      skyShownRef.current = false;
      setShowSkyTitle(false);
    }
  }, []);

  useEffect(() => {
    const loop = () => {
      if (inViewRef.current) {
        syncPlaybackState();
      }
      rafRef.current = requestAnimationFrame(loop);
    };
    rafRef.current = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafRef.current);
  }, [syncPlaybackState]);

  const handleEnded = useCallback(() => {
    clearHideTimer();
    setIsEnded(true);
    setControlsVisible(true);
    filmEndedCbRef.current?.();
    if (progressBarRef.current) {
      progressBarRef.current.style.transform = "scaleX(1)";
    }
  }, [clearHideTimer]);

  useEffect(() => {
    return () => {
      clearHideTimer();
      cancelAnimationFrame(rafRef.current);
      theaterCbRef.current?.(false);
    };
  }, [clearHideTimer]);

  return (
    <div
      ref={sectionRef}
      id="finale-theater"
      aria-label="Finale Short-Film IMAX Theater — আমার গল্প"
      onPointerMove={watchingWithSound ? revealControlsTemporarily : undefined}
      className="relative w-full h-screen bg-[#040506] text-[#fff9ee] overflow-hidden flex items-center justify-center select-none"
    >
      {/* Seamless top feather transition from Chapter 12 (#051114 -> #040506) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 inset-x-0 h-[26vh] z-10"
        style={{
          background:
            "linear-gradient(180deg, #051114 0%, rgba(5, 13, 16, 0.55) 42%, rgba(4, 5, 6, 0) 100%)",
        }}
      />

      {/* Quiet Editorial Intro Label Above the 48vw Preview Frame (Fades as IMAX Expands) */}
      <div
        ref={eyebrowRef}
        className="pointer-events-none absolute top-10 sm:top-12 inset-x-6 z-20 flex flex-col items-center text-center"
      >
        <span className="font-jetbrains text-[10px] sm:text-[10.5px] tracking-[0.36em] uppercase text-[#f4d58d]/78">
          FINALE · ANIMATED SHORT FILM (0:27)
        </span>
        <p className="mt-2 font-bn text-[15px] sm:text-[16px] text-[#fff9ee]/65">
          এক নজরে{" "}
          <span className="font-editorial italic text-[#f4d58d]">আমার গল্প</span>
        </p>
      </div>

      {/* Scroll-to-Expand IMAX Video Container (48vw rounded -> 100vw x 100vh full-bleed) */}
      <div
        ref={frameRef}
        data-cursor={watchingWithSound && !isEnded ? "cinema-quiet" : undefined}
        className="relative z-20 overflow-hidden bg-[#040506] flex items-center justify-center will-change-transform"
        style={{
          width: "48vw",
          height: "28vw",
          borderRadius: "14px",
          boxShadow:
            "0 0 0 1px rgba(255, 249, 238, 0.08), 0 40px 120px rgba(0, 0, 0, 0.85)",
        }}
      >
        {/* Subtle 3% Film Grain Texture */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-30 opacity-[0.03] mix-blend-overlay"
          style={{
            backgroundImage:
              "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='fg'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23fg)'/%3E%3C/svg%3E\")",
          }}
        />

        {/* Video: Auto-playing silently on entry, restarts from 0:00 unmuted on click */}
        <video
          ref={videoRef}
          src="/videos/cinematic_website_video.mp4"
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          onTimeUpdate={syncPlaybackState}
          onEnded={handleEnded}
          onClick={watchingWithSound ? togglePlayPause : undefined}
          className={`w-full h-full object-cover transition-all duration-1000 ${
            isEnded ? "opacity-25 brightness-50" : "opacity-100 brightness-100"
          }`}
        />

        {/* Subtle Dark Cinema Letterbox Bars Gliding Cleanly Along Top & Bottom Edges */}
        <div
          ref={topBarRef}
          aria-hidden="true"
          className="pointer-events-none absolute top-0 inset-x-0 h-[5.5vh] bg-[#040506] z-30 origin-top will-change-transform"
        />
        <div
          ref={bottomBarRef}
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 inset-x-0 h-[5.5vh] bg-[#040506] z-30 origin-bottom will-change-transform"
        />

        {/* Center Magnetic Circular Translucent Ivory Lens ("▶ WATCH WITH SOUND") */}
        {!watchingWithSound && (
          <div className="absolute inset-0 z-40 flex items-center justify-center bg-[#040506]/22">
            <button
              ref={magneticBtnRef}
              type="button"
              data-cursor="play"
              onClick={handleWatchWithSound}
              className="group relative flex flex-col items-center justify-center w-36 h-36 sm:w-44 sm:h-44 rounded-full text-center transition-all duration-500 hover:scale-[1.06] focus:outline-none will-change-transform"
              style={{
                background: "rgba(255, 249, 238, 0.1)",
                backdropFilter: "blur(14px)",
                WebkitBackdropFilter: "blur(14px)",
                border: "1px solid rgba(255, 249, 238, 0.36)",
                boxShadow:
                  "0 0 60px rgba(244, 213, 141, 0.16), inset 0 1px 0 rgba(255, 249, 238, 0.32)",
              }}
            >
              <span className="text-[18px] sm:text-[20px] text-[#fff9ee] translate-x-[1.5px] transition-transform duration-300 group-hover:scale-110">
                ▶
              </span>
              <span className="mt-2.5 px-3 font-jetbrains text-[8.5px] sm:text-[9.5px] font-medium tracking-[0.24em] uppercase leading-[1.45] text-[#fff9ee]">
                WATCH WITH
                <br />
                <span className="text-[#f4d58d]">SOUND</span>
              </span>
            </button>
          </div>
        )}

        {/* Exact 22.0s Sky-Tilt Title Sync (`আমার গল্প` · `2020 — Still Flowing`) */}
        {!isEnded && (
          <div
            aria-hidden={!showSkyTitle}
            className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-center px-6 pb-[10vh] text-center"
            style={{
              opacity: showSkyTitle ? 1 : 0,
              filter: showSkyTitle ? "blur(0px)" : "blur(8px)",
              transform: showSkyTitle ? "translateY(0px)" : "translateY(10px)",
              transition:
                "opacity 1.8s cubic-bezier(0.22, 1, 0.36, 1), filter 1.8s cubic-bezier(0.22, 1, 0.36, 1), transform 1.8s cubic-bezier(0.22, 1, 0.36, 1)",
            }}
          >
            <h2
              className="font-bn font-extrabold tracking-[-0.015em] leading-[1.12] text-[#fff9ee]"
              style={{
                fontSize: "clamp(2.8rem, 7vw, 6.4rem)",
                textShadow:
                  "0 8px 40px rgba(10, 8, 6, 0.55), 0 2px 14px rgba(10, 8, 6, 0.4)",
              }}
            >
              আমার গল্প
            </h2>
            <p
              className="mt-3 font-editorial italic font-normal tracking-[0.02em] text-[#f4d58d]"
              style={{
                fontSize: "clamp(1.2rem, 2.4vw, 2.1rem)",
                textShadow: "0 4px 24px rgba(10, 8, 6, 0.65)",
              }}
            >
              2020 — Still Flowing
            </p>
          </div>
        )}

        {/* Ultra-Minimal Auto-Hiding Sound / Replay Controls on Mouse Move */}
        {watchingWithSound && !isEnded && (
          <>
            <div
              onClick={(e) => e.stopPropagation()}
              className={`absolute bottom-[6.8vh] right-6 sm:right-10 z-40 flex items-center gap-6 font-jetbrains text-[10px] sm:text-[10.5px] tracking-[0.24em] uppercase transition-opacity duration-500 ${
                controlsVisible || isPaused
                  ? "opacity-100 pointer-events-auto"
                  : "opacity-0 pointer-events-none"
              }`}
            >
              <button
                type="button"
                onClick={toggleSound}
                className="text-[#fff9ee]/80 hover:text-[#f4d58d] transition-colors py-1"
              >
                Sound:{" "}
                <span className={soundOn ? "text-[#f4d58d]" : "text-[#fff9ee]/50"}>
                  {soundOn ? "ON" : "OFF"}
                </span>
              </button>

              <button
                type="button"
                onClick={togglePlayPause}
                className="text-[#fff9ee]/80 hover:text-[#f4d58d] transition-colors py-1"
              >
                {isPaused ? "Resume" : "Pause"}
              </button>

              <button
                type="button"
                onClick={handleWatchWithSound}
                className="text-[#fff9ee]/65 hover:text-[#f4d58d] transition-colors py-1"
              >
                ↺ Replay
              </button>
            </div>

            {/* Razor-thin 2px Golden Progress Bar along very bottom edge */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute bottom-0 inset-x-0 z-40 h-[2px] bg-[#fff9ee]/10"
            >
              <div
                ref={progressBarRef}
                className="h-full w-full origin-left will-change-transform"
                style={{
                  transform: "scaleX(0)",
                  background:
                    "linear-gradient(90deg, rgba(244, 213, 141, 0.72) 0%, #f4d58d 100%)",
                  boxShadow: "0 0 12px rgba(244, 213, 141, 0.75)",
                }}
              />
            </div>
          </>
        )}

        {/* Post-Film End Credits & Living Future Archive */}
        {isEnded && (
          <div className="absolute inset-0 z-40 flex flex-col items-center justify-center px-6 text-center bg-[#040506]/82 backdrop-blur-[2px]">
            <h2
              className="font-bn font-extrabold tracking-[-0.015em] leading-[1.12] text-[#fff9ee]"
              style={{ fontSize: "clamp(2.5rem, 5.8vw, 5rem)" }}
            >
              আমার গল্প
            </h2>
            <p
              className="mt-2.5 font-editorial italic font-normal text-[#f4d58d]"
              style={{ fontSize: "clamp(1.2rem, 2.2vw, 1.85rem)" }}
            >
              2020 — Still Flowing
            </p>

            {/* Living Future Archive (Data-Driven via src/data/futureChapters.ts) */}
            <div className="mt-10 sm:mt-12 flex flex-col items-center gap-3">
              {FUTURE_CHAPTERS.map((entry) => (
                <div
                  key={entry.id}
                  className="flex items-center gap-2.5 font-jetbrains text-[10px] sm:text-[11px] tracking-[0.26em] uppercase text-[#e4f0ee]/82"
                >
                  <span
                    aria-hidden="true"
                    className="inline-block w-1.5 h-1.5 rounded-full bg-[#f4d58d]"
                  />
                  <span>{entry.label}</span>
                </div>
              ))}
            </div>

            <div className="mt-11 flex flex-wrap items-center justify-center gap-8 sm:gap-12 font-jetbrains text-[10.5px] sm:text-[11px] tracking-[0.24em] uppercase">
              <button
                type="button"
                data-cursor="play"
                onClick={handleWatchWithSound}
                className="text-[#fff9ee]/85 hover:text-[#f4d58d] transition-colors py-1.5"
              >
                ↺ Replay Short Film
              </button>
              <button
                type="button"
                onClick={() => onReplayToTop?.()}
                className="text-[#fff9ee]/70 hover:text-[#5eead4] transition-colors py-1.5"
              >
                ↑ Back to 65,000 Dots
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
