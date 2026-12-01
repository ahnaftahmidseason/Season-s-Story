"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import gsap from "gsap";
import { CHAPTERS_DATA } from "@/data/chaptersData";

gsap.registerPlugin(ScrollTrigger);

interface CompleteArchiveGalleryProps {
  onSectionActiveChange?: (active: boolean) => void;
  onLightboxStateChange?: (open: boolean) => void;
  onVideoLightboxChange?: (playing: boolean) => void;
}

type EraKey = "overview" | "2020" | "2022" | "2024" | "2025" | "2026";

interface SpatialArchiveItem {
  id: string;
  kind: "image" | "video";
  src: string;
  era: Exclude<EraKey, "overview">;
  tag: string;
  chapterLabel: string;
  chapterTitleEn: string;
  title: string;
  story: string;
  x: number;
  y: number;
  width: number;
  estHeight: number;
}

const WORLD_W = 4200;
const WORLD_H = 2600;
const MIN_ZOOM = 0.45;
const MAX_ZOOM = 1.35;

const ERA_PRESETS: {
  id: EraKey;
  label: string;
  x: number;
  y: number;
  zoom: number;
}[] = [
  { id: "overview", label: "ALL", x: 2100, y: 1300, zoom: 0.46 },
  { id: "2020", label: "2020", x: 780, y: 740, zoom: 0.86 },
  { id: "2022", label: "2022", x: 820, y: 1900, zoom: 0.9 },
  { id: "2024", label: "2024", x: 2150, y: 800, zoom: 0.86 },
  { id: "2025", label: "2025", x: 2170, y: 1960, zoom: 0.9 },
  { id: "2026", label: "2026", x: 3430, y: 1080, zoom: 0.82 },
];

const ERA_WALL_LABELS: { x: number; y: number; year: string; title: string }[] = [
  { x: 220, y: 148, year: "2020 — 2021", title: "ORIGIN & FIRST SPARK" },
  { x: 240, y: 1410, year: "2022", title: "THREE STRIKES & SILENCE" },
  { x: 1640, y: 148, year: "2024", title: "COMEBACK, AI & EXPEDITION" },
  { x: 1630, y: 1580, year: "2025", title: "BUILDING ALONE & FILMS" },
  { x: 2920, y: 148, year: "2026", title: "AI SPOILER, CRASH & REBUILD" },
];

// Curated zero-overlap architectural placement across the 4200 x 2600 museum floor
const SPATIAL_LAYOUT: Record<
  string,
  { x: number; y: number; width: number; estHeight: number; era: Exclude<EraKey, "overview">; tagOverride?: string }
