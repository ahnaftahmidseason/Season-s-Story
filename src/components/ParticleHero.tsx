"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import * as THREE from "three";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { buildParticleDataset } from "@/lib/particleSamplers";
import {
  CHAPTER_01_PANELS,
  CHAPTER_02_PANELS,
  CHAPTER_03_PANELS,
  CHAPTER_03_ROTUNDA_EXHIBITS,
  type CursorChapterId,
} from "@/data/storyChaptersData";
import DynamicCursor, {
  type CursorHoverMode,
} from "@/components/DynamicCursor";
import AtelierChaptersCanvas, {
  type ChaptersRuntimeState,
} from "@/components/AtelierChaptersCanvas";
import Chapter04Vault from "@/components/Chapter04Vault";
import Chapter05InkReveal from "@/components/Chapter05InkReveal";
import Chapter05Exhibition from "@/components/Chapter05Exhibition";
import Chapter06SecondBeginning from "@/components/Chapter06SecondBeginning";
import Chapter07DiscoveringAI from "@/components/Chapter07DiscoveringAI";
import Ch07ToCh08Transition from "@/components/Ch07ToCh08Transition";
import Chapter08UntoldExpedition from "@/components/Chapter08UntoldExpedition";
import Chapter09BuildingAlone from "@/components/Chapter09BuildingAlone";
import Ch09ToCh10Portal from "@/components/Ch09ToCh10Portal";
import Chapter10AiSpoiler from "@/components/Chapter10AiSpoiler";
import Ch10ToCh11Crash from "@/components/Ch10ToCh11Crash";
import Chapter11Disappeared from "@/components/Chapter11Disappeared";
import Ch11ToCh12Dawn from "@/components/Ch11ToCh12Dawn";
import Chapter12Finale from "@/components/Chapter12Finale";
import CompleteArchiveGallery from "@/components/CompleteArchiveGallery";
import FinalSanctuary from "@/components/FinalSanctuary";
import SoundController, {
  type SoundControllerHandle,
} from "@/components/SoundController";

gsap.registerPlugin(ScrollTrigger);

const HERO_VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uAssemble;
  uniform float uMorph;
  uniform float uScroll;
  uniform float uTextElapsed;
  uniform float uPixelRatio;
  uniform vec3 uMouse;
  uniform float uMouseActive;

  attribute vec3 aPosRing;
  attribute vec3 aPosPortrait;
  attribute vec3 aPosText;
  attribute vec2 aLum;
  attribute vec3 aRandom;

  varying float vLum;
  varying float vAlpha;
  varying float vDof;
  varying float vCursorGlow;
  varying float vShimmer;

  const float PI = 3.14159265359;

  mat2 rot2D(float a) {
    float s = sin(a);
    float c = cos(a);
    return mat2(c, -s, s, c);
  }

  float easeOutCubic(float t) {
    float inv = 1.0 - t;
    return 1.0 - inv * inv * inv;
  }

  float easeInOutCubic(float t) {
    return t < 0.5
      ? 4.0 * t * t * t
      : 1.0 - pow(-2.0 * t + 2.0, 3.0) * 0.5;
  }

  vec3 curlField(vec3 p) {
    float x = sin(p.y * 1.7 + p.z * 1.3) - cos(p.z * 1.9 - p.x * 1.1);
    float y = sin(p.z * 1.6 + p.x * 1.4) - cos(p.x * 1.8 - p.y * 1.2);
    float z = sin(p.x * 1.5 + p.y * 1.7) - cos(p.y * 1.6 - p.z * 1.3);
    return vec3(x, y, z) * 0.5;
  }

  void main() {
    float phase = aRandom.x;
    float sizeSeed = aRandom.y;
    float swirlSeed = aRandom.z;

    vec3 ringPos = aPosRing;
    float ringSpin = uTime * 1.45 + swirlSeed * 0.55;
    ringPos.xy = rot2D(ringSpin) * ringPos.xy;
    ringPos.z += sin(uTime * 1.8 + phase * 6.28318) * 0.08;

    float assembleWindow = clamp((uAssemble - phase * 0.16) / 0.84, 0.0, 1.0);
    float assembleT = easeOutCubic(assembleWindow);

    vec3 stage1Pos = mix(ringPos, aPosPortrait, assembleT);
    float assembleArc = sin(assembleT * PI);
    stage1Pos.xy = rot2D(assembleArc * (0.48 + swirlSeed * 0.25)) * stage1Pos.xy;
    stage1Pos.z += assembleArc * swirlSeed * 0.35;

    float morphWindow = clamp((uMorph - phase * 0.14) / 0.86, 0.0, 1.0);
    float morphT = easeInOutCubic(morphWindow);

    vec3 pos = mix(stage1Pos, aPosText, morphT);

    float vortexPeak = sin(morphT * PI);
    float vortexPower = vortexPeak * vortexPeak;
    float radialDist = length(pos.xy);
    float vortexTwist = vortexPeak * (1.05 + swirlSeed * 0.55) / (0.65 + radialDist * 0.28);

    pos.xy = rot2D(vortexTwist) * pos.xy;
    pos.xz = rot2D(vortexPeak * swirlSeed * 0.45) * pos.xz;

    vec3 curl = curlField(pos * 1.15 + vec3(uTime * 0.45, -uTime * 0.35, phase * 4.2));
    pos += curl * (0.58 * vortexPower + 0.18 * vortexPeak);
    pos.z += vortexPeak * sin(phase * 12.56637 + uTime * 2.4) * 0.38;

    float driftAmp = 0.0075 * assembleT;
    pos.x += sin(uTime * 0.9 + phase * 6.28318 + pos.y * 1.4) * driftAmp;
    pos.y += cos(uTime * 0.8 + phase * 6.28318 + pos.x * 1.4) * driftAmp;

    float scrollEase = uScroll * uScroll;
    if (uScroll > 0.0001) {
      vec2 radialDir = length(pos.xy) > 0.001
        ? normalize(pos.xy)
        : vec2(cos(phase * 6.28318), sin(phase * 6.28318));
      pos.xy += radialDir * (scrollEase * (2.1 + phase * 2.4));
      pos.xy += vec2(cos(phase * 18.0), sin(phase * 18.0)) * (uScroll * 0.58 * abs(swirlSeed));
      pos.z += uScroll * 6.4 + phase * uScroll * 2.5;
    }

    vec2 toParticle = pos.xy - uMouse.xy;
    float cursorDist = length(toParticle);
    float interactRadius = 0.46;
    float proximity = smoothstep(interactRadius, 0.0, cursorDist) * uMouseActive * (1.0 - uScroll);
    vCursorGlow = proximity;

    if (proximity > 0.0001) {
      vec2 dir = cursorDist > 0.0001
        ? toParticle / cursorDist
        : vec2(cos(phase * 6.28318), sin(phase * 6.28318));
      float wave = sin(cursorDist * 11.0 - uTime * 4.5) * 0.35 + 0.65;
      float push = proximity * proximity * 0.085 * wave;
      pos.xy += dir * push;
      pos.z += proximity * 0.075 * wave;
    }

    float focalZ = mix(0.22, 0.08, morphT);
    float behindFocal = max(0.0, focalZ - pos.z);
    float inFrontOfFocal = max(0.0, pos.z - (focalZ + 0.45)) * 0.35;
    float dof = clamp((behindFocal + inFrontOfFocal) * 1.45 + uScroll * 0.65, 0.0, 1.0);
    vDof = dof;

    float textReady = smoothstep(0.92, 1.0, morphT) * (1.0 - smoothstep(0.0, 0.25, uScroll));
    float cycle = mod(uTextElapsed, 5.0);
    float sweepCenter = mix(-4.8, 4.8, clamp(cycle / 1.35, 0.0, 1.0));
    float sweepActive = step(cycle, 1.35);
    float diagCoord = pos.x * 0.85 + pos.y * 0.55;
    float shimmerBand = exp(-pow((diagCoord - sweepCenter) * 1.65, 2.0));
    vShimmer = textReady * sweepActive * shimmerBand;

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    float baseSize = mix(1.2, 2.2, sizeSeed);
    float bokehExpand = 1.0 + dof * 0.48 + vShimmer * 0.14 + proximity * 0.12 + uScroll * 0.85;
    float perspectiveFactor = clamp(7.2 / max(1.2, -mvPosition.z), 0.78, 1.65);
    gl_PointSize = baseSize * bokehExpand * perspectiveFactor * uPixelRatio;

    float scrollFade = 1.0 - smoothstep(0.08, 0.82, uScroll);
    vLum = mix(aLum.x, aLum.y, morphT);
    vAlpha = mix(0.75, 1.0, assembleT) * (1.0 - vortexPeak * 0.10) * scrollFade;
  }
`;

const HERO_FRAGMENT_SHADER = /* glsl */ `
  varying float vLum;
  varying float vAlpha;
  varying float vDof;
  varying float vCursorGlow;
  varying float vShimmer;

  void main() {
    if (vAlpha < 0.005) discard;
    float dist = length(gl_PointCoord - 0.5);

    float innerEdge = mix(0.20, 0.04, vDof);
    float circle = smoothstep(0.5, innerEdge, dist);
    if (circle < 0.01) discard;

    vec3 sageLow = vec3(0.8039, 0.8510, 0.7216);
    vec3 sageHigh = vec3(0.9020, 0.9333, 0.8510);
    vec3 glowTint = vec3(0.9529, 0.9686, 0.9216);

    vec3 color = mix(sageLow, sageHigh, clamp(vLum, 0.0, 1.0));
    float lumBrightness = mix(0.64, 1.04, clamp(vLum, 0.0, 1.0));
    color *= lumBrightness;

    color *= (1.0 + vCursorGlow * 0.30 + vShimmer * 0.28);
    color = mix(color, glowTint, clamp(vCursorGlow * 0.26 + vShimmer * 0.32, 0.0, 0.6));

    float dofAlpha = mix(1.0, 0.5, vDof);
    float baseAlpha = mix(0.54, 0.95, clamp(vLum, 0.0, 1.0));
    float alpha = clamp(
      circle * vAlpha * baseAlpha * dofAlpha * (1.0 + vCursorGlow * 0.20 + vShimmer * 0.18),
      0.0,
      1.0
    );

    gl_FragColor = vec4(color, alpha);
  }
