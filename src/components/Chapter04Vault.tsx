"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { CHAPTER_04_TAPES, type Chapter04Tape } from "@/data/storyChaptersData";

interface Chapter04VaultProps {
  visible: boolean;
  onOpenStateChange: (isOpen: boolean) => void;
}

interface ArchivalSpine {
  id: string;
  label: string;
  code: string;
  color: string;
  accent?: string;
}

const LEFT_SPINES: ArchivalSpine[] = [
  { id: "sp-l0", label: "ARCHIVE", code: "A0", color: "#171416" },
  { id: "sp-l1", label: "2021", code: "Y1", color: "#21181a" },
  { id: "sp-l2", label: "REC-01", code: "R1", color: "#1b1f25" },
  { id: "sp-l3", label: "ZAHID", code: "Z2", color: "#291418" },
  { id: "sp-l4", label: "MITHAI", code: "M3", color: "#34141a", accent: "#e63946" },
  { id: "sp-l5", label: "ZEE-TV", code: "T4", color: "#1f1b1d" },
];

const RIGHT_SPINES: ArchivalSpine[] = [
  { id: "sp-r0", label: "WARN-01", code: "W1", color: "#321519", accent: "#e63946" },
  { id: "sp-r1", label: "WARN-02", code: "W2", color: "#41141b", accent: "#ff5a5f" },
  { id: "sp-r2", label: "POLICY", code: "P3", color: "#1c1e23" },
  { id: "sp-r3", label: "STRIKE-03", code: "S3", color: "#4f1119", accent: "#ff5252" },
  { id: "sp-r4", label: "2022", code: "Y2", color: "#221a1c" },
  { id: "sp-r5", label: "VAULT", code: "V9", color: "#171416" },
];

type FanSlot =
  | { kind: "spine"; spine: ArchivalSpine }
  | { kind: "hero"; tape: Chapter04Tape; heroIdx: number };

const FAN_SLOTS: FanSlot[] = [
  ...LEFT_SPINES.map((spine): FanSlot => ({ kind: "spine", spine })),
  ...CHAPTER_04_TAPES.map(
    (tape, heroIdx): FanSlot => ({ kind: "hero", tape, heroIdx })
  ),
  ...RIGHT_SPINES.map((spine): FanSlot => ({ kind: "spine", spine })),
];

const HERO_SLOT_START = LEFT_SPINES.length; // index 6