> = {
  // Wing 1: 2020–2021 (Ch 01–03)
  "ch01-1": { x: 220, y: 250, width: 325, estHeight: 185, era: "2020", tagOverride: "CH 01 · BEFORE EVERYTHING" },
  "ch01-2": { x: 615, y: 215, width: 240, estHeight: 300, era: "2020", tagOverride: "CH 01 · FEVER & THE CD" },
  "ch01-3": { x: 940, y: 225, width: 208, estHeight: 370, era: "2020", tagOverride: "CH 01 · VICE CITY" },
  "ch02-1": { x: 215, y: 545, width: 330, estHeight: 188, era: "2020", tagOverride: "CH 02 · FIRST WIFI" },
  "ch02-2": { x: 615, y: 590, width: 245, estHeight: 305, era: "2020", tagOverride: "CH 02 · FIRST YOUTUBE" },
  "ch02-3": { x: 1225, y: 245, width: 208, estHeight: 370, era: "2020", tagOverride: "CH 02 · DORAEMON SEARCH" },
  "ch03-1": { x: 215, y: 865, width: 355, estHeight: 160, era: "2020", tagOverride: "CH 03 · LOCKDOWN 2020" },
  "ch03-2": { x: 935, y: 695, width: 240, estHeight: 300, era: "2020", tagOverride: "CH 03 · FREE FIRE" },
  "ch03-3": { x: 1235, y: 710, width: 208, estHeight: 370, era: "2020", tagOverride: "CH 03 · BLUESTACKS" },

  // Wing 2: 2022 (Ch 04–05)
  "ch04-1": { x: 240, y: 1500, width: 330, estHeight: 188, era: "2022", tagOverride: "CH 04 · JUST FOR FUN" },
  "ch04-2": { x: 650, y: 1470, width: 245, estHeight: 305, era: "2022", tagOverride: "CH 04 · AMMU'S GMAIL" },
  "ch04-3": { x: 985, y: 1480, width: 210, estHeight: 374, era: "2022", tagOverride: "CH 04 · THREE STRIKES" },
  "ch04-4": { x: 240, y: 1835, width: 340, estHeight: 192, era: "2022", tagOverride: "CH 04 · REMOVED 2022" },
  "ch05-1": { x: 670, y: 1870, width: 212, estHeight: 376, era: "2022", tagOverride: "CH 05 · TWO YEARS AWAY" },
  "ch05-2": { x: 985, y: 1975, width: 345, estHeight: 196, era: "2022", tagOverride: "CH 05 · EMBER ALIVE" },

  // Wing 3: 2024 (Ch 06–08)
  "ch06-1": { x: 1640, y: 235, width: 210, estHeight: 374, era: "2024", tagOverride: "CH 06 · SECOND BEGINNING" },
  "ch06-2": { x: 1930, y: 245, width: 340, estHeight: 192, era: "2024", tagOverride: "CH 06 · FC MOBILE" },
  "ch06-3": { x: 2355, y: 225, width: 248, estHeight: 310, era: "2024", tagOverride: "CH 06 · CALL TO JABID" },
  "ch07-1": { x: 1930, y: 530, width: 340, estHeight: 192, era: "2024", tagOverride: "CH 07 · FIRST CHATGPT" },
  "ch07-2": { x: 1640, y: 695, width: 210, estHeight: 374, era: "2024", tagOverride: "CH 07 · AI RABBIT HOLE" },
  "ch07-3": { x: 2355, y: 615, width: 248, estHeight: 310, era: "2024", tagOverride: "CH 07 · FLIKI AI SPARK" },
  "ch08-1": { x: 1935, y: 830, width: 248, estHeight: 310, era: "2024", tagOverride: "CH 08 · UNTOLD EXPEDITION" },
  "ch08-2": { x: 2285, y: 1020, width: 345, estHeight: 196, era: "2024", tagOverride: "CH 08 · 30 VIDEOS" },
  "ch08-3": { x: 1640, y: 1150, width: 208, estHeight: 370, era: "2024", tagOverride: "CH 08 · 30K VIEWS" },

  // Wing 4: 2025 (Ch 09 + 2 Films)
  "ch09-1": { x: 1630, y: 1675, width: 335, estHeight: 190, era: "2025", tagOverride: "CH 09 · SSC & PATHS" },
  "ch09-2": { x: 2045, y: 1655, width: 212, estHeight: 376, era: "2025", tagOverride: "CH 09 · BUILDING ALONE" },
  "ch09-3": { x: 2340, y: 1675, width: 340, estHeight: 192, era: "2025", tagOverride: "CH 09 · DARK REELS" },
  "film-finale": { x: 1630, y: 2005, width: 355, estHeight: 200, era: "2025", tagOverride: "FILM · 0:27 SHORT FILM" },
  "film-water": { x: 2340, y: 2005, width: 345, estHeight: 196, era: "2025", tagOverride: "FILM · STILL FLOWING" },

  // Wing 5: 2026 (Ch 10–12)
  "ch10-1": { x: 2920, y: 245, width: 340, estHeight: 192, era: "2026", tagOverride: "CH 10 · MAC MINI M4" },
  "ch10-2": { x: 3340, y: 225, width: 212, estHeight: 376, era: "2026", tagOverride: "CH 10 · DAY ONE 5K" },
  "ch10-3": { x: 3630, y: 255, width: 340, estHeight: 192, era: "2026", tagOverride: "CH 10 · 30 DAYS LOCK-IN" },
  "ch10-4": { x: 2935, y: 540, width: 215, estHeight: 382, era: "2026", tagOverride: "CH 10 · 5K SUBS · 5 BRANDS" },
  "ch11-1": { x: 3240, y: 695, width: 335, estHeight: 190, era: "2026", tagOverride: "CH 11 · 9:00 PM REFRESH" },
  "ch11-2": { x: 3625, y: 585, width: 375, estHeight: 165, era: "2026", tagOverride: "CH 11 · CHANNEL REMOVED" },
  "ch11-3": { x: 3670, y: 860, width: 212, estHeight: 376, era: "2026", tagOverride: "CH 11 · CIRCUMVENTION" },
  "ch12-1": { x: 2920, y: 1140, width: 340, estHeight: 192, era: "2026", tagOverride: "CH 12 · SKILL REMAINS" },
  "ch12-2": { x: 3325, y: 1090, width: 250, estHeight: 312, era: "2026", tagOverride: "CH 12 · NEW BLUEPRINT" },
  "ch12-3": { x: 3655, y: 1380, width: 220, estHeight: 390, era: "2026", tagOverride: "CH 12 · ZERO IS NOT THE END" },
};

const EXTRA_FILMS = [
  {
    id: "film-finale",
    src: "/videos/cinematic_website_video.mp4",
    chapterLabel: "FINALE · ANIMATED SHORT FILM (0:27)",
    chapterTitleEn: "My Story in 27 Seconds",
    title: "এক নজরে আমার গল্প",
    story:
      "২০২০ থেকে ২০২৬—পুরো ছয় বছরের যাত্রার ২৭ সেকেন্ডের অ্যানিমেটেড শর্ট ফিল্ম। চ্যানেল হারানোর পরও স্কিল আর স্বপ্ন এখনো সামনে এগিয়ে চলেছে।",
  },
  {
    id: "film-water",
    src: "/videos/dark-teal-water.mp4",
    chapterLabel: "OUTRO · AMBIENT WATER LOOP",
    chapterTitleEn: "Still Flowing",
    title: "Dark Teal Water · গল্প এখনো চলছে",
    story:
      "সব ঝড় থেমে যাওয়ার পরের শান্ত প্রবাহ। প্রতিটা নতুন জয় আর অধ্যায় এই জীবন্ত আর্কাইভেই যুক্ত হতে থাকবে।",
  },
];

