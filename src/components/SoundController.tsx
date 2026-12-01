"use client";

import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
} from "react";
import gsap from "gsap";

export interface SoundControllerHandle {
  /** Called inside FinaleOutroFilm's "WATCH WITH SOUND" click handler to unlock & pre-seek audio to 27s */
  primeForContinuation: () => void;
  /** Called when the 26s cinematic film finishes */
  markFilmEnded: () => void;
  /** Softly pauses continuation music while a video is open inside the Archive Lightbox */
  setLightboxVideoPlaying: (playing: boolean) => void;
}

const CONTINUE_START_SEC = 27.0;
const TARGET_VOLUME = 0.52;

/**
 * Invisible Post-Film 27.0s Seamless Music Continuation (`SoundController.tsx`)
 * - ZERO UI, ZERO buttons, ZERO entry overlay
 * - Unlocks & pre-buffers `/audio/finale-continuation.mp3` at 27.0s when the user clicks "WATCH WITH SOUND"
 * - The exact instant the user scrolls down after the 26s video finishes (or enters #complete-archive / #final-sanctuary),
 *   the track automatically starts right at 27.0s and plays continuously at a balanced volume all the way
 *   to the very bottom of the website.
 * - Cleanly fades out only if the user scrolls back up above FinaleOutroFilm or replays the short film.
 */
