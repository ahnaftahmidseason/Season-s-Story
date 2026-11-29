"use client";

import { useEffect, useRef } from "react";
import type { CursorChapterId } from "@/data/storyChaptersData";

export type CursorHoverMode =
  | "none"
  | "view"
  | "enter"
  | "look-closer"
  | "open"
  | "inspect"
  | "expand"
  | "orbit"
  | "unseal"
  | "play-frame"
  | "play"
  | "cinema-quiet"
  | "drag"
  | "replay-snap"
  | "next"
  | "prev"
  | "action";

interface DynamicCursorProps {
  activeSection: CursorChapterId;
  hoverModeRef: React.MutableRefObject<CursorHoverMode>;
}

interface TrailPt {
  x: number;
  y: number;
}

interface SignalRipple {
  x: number;
  y: number;
  r: number;
  maxR: number;
  alpha: number;
  rgb: string;
  grow: number;
  decay: number;
}

const HERO_TRAIL_POINTS = 12;

/**
 * Extensible Awwwards-grade spring-physics per-chapter custom cursor (`cursor: none` on desktop):
 * - hero: 4px sage-white core dot + 28px velocity-stretching orbital ring + 12-point fading ribbon trail
 * - chapter-01: Warm ivory-amber cinema lens reticle (#f2e5c6) -> thin "VIEW" ring on hover
 * - chapter-02: Electric-cyan signal cursor (#7be3ff) + pulsing WiFi-arc SVG + expanding ripples -> frosted pill "ENTER" on panel hover
 * - chapter-03: Crisp dark-ink (#1a1d24) architectural ring + dot (high contrast on #f4f0e8 wall) -> "LOOK CLOSER" / "OPEN" on frames
 */