const ALL_SPATIAL_ITEMS: SpatialArchiveItem[] = [
  ...CHAPTERS_DATA.flatMap((chapter) =>
    chapter.panels.map((panel): SpatialArchiveItem => {
      const cfg = SPATIAL_LAYOUT[panel.id] ?? {
        x: 2000,
        y: 1200,
        width: 280,
        estHeight: 220,
        era: "2024",
      };
      return {
        id: panel.id,
        kind: "image",
        src: panel.src,
        era: cfg.era,
        tag: cfg.tagOverride ?? `CH ${chapter.num} · ${chapter.year}`,
        chapterLabel: `CHAPTER ${chapter.num} · ${chapter.year}`,
        chapterTitleEn: chapter.titleEn,
        title: panel.title,
        story: panel.story,
        x: cfg.x,
        y: cfg.y,
        width: cfg.width,
        estHeight: cfg.estHeight,
      };
    })
  ),
  ...EXTRA_FILMS.map((film): SpatialArchiveItem => {
    const cfg = SPATIAL_LAYOUT[film.id];
    return {
      id: film.id,
      kind: "video",
      src: film.src,
      era: cfg.era,
      tag: cfg.tagOverride ?? "FILM",
      chapterLabel: film.chapterLabel,
      chapterTitleEn: film.chapterTitleEn,
      title: film.title,
      story: film.story,
      x: cfg.x,
      y: cfg.y,
      width: cfg.width,
      estHeight: cfg.estHeight,
    };
  }),
];

/**
 * Complete Archive Gallery — Infinite 360° Draggable & Zoomable Museum Canvas
 * - Full-viewport (100vw x 100vh) spatial exhibition over a 4200 x 2600 architectural dot grid
 * - All 37 uncropped artworks + 2 silent looping preview videos grouped by era (2020–2026)
 * - 60 FPS rAF + lerp(0.08) inertial drag/throw physics, velocity skew (±1.8deg), zoom (0.45x–1.35x)
 * - Center-stage proximity focus + CSS Spotlight Hover + Live Mini-Map Radar + Era Fly-To shortcuts
 * - Full-Screen Director's Lightbox (← / → keyboard & click nav, ESC returns to exact coordinates)
 * - Clean `CONTINUE TO FINALE ↓` exit into `#landing-handoff`
 */