`;

const ASSEMBLE_DURATION = 1.4;
const HOLD_DURATION = 2.8;
const MORPH_DURATION = 1.8;
const REWIND_DURATION = 0.95;
const CH1_PANEL_SCROLL_TARGETS = [0.60, 0.78, 0.96];

// Mapping Chapter 03's 3 Hero Scenes (0, 1, 2) to their 360° Rotunda slot indices
const CH3_HERO_TO_SLOT = [11, 0, 1];
const CH3_SLOT_ANGLE = (Math.PI * 2) / CHAPTER_03_ROTUNDA_EXHIBITS.length;

function smoothstep(e0: number, e1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - e0) / (e1 - e0)));
  return t * t * (3 - 2 * t);
}

export default function ParticleHero() {
  const [activeSection, setActiveSection] = useState<CursorChapterId>("hero");
  const [ch1OtsVisible, setCh1OtsVisible] = useState(false);
  const [ch1ActiveIndex, setCh1ActiveIndex] = useState(0);

  // Chapter 02 State
  const [ch2HighlightIndex, setCh2HighlightIndex] = useState(0);
  const [ch2ZoomedIndex, setCh2ZoomedIndex] = useState<number | null>(null);

  // Chapter 03 Zestwell 360° Sunlit Rotunda State
  const [ch3ZoomedSlot, setCh3ZoomedSlot] = useState<number | null>(null);
  const [ch3CenteredHovered, setCh3CenteredHovered] = useState(false);
  const [ch3StorySlot, setCh3StorySlot] = useState<number | null>(null);
  const [ch3ViewMode, setCh3ViewMode] = useState<"gallery" | "list">("gallery");

  const rootRef = useRef<HTMLDivElement | null>(null);
  const heroWebglRef = useRef<HTMLDivElement | null>(null);
  const heroZoneRef = useRef<HTMLElement | null>(null);
  const soundControllerRef = useRef<SoundControllerHandle | null>(null);
  const ch1RunwayRef = useRef<HTMLDivElement | null>(null);
  const ch2RunwayRef = useRef<HTMLDivElement | null>(null);
  const ch3RunwayRef = useRef<HTMLDivElement | null>(null);
  const ch4RunwayRef = useRef<HTMLDivElement | null>(null);
  const ch5RunwayRef = useRef<HTMLDivElement | null>(null);
  const ch5ExTransitionRef = useRef<HTMLDivElement | null>(null);
  const atelierStageRef = useRef<HTMLDivElement | null>(null);
  const ch4StageRef = useRef<HTMLDivElement | null>(null);
  const ch5StageRef = useRef<HTMLDivElement | null>(null);
  const ch5DarkBgRef = useRef<HTMLDivElement | null>(null);
  const globalVignetteRef = useRef<HTMLDivElement | null>(null);
  const vignettePulseRef = useRef<HTMLDivElement | null>(null);

  const lenisRef = useRef<Lenis | null>(null);
  const cursorHoverRef = useRef<CursorHoverMode>("none");
  const activeSectionRef = useRef<CursorChapterId>("hero");
  const ch3ViewModeRef = useRef<"gallery" | "list">("gallery");

  const chaptersStateRef = useRef<ChaptersRuntimeState>({
    stageReveal: 0,
    ch1Progress: 0,
    ch1ActiveIndex: 0,
    ch1ToCh2: 0,
    ch2ScrollProgress: 0,
    ch2DragOffset: 0,
    ch2ZoomedIndex: null,
    ch2ToCh3: 0,
    ch3ScrollProgress: 0,
    ch3DragOffset: 0,
    ch3ZoomedIndex: null,
    ch3StoryOpenIndex: null,
    ch3ToCh4: 0,
    scrollVelocity: 0,
    mouseX: 0,
    mouseY: 0,
  });

  const triggerVignetteBreath = useCallback(() => {
    const el = vignettePulseRef.current;
    if (!el) return;
    gsap.killTweensOf(el);
    gsap.fromTo(
      el,
      { opacity: 0 },
      {
        opacity: 0.45,
        duration: 0.32,
        ease: "power2.out",
        onComplete: () => {
          gsap.to(el, { opacity: 0, duration: 0.72, ease: "power2.inOut" });
        },
      }
    );
  }, []);

  /* ---------- CHAPTER 01 ACTIONS (UNTOUCHED) ---------- */
  const scrollToCh1Panel = useCallback((idx: number) => {
    const clamped = Math.max(0, Math.min(CHAPTER_01_PANELS.length - 1, idx));
    const runway = ch1RunwayRef.current;
    if (!runway) return;
    const targetY =
      runway.offsetTop +
      Math.max(1, runway.offsetHeight - window.innerHeight) *
        CH1_PANEL_SCROLL_TARGETS[clamped];
    lenisRef.current?.start();
    lenisRef.current?.scrollTo(targetY, { duration: 1.45 });
  }, []);

  const handleCh1Next = useCallback(() => {
    if (ch1ActiveIndex < CHAPTER_01_PANELS.length - 1) {
      scrollToCh1Panel(ch1ActiveIndex + 1);
    } else if (ch2RunwayRef.current) {
      lenisRef.current?.scrollTo(ch2RunwayRef.current, { duration: 1.5 });
    }
  }, [ch1ActiveIndex, scrollToCh1Panel]);

  /* ---------- CHAPTER 02 ACTIONS (UNTOUCHED) ---------- */
  const flyToCh2Panel = useCallback((idx: number) => {
    const clamped = Math.max(0, Math.min(CHAPTER_02_PANELS.length - 1, idx));
    chaptersStateRef.current.ch2ZoomedIndex = clamped;
    setCh2ZoomedIndex(clamped);
    setCh2HighlightIndex(clamped);
    cursorHoverRef.current = "none";
    lenisRef.current?.stop();
  }, []);

  const stepBackCh2 = useCallback(() => {
    chaptersStateRef.current.ch2ZoomedIndex = null;
    setCh2ZoomedIndex(null);
    cursorHoverRef.current = "none";
    lenisRef.current?.start();
  }, []);

  const nextCh2Scene = useCallback(() => {
    const cur = chaptersStateRef.current.ch2ZoomedIndex;
    if (cur === null) return;
    flyToCh2Panel((cur + 1) % CHAPTER_02_PANELS.length);
  }, [flyToCh2Panel]);

  /* ---------- CHAPTER 03 ACTIONS (ZESTWELL TWO-STEP ROTUNDA + DETAIL PAGE) ---------- */
  const handleCh3FrameClick = useCallback((slotIdx: number) => {
    const count = CHAPTER_03_ROTUNDA_EXHIBITS.length;
    const norm = ((slotIdx % count) + count) % count;
    const curZoomed = chaptersStateRef.current.ch3ZoomedIndex;

    if (curZoomed === norm) {
      // 2nd Click on Centered Painting -> Open #fbf9f3 2-column detail page
      chaptersStateRef.current.ch3StoryOpenIndex = norm;
      setCh3StorySlot(norm);
      setCh3CenteredHovered(false);
      cursorHoverRef.current = "none";
      lenisRef.current?.stop();
    } else {
      // 1st Click -> Smoothly spin rotunda & dolly straight in front of painting
      chaptersStateRef.current.ch3ZoomedIndex = norm;
      setCh3ZoomedSlot(norm);
      setCh3CenteredHovered(true);
      cursorHoverRef.current = "open";
      lenisRef.current?.stop();
    }
  }, []);

  const openCh3DetailDirectly = useCallback((slotIdx: number) => {
    const count = CHAPTER_03_ROTUNDA_EXHIBITS.length;
    const norm = ((slotIdx % count) + count) % count;
    chaptersStateRef.current.ch3ZoomedIndex = norm;
    chaptersStateRef.current.ch3StoryOpenIndex = norm;
    setCh3ZoomedSlot(norm);
    setCh3StorySlot(norm);
    setCh3CenteredHovered(false);
    cursorHoverRef.current = "none";
    lenisRef.current?.stop();
  }, []);

  const stepBackCh3 = useCallback(() => {
    if (chaptersStateRef.current.ch3StoryOpenIndex !== null) {
      chaptersStateRef.current.ch3StoryOpenIndex = null;
      setCh3StorySlot(null);
      if (ch3ViewModeRef.current === "list") {
        chaptersStateRef.current.ch3ZoomedIndex = null;
        setCh3ZoomedSlot(null);
      }
    } else if (chaptersStateRef.current.ch3ZoomedIndex !== null) {
      chaptersStateRef.current.ch3ZoomedIndex = null;
      setCh3ZoomedSlot(null);
      setCh3CenteredHovered(false);
      cursorHoverRef.current = "none";
      if (ch3ViewModeRef.current === "gallery") {
        lenisRef.current?.start();
      }
    } else if (ch3ViewModeRef.current === "list") {
      ch3ViewModeRef.current = "gallery";
      setCh3ViewMode("gallery");
      lenisRef.current?.start();
    }
  }, []);

  const backToCh3Gallery = useCallback(() => {
    chaptersStateRef.current.ch3StoryOpenIndex = null;
    chaptersStateRef.current.ch3ZoomedIndex = null;
    setCh3StorySlot(null);
    setCh3ZoomedSlot(null);
    setCh3CenteredHovered(false);
    cursorHoverRef.current = "none";
    if (ch3ViewModeRef.current === "gallery") {
      lenisRef.current?.start();
    }
  }, []);

  const toggleCh3ViewMode = useCallback((mode: "gallery" | "list") => {
    ch3ViewModeRef.current = mode;
    setCh3ViewMode(mode);
    chaptersStateRef.current.ch3StoryOpenIndex = null;
    setCh3StorySlot(null);
    setCh3CenteredHovered(false);
    cursorHoverRef.current = "none";
    if (mode === "list") {
      chaptersStateRef.current.ch3ZoomedIndex = null;
      setCh3ZoomedSlot(null);
      lenisRef.current?.stop();
    } else {
      lenisRef.current?.start();
    }
  }, []);

  const nextCh3Scene = useCallback(() => {
    const cur = chaptersStateRef.current.ch3StoryOpenIndex;
    if (cur === null) return;
    // Cycle cleanly through Chapter 03's 3 Hero Scenes if on one of them, else next rotunda slot
    const heroIdx = CH3_HERO_TO_SLOT.indexOf(cur);
    const nextSlot =
      heroIdx !== -1
        ? CH3_HERO_TO_SLOT[(heroIdx + 1) % CH3_HERO_TO_SLOT.length]
        : (cur + 1) % CHAPTER_03_ROTUNDA_EXHIBITS.length;
    chaptersStateRef.current.ch3ZoomedIndex = nextSlot;
    chaptersStateRef.current.ch3StoryOpenIndex = nextSlot;
    setCh3ZoomedSlot(nextSlot);
    setCh3StorySlot(nextSlot);
  }, []);

  const stepCh3RotundaArrow = useCallback((dir: -1 | 1) => {
    const count = CHAPTER_03_ROTUNDA_EXHIBITS.length;
    const cur = chaptersStateRef.current.ch3ZoomedIndex;
    if (cur !== null) {
      const next = ((cur + dir) % count + count) % count;
      chaptersStateRef.current.ch3ZoomedIndex = next;
      setCh3ZoomedSlot(next);
      setCh3CenteredHovered(false);
      return;
    }
    // Infinite 360° spin by one exhibit (30deg) in the natural arrow direction
    chaptersStateRef.current.ch3DragOffset += dir * CH3_SLOT_ANGLE;
  }, []);

  const handleCh4OpenChange = useCallback((open: boolean) => {
    cursorHoverRef.current = "none";
    if (open) {
      lenisRef.current?.stop();
    } else {
      lenisRef.current?.start();
    }
  }, []);

  const handleCh5FloodChange = useCallback((flooded: boolean) => {
    if (flooded) {
      lenisRef.current?.stop();
    } else {
      lenisRef.current?.start();
    }
  }, []);

  const handleCh6ActiveChange = useCallback((active: boolean) => {
    const next: CursorChapterId = active ? "chapter-06" : "chapter-05-exhibition";
    if (activeSectionRef.current === "chapter-07" && active) return;
    activeSectionRef.current = next;
    setActiveSection(next);
    cursorHoverRef.current = "none";
  }, []);

  const handleCh7ActiveChange = useCallback((active: boolean) => {
    const next: CursorChapterId = active ? "chapter-07" : "chapter-06";
    if (activeSectionRef.current === "chapter-08" && active) return;
    activeSectionRef.current = next;
    setActiveSection(next);
    cursorHoverRef.current = "none";
  }, []);

  const handleBridgeSectionChange = useCallback((next: CursorChapterId) => {
    activeSectionRef.current = next;
    setActiveSection(next);
    cursorHoverRef.current = "none";
  }, []);

  const handleCh8ActiveChange = useCallback((active: boolean) => {
    const next: CursorChapterId = active ? "chapter-08" : "chapter-07";
    if (activeSectionRef.current === "chapter-09" && active) return;
    activeSectionRef.current = next;
    setActiveSection(next);
    cursorHoverRef.current = "none";
  }, []);

  const handleCh9ActiveChange = useCallback((active: boolean) => {
    const next: CursorChapterId = active ? "chapter-09" : "chapter-08";
    if (activeSectionRef.current === "chapter-10" && active) return;
    activeSectionRef.current = next;
    setActiveSection(next);
    cursorHoverRef.current = "none";
  }, []);

  const handleCh10ActiveChange = useCallback((active: boolean) => {
    const next: CursorChapterId = active ? "chapter-10" : "chapter-09";
    if (activeSectionRef.current === "chapter-11" && active) return;
    activeSectionRef.current = next;
    setActiveSection(next);
    cursorHoverRef.current = "none";
  }, []);

  const handleCh11ActiveChange = useCallback((active: boolean) => {
    const next: CursorChapterId = active ? "chapter-11" : "chapter-10";
    if (activeSectionRef.current === "chapter-12" && active) return;
    activeSectionRef.current = next;
    setActiveSection(next);
    cursorHoverRef.current = "none";
  }, []);

  const handleCh12ActiveChange = useCallback((active: boolean) => {
    const next: CursorChapterId = active ? "chapter-12" : "chapter-11";
    if (activeSectionRef.current === "archive" && active) return;
    activeSectionRef.current = next;
    setActiveSection(next);
    cursorHoverRef.current = "none";
  }, []);

  const handleArchiveActiveChange = useCallback((active: boolean) => {
    const next: CursorChapterId = active ? "archive" : "chapter-12";
    if (activeSectionRef.current === "sanctuary" && active) return;
    activeSectionRef.current = next;
    setActiveSection(next);
    cursorHoverRef.current = "none";
  }, []);

  const handleSanctuaryActiveChange = useCallback((active: boolean) => {
    const next: CursorChapterId = active ? "sanctuary" : "archive";
    activeSectionRef.current = next;
    setActiveSection(next);
    cursorHoverRef.current = "none";
  }, []);

  const replayHeroRef = useRef<(() => void) | null>(null);

  const handleReplayToTop = useCallback(() => {
    cursorHoverRef.current = "none";
    if (lenisRef.current) {
      lenisRef.current.scrollTo(0, {
        duration: 2.2,
        easing: (t) => 1 - Math.pow(1 - t, 3),
        onComplete: () => {
          activeSectionRef.current = "hero";
          setActiveSection("hero");
          replayHeroRef.current?.();
        },
      });
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
      window.setTimeout(() => {
        activeSectionRef.current = "hero";
        setActiveSection("hero");
        replayHeroRef.current?.();
      }, 1200);
    }
  }, []);

  const handleCursorHoverChange = useCallback((mode: CursorHoverMode) => {
    cursorHoverRef.current = mode;
  }, []);

  const handleFinaleFilmStart = useCallback(() => {
    soundControllerRef.current?.primeForContinuation();
  }, []);

  const handleFinaleFilmEnd = useCallback(() => {
    soundControllerRef.current?.markFilmEnded();
  }, []);

  const handleArchiveVideoLightbox = useCallback((playing: boolean) => {
    soundControllerRef.current?.setLightboxVideoPlaying(playing);
  }, []);

  useEffect(() => {
    const container = heroWebglRef.current;
    if (!container) return;

    let disposed = false;
    let rafId = 0;

    // 1. Lenis smooth scroll synced with GSAP ticker (butter-smooth tuned inertia)
    const lenis = new Lenis({
      lerp: 0.085,
      wheelMultiplier: 0.95,
      smoothWheel: true,
    });
    lenisRef.current = lenis;
    lenis.on("scroll", ScrollTrigger.update);

    const onGsapTick = (time: number) => {
      lenis.raf(time * 1000);
      chaptersStateRef.current.scrollVelocity =
        typeof lenis.velocity === "number" ? lenis.velocity : 0;
    };
    gsap.ticker.add(onGsapTick);
    gsap.ticker.lagSmoothing(0);

    const scrollState = { heroExit: 0 };
    let lastSection: CursorChapterId = "hero";
    let lastOtsVis = false;
    let lastCh1Idx = 0;
    let lastCh2High = 0;

    const setSection = (next: CursorChapterId) => {
      if (next !== lastSection) {
        lastSection = next;
        activeSectionRef.current = next;
        setActiveSection(next);
        cursorHoverRef.current = "none";
      }
    };

    const gsapCtx = gsap.context(() => {
      // Hero -> Chapter 01
      if (rootRef.current && ch1RunwayRef.current) {
        ScrollTrigger.create({
          trigger: rootRef.current,
          start: "top top",
          endTrigger: ch1RunwayRef.current,
          end: "top top",
          scrub: true,
          onUpdate: (self) => {
            scrollState.heroExit = self.progress;
            if (chaptersStateRef.current.ch1ToCh2 < 0.45) {
              setSection(self.progress > 0.52 ? "chapter-01" : "hero");
            }
          },
        });

        ScrollTrigger.create({
          trigger: ch1RunwayRef.current,
          start: "top top",
          end: "bottom bottom",
          scrub: true,
          onUpdate: (self) => {
            const p = self.progress;
            chaptersStateRef.current.ch1Progress = p;
            const inOts = p >= 0.48 && chaptersStateRef.current.ch1ToCh2 < 0.35;
            if (inOts !== lastOtsVis) {
              lastOtsVis = inOts;
              setCh1OtsVisible(inOts);
            }
            const nextIdx = p < 0.69 ? 0 : p < 0.87 ? 1 : 2;
            if (nextIdx !== lastCh1Idx) {
              lastCh1Idx = nextIdx;
              chaptersStateRef.current.ch1ActiveIndex = nextIdx;
              setCh1ActiveIndex(nextIdx);
              if (inOts) triggerVignetteBreath();
            }
          },
        });
      }

      // Chapter 01 -> Chapter 02
      if (ch1RunwayRef.current && ch2RunwayRef.current) {
        ScrollTrigger.create({
          trigger: ch1RunwayRef.current,
          start: "bottom bottom",
          endTrigger: ch2RunwayRef.current,
          end: "top top",
          scrub: true,
          onUpdate: (self) => {
            const t = self.progress;
            chaptersStateRef.current.ch1ToCh2 = t;
            if (chaptersStateRef.current.ch2ToCh3 < 0.45) {
              if (t >= 0.45) {
                setSection("chapter-02");
                if (lastOtsVis) {
                  lastOtsVis = false;
                  setCh1OtsVisible(false);
                }
              } else if (scrollState.heroExit > 0.52) {
                setSection("chapter-01");
              }
            }
          },
        });

        ScrollTrigger.create({
          trigger: ch2RunwayRef.current,
          start: "top top",
          end: "bottom bottom",
          scrub: true,
          onUpdate: (self) => {
            const p = self.progress;
            chaptersStateRef.current.ch2ScrollProgress = p;
            if (chaptersStateRef.current.ch2ZoomedIndex === null) {
              const nearest = p < 0.34 ? 0 : p < 0.68 ? 1 : 2;
              if (nearest !== lastCh2High) {
                lastCh2High = nearest;
                setCh2HighlightIndex(nearest);
              }
            }
          },
        });
      }

      // Chapter 02 (#04080e) -> Chapter 03 (#f6f1e4 Sunlit 360° Rotunda) with scrub: 1
      if (ch2RunwayRef.current && ch3RunwayRef.current) {
        ScrollTrigger.create({
          trigger: ch2RunwayRef.current,
          start: "bottom bottom",
          endTrigger: ch3RunwayRef.current,
          end: "top top",
          scrub: 1,
          onUpdate: (self) => {
            const t = self.progress;
            chaptersStateRef.current.ch2ToCh3 = t;
            if (globalVignetteRef.current) {
              globalVignetteRef.current.style.opacity = (1 - t).toFixed(3);
            }
            if (t >= 0.45) {
              setSection("chapter-03");
              if (chaptersStateRef.current.ch2ZoomedIndex !== null) {
                chaptersStateRef.current.ch2ZoomedIndex = null;
                setCh2ZoomedIndex(null);
              }
            } else if (chaptersStateRef.current.ch1ToCh2 >= 0.45) {
              setSection("chapter-02");
            }
          },
        });

        ScrollTrigger.create({
          trigger: ch3RunwayRef.current,
          start: "top top",
          end: "bottom bottom",
          scrub: 1,
          onUpdate: (self) => {
            chaptersStateRef.current.ch3ScrollProgress = self.progress;
          },
        });
      }

      // Chapter 03 (#f6f1e4 Sunlit Rotunda) -> Chapter 04 (#0e0b0c Crimson-Charcoal Vault)
      if (ch3RunwayRef.current && ch4RunwayRef.current) {
        ScrollTrigger.create({
          trigger: ch3RunwayRef.current,
          start: "bottom bottom",
          endTrigger: ch4RunwayRef.current,
          end: "top top",
          scrub: 1,
          onUpdate: (self) => {
            const t = self.progress;
            chaptersStateRef.current.ch3ToCh4 = t;
            if (ch4StageRef.current) {
              ch4StageRef.current.style.opacity = t.toFixed(4);
              ch4StageRef.current.style.pointerEvents =
                t > 0.55 && activeSectionRef.current !== "chapter-05"
                  ? "auto"
                  : "none";
            }
            if (activeSectionRef.current !== "chapter-05") {
              if (t >= 0.45) {
                setSection("chapter-04");
                if (chaptersStateRef.current.ch3ZoomedIndex !== null) {
                  chaptersStateRef.current.ch3ZoomedIndex = null;
                  setCh3ZoomedSlot(null);
                }
              } else if (chaptersStateRef.current.ch2ToCh3 >= 0.45) {
                setSection("chapter-03");
              }
            }
          },
        });
      }

      // Chapter 04 (#0e0b0c Vault) -> Chapter 05 Phase 1 (#eceae4 Silent Stone-Paper Liquid Ink)
      if (ch4RunwayRef.current && ch5RunwayRef.current) {
        ScrollTrigger.create({
          trigger: ch4RunwayRef.current,
          start: "bottom bottom",
          endTrigger: ch5RunwayRef.current,
          end: "top top",
          scrub: 1,
          onUpdate: (self) => {
            const t = self.progress;
            if (activeSectionRef.current !== "chapter-05-exhibition") {
              if (ch5StageRef.current) {
                ch5StageRef.current.style.opacity = t.toFixed(4);
                ch5StageRef.current.style.pointerEvents = t > 0.55 ? "auto" : "none";
              }
              if (ch4StageRef.current && chaptersStateRef.current.ch3ToCh4 > 0.55) {
                ch4StageRef.current.style.pointerEvents = t > 0.55 ? "none" : "auto";
              }
              if (t >= 0.45) {
                setSection("chapter-05");
              } else if (chaptersStateRef.current.ch3ToCh4 >= 0.45) {
                setSection("chapter-04");
              }
            }
          },
        });
      }

      // Chapter 05 Phase 1 (#eceae4 Liquid Ink) -> Phase 2 (#0a0b0d Dual-Panel Exhibition)
      if (ch5RunwayRef.current && ch5ExTransitionRef.current) {
        ScrollTrigger.create({
          trigger: ch5RunwayRef.current,
          start: "bottom bottom",
          endTrigger: ch5ExTransitionRef.current,
          end: "bottom top",
          scrub: 1,
          onUpdate: (self) => {
            const t = self.progress;
            if (ch5DarkBgRef.current) {
              ch5DarkBgRef.current.style.opacity = t.toFixed(4);
            }
            if (ch5StageRef.current) {
              const phase1Op = Math.max(0, 1 - t * 1.15);
              ch5StageRef.current.style.opacity = phase1Op.toFixed(4);
              ch5StageRef.current.style.pointerEvents = t > 0.35 ? "none" : "auto";
            }
            if (t >= 0.45) {
              if (activeSectionRef.current !== "chapter-06") {
                setSection("chapter-05-exhibition");
              }
            } else if (t < 0.45 && activeSectionRef.current === "chapter-05-exhibition") {
              setSection("chapter-05");
            }
          },
        });
      }
    }, rootRef);

    // 2. Section 1 Three.js 65,000-Dot ParticleHero (Untouched)
    const renderer = new THREE.WebGLRenderer({
      antialias: false,
      alpha: true,
      powerPreference: "high-performance",
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      45,
      window.innerWidth / Math.max(1, window.innerHeight),
      0.1,
      50
    );

    let baseCameraZ = 7.5;
    const updateCameraFraming = () => {
      const w = window.innerWidth;
      const h = Math.max(1, window.innerHeight);
      const aspect = w / h;
      camera.aspect = aspect;
      const tanHalfFov = Math.tan(THREE.MathUtils.degToRad(camera.fov * 0.5));
      baseCameraZ = Math.max(
        5.45 / (2 * tanHalfFov),
        7.4 / (2 * tanHalfFov * Math.max(aspect, 0.35))
      );
      camera.position.set(0, 0, baseCameraZ);
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(w, h);
    };
    updateCameraFraming();

    const pointerNDC = new THREE.Vector2(0, 0);
    const targetRot = new THREE.Vector2(0, 0);
    const currentRot = new THREE.Vector2(0, 0);
    const raycaster = new THREE.Raycaster();
    const interactionPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
    const worldCursorTarget = new THREE.Vector3(999, 999, 0);
    const worldCursorCurrent = new THREE.Vector3(999, 999, 0);
    const localMouseScratch = new THREE.Vector3();
    let pointerActiveTarget = 0;
    let pointerActiveCurrent = 0;

    // Continuous horizontal drag & horizontal wheel for Ch02 and Ch03 360° Rotunda
    let draggingSection: "chapter-02" | "chapter-03" | null = null;
    let dragLastX = 0;

    const onPointerDown = (e: PointerEvent) => {
      const el = e.target as HTMLElement | null;
      if (el?.closest("header, aside, button, a, [data-overlay='true']")) return;

      if (
        activeSectionRef.current === "chapter-02" &&
        chaptersStateRef.current.ch2ZoomedIndex === null
      ) {
        draggingSection = "chapter-02";
        dragLastX = e.clientX;
      } else if (
        activeSectionRef.current === "chapter-03" &&
        ch3ViewModeRef.current === "gallery" &&
        chaptersStateRef.current.ch3ZoomedIndex === null &&
        chaptersStateRef.current.ch3StoryOpenIndex === null
      ) {
        draggingSection = "chapter-03";
        dragLastX = e.clientX;
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      const w = window.innerWidth;
      const h = Math.max(1, window.innerHeight);
      const nx = (e.clientX / w) * 2 - 1;
      const ny = -(e.clientY / h) * 2 + 1;

      pointerNDC.set(nx, ny);
      targetRot.set(-ny * 0.14, nx * 0.22);
      chaptersStateRef.current.mouseX = nx;
      chaptersStateRef.current.mouseY = ny;

      if (draggingSection === "chapter-02") {
        const dx = e.clientX - dragLastX;
        dragLastX = e.clientX;
        chaptersStateRef.current.ch2DragOffset = THREE.MathUtils.clamp(
          chaptersStateRef.current.ch2DragOffset - dx * 0.0019,
          -0.48,
          0.48
        );
      } else if (draggingSection === "chapter-03") {
        const dx = e.clientX - dragLastX;
        dragLastX = e.clientX;
        // Drag left (dx < 0) pulls right-side paintings smoothly toward center
        chaptersStateRef.current.ch3DragOffset -= dx * 0.0024;
      }

      if (scrollState.heroExit < 0.95) {
        raycaster.setFromCamera(pointerNDC, camera);
        const hit = new THREE.Vector3();
        if (raycaster.ray.intersectPlane(interactionPlane, hit)) {
          worldCursorTarget.copy(hit);
        }
      }
      pointerActiveTarget = 1;
    };

    const onWheel = (e: WheelEvent) => {
      if (
        activeSectionRef.current === "chapter-03" &&
        ch3ViewModeRef.current === "gallery" &&
        chaptersStateRef.current.ch3ZoomedIndex === null &&
        chaptersStateRef.current.ch3StoryOpenIndex === null &&
        Math.abs(e.deltaX) > Math.abs(e.deltaY) * 0.55
      ) {
        chaptersStateRef.current.ch3DragOffset += e.deltaX * 0.0014;
      }
    };

    const onPointerUp = () => {
      draggingSection = null;
    };

    const onPointerLeave = () => {
      draggingSection = null;
      pointerActiveTarget = 0;
      targetRot.set(0, 0);
      chaptersStateRef.current.mouseX = 0;
      chaptersStateRef.current.mouseY = 0;
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (chaptersStateRef.current.ch2ZoomedIndex !== null) {
          stepBackCh2();
        } else if (
          chaptersStateRef.current.ch3StoryOpenIndex !== null ||
          chaptersStateRef.current.ch3ZoomedIndex !== null ||
          ch3ViewModeRef.current === "list"
        ) {
          stepBackCh3();
        }
      } else if (e.key === "ArrowRight") {
        if (chaptersStateRef.current.ch2ZoomedIndex !== null) {
          nextCh2Scene();
        } else if (chaptersStateRef.current.ch3StoryOpenIndex !== null) {
          nextCh3Scene();
        } else if (
          activeSectionRef.current === "chapter-03" &&
          ch3ViewModeRef.current === "gallery"
        ) {
          stepCh3RotundaArrow(1);
        }
      } else if (e.key === "ArrowLeft") {
        if (chaptersStateRef.current.ch2ZoomedIndex !== null) {
          const cur = chaptersStateRef.current.ch2ZoomedIndex;
          flyToCh2Panel(
            (cur - 1 + CHAPTER_02_PANELS.length) % CHAPTER_02_PANELS.length
          );
        } else if (chaptersStateRef.current.ch3StoryOpenIndex !== null) {
          const cur = chaptersStateRef.current.ch3StoryOpenIndex;
          const count = CHAPTER_03_ROTUNDA_EXHIBITS.length;
          const prev = ((cur - 1) % count + count) % count;
          chaptersStateRef.current.ch3ZoomedIndex = prev;
          chaptersStateRef.current.ch3StoryOpenIndex = prev;
          setCh3ZoomedSlot(prev);
          setCh3StorySlot(prev);
        } else if (
          activeSectionRef.current === "chapter-03" &&
          ch3ViewModeRef.current === "gallery"
        ) {
          stepCh3RotundaArrow(-1);
        }
      }
    };

    type Phase = "assemble" | "hold" | "morph" | "text" | "rewind";
    let phase: Phase = "assemble";
    let phaseStartTime = 0;
    let rewindFromMorph = 1;
    let currentMorphValue = 0;
    let textFormedStartTime = 0;

    const onHeroClick = () => {
      if (scrollState.heroExit > 0.2) return;
      const nowSec = performance.now() * 0.001;
      if (phase === "text" || (phase === "morph" && currentMorphValue > 0.08)) {
        rewindFromMorph = currentMorphValue;
        phase = "rewind";
        phaseStartTime = nowSec;
      } else if (phase === "hold") {
        phase = "morph";
        phaseStartTime = nowSec;
      }
    };

    const heroZoneEl = heroZoneRef.current;
    heroZoneEl?.addEventListener("click", onHeroClick);
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerup", onPointerUp, { passive: true });
    window.addEventListener("wheel", onWheel, { passive: true });
    document.addEventListener("mouseleave", onPointerLeave, { passive: true });
    window.addEventListener("blur", onPointerLeave);
    window.addEventListener("resize", updateCameraFraming);
    window.addEventListener("keydown", onKeyDown);

    let heroGeometry: THREE.BufferGeometry | null = null;
    let heroMaterial: THREE.ShaderMaterial | null = null;
    let heroPoints: THREE.Points | null = null;

    const initParticles = async () => {
      try {
        const dataset = await buildParticleDataset(
          "/images/man-portrait.png?v=2",
          "আমার গল্প"
        );
        if (disposed) return;

        heroGeometry = new THREE.BufferGeometry();
        heroGeometry.setAttribute(
          "position",
          new THREE.BufferAttribute(dataset.portraitPositions, 3)
        );
        heroGeometry.setAttribute(
          "aPosRing",
          new THREE.BufferAttribute(dataset.ringPositions, 3)
        );
        heroGeometry.setAttribute(
          "aPosPortrait",
          new THREE.BufferAttribute(dataset.portraitPositions, 3)
        );
        heroGeometry.setAttribute(
          "aPosText",
          new THREE.BufferAttribute(dataset.textPositions, 3)
        );
        heroGeometry.setAttribute(
          "aLum",
          new THREE.BufferAttribute(dataset.luminance, 2)
        );
        heroGeometry.setAttribute(
          "aRandom",
          new THREE.BufferAttribute(dataset.randoms, 3)
        );

        heroMaterial = new THREE.ShaderMaterial({
          vertexShader: HERO_VERTEX_SHADER,
          fragmentShader: HERO_FRAGMENT_SHADER,
          transparent: true,
          depthWrite: false,
          blending: THREE.NormalBlending,
          uniforms: {
            uTime: { value: 0 },
            uAssemble: { value: 0 },
            uMorph: { value: 0 },
            uScroll: { value: 0 },
            uTextElapsed: { value: 0 },
            uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 2) },
            uMouse: { value: new THREE.Vector3(999, 999, 0) },
            uMouseActive: { value: 0 },
          },
        });

        heroPoints = new THREE.Points(heroGeometry, heroMaterial);
        heroPoints.frustumCulled = false;
        scene.add(heroPoints);

        const bootTime = performance.now() * 0.001;
        phase = "assemble";
        phaseStartTime = bootTime;
        let smoothHeroExit = 0;
        let lastStageOpacity = -1;
        let heroCleared = false;

        replayHeroRef.current = () => {
          phase = "assemble";
          phaseStartTime = performance.now() * 0.001;
          currentMorphValue = 0;
          textFormedStartTime = 0;
          heroCleared = false;
        };

        const animate = (nowMs: number) => {
          if (disposed) return;
          rafId = requestAnimationFrame(animate);

          smoothHeroExit += (scrollState.heroExit - smoothHeroExit) * 0.1;
          const s = Math.min(1, Math.max(0, smoothHeroExit));

          const stageOpacity = smoothstep(0.18, 0.9, s);
          chaptersStateRef.current.stageReveal = stageOpacity;
          if (
            atelierStageRef.current &&
            Math.abs(stageOpacity - lastStageOpacity) > 0.002
          ) {
            lastStageOpacity = stageOpacity;
            atelierStageRef.current.style.opacity = stageOpacity.toFixed(4);
            atelierStageRef.current.style.pointerEvents =
              stageOpacity > 0.65 ? "auto" : "none";
          }

          if (s >= 0.985) {
            if (!heroCleared) {
              heroCleared = true;
              renderer.clear();
            }
            return;
          }
          heroCleared = false;

          const nowSec = nowMs * 0.001;
          const elapsed = nowSec - bootTime;
          const phaseElapsed = nowSec - phaseStartTime;

          let assembleProgress = 1;
          let textElapsed = 0;

          if (phase === "assemble") {
            assembleProgress = Math.min(1, phaseElapsed / ASSEMBLE_DURATION);
            currentMorphValue = 0;
            if (assembleProgress >= 1) {
              phase = "hold";
              phaseStartTime = nowSec;
            }
          } else if (phase === "hold") {
            assembleProgress = 1;
            currentMorphValue = 0;
            if (phaseElapsed >= HOLD_DURATION) {
              phase = "morph";
              phaseStartTime = nowSec;
            }
          } else if (phase === "morph") {
            assembleProgress = 1;
            currentMorphValue = Math.min(1, phaseElapsed / MORPH_DURATION);
            if (currentMorphValue >= 1) {
              phase = "text";
              textFormedStartTime = nowSec;
            }
          } else if (phase === "text") {
            assembleProgress = 1;
            currentMorphValue = 1;
            textElapsed = nowSec - textFormedStartTime + 3.6;
          } else if (phase === "rewind") {
            assembleProgress = 1;
            const rewindT = Math.min(1, phaseElapsed / REWIND_DURATION);
            const eased =
              rewindT < 0.5
                ? 2 * rewindT * rewindT
                : 1 - Math.pow(-2 * rewindT + 2, 2) * 0.5;
            currentMorphValue = rewindFromMorph * (1 - eased);
            if (rewindT >= 1) {
              currentMorphValue = 0;
              phase = "hold";
              phaseStartTime = nowSec;
            }
          }

          camera.position.set(
            Math.sin(elapsed * 0.28) * 0.11,
            Math.cos(elapsed * 0.22) * 0.08,
            baseCameraZ + Math.sin(elapsed * 0.34) * 0.14
          );
          camera.lookAt(0, 0, 0);

          currentRot.x += (targetRot.x - currentRot.x) * 0.06;
          currentRot.y += (targetRot.y - currentRot.y) * 0.06;
          pointerActiveCurrent +=
            (pointerActiveTarget - pointerActiveCurrent) * 0.1;
          worldCursorCurrent.lerp(worldCursorTarget, 0.15);

          if (heroPoints && heroMaterial) {
            heroPoints.rotation.x = currentRot.x;
            heroPoints.rotation.y = currentRot.y;

            localMouseScratch.copy(worldCursorCurrent);
            heroPoints.worldToLocal(localMouseScratch);

            heroMaterial.uniforms.uTime.value = elapsed;
            heroMaterial.uniforms.uAssemble.value = assembleProgress;
            heroMaterial.uniforms.uMorph.value = currentMorphValue;
            heroMaterial.uniforms.uScroll.value = s;
            heroMaterial.uniforms.uTextElapsed.value = textElapsed;
            heroMaterial.uniforms.uPixelRatio.value = Math.min(
              window.devicePixelRatio || 1,
              2
            );
            heroMaterial.uniforms.uMouse.value.copy(localMouseScratch);
            heroMaterial.uniforms.uMouseActive.value = pointerActiveCurrent;
          }

          renderer.render(scene, camera);
        };

        rafId = requestAnimationFrame(animate);
      } catch (err) {
        console.error("Failed to initialize ParticleHero:", err);
      }
    };

    initParticles();

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      gsap.ticker.remove(onGsapTick);
      gsapCtx.revert();
      lenis.destroy();
      heroZoneEl?.removeEventListener("click", onHeroClick);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("wheel", onWheel);
      document.removeEventListener("mouseleave", onPointerLeave);
      window.removeEventListener("blur", onPointerLeave);
      window.removeEventListener("resize", updateCameraFraming);
      window.removeEventListener("keydown", onKeyDown);
      heroGeometry?.dispose();
      heroMaterial?.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [
    flyToCh2Panel,
    nextCh2Scene,
    nextCh3Scene,
    stepBackCh2,
    stepBackCh3,
    stepCh3RotundaArrow,
    triggerVignetteBreath,
  ]);

  const isCh1 = activeSection === "chapter-01";
  const isCh2 = activeSection === "chapter-02";
  const isCh3 = activeSection === "chapter-03";
  const isCh4 = activeSection === "chapter-04";
  const isCh5 = activeSection === "chapter-05";
  const ch1Panel = CHAPTER_01_PANELS[ch1ActiveIndex] ?? CHAPTER_01_PANELS[0];
  const ch2ActiveZoomPanel =
    ch2ZoomedIndex !== null ? CHAPTER_02_PANELS[ch2ZoomedIndex] : null;
  const ch3StoryExhibit =
    ch3StorySlot !== null ? CHAPTER_03_ROTUNDA_EXHIBITS[ch3StorySlot] : null;

  return (
    <div ref={rootRef} className="atelier-root relative w-full bg-[#0b0c0a]">
      {/* Unified R3F 3D Stage (Ch01 #050505 -> Ch02 #04080e -> Ch03 #f6f1e4 360° Rotunda) */}
      <div
        ref={atelierStageRef}
        className="atelier-stage-fixed"
        style={{ pointerEvents: "none" }}
      >
        <AtelierChaptersCanvas
          active={
            activeSection === "hero" ||
            activeSection === "chapter-01" ||
            activeSection === "chapter-02" ||
            activeSection === "chapter-03" ||
            activeSection === "chapter-04"
          }
          stateRef={chaptersStateRef}
          onSelectCh1Panel={scrollToCh1Panel}
          onSelectCh2Panel={flyToCh2Panel}
          onStepBackCh2={stepBackCh2}
          onCh3FrameClick={handleCh3FrameClick}
          onStepBackCh3={stepBackCh3}
          onCh3CenteredHoverChange={setCh3CenteredHovered}
          onCursorHoverChange={handleCursorHoverChange}
        />
      </div>

      {/* Section 1: Fixed 65,000-Dot ParticleHero Stage */}
      <div ref={heroWebglRef} className="hero-webgl-fixed" />

      {/* Chapter 04: Fixed Dark Crimson-Charcoal Archival Vault Stage */}
      <div
        ref={ch4StageRef}
        className="fixed inset-0 z-15 w-screen h-screen"
        style={{ opacity: 0, pointerEvents: "none", willChange: "opacity" }}
      >
        <Chapter04Vault
          visible={isCh4}
          onOpenStateChange={handleCh4OpenChange}
        />
      </div>

      {/* Chapter 05 Phase 1: Fixed Silent Stone-Paper Liquid-Ink Reveal Stage */}
      <div
        ref={ch5StageRef}
        className="fixed inset-0 z-16 w-screen h-screen"
        style={{ opacity: 0, pointerEvents: "none", willChange: "opacity" }}
      >
        <Chapter05InkReveal
          visible={isCh5}
          onFloodStateChange={handleCh5FloodChange}
        />
      </div>

      {/* Chapter 05 Phase 2 Backdrop: Seamless Ink-Flood Transition into Deep Charcoal (#0a0b0d) */}
      <div
        ref={ch5DarkBgRef}
        aria-hidden="true"
        className="fixed inset-0 z-17 w-screen h-screen bg-[#0a0b0d] pointer-events-none"
        style={{ opacity: 0, willChange: "opacity" }}
      />

      {/* Subtle Vignette, Breathing Pulse & Film Grain */}
      <div ref={globalVignetteRef} className="global-vignette" aria-hidden="true" />
      <div ref={vignettePulseRef} className="vignette-breathe-pulse" aria-hidden="true" />
      <div className="global-grain" aria-hidden="true" />

      {/* =========================================================
          CHAPTER 01 MINIMAL FLOATING HUD (UNTOUCHED)
          ========================================================= */}
      <header
        data-visible={isCh1 ? "true" : "false"}
        className="fixed top-0 inset-x-0 z-20 flex items-start justify-between px-6 sm:px-10 md:px-12 pt-7 sm:pt-9 transition-opacity duration-700 data-[visible=false]:opacity-0 data-[visible=false]:pointer-events-none data-[visible=true]:opacity-100 pointer-events-none"
      >
        <div className="font-serif-editorial text-lg sm:text-xl tracking-[0.01em] text-[#f2f0ea]">
          Chapter 01
        </div>
        <nav
          aria-label="Chapter 01 panels"
          className="flex flex-col items-end gap-1.5 pointer-events-auto"
        >
          {!ch1OtsVisible && (
            <span className="text-[11px] tracking-[0.18em] text-[#f2f0ea]/50 mb-1">
              {ch1Panel.counter}
            </span>
          )}
          {CHAPTER_01_PANELS.map((panel, idx) => (
            <button
              key={panel.id}
              type="button"
              data-cursor="view"
              onClick={() => scrollToCh1Panel(idx)}
              className={`text-[11px] tracking-[0.08em] text-right transition-opacity duration-300 ${
                ch1ActiveIndex === idx
                  ? "text-white opacity-100"
                  : "text-[#f2f0ea] opacity-40 hover:opacity-80"
              }`}
            >
              <span className="mr-2 tabular-nums">{panel.num}</span>
              <span>{panel.indexLabel}</span>
            </button>
          ))}
        </nav>
      </header>

      <aside
        data-visible={isCh1 && ch1OtsVisible ? "true" : "false"}
        aria-live="polite"
        className="fixed right-6 sm:right-10 md:right-12 bottom-7 sm:bottom-11 z-20 max-w-[340px] sm:max-w-[400px] text-right transition-all duration-700 data-[visible=false]:opacity-0 data-[visible=false]:translate-y-4 data-[visible=false]:pointer-events-none data-[visible=true]:opacity-100 data-[visible=true]:translate-y-0"
      >
        <div className="text-[11px] tracking-[0.22em] text-[#f2f0ea]/55 tabular-nums mb-2">
          {ch1Panel.counter}
        </div>
        <h1 className="font-serif-editorial text-3xl sm:text-5xl leading-[1.02] tracking-[-0.01em] text-[#f2f0ea]">
          {ch1Panel.title}
        </h1>
        <p className="mt-2.5 font-bn italic text-[13px] sm:text-sm leading-relaxed text-[#f2f0ea]/75">
          {ch1Panel.caption}
        </p>
        <button
          type="button"
          data-cursor="next"
          onClick={handleCh1Next}
          className="mt-4 inline-block text-[11px] tracking-[0.18em] uppercase text-[#f2f0ea]/75 hover:text-white transition-colors"
        >
          Next →
        </button>
      </aside>

      {/* =========================================================
          CHAPTER 02 HUD + CLICK-TO-FLY RIGHT STORY CARD (UNTOUCHED)
          ========================================================= */}
      <header
        data-visible={isCh2 ? "true" : "false"}
        className="fixed top-0 inset-x-0 z-20 flex items-start justify-between px-6 sm:px-10 md:px-12 pt-7 sm:pt-9 transition-opacity duration-700 data-[visible=false]:opacity-0 data-[visible=false]:pointer-events-none data-[visible=true]:opacity-100 pointer-events-none"
      >
        <div className="font-serif-editorial text-lg sm:text-xl tracking-[0.01em] text-[#e8f4fa]">
          Chapter 02
        </div>
        <nav
          aria-label="Chapter 02 panels"
          className="flex flex-col items-end gap-1.5 pointer-events-auto"
        >
          {CHAPTER_02_PANELS.map((panel, idx) => {
            const active =
              ch2ZoomedIndex !== null
                ? ch2ZoomedIndex === idx
                : ch2HighlightIndex === idx;
            return (
              <button
                key={panel.id}
                type="button"
                data-cursor="enter"
                onClick={() => flyToCh2Panel(idx)}
                className={`text-[11px] tracking-[0.08em] text-right transition-opacity duration-300 ${
                  active
                    ? "text-[#e8f4fa] opacity-100"
                    : "text-[#e8f4fa] opacity-40 hover:opacity-80"
                }`}
              >
                <span className="mr-2 tabular-nums">{panel.num}</span>
                <span>{panel.indexLabel}</span>
              </button>
            );
          })}
        </nav>
      </header>

      <div
        data-visible={isCh2 && ch2ZoomedIndex === null ? "true" : "false"}
        className="fixed left-6 sm:left-10 md:left-12 bottom-7 sm:bottom-10 z-20 pointer-events-none transition-all duration-500 data-[visible=false]:opacity-0 data-[visible=false]:translate-y-3 data-[visible=true]:opacity-100 data-[visible=true]:translate-y-0"
      >
        <div className="text-[10.5px] tracking-[0.26em] uppercase text-[#7be3ff]/75 mb-1.5">
          CHAPTER 02 · 2020
        </div>
        <div className="font-serif-editorial text-2xl sm:text-4xl text-[#e8f4fa]/95">
          The First Spark of the Web
        </div>
      </div>

      {/* Chapter 02 Click-to-Open Full Uncropped Artwork + Bangla Story Theater */}
      {isCh2 && ch2ActiveZoomPanel && (
        <div
          data-overlay="true"
          role="dialog"
          aria-modal="true"
          aria-label={ch2ActiveZoomPanel.title}
          onClick={stepBackCh2}
          className="fixed inset-0 z-35 flex flex-col justify-between bg-[#04080e]/92 backdrop-blur-md px-5 sm:px-10 md:px-14 py-6 sm:py-8 overflow-y-auto"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-6xl mx-auto flex items-center justify-between gap-4 font-jetbrains text-[10px] sm:text-[10.5px] tracking-[0.26em] uppercase"
          >
            <span className="text-[#7be3ff]/85">
              {ch2ActiveZoomPanel.yearBadge ?? `${ch2ActiveZoomPanel.counter} · 2020`}
            </span>
            <button
              type="button"
              onClick={stepBackCh2}
              className="text-[#e8f4fa]/70 hover:text-[#7be3ff] transition-colors py-1"
            >
              CLOSE · ESC
            </button>
          </div>

          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-6xl mx-auto my-auto py-6 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center"
          >
            {/* 100% Uncropped Chapter 02 Artwork */}
            <div className="lg:col-span-7 flex items-center justify-center">
              <img
                src={ch2ActiveZoomPanel.src}
                alt={ch2ActiveZoomPanel.title}
                className="max-h-[72vh] max-w-full w-auto object-contain"
                style={{
                  boxShadow:
                    "0 0 0 1px rgba(123, 227, 255, 0.2), 0 34px 95px rgba(0, 0, 0, 0.8)",
                }}
              />
            </div>

            {/* Clean Open Story Rail */}
            <div className="lg:col-span-5 text-left">
              <div className="font-jetbrains text-[10.5px] tracking-[0.24em] uppercase text-[#7be3ff]/85 tabular-nums mb-3">
                CHAPTER 02 · {ch2ActiveZoomPanel.counter}
              </div>

              <h2 className="text-[1.8rem] sm:text-[2.3rem] leading-[1.16] text-[#f2f8fc]">
                <span className="font-bn font-semibold">
                  {ch2ActiveZoomPanel.headlineBn}
                </span>{" "}
                <span className="font-editorial italic font-normal text-[1.12em] text-white">
                  {ch2ActiveZoomPanel.headlineEn}
                </span>
              </h2>

              <p className="mt-5 font-bn text-[16px] sm:text-[17px] leading-[1.92] text-[#dceaf4]/90">
                {ch2ActiveZoomPanel.fullStory}
              </p>

              <div className="mt-8 pt-6 border-t border-[#7be3ff]/15 flex items-center justify-between gap-4 font-jetbrains text-[10.5px] tracking-[0.22em] uppercase">
                <button
                  type="button"
                  data-cursor="prev"
                  onClick={stepBackCh2}
                  className="text-[#e8f4fa]/78 hover:text-[#7be3ff] transition-colors py-1.5"
                >
                  ← Back
                </button>

                <button
                  type="button"
                  data-cursor="next"
                  onClick={nextCh2Scene}
                  className="text-[#7be3ff] hover:text-white transition-colors py-1.5"
                >
                  Next →
                </button>
              </div>
            </div>
          </div>

          <div className="h-2 shrink-0" aria-hidden="true" />
        </div>
      )}

      {/* =========================================================
          CHAPTER 03 — ZESTWELL 360° SUNLIT ROTUNDA UI (THE GAMING ERA)
          ========================================================= */}
      {/* Left Edge: Two Minimal Thin-Outline Circular Navigation Buttons (← and →) */}
      <div
        data-visible={
          isCh3 && ch3ViewMode === "gallery" && ch3StoryExhibit === null
            ? "true"
            : "false"
        }
        className="fixed left-5 sm:left-8 md:left-10 top-[36%] -translate-y-1/2 z-20 flex flex-col gap-2.5 transition-opacity duration-500 data-[visible=false]:opacity-0 data-[visible=false]:pointer-events-none data-[visible=true]:opacity-100"
      >
        <button
          type="button"
          data-cursor="prev"
          onClick={() => stepCh3RotundaArrow(-1)}
          aria-label="Walk left around 360° gallery"
          className="w-10 h-10 rounded-full border border-[#232946]/25 bg-[#f6f1e4]/60 backdrop-blur-xs text-[#232946] hover:bg-[#232946] hover:text-[#fbf9f3] hover:border-[#232946] flex items-center justify-center text-sm transition-all"
        >
          ←
        </button>
        <button
          type="button"
          data-cursor="next"
          onClick={() => stepCh3RotundaArrow(1)}
          aria-label="Walk right around 360° gallery"
          className="w-10 h-10 rounded-full border border-[#232946]/25 bg-[#f6f1e4]/60 backdrop-blur-xs text-[#232946] hover:bg-[#232946] hover:text-[#fbf9f3] hover:border-[#232946] flex items-center justify-center text-sm transition-all"
        >
          →
        </button>
      </div>

      {/* Centered Zoomed Painting Floating Dark-Navy Pill: "OPEN THIS SCENE" (exact 00:05!) */}
      <div
        data-visible={
          isCh3 &&
          ch3ViewMode === "gallery" &&
          ch3ZoomedSlot !== null &&
          ch3StoryExhibit === null &&
          ch3CenteredHovered
            ? "true"
            : "false"
        }
        className="fixed left-1/2 top-[48%] -translate-x-1/2 -translate-y-1/2 z-25 pointer-events-none transition-all duration-300 data-[visible=false]:opacity-0 data-[visible=false]:scale-90 data-[visible=true]:opacity-100 data-[visible=true]:scale-100"
      >
        <div className="px-5 py-2.5 rounded-full bg-[#232946] text-[#fbf9f3] text-[10.5px] font-medium tracking-[0.22em] uppercase shadow-[0_14px_34px_rgba(35,41,70,0.32)] whitespace-nowrap">
          OPEN THIS SCENE
        </div>
      </div>

      {/* Bottom-Left Giant Condensed Deep-Navy Display Title + Baseline CTA (exact 00:00!) */}
      <div
        data-visible={
          isCh3 && ch3ViewMode === "gallery" && ch3StoryExhibit === null
            ? "true"
            : "false"
        }
        className="fixed left-5 sm:left-9 md:left-12 bottom-6 sm:bottom-8 z-20 pointer-events-none transition-all duration-700 data-[visible=false]:opacity-0 data-[visible=false]:translate-y-4 data-[visible=true]:opacity-100 data-[visible=true]:translate-y-0"
      >
        <div className="text-[9.5px] sm:text-[10.5px] font-medium tracking-[0.28em] uppercase text-[#232946]/60 mb-1.5">
          YOU ARE WALKING PAST
        </div>
        <div className="flex flex-wrap items-baseline gap-x-6 gap-y-2">
          <h2 className="font-oswald font-extrabold uppercase text-[clamp(3.1rem,7.6vw,7rem)] leading-[0.86] tracking-[-0.03em] text-[#232946]">
            THE GAMING ERA
          </h2>
          {ch3ZoomedSlot === null && (
            <button
              type="button"
              data-cursor="open"
              onClick={() => handleCh3FrameClick(CH3_HERO_TO_SLOT[0])}
              className="pointer-events-auto text-[10px] font-medium tracking-[0.22em] uppercase text-[#232946]/72 hover:text-[#232946] border-b border-[#232946]/35 pb-0.5 transition-colors"
            >
              ENTER CHAPTER 03 →
            </button>
          )}
        </div>
      </div>

      {/* Bottom-Right Dynamic Micro-Hint + GALLERY | LIST Pill Toggle (exact 00:00 - 00:05!) */}
      <div
        data-overlay="true"
        data-visible={isCh3 && ch3StoryExhibit === null ? "true" : "false"}
        className="fixed right-5 sm:right-9 md:right-12 bottom-6 sm:bottom-8 z-30 flex flex-col items-end gap-2.5 transition-all duration-500 data-[visible=false]:opacity-0 data-[visible=false]:translate-y-3 data-[visible=false]:pointer-events-none data-[visible=true]:opacity-100 data-[visible=true]:translate-y-0"
      >
        {ch3ViewMode === "gallery" && (
          <p className="hidden md:block text-right text-[9.5px] font-medium tracking-[0.18em] uppercase leading-relaxed text-[#232946]/62">
            {ch3ZoomedSlot !== null ? (
              <>
                CLICK THE SCENE TO OPEN IT
                <br />
                ESC OR CLICK AWAY TO STEP BACK
              </>
            ) : (
              <>
                SCROLL OR DRAG TO WALK ROUND
                <br />
                CLICK A SCENE TO LOOK CLOSER
              </>
            )}
          </p>
        )}

        <div
          role="tablist"
          aria-label="Chapter 03 gallery view mode"
          className="inline-flex items-center p-0.5 rounded-full border border-[#232946]/20 bg-[#fbf9f3]/92 backdrop-blur-md shadow-[0_6px_20px_rgba(35,41,70,0.08)]"
        >
          <button
            type="button"
            role="tab"
            aria-selected={ch3ViewMode === "gallery"}
            onClick={() => toggleCh3ViewMode("gallery")}
            className={`px-3.5 py-1.5 rounded-full text-[9.5px] font-medium tracking-[0.2em] uppercase transition-all ${
              ch3ViewMode === "gallery"
                ? "bg-[#232946] text-[#fbf9f3]"
                : "text-[#232946]/65 hover:text-[#232946]"
            }`}
          >
            GALLERY
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={ch3ViewMode === "list"}
            onClick={() => toggleCh3ViewMode("list")}
            className={`px-3.5 py-1.5 rounded-full text-[9.5px] font-medium tracking-[0.2em] uppercase transition-all ${
              ch3ViewMode === "list"
                ? "bg-[#232946] text-[#fbf9f3]"
                : "text-[#232946]/65 hover:text-[#232946]"
            }`}
          >
            LIST
          </button>
        </div>
      </div>

      {/* Chapter 03 Architectural Museum Catalog ("LIST" Mode) */}
      <div
        data-overlay="true"
        data-open={
          isCh3 && ch3ViewMode === "list" && ch3StoryExhibit === null
            ? "true"
            : "false"
        }
        className="fixed inset-0 z-25 bg-[#f6f1e4] text-[#232946] px-6 sm:px-10 md:px-14 pt-14 pb-24 overflow-y-auto transition-all duration-500 data-[open=false]:opacity-0 data-[open=false]:pointer-events-none data-[open=true]:opacity-100 data-[open=true]:pointer-events-auto"
      >
        <div className="max-w-7xl mx-auto">
          <div className="border-b border-[#232946]/15 pb-6 mb-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <div className="text-[10px] tracking-[0.26em] uppercase text-[#232946]/55 mb-2">
                CHAPTER 03 · 2020 CORONA LOCKDOWN · EXHIBITION INDEX
              </div>
              <h2 className="font-oswald font-extrabold uppercase text-4xl sm:text-6xl tracking-[-0.03em] text-[#232946]">
                THE GAMING ERA
              </h2>
            </div>
            <div className="text-[10.5px] tracking-[0.2em] uppercase text-[#232946]/55">
              03 CORE SCENES
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-10">
            {CHAPTER_03_PANELS.map((panel, heroIdx) => (
              <article
                key={`ch3-list-${panel.id}`}
                data-cursor="open"
                onClick={() => openCh3DetailDirectly(CH3_HERO_TO_SLOT[heroIdx])}
                className="group flex flex-col justify-between bg-[#fbf9f3] border border-[#232946]/10 p-6 sm:p-7 transition-all duration-500 hover:border-[#232946]/35 hover:-translate-y-1 hover:shadow-[0_22px_44px_rgba(35,41,70,0.09)]"
              >
                <div>
                  <div className="flex items-center justify-between text-[10.5px] tracking-[0.22em] uppercase text-[#232946]/50 mb-5">
                    <span className="tabular-nums">{panel.counter}</span>
                    <span>2020</span>
                  </div>

                  <div className="h-56 sm:h-64 w-full bg-[#f3ede0] p-4 flex items-center justify-center overflow-hidden">
                    <div className="bg-[#fbf9f3] p-2.5 border-[4px] border-[#d4b472] shadow-[0_12px_26px_rgba(35,41,70,0.14)] max-h-full flex items-center justify-center">
                      <img
                        src={panel.src}
                        alt={panel.title}
                        className="max-h-44 w-auto object-contain transition-transform duration-500 group-hover:scale-[1.03]"
                      />
                    </div>
                  </div>

                  <h3 className="mt-6 font-oswald font-bold uppercase text-2xl sm:text-3xl tracking-[-0.01em] text-[#232946]">
                    {panel.title}
                  </h3>
                  <p className="mt-2 font-bn text-[14.5px] leading-relaxed text-[#232946]/72">
                    {panel.caption}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-[#232946]/10 flex items-center justify-between text-[10px] font-medium tracking-[0.22em] uppercase text-[#232946]">
                  <span>OPEN THIS SCENE</span>
                  <span className="transition-transform duration-300 group-hover:translate-x-1">
                    →
                  </span>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>

      {/* Chapter 03 Pure #fbf9f3 2-Column Museum Detail Page (exact 00:06 Zestwell inspiration!) */}
      <div
        data-overlay="true"
        data-open={ch3StoryExhibit !== null ? "true" : "false"}
        className="fixed inset-0 z-40 flex items-center justify-center bg-[#fbf9f3] text-[#232946] px-6 sm:px-12 md:px-16 py-10 overflow-y-auto transition-all duration-500 data-[open=false]:opacity-0 data-[open=false]:pointer-events-none data-[open=true]:opacity-100 data-[open=true]:pointer-events-auto"
      >
        {ch3StoryExhibit && (
          <div className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center">
            {/* Left Column: Large Honey-Oak Framed Comic Artwork + 01 / 03 Plate Caption */}
            <div className="lg:col-span-6 flex flex-col items-center">
              <div className="bg-[#fbf9f3] p-3.5 sm:p-5 border-[6px] border-[#d4b472] shadow-[0_30px_64px_rgba(35,41,70,0.16)]">
                <img
                  src={ch3StoryExhibit.src}
                  alt={ch3StoryExhibit.title}
                  className="max-h-[64vh] w-auto max-w-full object-contain block"
                />
              </div>
              <div className="mt-5 w-full max-w-md flex items-center justify-between text-[10.5px] tracking-[0.22em] uppercase text-[#232946]/55">
                <span className="tabular-nums">{ch3StoryExhibit.counter}</span>
                <span>{ch3StoryExhibit.contextTag ?? "2020 · CORONA LOCKDOWN"}</span>
              </div>
            </div>

            {/* Right Column: Giant Condensed Navy Title + Bangla Story + 3 Framed Scene Switcher Cards + CTA */}
            <div className="lg:col-span-6 text-left">
              <h2 className="font-oswald font-extrabold uppercase text-[clamp(2.5rem,4.4vw,4.1rem)] leading-[0.92] tracking-[-0.02em] text-[#232946]">
                {ch3StoryExhibit.title}
              </h2>
              <div className="mt-1.5 font-serif-editorial italic text-lg text-[#232946]/65">
                {ch3StoryExhibit.wallSubtitle ?? "Chapter 03 · The Gaming Era"}
              </div>

              <p className="mt-6 font-bn text-[17px] sm:text-[17.5px] leading-[1.95] text-[#2a2e38]">
                {ch3StoryExhibit.fullStory}
              </p>

              {/* 3 Framed Mini-Preview Scene Switcher Cards (Directly inspired by 00:06!) */}
              <div className="mt-8 pt-6 border-t border-[#232946]/12">
                <div className="text-[10px] font-medium tracking-[0.22em] uppercase text-[#232946]/55 mb-3">
                  CHAPTER 03 SCENES · SELECT PLATE
                </div>
                <div className="grid grid-cols-3 gap-3">
                  {CHAPTER_03_PANELS.map((scenePanel, heroIdx) => {
                    const slotIdx = CH3_HERO_TO_SLOT[heroIdx];
                    const isSelected = ch3StorySlot === slotIdx;
                    return (
                      <button
                        key={`mini-${scenePanel.id}`}
                        type="button"
                        data-cursor="open"
                        onClick={() => openCh3DetailDirectly(slotIdx)}
                        className={`flex flex-col items-center p-2.5 rounded-sm border transition-all text-center ${
                          isSelected
                            ? "border-[#232946] bg-[#f4eee0]"
                            : "border-[#232946]/15 bg-transparent hover:border-[#232946]/45"
                        }`}
                      >
                        <div className="h-12 w-full flex items-center justify-center overflow-hidden mb-2">
                          <img
                            src={scenePanel.src}
                            alt={scenePanel.indexLabel}
                            className="max-h-11 w-auto object-contain border-2 border-[#d4b472]"
                          />
                        </div>
                        <span className="text-[9.5px] font-medium tracking-[0.12em] uppercase text-[#232946] line-clamp-1">
                          {scenePanel.num} · {scenePanel.indexLabel.split(" ")[0]}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Bold Deep-Navy Action Bar + Clean Back Button */}
              <div className="mt-7 flex items-center gap-3">
                <button
                  type="button"
                  data-cursor="prev"
                  onClick={backToCh3Gallery}
                  className="px-5 py-3.5 border border-[#232946]/25 text-[10.5px] font-medium tracking-[0.2em] uppercase text-[#232946]/80 hover:bg-[#232946]/6 transition-colors whitespace-nowrap"
                >
                  ← Back
                </button>
                <button
                  type="button"
                  data-cursor="next"
                  onClick={nextCh3Scene}
                  className="flex-1 py-3.5 px-6 bg-[#232946] text-[#fbf9f3] text-[10.5px] font-medium tracking-[0.24em] uppercase hover:bg-[#30385e] transition-colors text-center"
                >
                  NEXT SCENE →
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Per-Chapter Morphing Spring-Physics Cursor */}
      <DynamicCursor
        activeSection={activeSection}
        hoverModeRef={cursorHoverRef}
      />

      {/* Post-Film 27.0s Seamless Music Continuation (Archive + Final Sanctuary) */}
      <SoundController ref={soundControllerRef} />

      {/* Seamless Scroll Runway (Hero -> Ch01 -> Ch02 -> Ch03 -> Ch04 -> Ch05 Phase 1 -> Ch05 Phase 2) */}
      <main className="relative z-18 w-full pointer-events-none">
        <section
          ref={heroZoneRef}
          className="relative w-full h-screen pointer-events-auto"
        />
        <div className="w-full h-[45vh]" aria-hidden="true" />
        <div ref={ch1RunwayRef} className="w-full h-[460vh]" />
        <div className="w-full h-[55vh]" aria-hidden="true" />
        <div ref={ch2RunwayRef} className="w-full h-[320vh]" />
        <div className="w-full h-[65vh]" aria-hidden="true" />
        <div ref={ch3RunwayRef} className="w-full h-[420vh]" />
        <div className="w-full h-[75vh]" aria-hidden="true" />
        <div ref={ch4RunwayRef} className="w-full h-[220vh]" />
        <div className="w-full h-[75vh]" aria-hidden="true" />
        <div ref={ch5RunwayRef} className="w-full h-[180vh]" />
        <div ref={ch5ExTransitionRef} className="w-full h-[65vh]" aria-hidden="true" />
        <Chapter05Exhibition onLightboxStateChange={handleCh5FloodChange} />
        <Chapter06SecondBeginning
          onSectionActiveChange={handleCh6ActiveChange}
          onLightboxStateChange={handleCh5FloodChange}
        />
        <Chapter07DiscoveringAI
          onSectionActiveChange={handleCh7ActiveChange}
          onLightboxStateChange={handleCh5FloodChange}
        />
        <Ch07ToCh08Transition onCursorSectionChange={handleBridgeSectionChange} />
        <Chapter08UntoldExpedition
          onSectionActiveChange={handleCh8ActiveChange}
          onCursorHoverChange={handleCursorHoverChange}
          onLightboxStateChange={handleCh5FloodChange}
        />
        <Chapter09BuildingAlone
          onSectionActiveChange={handleCh9ActiveChange}
          onTheaterStateChange={handleCh5FloodChange}
        />
        <Ch09ToCh10Portal onCursorSectionChange={handleBridgeSectionChange} />
        <Chapter10AiSpoiler
          onSectionActiveChange={handleCh10ActiveChange}
          onInspectStateChange={handleCh5FloodChange}
        />
        <Ch10ToCh11Crash onCursorSectionChange={handleBridgeSectionChange} />
        <Chapter11Disappeared
          onSectionActiveChange={handleCh11ActiveChange}
          onLightboxStateChange={handleCh5FloodChange}
        />
        <Ch11ToCh12Dawn onCursorSectionChange={handleBridgeSectionChange} />
        <Chapter12Finale
          onSectionActiveChange={handleCh12ActiveChange}
          onLightboxStateChange={handleCh5FloodChange}
          onReplayToTop={handleReplayToTop}
          onFilmStart={handleFinaleFilmStart}
          onFilmEnd={handleFinaleFilmEnd}
        />
        <CompleteArchiveGallery
          onSectionActiveChange={handleArchiveActiveChange}
          onLightboxStateChange={handleCh5FloodChange}
          onVideoLightboxChange={handleArchiveVideoLightbox}
        />
        <FinalSanctuary
          onSectionActiveChange={handleSanctuaryActiveChange}
          onReplayToTop={handleReplayToTop}
        />
      </main>
    </div>
  );
}