export default function DynamicCursor({
  activeSection,
  hoverModeRef,
}: DynamicCursorProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const shellRef = useRef<HTMLDivElement | null>(null);
  const sectionRef = useRef<CursorChapterId>(activeSection);

  useEffect(() => {
    sectionRef.current = activeSection;
    shellRef.current?.setAttribute("data-section", activeSection);
  }, [activeSection]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const shell = shellRef.current;
    if (!canvas || !shell) return;

    const ctx = canvas.getContext("2d");
    let width = window.innerWidth;
    let height = Math.max(1, window.innerHeight);
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = Math.max(1, window.innerHeight);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
    };
    resize();

    let targetX = -200;
    let targetY = -200;
    let coreX = -200;
    let coreY = -200;
    let ringX = -200;
    let ringY = -200;
    let prevRingX = -200;
    let prevRingY = -200;
    let visible = false;
    let initialized = false;
    let alpha = 0;
    let domHoverMode: CursorHoverMode = "none";
    let lastModeAttr: CursorHoverMode = "none";
    let lastHidden = true;
    let snapTargetEl: HTMLElement | null = null;

    const trail: TrailPt[] = [];
    const ripples: SignalRipple[] = [];
    let rippleCooldown = 0;

    const onPointerMove = (e: PointerEvent) => {
      targetX = e.clientX;
      targetY = e.clientY;
      visible = true;

      if (!initialized) {
        coreX = targetX;
        coreY = targetY;
        ringX = targetX;
        ringY = targetY;
        prevRingX = targetX;
        prevRingY = targetY;
        for (let i = 0; i < HERO_TRAIL_POINTS; i++) {
          trail.push({ x: targetX, y: targetY });
        }
        initialized = true;
      }

      const el = e.target as HTMLElement | null;
      const snapEl = el?.closest("[data-cursor-snap]") as HTMLElement | null;
      snapTargetEl = snapEl;
      const cursorAttr = el
        ?.closest("[data-cursor]")
        ?.getAttribute("data-cursor");
      if (
        cursorAttr === "view" ||
        cursorAttr === "enter" ||
        cursorAttr === "look-closer" ||
        cursorAttr === "open" ||
        cursorAttr === "inspect" ||
        cursorAttr === "expand" ||
        cursorAttr === "orbit" ||
        cursorAttr === "unseal" ||
        cursorAttr === "play-frame" ||
        cursorAttr === "play" ||
        cursorAttr === "cinema-quiet" ||
        cursorAttr === "drag" ||
        cursorAttr === "replay-snap" ||
        cursorAttr === "next" ||
        cursorAttr === "prev" ||
        cursorAttr === "action"
      ) {
        domHoverMode = cursorAttr;
      } else if (el?.closest("button, a, [role='button']")) {
        domHoverMode = "action";
      } else {
        domHoverMode = "none";
      }
    };

    const onPointerLeave = () => {
      visible = false;
      domHoverMode = "none";
      snapTargetEl = null;
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("mouseleave", onPointerLeave, { passive: true });
    window.addEventListener("blur", onPointerLeave);
    window.addEventListener("resize", resize);

    let rafId = 0;

    const tick = () => {
      rafId = requestAnimationFrame(tick);

      alpha += ((visible ? 1 : 0) - alpha) * 0.16;

      if (ctx) {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, width, height);
      }

      if (!initialized || alpha < 0.005) {
        if (!lastHidden) {
          lastHidden = true;
          shell.style.opacity = "0";
        }
        return;
      }

      coreX += (targetX - coreX) * 0.48;
      coreY += (targetY - coreY) * 0.48;

      prevRingX = ringX;
      prevRingY = ringY;
      if (snapTargetEl && snapTargetEl.isConnected) {
        const rect = snapTargetEl.getBoundingClientRect();
        const snapCx = rect.left + rect.width * 0.5;
        const snapCy = rect.top + rect.height * 0.5;
        ringX += (snapCx - ringX) * 0.24;
        ringY += (snapCy - ringY) * 0.24;
      } else {
        ringX += (targetX - ringX) * 0.15;
        ringY += (targetY - ringY) * 0.15;
      }

      const vx = ringX - prevRingX;
      const vy = ringY - prevRingY;
      const speed = Math.hypot(vx, vy);
      const angle = Math.atan2(vy, vx);
      const section = sectionRef.current;

      const externalMode = hoverModeRef.current;
      const effectiveMode: CursorHoverMode =
        externalMode !== "none" ? externalMode : domHoverMode;

      trail.unshift({ x: coreX, y: coreY });
      if (trail.length > HERO_TRAIL_POINTS) trail.pop();

      if (ctx) {
        // HERO: 4px sage-white core dot + 28px velocity-stretching orbital ring + 12-point ribbon trail
        if (section === "hero") {
          if (trail.length >= 3) {
            ctx.save();
            ctx.lineCap = "round";
            ctx.lineJoin = "round";
            for (let i = 1; i < trail.length - 1; i++) {
              const t = 1 - i / (trail.length - 1);
              const p0 = trail[i - 1];
              const p1 = trail[i];
              const p2 = trail[i + 1];
              ctx.beginPath();
              ctx.moveTo((p0.x + p1.x) * 0.5, (p0.y + p1.y) * 0.5);
              ctx.quadraticCurveTo(
                p1.x,
                p1.y,
                (p1.x + p2.x) * 0.5,
                (p1.y + p2.y) * 0.5
              );
              ctx.strokeStyle = `rgba(243, 247, 235, ${(t * t * 0.34 * alpha).toFixed(3)})`;
              ctx.lineWidth = Math.max(0.5, t * 1.9);
              ctx.stroke();
            }
            ctx.restore();
          }

          const stretch = Math.min(0.42, speed * 0.019);
          ctx.save();
          ctx.translate(ringX, ringY);
          ctx.rotate(angle);
          ctx.scale(1 + stretch, 1 / (1 + stretch * 0.68));
          ctx.beginPath();
          ctx.arc(0, 0, 14, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(232, 238, 224, ${(0.48 * alpha).toFixed(3)})`;
          ctx.lineWidth = 1;
          ctx.stroke();
          ctx.restore();

          ctx.save();
          ctx.fillStyle = `rgba(243, 247, 235, ${alpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(coreX, coreY, 2, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        // CHAPTER 03: Crisp deep-navy (#232946) precision core dot leading the architectural ring
        if (section === "chapter-03" && effectiveMode === "none") {
          ctx.save();
          ctx.fillStyle = `rgba(35, 41, 70, ${(0.95 * alpha).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(coreX, coreY, 2.3, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        // CHAPTER 05: Razor-thin dark #111214 ink-droplet outline (18px) scaling subtly with mouse speed
        if (section === "chapter-05") {
          const speedScale = 1 + Math.min(0.55, speed * 0.028);
          const stretch = Math.min(0.28, speed * 0.014);
          ctx.save();
          ctx.translate(ringX, ringY);
          ctx.rotate(angle);
          ctx.scale(speedScale * (1 + stretch), speedScale / (1 + stretch * 0.55));
          ctx.beginPath();
          ctx.arc(0, 0, 9, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(17, 18, 20, ${(0.88 * alpha).toFixed(3)})`;
          ctx.lineWidth = 1.25 / speedScale;
          ctx.stroke();
          ctx.restore();

          ctx.save();
          ctx.fillStyle = `rgba(17, 18, 20, ${(0.9 * alpha).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(coreX, coreY, 1.6, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        // CHAPTER 08: Precision Golden Expedition Compass — needle dynamically points toward 3D Astrolabe center!
        if (section === "chapter-08" && effectiveMode === "none") {
          const toCenterAngle = Math.atan2(height * 0.5 - ringY, width * 0.5 - ringX);
          ctx.save();
          ctx.translate(ringX, ringY);

          // Outer thin antique-gold compass ring
          ctx.beginPath();
          ctx.arc(0, 0, 17, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(232, 190, 107, ${(0.68 * alpha).toFixed(3)})`;
          ctx.lineWidth = 1;
          ctx.stroke();

          // 4 subtle cardinal tick marks
          ctx.strokeStyle = `rgba(232, 190, 107, ${(0.45 * alpha).toFixed(3)})`;
          ctx.beginPath();
          ctx.moveTo(0, -17); ctx.lineTo(0, -13.5);
          ctx.moveTo(0, 17); ctx.lineTo(0, 13.5);
          ctx.moveTo(-17, 0); ctx.lineTo(-13.5, 0);
          ctx.moveTo(17, 0); ctx.lineTo(13.5, 0);
          ctx.stroke();

          // Rotating razor-sharp golden compass needle pointing straight at Astrolabe center
          ctx.rotate(toCenterAngle);
          // Forward bright amber-gold needle tip
          ctx.beginPath();
          ctx.moveTo(11.5, 0);
          ctx.lineTo(-2.2, -2.6);
          ctx.lineTo(0, 0);
          ctx.lineTo(-2.2, 2.6);
          ctx.closePath();
          ctx.fillStyle = `rgba(255, 198, 105, ${(0.95 * alpha).toFixed(3)})`;
          ctx.fill();

          // Rear counterweight tail
          ctx.beginPath();
          ctx.moveTo(-9.5, 0);
          ctx.lineTo(-2, -1.6);
          ctx.lineTo(-2, 1.6);
          ctx.closePath();
          ctx.fillStyle = `rgba(232, 190, 107, ${(0.42 * alpha).toFixed(3)})`;
          ctx.fill();

          // Center pivot dot
          ctx.beginPath();
          ctx.arc(0, 0, 1.5, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(255, 244, 204, ${(0.95 * alpha).toFixed(3)})`;
          ctx.fill();

          ctx.restore();
        }

        // CHAPTER 02 & CHAPTER 12: Expanding canvas ripple rings
        if (rippleCooldown > 0) rippleCooldown--;
        if (section === "chapter-02" && speed > 5.5 && rippleCooldown <= 0) {
          if (ripples.length > 14) ripples.shift();
          ripples.push({
            x: ringX,
            y: ringY,
            r: 14,
            maxR: 48 + Math.min(28, speed * 1.35),
            alpha: 0.44,
            rgb: "123, 227, 255",
            grow: 1.15,
            decay: 0.93,
          });
          rippleCooldown = 6;
        } else if (
          section === "chapter-12" &&
          effectiveMode === "none" &&
          speed > 2.2 &&
          rippleCooldown <= 0
        ) {
          if (ripples.length > 12) ripples.shift();
          ripples.push({
            x: ringX,
            y: ringY,
            r: 16,
            maxR: 54 + Math.min(22, speed * 1.1),
            alpha: 0.34,
            rgb: "94, 234, 212",
            grow: 0.62,
            decay: 0.962,
          });
          rippleCooldown = 14;
        }

        for (let i = ripples.length - 1; i >= 0; i--) {
          const rp = ripples[i];
          rp.r += rp.grow;
          rp.alpha *= rp.decay;
          if (rp.r >= rp.maxR || rp.alpha < 0.012) {
            ripples.splice(i, 1);
            continue;
          }
          ctx.save();
          ctx.beginPath();
          ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(${rp.rgb}, ${(rp.alpha * alpha).toFixed(3)})`;
          ctx.lineWidth = 1;
          ctx.stroke();
          ctx.restore();
        }
      }

      if (effectiveMode !== lastModeAttr) {
        lastModeAttr = effectiveMode;
        shell.setAttribute("data-mode", effectiveMode);
      }

      lastHidden = false;
      shell.style.opacity = alpha.toFixed(3);

      // CHAPTER 11: Ultra-subtle dead-signal micro-jitter when moved quickly
      let jitterX = 0;
      let jitterY = 0;
      if (section === "chapter-11" && effectiveMode === "none" && speed > 4.2) {
        const amp = Math.min(2.6, (speed - 4.2) * 0.14);
        jitterX = (Math.random() - 0.5) * 2 * amp;
        jitterY = (Math.random() - 0.5) * 2 * amp;
      }

      shell.style.transform = `translate3d(${(ringX + jitterX).toFixed(1)}px, ${(ringY + jitterY).toFixed(1)}px, 0)`;
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("mouseleave", onPointerLeave);
      window.removeEventListener("blur", onPointerLeave);
      window.removeEventListener("resize", resize);
    };
  }, [hoverModeRef]);

  return (
    <>
      <canvas ref={canvasRef} className="dyn-cursor-canvas" aria-hidden="true" />
      <div
        ref={shellRef}
        className="dyn-cursor-shell"
        data-section={activeSection}
        data-mode="none"
        aria-hidden="true"
      >
        <div className="dyn-cursor-ring">
          {/* Chapter 01: Warm Ivory-Amber Cinema Lens Crosshair Ticks */}
          <span className="dyn-cur-svg dyn-cur-ch01">
            <svg
              width="28"
              height="28"
              viewBox="0 0 28 28"
              fill="none"
              stroke="currentColor"
              strokeWidth="1"
            >
              <path d="M14 2V6M14 22V26M2 14H6M22 14H26" strokeOpacity="0.85" />
              <circle cx="14" cy="14" r="1.6" fill="currentColor" stroke="none" />
            </svg>
          </span>

          {/* Chapter 02: Electric-Cyan Pulsing WiFi-Arc Micro-Icon */}
          <span className="dyn-cur-svg dyn-cur-ch02">
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
            >
              <path d="M5 12.6a11 11 0 0 1 14 0" strokeOpacity="0.65" />
              <path d="M8.5 16.1a6 6 0 0 1 7 0" />
              <circle cx="12" cy="19.4" r="1.4" fill="currentColor" stroke="none" />
            </svg>
          </span>

          {/* Chapter 03: Architectural Deep-Navy (#232946) Subtle Axis Ticks */}
          <span className="dyn-cur-svg dyn-cur-ch03">
            <svg
              width="32"
              height="32"
              viewBox="0 0 32 32"
              fill="none"
              stroke="currentColor"
              strokeWidth="1"
            >
              <path d="M16 1.5V4.5M16 27.5V30.5M1.5 16H4.5M27.5 16H30.5" strokeOpacity="0.45" />
            </svg>
          </span>

          {/* Chapter 04: Ivory Reticle with Crimson Accent Ticks (#e63946) */}
          <span className="dyn-cur-svg dyn-cur-ch04">
            <svg
              width="30"
              height="30"
              viewBox="0 0 30 30"
              fill="none"
              strokeWidth="1.2"
            >
              <path
                d="M15 2V6.5M15 23.5V28M2 15H6.5M23.5 15H28"
                stroke="#e63946"
                strokeOpacity="0.92"
              />
              <circle cx="15" cy="15" r="1.8" fill="#f4efe8" />
            </svg>
          </span>

          {/* Chapter 05 Phase 2 Exhibition: Crisp Ivory Reticle (#f2f0ea) */}
          <span className="dyn-cur-svg dyn-cur-ch05ex">
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
            >
              <circle cx="12" cy="12" r="2" fill="#f2f0ea" />
            </svg>
          </span>

          {/* Chapter 06: Emerald-Teal Rotating Diamond Compass Reticle (#2ee6a6) */}
          <span className="dyn-cur-svg dyn-cur-ch06">
            <svg
              width="30"
              height="30"
              viewBox="0 0 30 30"
              fill="none"
            >
              <g className="dyn-cur-ch06-spin">
                <rect
                  x="7"
                  y="7"
                  width="16"
                  height="16"
                  transform="rotate(45 15 15)"
                  stroke="#2ee6a6"
                  strokeWidth="1"
                  strokeOpacity="0.88"
                />
                <path
                  d="M15 1.5V4.2M15 25.8V28.5M1.5 15H4.2M25.8 15H28.5"
                  stroke="#2ee6a6"
                  strokeWidth="1"
                  strokeOpacity="0.65"
                />
              </g>
              <circle cx="15" cy="15" r="2" fill="#2ee6a6" />
            </svg>
          </span>

          {/* Chapter 07: Electric-Cyan 4-Point Neural Spark (✦) */}
          <span className="dyn-cur-svg dyn-cur-ch07">
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="#38e8ff"
            >
              <path d="M12 1L14.6 9.4L23 12L14.6 14.6L12 23L9.4 14.6L1 12L9.4 9.4L12 1Z" />
            </svg>
          </span>

          {/* Chapter 09: 16:9 Cinema Viewfinder Bracket ([ ]) in Ivory #f3efe6 */}
          <span className="dyn-cur-svg dyn-cur-ch09">
            <svg
              width="38"
              height="24"
              viewBox="0 0 38 24"
              fill="none"
            >
              <path
                d="M9 1H1V8M1 16V23H9M29 1H37V8M37 16V23H29"
                stroke="#f3efe6"
                strokeWidth="1.2"
                strokeOpacity="0.88"
              />
              <circle cx="19" cy="12" r="1.5" fill="#e6b95c" />
            </svg>
          </span>

          {/* Chapter 10: Anodized Silver-Gold Horizontal Momentum Ring (‹ ›) */}
          <span className="dyn-cur-svg dyn-cur-ch10">
            <svg
              width="34"
              height="18"
              viewBox="0 0 34 18"
              fill="none"
            >
              <path
                d="M9.5 5.5L6 9L9.5 12.5"
                stroke="#e4e8f0"
                strokeWidth="1.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M24.5 5.5L28 9L24.5 12.5"
                stroke="#e4e8f0"
                strokeWidth="1.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle cx="17" cy="9" r="1.6" fill="#f4c95d" />
            </svg>
          </span>

          {/* Chapter 11: Crimson Fractured Crosshair (#ff3b47, thin broken + SVG) */}
          <span className="dyn-cur-svg dyn-cur-ch11">
            <svg
              width="32"
              height="32"
              viewBox="0 0 32 32"
              fill="none"
            >
              {/* Fractured vertical arms with subtle offset */}
              <path
                d="M15.4 3V11.2M16.6 20.8V29"
                stroke="#ff3b47"
                strokeWidth="1.15"
                strokeLinecap="square"
              />
              {/* Fractured horizontal arms with subtle offset */}
              <path
                d="M3 16.5H11.2M20.8 15.5H29"
                stroke="#ff3b47"
                strokeWidth="1.15"
                strokeLinecap="square"
              />
              {/* Faint broken outer micro-ticks */}
              <path
                d="M12.5 12.5L13.8 13.8M18.2 18.2L19.5 19.5"
                stroke="#ff3b47"
                strokeOpacity="0.45"
                strokeWidth="1"
              />
              <circle cx="16" cy="16" r="1.2" fill="#ff3b47" fillOpacity="0.85" />
            </svg>
          </span>

          {/* Chapter 12 & Outro: Bioluminescent Teal-Gold Water Droplet Core */}
          <span className="dyn-cur-svg dyn-cur-ch12">
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
            >
              <circle
                cx="12"
                cy="12"
                r="7.5"
                stroke="#5eead4"
                strokeWidth="0.8"
                strokeOpacity="0.42"
              />
              <circle cx="12" cy="12" r="2.1" fill="#f4d58d" />
            </svg>
          </span>

          {/* Complete Archive Gallery: Crisp Ivory Gallery Lens Ring */}
          <span className="dyn-cur-svg dyn-cur-archive">
            <svg
              width="28"
              height="28"
              viewBox="0 0 28 28"
              fill="none"
            >
              <path
                d="M14 2.5V5.5M14 22.5V25.5M2.5 14H5.5M22.5 14H25.5"
                stroke="#f3f1eb"
                strokeWidth="1"
                strokeOpacity="0.6"
              />
              <circle cx="14" cy="14" r="1.6" fill="#f4d58d" />
            </svg>
          </span>

          {/* Final Sanctuary: Warm Ivory-Gold Minimal Core */}
          <span className="dyn-cur-svg dyn-cur-sanctuary">
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
              <circle cx="10" cy="10" r="2" fill="#ffe082" />
            </svg>
          </span>

          {/* Minimal Hover Pill Labels */}
          <span className="dyn-cur-label dyn-cur-label-view">VIEW</span>
          <span className="dyn-cur-label dyn-cur-label-enter">ENTER</span>
          <span className="dyn-cur-label dyn-cur-label-look">LOOK CLOSER</span>
          <span className="dyn-cur-label dyn-cur-label-open">OPEN</span>
          <span className="dyn-cur-label dyn-cur-label-inspect">INSPECT</span>
          <span className="dyn-cur-label dyn-cur-label-expand">EXPAND</span>
          <span className="dyn-cur-label dyn-cur-label-orbit">ORBIT</span>
          <span className="dyn-cur-label dyn-cur-label-unseal">UNSEAL</span>
          <span className="dyn-cur-label dyn-cur-label-play">PLAY FRAME</span>
          <span className="dyn-cur-label dyn-cur-label-play-film">PLAY</span>
          <span className="dyn-cur-label dyn-cur-label-drag">DRAG</span>
          <span className="dyn-cur-label dyn-cur-label-next">NEXT →</span>
          <span className="dyn-cur-label dyn-cur-label-prev">← PREV</span>
        </div>
      </div>
    </>
  );
}