export default function CompleteArchiveGallery({
  onSectionActiveChange,
  onLightboxStateChange,
  onVideoLightboxChange,
}: CompleteArchiveGalleryProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const worldRef = useRef<HTMLDivElement | null>(null);
  const tileRefs = useRef<(HTMLElement | null)[]>([]);
  const radarBoxRef = useRef<HTMLDivElement | null>(null);
  const radarViewportRef = useRef<HTMLDivElement | null>(null);
  const handoffRef = useRef<HTMLDivElement | null>(null);
  const lightboxVideoRef = useRef<HTMLVideoElement | null>(null);
  const previewVideosRef = useRef<(HTMLVideoElement | null)[]>([]);

  const [activeEra, setActiveEra] = useState<EraKey>("2024");
  const [zoomPercent, setZoomPercent] = useState(74);
  const [isDraggingUI, setIsDraggingUI] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const sectionActiveCbRef = useRef(onSectionActiveChange);
  sectionActiveCbRef.current = onSectionActiveChange;
  const lightboxCbRef = useRef(onLightboxStateChange);
  lightboxCbRef.current = onLightboxStateChange;
  const videoLightboxCbRef = useRef(onVideoLightboxChange);
  videoLightboxCbRef.current = onVideoLightboxChange;

  // Camera state stored in refs for locked 60 FPS rAF physics (zero React re-renders per frame)
  const camRef = useRef({
    // World point currently centered in the viewport
    cx: 2150,
    cy: 920,
    targetCx: 2150,
    targetCy: 920,
    zoom: 0.74,
    targetZoom: 0.74,
    vx: 0,
    vy: 0,
    skewX: 0,
    skewY: 0,
    dragging: false,
    dragDistance: 0,
    lastPointerX: 0,
    lastPointerY: 0,
    inView: false,
    pinchStartDist: 0,
    pinchStartZoom: 0.74,
  });

  const clampCameraTargets = useCallback(() => {
    const cam = camRef.current;
    cam.targetZoom = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, cam.targetZoom));
    const marginX = 320;
    const marginY = 260;
    cam.targetCx = Math.min(WORLD_W - marginX, Math.max(marginX, cam.targetCx));
    cam.targetCy = Math.min(WORLD_H - marginY, Math.max(marginY, cam.targetCy));
  }, []);

  const flyToCoordinates = useCallback(
    (x: number, y: number, zoom?: number) => {
      const cam = camRef.current;
      cam.vx = 0;
      cam.vy = 0;
      cam.targetCx = x;
      cam.targetCy = y;
      if (typeof zoom === "number") {
        cam.targetZoom = zoom;
        setZoomPercent(Math.round(zoom * 100));
      }
      clampCameraTargets();
    },
    [clampCameraTargets]
  );

  const handleEraSelect = useCallback(
    (preset: (typeof ERA_PRESETS)[number]) => {
      setActiveEra(preset.id);
      flyToCoordinates(preset.x, preset.y, preset.zoom);
    },
    [flyToCoordinates]
  );

  const adjustZoom = useCallback(
    (delta: number) => {
      const cam = camRef.current;
      const next = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, cam.targetZoom + delta));
      cam.targetZoom = next;
      setZoomPercent(Math.round(next * 100));
      clampCameraTargets();
    },
    [clampCameraTargets]
  );

  const openLightbox = useCallback((idx: number) => {
    // Ignore accidental click right after dragging the canvas
    if (camRef.current.dragDistance > 8) return;
    setLightboxIndex(idx);
    lightboxCbRef.current?.(true);
    const item = ALL_SPATIAL_ITEMS[idx];
    videoLightboxCbRef.current?.(item?.kind === "video");
  }, []);

  const closeLightbox = useCallback(() => {
    setLightboxIndex(null);
    lightboxCbRef.current?.(false);
    videoLightboxCbRef.current?.(false);
  }, []);

  const stepLightbox = useCallback((delta: -1 | 1) => {
    setLightboxIndex((prev) => {
      if (prev === null) return prev;
      const nextIdx =
        (prev + delta + ALL_SPATIAL_ITEMS.length) % ALL_SPATIAL_ITEMS.length;
      videoLightboxCbRef.current?.(ALL_SPATIAL_ITEMS[nextIdx]?.kind === "video");
      return nextIdx;
    });
  }, []);

  const handleContinueToHandoff = useCallback(() => {
    const target = handoffRef.current;
    if (!target) return;
    target.scrollIntoView({ behavior: "smooth", block: "start" });
  }, []);

  // Section cursor activation + pause background videos when off-screen
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const trigger = ScrollTrigger.create({
      trigger: section,
      start: "top 65%",
      end: "bottom 25%",
      onEnter: () => sectionActiveCbRef.current?.(true),
      onEnterBack: () => sectionActiveCbRef.current?.(true),
      onLeaveBack: () => sectionActiveCbRef.current?.(false),
    });

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = Boolean(entries[0]?.isIntersecting);
        camRef.current.inView = visible;
        previewVideosRef.current.forEach((vid) => {
          if (!vid) return;
          if (visible) {
            void vid.play().catch(() => {});
          } else {
            vid.pause();
          }
        });
      },
      { rootMargin: "200px 0px" }
    );
    observer.observe(section);

    return () => {
      trigger.kill();
      observer.disconnect();
    };
  }, []);

  // Main 60 FPS Spatial Physics, Proximity Focus & Live Mini-Map Radar Loop
  useEffect(() => {
    const viewport = viewportRef.current;
    const world = worldRef.current;
    if (!viewport || !world) return;

    // Initial responsive zoom on smaller screens
    if (window.innerWidth < 768) {
      camRef.current.zoom = 0.56;
      camRef.current.targetZoom = 0.56;
      setZoomPercent(56);
    }

    let rafId = 0;

    const tick = () => {
      rafId = requestAnimationFrame(tick);
      const cam = camRef.current;
      if (!cam.inView && !cam.dragging) return;

      // Inertial throw deceleration when released
      if (!cam.dragging) {
        cam.targetCx += cam.vx;
        cam.targetCy += cam.vy;
        cam.vx *= 0.92;
        cam.vy *= 0.92;
        if (Math.abs(cam.vx) < 0.05) cam.vx = 0;
        if (Math.abs(cam.vy) < 0.05) cam.vy = 0;
        clampCameraTargets();
      }

      // Silky lerp 0.08 camera smoothing
      const prevCx = cam.cx;
      const prevCy = cam.cy;
      cam.cx += (cam.targetCx - cam.cx) * 0.08;
      cam.cy += (cam.targetCy - cam.cy) * 0.08;
      cam.zoom += (cam.targetZoom - cam.zoom) * 0.08;

      // Subtle velocity tilt (skewX / skewY clamped to ±1.8deg)
      const dx = cam.cx - prevCx;
      const dy = cam.cy - prevCy;
      const targetSkewX = Math.max(-1.8, Math.min(1.8, -dx * 0.045));
      const targetSkewY = Math.max(-1.8, Math.min(1.8, -dy * 0.045));
      cam.skewX += (targetSkewX - cam.skewX) * 0.14;
      cam.skewY += (targetSkewY - cam.skewY) * 0.14;

      const vw = viewport.clientWidth || window.innerWidth;
      const vh = viewport.clientHeight || window.innerHeight;

      // Transform world so (cam.cx, cam.cy) sits dead-center of viewport
      const tx = vw * 0.5 - cam.cx * cam.zoom;
      const ty = vh * 0.5 - cam.cy * cam.zoom;
      world.style.transform = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0) scale(${cam.zoom.toFixed(4)}) skew(${cam.skewX.toFixed(2)}deg, ${cam.skewY.toFixed(2)}deg)`;

      // Update Center-Stage Proximity Focus (opacity: 0.65 -> 1.0, scale: 0.985 -> 1.03)
      const normRadius = Math.hypot(vw * 0.52, vh * 0.52);
      for (let i = 0; i < ALL_SPATIAL_ITEMS.length; i++) {
        const el = tileRefs.current[i];
        if (!el) continue;
        const item = ALL_SPATIAL_ITEMS[i];
        const screenX = (item.x + item.width * 0.5) * cam.zoom + tx;
        const screenY = (item.y + item.estHeight * 0.5) * cam.zoom + ty;
        const dist = Math.hypot(screenX - vw * 0.5, screenY - vh * 0.5);
        const closeness = Math.max(0, 1 - dist / Math.max(1, normRadius));
        const op = 0.65 + closeness * 0.35;
        const sc = 0.985 + closeness * 0.045;
        el.style.opacity = op.toFixed(3);
        el.style.transform = `scale(${sc.toFixed(4)})`;
      }

      // Update Live Mini-Map Radar Viewport Rectangle (zero React state churn)
      const radarVp = radarViewportRef.current;
      if (radarVp) {
        const viewWorldW = vw / cam.zoom;
        const viewWorldH = vh / cam.zoom;
        const leftPct = ((cam.cx - viewWorldW * 0.5) / WORLD_W) * 100;
        const topPct = ((cam.cy - viewWorldH * 0.5) / WORLD_H) * 100;
        const widthPct = Math.min(100, (viewWorldW / WORLD_W) * 100);
        const heightPct = Math.min(100, (viewWorldH / WORLD_H) * 100);
        radarVp.style.left = `${Math.max(0, Math.min(100 - widthPct, leftPct)).toFixed(2)}%`;
        radarVp.style.top = `${Math.max(0, Math.min(100 - heightPct, topPct)).toFixed(2)}%`;
        radarVp.style.width = `${widthPct.toFixed(2)}%`;
        radarVp.style.height = `${heightPct.toFixed(2)}%`;
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [clampCameraTargets]);

  // Pointer Drag + Throw + Ctrl/Pinch Zoom handlers on Viewport
  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;

    const onPointerDown = (e: PointerEvent) => {
      // Don't hijack clicks on floating HUD buttons or radar
      const target = e.target as HTMLElement | null;
      if (target?.closest("[data-spatial-hud]")) return;

      const cam = camRef.current;
      cam.dragging = true;
      cam.dragDistance = 0;
      cam.vx = 0;
      cam.vy = 0;
      cam.lastPointerX = e.clientX;
      cam.lastPointerY = e.clientY;
      setIsDraggingUI(true);
    };

    const onPointerMove = (e: PointerEvent) => {
      const cam = camRef.current;
      if (!cam.dragging) return;
      const dx = e.clientX - cam.lastPointerX;
      const dy = e.clientY - cam.lastPointerY;
      cam.lastPointerX = e.clientX;
      cam.lastPointerY = e.clientY;
      cam.dragDistance += Math.hypot(dx, dy);

      const invZ = 1 / Math.max(MIN_ZOOM, cam.zoom);
      cam.targetCx -= dx * invZ;
      cam.targetCy -= dy * invZ;
      // Record smoothed throw velocity for inertial glide on release
      cam.vx = -dx * invZ * 0.92;
      cam.vy = -dy * invZ * 0.92;
      clampCameraTargets();
    };

    const onPointerUp = () => {
      const cam = camRef.current;
      if (!cam.dragging) return;
      cam.dragging = false;
      setIsDraggingUI(false);
    };

    // Ctrl + Wheel (or Trackpad Pinch) zooms smoothly; normal wheel scrolls page naturally
    const onWheel = (e: WheelEvent) => {
      if (!e.ctrlKey && !e.metaKey) return;
      e.preventDefault();
      const delta = -e.deltaY * 0.0022;
      const cam = camRef.current;
      cam.targetZoom = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, cam.targetZoom + delta));
      setZoomPercent(Math.round(cam.targetZoom * 100));
      clampCameraTargets();
    };

    // Two-finger mobile pinch zoom
    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length === 2) {
        const d = Math.hypot(
          e.touches[0].clientX - e.touches[1].clientX,
          e.touches[0].clientY - e.touches[1].clientY
        );
        camRef.current.pinchStartDist = d;
        camRef.current.pinchStartZoom = camRef.current.targetZoom;
      }
    };

    const onTouchMove = (e: TouchEvent) => {
      if (e.touches.length === 2 && camRef.current.pinchStartDist > 0) {
        e.preventDefault();
        const d = Math.hypot(
          e.touches[0].clientX - e.touches[1].clientX,
          e.touches[0].clientY - e.touches[1].clientY
        );
        const ratio = d / camRef.current.pinchStartDist;
        const next = Math.min(
          MAX_ZOOM,
          Math.max(MIN_ZOOM, camRef.current.pinchStartZoom * ratio)
        );
        camRef.current.targetZoom = next;
        setZoomPercent(Math.round(next * 100));
        clampCameraTargets();
      }
    };

    viewport.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerup", onPointerUp);
    window.addEventListener("pointercancel", onPointerUp);
    viewport.addEventListener("wheel", onWheel, { passive: false });
    viewport.addEventListener("touchstart", onTouchStart, { passive: true });
    viewport.addEventListener("touchmove", onTouchMove, { passive: false });

    return () => {
      viewport.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("pointercancel", onPointerUp);
      viewport.removeEventListener("wheel", onWheel);
      viewport.removeEventListener("touchstart", onTouchStart);
      viewport.removeEventListener("touchmove", onTouchMove);
    };
  }, [clampCameraTargets]);

  // Mini-Map Radar click-to-fly handler
  const handleRadarJump = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      e.stopPropagation();
      const box = radarBoxRef.current;
      if (!box) return;
      const rect = box.getBoundingClientRect();
      const nx = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
      const ny = Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height));
      flyToCoordinates(nx * WORLD_W, ny * WORLD_H);
    },
    [flyToCoordinates]
  );

  // Lightbox keyboard browsing & video unmute
  useEffect(() => {
    if (lightboxIndex === null) return;
    const vid = lightboxVideoRef.current;
    if (vid) {
      vid.currentTime = 0;
      vid.muted = false;
      vid.volume = 1;
      void vid.play().catch(() => {
        vid.muted = true;
        void vid.play().catch(() => {});
      });
    }
  }, [lightboxIndex]);

  useEffect(() => {
    if (lightboxIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        closeLightbox();
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        stepLightbox(1);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        stepLightbox(-1);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [lightboxIndex, closeLightbox, stepLightbox]);

  const activeItem = useMemo(
    () => (lightboxIndex !== null ? ALL_SPATIAL_ITEMS[lightboxIndex] ?? null : null),
    [lightboxIndex]
  );

  let videoCounter = 0;

  return (
    <section
      ref={sectionRef}
      id="complete-archive"
      aria-label="Complete Archive — 360° Interactive Spatial Museum Canvas"
      className="relative w-full bg-[#050607] text-[#f3f1eb] pointer-events-auto"
    >
      {/* Full-Viewport (100vw x 100vh) Interactive 2D Spatial Free-Roam Exhibition Canvas */}
      <div
        ref={viewportRef}
        data-cursor="drag"
        className={`relative w-full h-screen overflow-hidden bg-[#050607] select-none touch-none ${
          isDraggingUI ? "cursor-grabbing" : "cursor-grab"
        }`}
      >
        {/* Whisper-subtle architectural dot grid backdrop */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-45"
          style={{
            backgroundImage:
              "radial-gradient(rgba(243, 241, 235, 0.14) 1px, transparent 1px)",
            backgroundSize: "34px 34px",
          }}
        />

        {/* Soft Obsidian Museum Edge Vignette */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-20"
          style={{
            background:
              "radial-gradient(ellipse 74% 68% at 50% 50%, rgba(5, 6, 7, 0) 56%, rgba(5, 6, 7, 0.82) 100%)",
          }}
        />

        {/* =========================================================
            THE 4200 x 2600 SPATIAL MUSEUM WORLD
           ========================================================= */}
        <div
          ref={worldRef}
          className="spatial-canvas-stage absolute top-0 left-0 origin-top-left will-change-transform"
          style={{ width: `${WORLD_W}px`, height: `${WORLD_H}px` }}
        >
          {/* Architectural Era Wing Labels Etched on the Canvas Floor */}
          {ERA_WALL_LABELS.map((marker) => (
            <div
              key={marker.year}
              aria-hidden="true"
              className="pointer-events-none absolute flex items-center gap-4"
              style={{ left: `${marker.x}px`, top: `${marker.y}px` }}
            >
              <span className="font-syne font-extrabold text-[28px] tracking-[-0.03em] text-[#f3f1eb]/18">
                {marker.year}
              </span>
              <span className="w-10 h-px bg-[#f4d58d]/22" />
              <span className="font-jetbrains text-[10.5px] tracking-[0.32em] uppercase text-[#f4d58d]/42">
                {marker.title}
              </span>
            </div>
          ))}

          {/* All 37 Uncropped Comic Artworks + 2 Silent Looping Preview Videos */}
          {ALL_SPATIAL_ITEMS.map((item, idx) => {
            const vidSlot = item.kind === "video" ? videoCounter++ : -1;
            return (
              <figure
                key={item.id}
                ref={(el) => {
                  tileRefs.current[idx] = el;
                }}
                data-cursor="open"
                role="button"
                tabIndex={0}
                aria-label={`Open ${item.title} (${item.chapterLabel})`}
                onClick={(e) => {
                  e.stopPropagation();
                  openLightbox(idx);
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    openLightbox(idx);
                  }
                }}
                className="spatial-tile group absolute overflow-hidden transition-[filter,box-shadow] duration-400 hover:z-30 focus:outline-none will-change-transform"
                style={{
                  left: `${item.x}px`,
                  top: `${item.y}px`,
                  width: `${item.width}px`,
                  boxShadow: "0 22px 60px rgba(0, 0, 0, 0.65)",
                }}
              >
                {/* Whisper-thin golden spotlight rim on hover */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 z-20 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                  style={{
                    boxShadow: "inset 0 0 0 1px rgba(244, 213, 141, 0.48)",
                  }}
                />

                {item.kind === "video" ? (
                  <video
                    ref={(el) => {
                      if (vidSlot >= 0) previewVideosRef.current[vidSlot] = el;
                    }}
                    src={item.src}
                    muted
                    loop
                    playsInline
                    preload="metadata"
                    draggable={false}
                    className="block w-full h-auto pointer-events-none"
                  />
                ) : (
                  <img
                    src={item.src}
                    alt={`${item.title} — ${item.chapterLabel}`}
                    loading="lazy"
                    decoding="async"
                    draggable={false}
                    className="block w-full h-auto pointer-events-none"
                  />
                )}

                {/* Crisp Minimal Tag Revealed on Hover */}
                <figcaption
                  className="pointer-events-none absolute inset-x-0 bottom-0 z-10 px-3 pb-2.5 pt-9 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end justify-between gap-2"
                  style={{
                    background:
                      "linear-gradient(180deg, rgba(5, 6, 7, 0) 0%, rgba(5, 6, 7, 0.86) 100%)",
                  }}
                >
                  <span className="font-jetbrains text-[9px] tracking-[0.22em] uppercase text-[#f4d58d]">
                    {item.tag}
                  </span>
                  {item.kind === "video" && (
                    <span className="font-jetbrains text-[8.5px] tracking-[0.18em] uppercase text-[#f3f1eb]/80">
                      ▶ LOOP
                    </span>
                  )}
                </figcaption>
              </figure>
            );
          })}
        </div>

        {/* =========================================================
            FLOATING HUD: TOP-LEFT TITLE + TOP-CENTER ERA SHORTCUTS
           ========================================================= */}
        <div
          data-spatial-hud
          className="pointer-events-none absolute top-6 sm:top-7 inset-x-5 sm:inset-x-9 z-30 flex flex-col md:flex-row items-start md:items-center justify-between gap-4"
        >
          {/* Minimal Archive Identity */}
          <div className="flex flex-col">
            <span className="font-jetbrains text-[9.5px] tracking-[0.32em] uppercase text-[#f4d58d]/80">
              360° SPATIAL ARCHIVE · 39 WORKS
            </span>
            <h2 className="mt-1 font-syne font-extrabold text-[15px] sm:text-[17px] tracking-[-0.01em] text-[#f3f1eb]">
              THE COMPLETE{" "}
              <span className="font-editorial italic font-normal text-[#f4d58d] text-[19px]">
                Archive
              </span>
            </h2>
          </div>

          {/* Era Shortcuts (Top-Center) */}
          <nav
            aria-label="Fly camera to story era"
            className="pointer-events-auto flex flex-wrap items-center gap-1 sm:gap-1.5 px-2.5 py-1.5 rounded-full border border-[#f3f1eb]/12 bg-[#050607]/75 backdrop-blur-md"
          >
            {ERA_PRESETS.map((preset) => {
              const isCurrent = activeEra === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => handleEraSelect(preset)}
                  className={`px-2.5 sm:px-3 py-1 rounded-full font-jetbrains text-[9.5px] sm:text-[10px] tracking-[0.22em] uppercase transition-colors ${
                    isCurrent
                      ? "bg-[#f4d58d]/18 text-[#f4d58d]"
                      : "text-[#f3f1eb]/58 hover:text-[#f3f1eb]"
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
          </nav>

          {/* Zoom Controls (+ / −) Top-Right */}
          <div className="pointer-events-auto hidden md:flex items-center gap-2 px-3 py-1.5 rounded-full border border-[#f3f1eb]/12 bg-[#050607]/75 backdrop-blur-md font-jetbrains text-[10px] tracking-[0.2em] text-[#f3f1eb]/80">
            <button
              type="button"
              aria-label="Zoom out"
              onClick={() => adjustZoom(-0.18)}
              className="w-6 h-6 flex items-center justify-center rounded-full hover:bg-[#f3f1eb]/10 hover:text-[#f4d58d] transition-colors text-[14px] leading-none"
            >
              −
            </button>
            <span className="min-w-[42px] text-center text-[#f3f1eb]/65">
              {zoomPercent}%
            </span>
            <button
              type="button"
              aria-label="Zoom in"
              onClick={() => adjustZoom(0.18)}
              className="w-6 h-6 flex items-center justify-center rounded-full hover:bg-[#f3f1eb]/10 hover:text-[#f4d58d] transition-colors text-[14px] leading-none"
            >
              +
            </button>
          </div>
        </div>

        {/* =========================================================
            BOTTOM HUD: HINT LEFT · CONTINUE CENTER · LIVE MINI-MAP RIGHT
           ========================================================= */}
        <div
          data-spatial-hud
          className="pointer-events-none absolute bottom-6 sm:bottom-7 inset-x-5 sm:inset-x-9 z-30 flex items-end justify-between gap-4"
        >
          {/* Left: Subtle Drag / Zoom Hint + Mobile Zoom Controls */}
          <div className="flex flex-col gap-2">
            <div className="pointer-events-auto flex md:hidden items-center gap-1.5 px-2.5 py-1 rounded-full border border-[#f3f1eb]/14 bg-[#050607]/80 backdrop-blur-md font-jetbrains text-[10px] text-[#f3f1eb]/80">
              <button
                type="button"
                aria-label="Zoom out"
                onClick={() => adjustZoom(-0.18)}
                className="w-6 h-6 flex items-center justify-center"
              >
                −
              </button>
              <span className="text-[9.5px] text-[#f3f1eb]/65">{zoomPercent}%</span>
              <button
                type="button"
                aria-label="Zoom in"
                onClick={() => adjustZoom(0.18)}
                className="w-6 h-6 flex items-center justify-center"
              >
                +
              </button>
            </div>
            <span className="hidden sm:block font-jetbrains text-[9.5px] tracking-[0.24em] uppercase text-[#f3f1eb]/42">
              DRAG ANYWHERE · CTRL + SCROLL TO ZOOM
            </span>
          </div>

          {/* Bottom-Center: Clean Floating Exit Control -> #landing-handoff */}
          <button
            type="button"
            onClick={handleContinueToHandoff}
            className="pointer-events-auto px-5 sm:px-6 py-2.5 rounded-full border border-[#f3f1eb]/16 bg-[#050607]/78 backdrop-blur-md font-jetbrains text-[9.5px] sm:text-[10px] tracking-[0.26em] uppercase text-[#f3f1eb]/85 hover:border-[#f4d58d]/65 hover:text-[#f4d58d] transition-all duration-300"
          >
            CONTINUE TO FINALE ↓
          </button>

          {/* Bottom-Right: Interactive Live Mini-Map Radar (160px x 100px) */}
          <div
            ref={radarBoxRef}
            onPointerDown={handleRadarJump}
            role="region"
            aria-label="Interactive archive mini-map radar — click to navigate"
            className="pointer-events-auto hidden sm:block relative w-[160px] h-[100px] rounded-[4px] border border-[#f3f1eb]/16 bg-[#050607]/82 backdrop-blur-md overflow-hidden cursor-pointer"
            style={{ boxShadow: "0 14px 40px rgba(0, 0, 0, 0.72)" }}
          >
            {/* Tiny dots representing all 39 spatial pieces */}
            {ALL_SPATIAL_ITEMS.map((item) => (
              <span
                key={`dot-${item.id}`}
                aria-hidden="true"
                className="pointer-events-none absolute rounded-full"
                style={{
                  left: `${((item.x + item.width * 0.5) / WORLD_W) * 100}%`,
                  top: `${((item.y + item.estHeight * 0.5) / WORLD_H) * 100}%`,
                  width: item.kind === "video" ? "3.5px" : "2.5px",
                  height: item.kind === "video" ? "3.5px" : "2.5px",
                  backgroundColor:
                    item.kind === "video"
                      ? "#5eead4"
                      : item.era === "2026"
                        ? "#f4d58d"
                        : "rgba(243, 241, 235, 0.58)",
                  transform: "translate(-50%, -50%)",
                }}
              />
            ))}

            {/* Glowing Ivory Live Viewport Tracker Rectangle */}
            <div
              ref={radarViewportRef}
              aria-hidden="true"
              className="pointer-events-none absolute border border-[#fff9ee]/85 bg-[#fff9ee]/[0.08]"
              style={{
                boxShadow: "0 0 12px rgba(244, 213, 141, 0.35)",
              }}
            />

            <span className="pointer-events-none absolute bottom-1 right-1.5 font-jetbrains text-[7.5px] tracking-[0.2em] uppercase text-[#f3f1eb]/35">
              RADAR
            </span>
          </div>
        </div>
      </div>

      {/* =========================================================
          CLEAN BOTTOM HANDOFF ANCHOR (ZERO-SEAM TRANSITION INTO SANCTUARY)
         ========================================================= */}
      <div
        ref={handoffRef}
        id="landing-handoff"
        className="relative w-full h-0"
      />

      {/* =========================================================
          FULL-SCREEN DIRECTOR'S LIGHTBOX (RETURNS TO EXACT COORDS)
         ========================================================= */}
      {activeItem && lightboxIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeItem.title}
          onClick={closeLightbox}
          className="fixed inset-0 z-[95] flex flex-col justify-between bg-[#050607]/96 backdrop-blur-md px-5 sm:px-10 py-6 sm:py-8 overflow-y-auto"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[1440px] mx-auto flex items-center justify-between gap-4 font-jetbrains text-[10px] sm:text-[10.5px] tracking-[0.26em] uppercase"
          >
            <span className="text-[#f4d58d]/85">
              {String(lightboxIndex + 1).padStart(2, "0")} /{" "}
              {String(ALL_SPATIAL_ITEMS.length).padStart(2, "0")} ·{" "}
              {activeItem.chapterLabel}
            </span>
            <button
              type="button"
              onClick={closeLightbox}
              className="text-[#f3f1eb]/65 hover:text-[#f4d58d] transition-colors py-1"
            >
              CLOSE · ESC
            </button>
          </div>

          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[1440px] mx-auto my-auto py-6 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center"
          >
            <div className="lg:col-span-8 flex items-center justify-center">
              {activeItem.kind === "video" ? (
                <video
                  key={activeItem.id}
                  ref={lightboxVideoRef}
                  src={activeItem.src}
                  controls
                  autoPlay
                  playsInline
                  className="max-h-[76vh] max-w-full w-auto object-contain"
                  style={{
                    boxShadow:
                      "0 0 0 1px rgba(244, 213, 141, 0.18), 0 36px 100px rgba(0, 0, 0, 0.85)",
                  }}
                />
              ) : (
                <img
                  key={activeItem.id}
                  src={activeItem.src}
                  alt={activeItem.title}
                  className="max-h-[78vh] max-w-full w-auto object-contain"
                  style={{
                    boxShadow:
                      "0 0 0 1px rgba(243, 241, 235, 0.12), 0 36px 100px rgba(0, 0, 0, 0.85)",
                  }}
                />
              )}
            </div>

            <div className="lg:col-span-4 flex flex-col items-start text-left">
              <span className="font-jetbrains text-[10px] tracking-[0.28em] uppercase text-[#f4d58d]/80">
                {activeItem.chapterLabel}
              </span>
              <span className="mt-1.5 font-editorial italic text-[17px] text-[#f3f1eb]/60">
                {activeItem.chapterTitleEn}
              </span>

              <h3
                className="mt-4 font-bn font-semibold tracking-[-0.01em] leading-[1.28] text-[#f3f1eb]"
                style={{ fontSize: "clamp(1.45rem, 2.4vw, 2.15rem)" }}
              >
                {activeItem.title}
              </h3>

              <p className="mt-5 font-bn text-[16px] sm:text-[16.5px] leading-[1.92] text-[#c7cdd4] max-w-[40ch]">
                {activeItem.story}
              </p>

              <div className="mt-8 pt-6 border-t border-[#f3f1eb]/10 w-full flex items-center justify-between gap-4 font-jetbrains text-[10.5px] tracking-[0.24em] uppercase">
                <button
                  type="button"
                  data-cursor="prev"
                  onClick={() => stepLightbox(-1)}
                  className="text-[#f3f1eb]/75 hover:text-[#f4d58d] transition-colors py-1.5"
                >
                  ← PREV
                </button>
                <span className="text-[#f3f1eb]/30 text-[9.5px] hidden sm:inline">
                  USE ← / → KEYS
                </span>
                <button
                  type="button"
                  data-cursor="next"
                  onClick={() => stepLightbox(1)}
                  className="text-[#f3f1eb]/75 hover:text-[#f4d58d] transition-colors py-1.5"
                >
                  NEXT →
                </button>
              </div>
            </div>
          </div>

          <div className="h-2 shrink-0" aria-hidden="true" />
        </div>
      )}
    </section>
  );
}