export default function Chapter04Vault({
  visible,
  onOpenStateChange,
}: Chapter04VaultProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isOpen, setIsOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const fanItemRefs = useRef<(HTMLDivElement | null)[]>([]);
  const activeMetaRef = useRef<HTMLDivElement | null>(null);
  const timelineRef = useRef<HTMLDivElement | null>(null);
  const splitPanelRef = useRef<HTMLDivElement | null>(null);
  const splitCoverTiltRef = useRef<HTMLDivElement | null>(null);
  const dragStartXRef = useRef<number | null>(null);
  const wheelLockRef = useRef(0);
  const isAnimatingRef = useRef(false);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 1024);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  const stepIndex = useCallback(
    (dir: -1 | 1) => {
      if (isAnimatingRef.current) return;
      setActiveIndex((prev) => {
        const next = Math.max(0, Math.min(CHAPTER_04_TAPES.length - 1, prev + dir));
        return next;
      });
    },
    []
  );

  // Position all 16 3D fan items smoothly whenever activeIndex changes (while closed)
  const layoutFan = useCallback(
    (centerHeroIdx: number, immediate = false) => {
      const activeSlot = HERO_SLOT_START + centerHeroIdx;
      const dur = immediate ? 0 : 0.72;
      const ease = "power3.out";

      FAN_SLOTS.forEach((slot, slotIdx) => {
        const el = fanItemRefs.current[slotIdx];
        if (!el) return;

        const offset = slotIdx - activeSlot;
        const abs = Math.abs(offset);
        const sign = Math.sign(offset);

        if (offset === 0) {
          gsap.to(el, {
            x: 0,
            y: 0,
            z: isMobile ? 24 : 52,
            rotateY: 0,
            rotateX: 0,
            scale: 1,
            opacity: 1,
            zIndex: 40,
            duration: dur,
            ease,
            overwrite: "auto",
          });
        } else {
          const baseGap = isMobile ? 126 : 182;
          const stepGap = isMobile ? 42 : 58;
          const x =
            sign * (baseGap + (abs - 1) * stepGap - Math.pow(abs - 1, 1.3) * 3.2);
          const z = -42 - (abs - 1) * (isMobile ? 36 : 46);
          const rotateY = -sign * Math.min(82, 74 + (abs - 1) * 1.2);
          const scale = Math.max(0.54, 0.94 - (abs - 1) * 0.056);
          const maxVisible = isMobile ? 4 : 7;

          gsap.to(el, {
            x,
            y: 0,
            z,
            rotateY,
            rotateX: 0,
            scale,
            opacity: abs > maxVisible ? 0 : 1,
            zIndex: 35 - abs,
            duration: dur,
            ease,
            overwrite: "auto",
          });
        }
      });
    },
    [isMobile]
  );

  useEffect(() => {
    if (!isOpen) {
      layoutFan(activeIndex, false);
    }
  }, [activeIndex, isOpen, layoutFan]);

  // Initial immediate placement on mount
  useEffect(() => {
    layoutFan(0, true);
  }, [layoutFan]);

  // Click-to-Open 0.85s GSAP power4.inOut Split-Screen Reveal
  const openActiveTape = useCallback(() => {
    if (isOpen || isAnimatingRef.current) return;
    isAnimatingRef.current = true;
    setIsOpen(true);
    onOpenStateChange(true);

    const activeSlot = HERO_SLOT_START + activeIndex;
    const tl = gsap.timeline({
      onComplete: () => {
        isAnimatingRef.current = false;
      },
    });

    // 1. Fan all side spines outward & fade out
    FAN_SLOTS.forEach((_, slotIdx) => {
      if (slotIdx === activeSlot) return;
      const el = fanItemRefs.current[slotIdx];
      if (!el) return;
      const sign = slotIdx < activeSlot ? -1 : 1;
      const curX = Number(gsap.getProperty(el, "x")) || 0;
      tl.to(
        el,
        {
          x: curX + sign * 130,
          opacity: 0,
          scale: 0.82,
          duration: 0.85,
          ease: "power4.inOut",
        },
        0
      );
    });

    // 2. Fade out fan title & bottom timeline
    if (activeMetaRef.current) {
      tl.to(
        activeMetaRef.current,
        { opacity: 0, y: 18, duration: 0.45, ease: "power3.inOut" },
        0
      );
    }
    if (timelineRef.current) {
      tl.to(
        timelineRef.current,
        { opacity: 0, y: 16, duration: 0.45, ease: "power3.inOut" },
        0
      );
    }

    // 3. Glide the clicked center cover smoothly to the right half (or upper center on mobile)
    const activeEl = fanItemRefs.current[activeSlot];
    if (activeEl) {
      const targetX = isMobile ? 0 : Math.min(340, window.innerWidth * 0.22);
      const targetY = isMobile ? -155 : -10;
      const targetScale = isMobile ? 0.84 : 1.14;
      tl.to(
        activeEl,
        {
          x: targetX,
          y: targetY,
          z: 80,
          rotateY: isMobile ? 0 : -6,
          scale: targetScale,
          duration: 0.85,
          ease: "power4.inOut",
        },
        0
      );
    }

    // 4. Left-half masked text reveal directly on dark #0e0b0c canvas
    if (splitPanelRef.current) {
      const revealEls = splitPanelRef.current.querySelectorAll(".ch4-mask-reveal");
      tl.fromTo(
        revealEls,
        { yPercent: 105, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: 0.72,
          stagger: 0.08,
          ease: "power3.out",
        },
        0.32
      );
    }
  }, [activeIndex, isMobile, isOpen, onOpenStateChange]);

  // Reverse choreography: smoothly fold the cover back into the center of the 3D archival fan
  const closeTape = useCallback(() => {
    if (!isOpen || isAnimatingRef.current) return;
    isAnimatingRef.current = true;

    const tl = gsap.timeline({
      onComplete: () => {
        setIsOpen(false);
        onOpenStateChange(false);
        isAnimatingRef.current = false;
      },
    });

    if (splitPanelRef.current) {
      const revealEls = splitPanelRef.current.querySelectorAll(".ch4-mask-reveal");
      tl.to(
        revealEls,
        {
          yPercent: 40,
          opacity: 0,
          duration: 0.34,
          ease: "power2.in",
        },
        0
      );
    }

    const activeSlot = HERO_SLOT_START + activeIndex;
    FAN_SLOTS.forEach((_, slotIdx) => {
      const el = fanItemRefs.current[slotIdx];
      if (!el) return;
      const offset = slotIdx - activeSlot;
      const abs = Math.abs(offset);
      const sign = Math.sign(offset);

      if (offset === 0) {
        tl.to(
          el,
          {
            x: 0,
            y: 0,
            z: isMobile ? 24 : 52,
            rotateY: 0,
            rotateX: 0,
            scale: 1,
            opacity: 1,
            duration: 0.85,
            ease: "power4.inOut",
          },
          0.08
        );
      } else {
        const baseGap = isMobile ? 126 : 182;
        const stepGap = isMobile ? 42 : 58;
        const x =
          sign * (baseGap + (abs - 1) * stepGap - Math.pow(abs - 1, 1.3) * 3.2);
        const z = -42 - (abs - 1) * (isMobile ? 36 : 46);
        const rotateY = -sign * Math.min(82, 74 + (abs - 1) * 1.2);
        const scale = Math.max(0.54, 0.94 - (abs - 1) * 0.056);
        const maxVisible = isMobile ? 4 : 7;

        tl.to(
          el,
          {
            x,
            y: 0,
            z,
            rotateY,
            scale,
            opacity: abs > maxVisible ? 0 : 1,
            duration: 0.85,
            ease: "power4.inOut",
          },
          0.12
        );
      }
    });

    if (activeMetaRef.current) {
      tl.to(
        activeMetaRef.current,
        { opacity: 1, y: 0, duration: 0.55, ease: "power3.out" },
        0.38
      );
    }
    if (timelineRef.current) {
      tl.to(
        timelineRef.current,
        { opacity: 1, y: 0, duration: 0.55, ease: "power3.out" },
        0.38
      );
    }
  }, [activeIndex, isMobile, isOpen, onOpenStateChange]);

  // Switch directly to next tape while in split-screen view
  const handleNextTapeInSplit = useCallback(() => {
    if (!isOpen || isAnimatingRef.current) return;
    const prevSlot = HERO_SLOT_START + activeIndex;
    const nextIdx = (activeIndex + 1) % CHAPTER_04_TAPES.length;
    const nextSlot = HERO_SLOT_START + nextIdx;

    const prevEl = fanItemRefs.current[prevSlot];
    const nextEl = fanItemRefs.current[nextSlot];
    const targetX = isMobile ? 0 : Math.min(340, window.innerWidth * 0.22);
    const targetY = isMobile ? -155 : -10;
    const targetScale = isMobile ? 0.84 : 1.14;

    isAnimatingRef.current = true;
    const tl = gsap.timeline({
      onComplete: () => {
        isAnimatingRef.current = false;
      },
    });

    if (prevEl) {
      tl.to(
        prevEl,
        {
          x: targetX + 90,
          opacity: 0,
          rotateY: -28,
          duration: 0.42,
          ease: "power3.in",
        },
        0
      );
    }

    tl.call(() => setActiveIndex(nextIdx), undefined, 0.22);

    if (nextEl) {
      tl.fromTo(
        nextEl,
        {
          x: targetX - 70,
          y: targetY,
          z: 60,
          rotateY: 18,
          scale: targetScale * 0.94,
          opacity: 0,
          zIndex: 42,
        },
        {
          x: targetX,
          y: targetY,
          z: 80,
          rotateY: isMobile ? 0 : -6,
          scale: targetScale,
          opacity: 1,
          duration: 0.62,
          ease: "power4.out",
        },
        0.24
      );
    }

    if (splitPanelRef.current) {
      const revealEls = splitPanelRef.current.querySelectorAll(".ch4-mask-reveal");
      tl.fromTo(
        revealEls,
        { yPercent: 80, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: 0.58,
          stagger: 0.06,
          ease: "power3.out",
        },
        0.26
      );
    }
  }, [activeIndex, isMobile, isOpen]);

  // Subtle 3D tilt on the open cover when moving mouse
  const handleStageMouseMove = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (!isOpen || isMobile || isAnimatingRef.current) return;
      const activeEl = fanItemRefs.current[HERO_SLOT_START + activeIndex];
      if (!activeEl) return;
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = (e.clientY / window.innerHeight) * 2 - 1;
      gsap.to(activeEl, {
        rotateY: -6 + nx * 8,
        rotateX: -ny * 6,
        duration: 0.45,
        ease: "power2.out",
        overwrite: "auto",
      });
    },
    [activeIndex, isMobile, isOpen]
  );

  // Keyboard navigation + horizontal wheel + pointer drag while in Chapter 04
  useEffect(() => {
    if (!visible) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) {
        closeTape();
      } else if (e.key === "ArrowRight") {
        if (isOpen) handleNextTapeInSplit();
        else stepIndex(1);
      } else if (e.key === "ArrowLeft") {
        if (!isOpen) stepIndex(-1);
      }
    };

    const onWheel = (e: WheelEvent) => {
      if (isOpen) return;
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY) * 0.7 && Math.abs(e.deltaX) > 18) {
        const now = performance.now();
        if (now - wheelLockRef.current > 360) {
          wheelLockRef.current = now;
          stepIndex(e.deltaX > 0 ? 1 : -1);
        }
      }
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("wheel", onWheel, { passive: true });
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("wheel", onWheel);
    };
  }, [closeTape, handleNextTapeInSplit, isOpen, stepIndex, visible]);

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isOpen) return;
    dragStartXRef.current = e.clientX;
  };

  const onPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isOpen || dragStartXRef.current === null) return;
    const dx = e.clientX - dragStartXRef.current;
    dragStartXRef.current = null;
    if (Math.abs(dx) > 48) {
      stepIndex(dx < 0 ? 1 : -1);
    }
  };

  const activeTape = CHAPTER_04_TAPES[activeIndex] ?? CHAPTER_04_TAPES[0];
  const dotPercent =
    CHAPTER_04_TAPES.length > 1
      ? (activeIndex / (CHAPTER_04_TAPES.length - 1)) * 100
      : 0;

  return (
    <div
      ref={stageRef}
      onMouseMove={handleStageMouseMove}
      onPointerDown={onPointerDown}
      onPointerUp={onPointerUp}
      className="relative w-full h-full overflow-hidden select-none"
      style={{
        background:
          "radial-gradient(ellipse 68% 62% at 50% 48%, #1c0e11 0%, #120c0e 44%, #0e0b0c 100%)",
      }}
    >
      {/* Monumental Vertical Bangla Typography flanking Left & Right Edges */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed left-2 sm:left-5 md:left-8 top-1/2 -translate-y-1/2 z-0 font-bn font-extrabold text-[#f4efe8] transition-opacity duration-700"
        style={{
          writingMode: "vertical-rl",
          fontSize: "clamp(5.8rem, 12.5vw, 13rem)",
          lineHeight: 0.9,
          opacity: isOpen ? 0.025 : 0.07,
        }}
      >
        প্রথম
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none fixed right-2 sm:right-5 md:right-8 top-1/2 -translate-y-1/2 z-0 font-bn font-extrabold text-[#f4efe8] transition-opacity duration-700"
        style={{
          writingMode: "vertical-rl",
          fontSize: "clamp(5.8rem, 12.5vw, 13rem)",
          lineHeight: 0.9,
          opacity: isOpen ? 0.025 : 0.07,
        }}
      >
        চ্যানেল
      </div>

      {/* Top-Left Minimal Thin-Outline CLOSE Button (Visible in Split-Screen Detail View) */}
      <button
        type="button"
        onClick={closeTape}
        aria-label="Close archival tape view"
        className={`fixed top-7 sm:top-9 left-6 sm:left-10 md:left-12 z-40 px-4 py-2 border border-[#f4efe8]/28 text-[10.5px] font-mono tracking-[0.22em] uppercase text-[#f4efe8]/85 hover:border-[#e63946] hover:text-white transition-all duration-500 ${
          isOpen
            ? "opacity-100 translate-y-0 pointer-events-auto"
            : "opacity-0 -translate-y-2 pointer-events-none"
        }`}
      >
        ← CLOSE
      </button>

      {/* 3D Perspective Archival Case Fan Stage */}
      <div
        className="relative w-full h-full flex items-center justify-center"
        style={{
          perspective: "1600px",
          perspectiveOrigin: "50% 48%",
        }}
      >
        {/* Grounded Soft Floor Shadow Beneath the 3D Fan */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute left-1/2 -translate-x-1/2 transition-opacity duration-700 ${
            isOpen ? "opacity-25" : "opacity-90"
          }`}
          style={{
            top: isMobile ? "calc(50% + 148px)" : "calc(50% + 186px)",
            width: "min(1080px, 92vw)",
            height: "74px",
            background:
              "radial-gradient(ellipse at center, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.45) 45%, rgba(0,0,0,0) 75%)",
            filter: "blur(8px)",
          }}
        />

        {/* 16 Symmetrical 3D Collector Cases & Archival Spines */}
        <div
          ref={splitCoverTiltRef}
          className="relative flex items-center justify-center -translate-y-6 sm:-translate-y-7"
          style={{
            transformStyle: "preserve-3d",
            width: isMobile ? "214px" : "276px",
            height: isMobile ? "312px" : "404px",
          }}
        >
          {FAN_SLOTS.map((slot, slotIdx) => {
            if (slot.kind === "spine") {
              const sp = slot.spine;
              return (
                <div
                  key={sp.id}
                  ref={(el) => {
                    fanItemRefs.current[slotIdx] = el;
                  }}
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 flex items-center justify-center"
                  style={{ transformStyle: "preserve-3d" }}
                >
                  {/* 3D Matte Archival Spine Block */}
                  <div
                    className="relative w-full h-full rounded-[4px] border border-white/[0.06]"
                    style={{
                      transformStyle: "preserve-3d",
                      background: `linear-gradient(180deg, ${sp.color} 0%, #100d0e 100%)`,
                      boxShadow: "0 26px 48px rgba(0,0,0,0.68)",
                    }}
                  >
                    {/* Left & Right 3D Spine Faces */}
                    {(["left", "right"] as const).map((side) => (
                      <div
                        key={side}
                        className="absolute top-0 h-full flex flex-col items-center justify-between py-5 border-y border-white/[0.08]"
                        style={{
                          width: "56px",
                          left: side === "left" ? "-28px" : undefined,
                          right: side === "right" ? "-28px" : undefined,
                          transform:
                            side === "left"
                              ? "rotateY(-90deg)"
                              : "rotateY(90deg)",
                          background: `linear-gradient(90deg, rgba(255,255,255,0.06) 0%, ${sp.color} 22%, #0d0a0b 100%)`,
                        }}
                      >
                        <span
                          className="text-[9px] font-mono tracking-[0.2em] uppercase"
                          style={{ color: sp.accent ?? "rgba(244,239,232,0.42)" }}
                        >
                          {sp.code}
                        </span>
                        <span
                          className="text-[11px] font-mono font-medium tracking-[0.26em] uppercase text-[#f4efe8]/55"
                          style={{ writingMode: "vertical-rl" }}
                        >
                          {sp.label}
                        </span>
                        <span className="w-4 h-[1px] bg-white/15" />
                      </div>
                    ))}
                  </div>
                </div>
              );
            }

            // Interactive 3D Hero Collector Comic Case
            const { tape, heroIdx } = slot;
            const isActiveCenter = activeIndex === heroIdx;
            const isPortrait = tape.aspect < 1;

            return (
              <div
                key={tape.id}
                ref={(el) => {
                  fanItemRefs.current[slotIdx] = el;
                }}
                data-cursor={isActiveCenter && !isOpen ? "open" : undefined}
                onClick={() => {
                  if (isOpen) return;
                  if (isActiveCenter) {
                    openActiveTape();
                  } else {
                    setActiveIndex(heroIdx);
                  }
                }}
                className="absolute inset-0"
                style={{
                  transformStyle: "preserve-3d",
                  pointerEvents: isOpen && !isActiveCenter ? "none" : "auto",
                }}
              >
                {/* 3D Front Cover Face (translateZ +28px) */}
                <div
                  className="absolute inset-0 rounded-[5px] overflow-hidden flex flex-col justify-between"
                  style={{
                    transform: "translateZ(28px)",
                    backfaceVisibility: "hidden",
                    background: tape.isCrimson
                      ? "linear-gradient(165deg, #211013 0%, #12090b 65%, #0c0708 100%)"
                      : "linear-gradient(165deg, #1b1819 0%, #110e0f 65%, #0b090a 100%)",
                    border: tape.isCrimson
                      ? "1px solid rgba(230, 57, 70, 0.34)"
                      : "1px solid rgba(244, 239, 232, 0.16)",
                    boxShadow:
                      "0 30px 64px rgba(0, 0, 0, 0.78), inset 0 1px 0 rgba(255, 255, 255, 0.16)",
                  }}
                >
                  {isPortrait ? (
                    /* Portrait 9:16 Comic Artwork (ch04-3) fills the collector sleeve edge-to-edge */
                    <div className="relative w-full h-full">
                      <img
                        src={tape.src}
                        alt={tape.title}
                        className="w-full h-full object-cover block"
                        draggable={false}
                      />
                      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/45 via-transparent to-black/65" />
                      <div className="pointer-events-none absolute top-3 inset-x-3.5 flex items-center justify-between text-[9px] font-mono tracking-[0.2em] uppercase text-[#f4efe8]/80">
                        <span>CH 04 · TAPE {tape.num}</span>
                        <span className="text-[#ff5a5f]">REC ●</span>
                      </div>
                      <div className="pointer-events-none absolute bottom-3 inset-x-3.5 flex items-center justify-between text-[9px] font-mono tracking-[0.18em] uppercase text-[#f4efe8]/75">
                        <span>{tape.metaLine}</span>
                        <span>VHS</span>
                      </div>
                    </div>
                  ) : (
                    /* Landscape 16:9 / 4:3 Collector Slipcase framing the full uncropped comic art */
                    <>
                      <div className="px-4 pt-3.5 pb-2 flex items-center justify-between text-[9px] font-mono tracking-[0.22em] uppercase text-[#f4efe8]/55">
                        <span>CH 04 · TAPE {tape.num}</span>
                        <span
                          className={
                            tape.isCrimson ? "text-[#ff5252]" : "text-[#e63946]/80"
                          }
                        >
                          {tape.isCrimson ? "REMOVED" : "ARCHIVE"}
                        </span>
                      </div>

                      <div className="px-3 flex-1 flex items-center justify-center">
                        <div className="w-full overflow-hidden rounded-[2px] border border-white/10 shadow-[0_12px_28px_rgba(0,0,0,0.65)]">
                          <img
                            src={tape.src}
                            alt={tape.title}
                            className="w-full h-auto object-contain block"
                            draggable={false}
                          />
                        </div>
                      </div>

                      <div className="px-4 pt-2 pb-4 flex flex-col gap-1">
                        <div
                          className={`font-serif-editorial text-xl leading-tight ${
                            tape.isCrimson ? "text-[#ff5a5f]" : "text-[#f4efe8]"
                          }`}
                        >
                          {tape.title}
                        </div>
                        <div className="flex items-center justify-between text-[8.5px] font-mono tracking-[0.2em] uppercase text-[#f4efe8]/45">
                          <span>{tape.metaLine}</span>
                          <span>VHS</span>
                        </div>
                      </div>
                    </>
                  )}

                  {/* Subtle Matte Specular Rim Sheen */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0"
                    style={{
                      background:
                        "linear-gradient(125deg, rgba(255,255,255,0.09) 0%, rgba(255,255,255,0) 36%, rgba(0,0,0,0.28) 100%)",
                    }}
                  />
                </div>

                {/* 3D Left & Right Collector Spines (visible when rotated ±74deg in the fan!) */}
                {(["left", "right"] as const).map((side) => (
                  <div
                    key={side}
                    className="absolute top-0 h-full flex flex-col items-center justify-between py-5 border-y border-white/12"
                    style={{
                      width: "56px",
                      left: side === "left" ? "-28px" : undefined,
                      right: side === "right" ? "-28px" : undefined,
                      transform:
                        side === "left" ? "rotateY(-90deg)" : "rotateY(90deg)",
                      background: `linear-gradient(90deg, rgba(255,255,255,0.09) 0%, ${tape.spineColor} 20%, #0b0809 100%)`,
                    }}
                  >
                    <span
                      className={`text-[9.5px] font-mono tracking-[0.2em] ${
                        tape.isCrimson ? "text-[#ff5a5f]" : "text-[#f4efe8]/65"
                      }`}
                    >
                      {tape.num}
                    </span>
                    <span
                      className={`text-[12px] font-mono font-semibold tracking-[0.26em] uppercase ${
                        tape.isCrimson ? "text-[#ff6b70]" : "text-[#f4efe8]/88"
                      }`}
                      style={{ writingMode: "vertical-rl" }}
                    >
                      {tape.spineTitle}
                    </span>
                    <span className="text-[8px] font-mono tracking-[0.18em] text-[#f4efe8]/45">
                      VHS
                    </span>
                  </div>
                ))}
              </div>
            );
          })}
        </div>

        {/* Clean Active Title Directly Centered Beneath the 3D Fan */}
        <div
          ref={activeMetaRef}
          className="fixed left-1/2 -translate-x-1/2 bottom-20 sm:bottom-24 z-30 flex flex-col items-center text-center"
        >
          <div className="flex items-center gap-6 sm:gap-9">
            <button
              type="button"
              onClick={() => stepIndex(-1)}
              disabled={activeIndex === 0}
              aria-label="Previous archival tape"
              className="text-base sm:text-lg text-[#f4efe8]/60 hover:text-white disabled:opacity-20 transition-opacity px-2 py-1"
            >
              ←
            </button>

            <h2
              className={`font-serif-editorial text-3xl sm:text-5xl tracking-[-0.01em] transition-colors duration-500 whitespace-nowrap ${
                activeTape.isCrimson ? "text-[#ff5a5f]" : "text-[#f4efe8]"
              }`}
            >
              {activeTape.title}
            </h2>

            <button
              type="button"
              onClick={() => stepIndex(1)}
              disabled={activeIndex === CHAPTER_04_TAPES.length - 1}
              aria-label="Next archival tape"
              className="text-base sm:text-lg text-[#f4efe8]/60 hover:text-white disabled:opacity-20 transition-opacity px-2 py-1"
            >
              →
            </button>
          </div>

          <div className="mt-2 text-[10px] sm:text-[11px] font-mono tracking-[0.28em] uppercase text-[#f4efe8]/52">
            {activeTape.metaLine}
          </div>
        </div>

        {/* Left-Half Masked Editorial Story Reveal (Directly on #0e0b0c Canvas — NO Box, NO Border) */}
        <div
          ref={splitPanelRef}
          className={`fixed z-30 left-6 sm:left-12 md:left-16 lg:left-[8vw] bottom-8 lg:bottom-auto lg:top-1/2 lg:-translate-y-1/2 right-6 lg:right-auto lg:w-[min(500px,42vw)] text-left ${
            isOpen ? "pointer-events-auto" : "pointer-events-none opacity-0"
          }`}
        >
          <div className="overflow-hidden mb-3.5">
            <div className="ch4-mask-reveal text-[10.5px] font-mono tracking-[0.28em] uppercase text-[#e63946]">
              {activeTape.counter}
            </div>
          </div>

          <div className="overflow-hidden">
            <h2
              className={`ch4-mask-reveal font-serif-editorial leading-[1.02] tracking-[-0.015em] ${
                activeTape.isCrimson ? "text-[#ff5252]" : "text-[#f4efe8]"
              }`}
              style={{ fontSize: "clamp(2.4rem, 4.5vw, 4.2rem)" }}
            >
              {activeTape.title}
            </h2>
          </div>

          <div className="overflow-hidden mt-5 sm:mt-6">
            <p className="ch4-mask-reveal font-bn text-[16.5px] sm:text-[17px] leading-[1.95] text-[#cfc8c2] max-w-[44ch]">
              {activeTape.fullStory}
            </p>
          </div>

          <div className="overflow-hidden mt-8">
            <div className="ch4-mask-reveal flex items-center gap-8">
              <button
                type="button"
                onClick={handleNextTapeInSplit}
                className="text-[11px] font-mono tracking-[0.24em] uppercase text-[#f4efe8]/80 hover:text-[#ff5a5f] transition-colors"
              >
                NEXT TAPE →
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Minimal Bottom Timeline Scrubber (1px rule + 4 clickable markers + glowing crimson dot) */}
      <div
        ref={timelineRef}
        className="fixed bottom-6 sm:bottom-8 inset-x-6 sm:inset-x-12 md:inset-x-16 z-30"
      >
        <div className="relative w-full max-w-5xl mx-auto pt-3">
          {/* Razor-thin 1px horizontal timeline rule */}
          <div className="relative w-full h-[1px] bg-[#f4efe8]/[0.18]">
            {/* Glowing Crimson Active Dot */}
            <div
              className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-2.5 h-2.5 rounded-full bg-[#e63946] transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
              style={{
                left: `${dotPercent}%`,
                boxShadow: "0 0 14px rgba(230, 57, 70, 0.9)",
              }}
            />
          </div>

          {/* 4 Clickable Chapter Markers */}
          <div className="mt-2.5 flex items-center justify-between">
            {CHAPTER_04_TAPES.map((tape, idx) => {
              const active = activeIndex === idx;
              return (
                <button
                  key={`tl-${tape.id}`}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  className={`text-[10px] font-mono tracking-[0.22em] uppercase transition-colors ${
                    active
                      ? "text-[#f4efe8]"
                      : "text-[#f4efe8]/38 hover:text-[#f4efe8]/75"
                  }`}
                >
                  {tape.timelineLabel}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