const SoundController = forwardRef<SoundControllerHandle>(
  function SoundController(_props, ref) {
    const audioRef = useRef<HTMLAudioElement | null>(null);
    const volProxyRef = useRef({ v: 0 });
    const fadeTweenRef = useRef<gsap.core.Tween | null>(null);

    const filmEndedRef = useRef(false);
    const scrollYAtFilmEndRef = useRef(0);
    const isPlayingContinuationRef = useRef(false);
    const needsFreshStartAt27Ref = useRef(true);
    const lightboxVideoRef = useRef(false);
    const pendingAutoplayUnlockRef = useRef(false);

    const getOrCreateAudio = useCallback(() => {
      if (typeof window === "undefined") return null;
      if (!audioRef.current) {
        const el = new Audio("/audio/finale-continuation.mp3");
        el.preload = "auto";
        el.volume = 0;
        // If visitor stays at the bottom past the full ~4:20 track, continue smoothly from 27.0s
        el.addEventListener("ended", () => {
          if (isPlayingContinuationRef.current && !lightboxVideoRef.current) {
            el.currentTime = CONTINUE_START_SEC;
            void el.play().catch(() => {});
          }
        });
        audioRef.current = el;
      }
      return audioRef.current;
    }, []);

    const rampVolume = useCallback(
      (target: number, durationSec: number, pauseWhenZero: boolean) => {
        const el = audioRef.current;
        if (!el) return;
        fadeTweenRef.current?.kill();

        fadeTweenRef.current = gsap.to(volProxyRef.current, {
          v: target,
          duration: durationSec,
          ease: "power2.out",
          onUpdate: () => {
            if (audioRef.current) {
              audioRef.current.volume = Math.max(
                0,
                Math.min(1, volProxyRef.current.v)
              );
            }
          },
          onComplete: () => {
            if (pauseWhenZero && target <= 0.001 && audioRef.current) {
              audioRef.current.pause();
            }
          },
        });
      },
      []
    );

    const startFrom27 = useCallback(() => {
      const el = getOrCreateAudio();
      if (!el || lightboxVideoRef.current) return;
      if (isPlayingContinuationRef.current && !el.paused) return;

      const doPlay = () => {
        if (needsFreshStartAt27Ref.current) {
          try {
            el.currentTime = CONTINUE_START_SEC;
          } catch {
            // Will retry on loadedmetadata if not ready
          }
          needsFreshStartAt27Ref.current = false;
        }

        el.muted = false;
        el.volume = volProxyRef.current.v;

        const p = el.play();
        if (p) {
          p.then(() => {
            isPlayingContinuationRef.current = true;
            pendingAutoplayUnlockRef.current = false;
            rampVolume(TARGET_VOLUME, 0.3, false);
          }).catch(() => {
            // If user never clicked anything on the page yet, start on very next pointer gesture
            pendingAutoplayUnlockRef.current = true;
          });
        }
      };

      if (el.readyState >= 1) {
        doPlay();
      } else {
        const onMeta = () => {
          el.removeEventListener("loadedmetadata", onMeta);
          if (!lightboxVideoRef.current) {
            doPlay();
          }
        };
        el.addEventListener("loadedmetadata", onMeta);
        el.load();
      }
    }, [getOrCreateAudio, rampVolume]);

    const stopContinuation = useCallback(
      (fadeSec = 0.85) => {
        if (!isPlayingContinuationRef.current) return;
        isPlayingContinuationRef.current = false;
        pendingAutoplayUnlockRef.current = false;
        needsFreshStartAt27Ref.current = true;
        rampVolume(0, fadeSec, true);
      },
      [rampVolume]
    );

    // Called inside FinaleOutroFilm's "WATCH WITH SOUND" click gesture -> unlocks audio & parks at 27.0s
    const primeForContinuation = useCallback(() => {
      const el = getOrCreateAudio();
      if (!el) return;

      fadeTweenRef.current?.kill();
      volProxyRef.current.v = 0;
      filmEndedRef.current = false;
      isPlayingContinuationRef.current = false;
      needsFreshStartAt27Ref.current = true;
      pendingAutoplayUnlockRef.current = false;

      // Unlock playback permission silently within this user click gesture, then park at 27.0s
      el.muted = true;
      el.volume = 0;

      const park = () => {
        el.pause();
        el.muted = false;
        try {
          el.currentTime = CONTINUE_START_SEC;
        } catch {
          // Ignore seek errors before metadata loads
        }
      };

      const p = el.play();
      if (p) {
        p.then(park).catch(park);
      } else {
        park();
      }
    }, [getOrCreateAudio]);

    // Called the exact moment the 26s video finishes (`onEnded`)
    const markFilmEnded = useCallback(() => {
      filmEndedRef.current = true;
      scrollYAtFilmEndRef.current = window.scrollY;
      needsFreshStartAt27Ref.current = true;

      const el = getOrCreateAudio();
      if (el && el.readyState >= 1 && el.paused) {
        try {
          el.currentTime = CONTINUE_START_SEC;
        } catch {
          // Ignore
        }
      }
    }, [getOrCreateAudio]);

    // Softly pause/resume if visitor opens a video inside the 360° Archive Lightbox
    const setLightboxVideoPlaying = useCallback(
      (playing: boolean) => {
        lightboxVideoRef.current = playing;
        const el = audioRef.current;
        if (!el) return;
        if (playing) {
          if (!el.paused) {
            rampVolume(0, 0.3, true);
          }
        } else if (isPlayingContinuationRef.current) {
          needsFreshStartAt27Ref.current = false;
          el.muted = false;
          void el.play().catch(() => {});
          rampVolume(TARGET_VOLUME, 0.35, false);
        }
      },
      [rampVolume]
    );

    useImperativeHandle(
      ref,
      () => ({
        primeForContinuation,
        markFilmEnded,
        setLightboxVideoPlaying,
      }),
      [primeForContinuation, markFilmEnded, setLightboxVideoPlaying]
    );

    // Live scroll & wheel watcher — 100% immune to GSAP pin-spacer timing!
    useEffect(() => {
      const checkScrollTrigger = () => {
        const archiveEl = document.getElementById("complete-archive");
        const finaleEl = document.getElementById("finale-theater");
        const vh = window.innerHeight || 800;

        const inPostFilmSections = archiveEl
          ? archiveEl.getBoundingClientRect().top <= vh * 0.95
          : false;

        // 1. Instant start as soon as user scrolls down after the 26s video finishes
        const scrolledDownAfterFilm =
          filmEndedRef.current && window.scrollY > scrollYAtFilmEndRef.current + 20;

        if ((scrolledDownAfterFilm || inPostFilmSections) && !lightboxVideoRef.current) {
          startFrom27();
          return;
        }

        // 2. If user scrolled back UP above FinaleOutroFilm (into Chapter 12 or Replay to Top), fade out cleanly
        if (isPlayingContinuationRef.current && finaleEl) {
          const finaleRect = finaleEl.getBoundingClientRect();
          if (finaleRect.top > vh * 0.45) {
            filmEndedRef.current = false;
            stopContinuation(0.85);
          }
        }
      };

      // Also catch immediate downward wheel gesture right after the 26s video finishes
      const onWheel = (e: WheelEvent) => {
        if (
          e.deltaY > 0 &&
          filmEndedRef.current &&
          !isPlayingContinuationRef.current &&
          !lightboxVideoRef.current
        ) {
          startFrom27();
        }
      };

      const onPointerDown = () => {
        if (pendingAutoplayUnlockRef.current && !lightboxVideoRef.current) {
          startFrom27();
        }
      };

      window.addEventListener("scroll", checkScrollTrigger, { passive: true });
      window.addEventListener("wheel", onWheel, { passive: true });
      window.addEventListener("pointerdown", onPointerDown, { passive: true });

      return () => {
        window.removeEventListener("scroll", checkScrollTrigger);
        window.removeEventListener("wheel", onWheel);
        window.removeEventListener("pointerdown", onPointerDown);
      };
    }, [startFrom27, stopContinuation]);

    // Cleanup on unmount
    useEffect(() => {
      return () => {
        fadeTweenRef.current?.kill();
        if (audioRef.current) {
          audioRef.current.pause();
          audioRef.current.src = "";
        }
      };
    }, []);

    // Completely invisible — zero extra buttons
    return null;
  }
);

export default SoundController;
