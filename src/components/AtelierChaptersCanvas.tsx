"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
  CHAPTER_01_PANELS,
  CHAPTER_02_PANELS,
  CHAPTER_03_ROTUNDA_EXHIBITS,
} from "@/data/storyChaptersData";
import type { CursorHoverMode } from "@/components/DynamicCursor";

export interface ChaptersRuntimeState {
  stageReveal: number;
  ch1Progress: number;
  ch1ActiveIndex: number;
  ch1ToCh2: number;
  ch2ScrollProgress: number;
  ch2DragOffset: number;
  ch2ZoomedIndex: number | null;
  ch2ToCh3: number;
  ch3ScrollProgress: number;
  ch3DragOffset: number;
  ch3ZoomedIndex: number | null; // 0..11 rotunda slot index
  ch3StoryOpenIndex: number | null; // 0..11 rotunda slot index
  ch3ToCh4: number;
  scrollVelocity: number;
  mouseX: number;
  mouseY: number;
}

interface AtelierChaptersCanvasProps {
  active?: boolean;
  stateRef: React.MutableRefObject<ChaptersRuntimeState>;
  onSelectCh1Panel: (idx: number) => void;
  onSelectCh2Panel: (idx: number) => void;
  onStepBackCh2: () => void;
  onCh3FrameClick: (slotIdx: number) => void;
  onStepBackCh3: () => void;
  onCh3CenteredHoverChange: (hovered: boolean) => void;
  onCursorHoverChange: (mode: CursorHoverMode) => void;
}

const NO_RAYCAST: THREE.Object3D["raycast"] = () => {};
const TWO_PI = Math.PI * 2;

function smoothstep(e0: number, e1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - e0) / (e1 - e0)));
  return t * t * (3 - 2 * t);
}

function easeInOutCubic(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
}

function damp(current: number, target: number, factor60: number, dt: number): number {
  const k = 1 - Math.pow(1 - factor60, Math.min(dt, 0.05) * 60);
  return current + (target - current) * k;
}

/** Shortest angular target equivalent to targetAngle (mod 2π) relative to currentAngle */
function nearestAngle(currentAngle: number, targetAngle: number): number {
  let diff = ((targetAngle - currentAngle + Math.PI) % TWO_PI + TWO_PI) % TWO_PI - Math.PI;
  if (diff < -Math.PI) diff += TWO_PI;
  return currentAngle + diff;
}

function createCurvedTileGeometry(
  width: number,
  height: number,
  radius: number,
  segmentsX = 14
): THREE.BufferGeometry {
  const geo = new THREE.PlaneGeometry(width, height, segmentsX, 1);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const a = x / radius;
    pos.setXYZ(i, Math.sin(a) * radius, y, radius - Math.cos(a) * radius);
  }
  geo.computeVertexNormals();
  geo.computeBoundingBox();
  geo.computeBoundingSphere();
  return geo;
}

/** Paint 3-line Zestwell-inspired museum wall typography beneath each rotunda frame */
function paintRotundaWallLabel(
  canvas: HTMLCanvasElement,
  title: string,
  subtitle: string,
  meta: string
): void {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);

  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";

  // Line 1: Crisp dark-navy title
  ctx.fillStyle = "rgba(35, 41, 70, 0.94)";
  ctx.font = '600 34px "Space Grotesk", sans-serif';
  ctx.fillText(title, 28, 52);

  // Line 2: Refined italic serif subtitle
  ctx.fillStyle = "rgba(35, 41, 70, 0.68)";
  ctx.font = 'italic 400 34px "Instrument Serif", Georgia, serif';
  ctx.fillText(subtitle, 28, 96);

  // Line 3: Tiny tracked archival metadata
  ctx.fillStyle = "rgba(35, 41, 70, 0.44)";
  ctx.font = '500 20px "Space Grotesk", sans-serif';
  ctx.fillText(meta, 28, 134);
}

/* =========================================================
   SHADERS
   ========================================================= */
const SIMPLE_VERTEX = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

// Chapter 01 Shaders (Untouched)
const CH1_FLOOR_FRAGMENT = /* glsl */ `
  uniform float uOpacity;
  uniform float uOverhead;
  varying vec2 vUv;
  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }
  void main() {
    if (uOpacity < 0.005) discard;
    vec2 p = (vUv - 0.5) * 2.0;
    float d = length(vec2(p.x * 0.92, p.y * 1.05));
    float pool = exp(-d * d * 4.8);
    float outerFalloff = exp(-d * d * 1.45);
    float grain = (hash(floor(vUv * 420.0)) - 0.5) * 0.014;

    vec3 voidBlack = vec3(0.0196, 0.0196, 0.0196);
    vec3 warmBeige = vec3(0.43, 0.382, 0.32);
    vec3 softUmber = vec3(0.11, 0.098, 0.084);

    vec3 col = voidBlack;
    col = mix(col, softUmber, outerFalloff * 0.85);
    col = mix(col, warmBeige, pool * (0.68 + uOverhead * 0.24));
    col += grain * (pool + 0.15);
    gl_FragColor = vec4(col, uOpacity);
  }
`;

const CH1_SHADOW_FRAGMENT = /* glsl */ `
  uniform float uOpacity;
  varying vec2 vUv;
  void main() {
    if (uOpacity < 0.005) discard;
    vec2 pContact = (vUv - vec2(0.5, 0.56)) * 2.0;
    float contactAO = exp(-dot(pContact * vec2(2.2, 2.4), pContact * vec2(2.2, 2.4)));
    vec2 pCast = (vUv - vec2(0.5, 0.44)) * 2.0;
    float castShadow = smoothstep(1.0, 0.12, length(pCast * vec2(1.15, 0.72)));
    float alpha = clamp(contactAO * 0.72 + castShadow * 0.56, 0.0, 0.9) * uOpacity;
    gl_FragColor = vec4(0.008, 0.008, 0.008, alpha);
  }
`;

const SILHOUETTE_VERTEX = /* glsl */ `
  varying vec3 vNormalView;
  varying vec3 vViewPos;
  varying float vWorldY;
  void main() {
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vWorldY = worldPos.y;
    vec4 mvPos = viewMatrix * worldPos;
    vViewPos = -mvPos.xyz;
    vNormalView = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * mvPos;
  }
`;

const SILHOUETTE_FRAGMENT = /* glsl */ `
  uniform float uOpacity;
  varying vec3 vNormalView;
  varying vec3 vViewPos;
  varying float vWorldY;
  void main() {
    if (uOpacity < 0.005) discard;
    vec3 n = normalize(vNormalView);
    vec3 v = normalize(vViewPos);
    float fresnel = pow(1.0 - max(0.0, dot(n, v)), 3.2);
    float heightMask = smoothstep(-2.25, -0.4, vWorldY);
    vec3 base = vec3(0.022, 0.022, 0.022);
    vec3 rim = vec3(0.34, 0.295, 0.24) * fresnel * (0.55 + 0.45 * heightMask);
    gl_FragColor = vec4(base + rim, uOpacity);
  }
`;

const ECHO_INSTANCED_VERTEX = /* glsl */ `
  attribute float aFade;
  varying vec2 vUv;
  varying float vFade;
  void main() {
    vUv = uv;
    vFade = aFade;
    gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0);
  }
`;

const ECHO_INSTANCED_FRAGMENT = /* glsl */ `
  uniform sampler2D uTex;
  uniform float uOpacity;
  uniform float uDim;
  uniform vec3 uTint;
  varying vec2 vUv;
  varying float vFade;
  void main() {
    if (uOpacity < 0.005) discard;
    vec3 raw = texture2D(uTex, vUv).rgb;
    float lum = dot(raw, vec3(0.299, 0.587, 0.114));
    vec3 col = mix(vec3(lum) * uTint, raw, 0.18);
    float vignette = smoothstep(0.96, 0.22, length((vUv - 0.5) * 1.4));
    float dimFactor = mix(1.0, 0.14, clamp(uDim, 0.0, 1.0));
    col *= vFade * (0.58 + 0.42 * vignette) * dimFactor;
    gl_FragColor = vec4(col, uOpacity * mix(0.88, 0.34, clamp(uDim, 0.0, 1.0)));
  }
`;

const CH1_WALL_HERO_FRAGMENT = /* glsl */ `
  uniform sampler2D uTex;
  uniform float uOpacity;
  uniform float uDim;
  uniform float uHover;
  varying vec2 vUv;
  void main() {
    if (uOpacity < 0.005) discard;
    vec3 raw = texture2D(uTex, vUv).rgb;
    float lum = dot(raw, vec3(0.299, 0.587, 0.114));
    vec3 dimmed = mix(vec3(lum), raw, mix(1.0, 0.22, uDim));
    float bright = (1.0 + uHover * 0.12) * mix(1.0, 0.16, uDim);
    gl_FragColor = vec4(dimmed * bright, uOpacity * mix(1.0, 0.45, uDim));
  }
`;

const CH1_FLOATING_FRAGMENT = /* glsl */ `
  uniform sampler2D uTex;
  uniform float uOpacity;
  varying vec2 vUv;
  void main() {
    if (uOpacity < 0.005) discard;
    vec4 tex = texture2D(uTex, vUv);
    float edgeX = min(vUv.x, 1.0 - vUv.x);
    float edgeY = min(vUv.y, 1.0 - vUv.y);
    float hair = 1.0 - smoothstep(0.003, 0.007, min(edgeX, edgeY));
    vec3 col = mix(tex.rgb, vec3(0.95, 0.90, 0.78), hair * 0.22);
    gl_FragColor = vec4(col, uOpacity);
  }
`;

// Chapter 02 Shaders (Kept Identical)
const CH2_HERO_FRAGMENT = /* glsl */ `
  uniform sampler2D uTex;
  uniform float uOpacity;
  uniform float uHover;
  uniform float uDim;
  varying vec2 vUv;
  void main() {
    if (uOpacity < 0.005) discard;
    vec3 raw = texture2D(uTex, vUv).rgb;
    float lum = dot(raw, vec3(0.299, 0.587, 0.114));
    float edgeX = min(vUv.x, 1.0 - vUv.x);
    float edgeY = min(vUv.y, 1.0 - vUv.y);
    float borderDist = min(edgeX, edgeY);
    float specularRim = (1.0 - smoothstep(0.002, 0.013, borderDist)) * (0.20 + uHover * 0.85);
    float innerGlow = (1.0 - smoothstep(0.0, 0.045, borderDist)) * (0.06 + uHover * 0.24);
    float sheen = clamp((1.0 - vUv.x) * 0.55 + vUv.y * 0.45, 0.0, 1.0);
    vec3 rimColor = mix(vec3(0.48, 0.89, 1.0), vec3(0.96, 0.99, 1.0), sheen);

    vec3 baseCol = mix(raw, vec3(lum) * vec3(0.72, 0.85, 0.96), uDim * 0.65);
    float bright = (1.0 + uHover * 0.10) * mix(1.0, 0.22, uDim);
    vec3 finalRgb = baseCol * bright + rimColor * (specularRim + innerGlow) * mix(1.0, 0.16, uDim);
    gl_FragColor = vec4(finalRgb, uOpacity);
  }
`;

const CH2_FLOOR_FRAGMENT = /* glsl */ `
  uniform float uOpacity;
  varying vec2 vUv;
  void main() {
    if (uOpacity < 0.005) discard;
    vec2 p = (vUv - 0.5) * 2.0;
    float d = length(vec2(p.x * 0.85, p.y * 1.1));
    float pool = exp(-d * d * 2.6);
    vec3 deepMidnight = vec3(0.0157, 0.0314, 0.0549);
    vec3 coolCyan = vec3(0.08, 0.18, 0.26);
    vec3 col = mix(deepMidnight, coolCyan, pool * 0.55);
    gl_FragColor = vec4(col, uOpacity * pool * 0.85);
  }
`;

// Chapter 03 Warm Sunlit Honey-Sand Radial Floor Glow (Zestwell Rotunda Floor Feel)
const CH3_SUNLIT_FLOOR_FRAGMENT = /* glsl */ `
  uniform float uOpacity;
  varying vec2 vUv;
  void main() {
    if (uOpacity < 0.005) discard;
    vec2 p = (vUv - 0.5) * 2.0;
    float d = length(p);
    float sunCenter = exp(-d * d * 1.9);
    float wallCoveAO = smoothstep(0.62, 0.98, d) * 0.16;
    vec3 warmCream = vec3(0.968, 0.941, 0.875); // luminous sunlit center
    vec3 honeyStone = vec3(0.902, 0.855, 0.758); // warm peripheral floor
    vec3 col = mix(honeyStone, warmCream, sunCenter * 0.72) - vec3(wallCoveAO * 0.35);
    float edgeAlpha = smoothstep(1.02, 0.82, d);
    gl_FragColor = vec4(col, uOpacity * edgeAlpha * 0.82);
  }
`;

// Chapter 03 Soft Feathered Cast-Shadow Plane behind each Rotunda Frame
const CH3_DROP_SHADOW_FRAGMENT = /* glsl */ `
  uniform float uOpacity;
  varying vec2 vUv;
  void main() {
    if (uOpacity < 0.005) discard;
    vec2 b = abs(vUv - 0.5) * 2.0;
    float dx = max(b.x - 0.72, 0.0);
    float dy = max(b.y - 0.74, 0.0);
    float dist = length(vec2(dx, dy));
    float penumbra = 1.0 - smoothstep(0.0, 0.30, dist);
    float umbra = 1.0 - smoothstep(0.0, 0.12, dist);
    float alpha = (penumbra * 0.11 + umbra * 0.14) * uOpacity;
    gl_FragColor = vec4(0.18, 0.145, 0.10, alpha);
  }
`;

// Chapter 03 Artwork Shader (crisp vibrant comic texture)
const CH3_ART_FRAGMENT = /* glsl */ `
  uniform sampler2D uTex;
  uniform float uOpacity;
  uniform float uHover;
  varying vec2 vUv;
  void main() {
    if (uOpacity < 0.005) discard;
    vec3 raw = texture2D(uTex, vUv).rgb;
    float bright = 1.0 + uHover * 0.04;
    gl_FragColor = vec4(raw * bright, uOpacity);
  }
`;

// Chapter 03 Delicate Sunlit Dust Motes Floating Inside the Rotunda
const CH3_MOTES_VERTEX = /* glsl */ `
  uniform float uTime;
  uniform float uPixelRatio;
  attribute float aPhase;
  varying float vAlpha;
  void main() {
    vec3 p = position;
    p.y += sin(uTime * 0.35 + aPhase * 6.2831) * 0.25;
    p.x += cos(uTime * 0.25 + aPhase * 9.4247) * 0.18;
    vec4 mvPos = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mvPos;
    gl_PointSize = clamp(24.0 / max(2.0, -mvPos.z), 1.8, 4.5) * uPixelRatio;
    vAlpha = 0.22 + 0.22 * sin(uTime * 0.9 + aPhase * 12.566);
  }
`;

const CH3_MOTES_FRAGMENT = /* glsl */ `
  uniform float uOpacity;
  varying float vAlpha;
  void main() {
    if (uOpacity < 0.005) discard;
    float d = length(gl_PointCoord - 0.5);
    float circle = smoothstep(0.5, 0.05, d);
    if (circle < 0.01) discard;
    gl_FragColor = vec4(1.0, 0.96, 0.84, circle * vAlpha * uOpacity);
  }
`;

/* =========================================================
   CONSTANTS
   ========================================================= */
const CH1_RADIUS = 11.4;
const CH1_CENTER_Z = 2.2;
const CH1_CENTER_Y = 0.45;
const CH1_COL_STEP = 0.275;
const CH1_ROW_STEP = 2.02;
const CH1_FLOOR_Y = -2.25;

const CH2_RADIUS = 12.2;
const CH2_COL_STEP = 0.34;
const CH2_ROW_STEP = 2.55;
const CH2_MIN_ANGLE = -CH2_COL_STEP;
const CH2_MAX_ANGLE = CH2_COL_STEP;
const CH2_FLIGHT_DURATION = 1.1;

// Chapter 03 Full 360° Sunlit Architectural Museum Rotunda (Zestwell)
const CH3_ROTUNDA_RADIUS = 13.0;
const CH3_WALL_HEIGHT = 9.2;
const CH3_FLOOR_Y = -3.2;
const CH3_WALL_CENTER_Y = CH3_FLOOR_Y + CH3_WALL_HEIGHT * 0.5; // +1.4
const CH3_FRAME_RADIUS = 12.74;
const CH3_ART_Y = 0.35;
const CH3_SLOTS_COUNT = CHAPTER_03_ROTUNDA_EXHIBITS.length; // 12 exhibits around 360°
const CH3_SLOT_ANGLE = TWO_PI / CH3_SLOTS_COUNT; // 30deg
const CH3_FRAME_DEPTH = 0.09;
const CH3_BEZEL = 0.068;
const CH3_MAT_PAD = 0.13;
const CH3_ZOOM_DURATION = 1.0;

const BG_CH1 = new THREE.Color("#050505");
const BG_CH2 = new THREE.Color("#04080e");
const BG_CH3 = new THREE.Color("#f6f1e4");

function computeCh2ZoomTarget(
  idx: number,
  isMobile: boolean,
  outPos: THREE.Vector3,
  outLook: THREE.Vector3
) {
  const angle = (idx - 1) * CH2_COL_STEP;
  const sinA = Math.sin(angle);
  const cosA = Math.cos(angle);
  const rFocus = CH2_RADIUS - 0.25;
  const px = sinA * rFocus;
  const pz = -cosA * rFocus;
  const nx = -sinA;
  const nz = cosA;
  const tx = cosA;
  const tz = sinA;

  const panelAspect = CHAPTER_02_PANELS[idx]?.aspect ?? 1.5;

  if (isMobile) {
    const dist = panelAspect > 1.5 ? 6.15 : panelAspect > 1.0 ? 5.35 : 5.15;
    outPos.set(px + nx * dist, -0.38, pz + nz * dist);
    outLook.set(px, -0.68, pz);
  } else {
    const dist = panelAspect > 1.5 ? 4.45 : panelAspect > 1.0 ? 4.15 : 4.25;
    const shiftRight = panelAspect > 1.5 ? 1.12 : panelAspect > 1.0 ? 0.96 : 0.84;
    outPos.set(
      px + nx * dist + tx * shiftRight,
      0.02,
      pz + nz * dist + tz * shiftRight
    );
    outLook.set(px + tx * shiftRight, 0.0, pz + tz * shiftRight);
  }
}

function UnifiedChaptersScene({
  stateRef,
  onSelectCh1Panel,
  onSelectCh2Panel,
  onStepBackCh2,
  onCh3FrameClick,
  onStepBackCh3,
  onCh3CenteredHoverChange,
  onCursorHoverChange,
}: AtelierChaptersCanvasProps) {
  const { camera, scene, size, gl } = useThree();
  const [ch1Hovered, setCh1Hovered] = useState<number | null>(null);
  const [ch2Hovered, setCh2Hovered] = useState<number | null>(null);
  const [ch3Hovered, setCh3Hovered] = useState<number | null>(null);

  const pointerDownXY = useRef({ x: 0, y: 0 });
  useEffect(() => {
    const onDown = (e: PointerEvent) => {
      pointerDownXY.current.x = e.clientX;
      pointerDownXY.current.y = e.clientY;
    };
    window.addEventListener("pointerdown", onDown, { passive: true });
    return () => window.removeEventListener("pointerdown", onDown);
  }, []);

  const isCleanClick = (clientX: number, clientY: number) =>
    Math.hypot(
      clientX - pointerDownXY.current.x,
      clientY - pointerDownXY.current.y
    ) < 7;

  // Load all textures (deduplicated by src URL for instant GPU memory efficiency!)
  const { ch1Textures, ch2Textures, ch3Textures, ch3WallLabelItems } = useMemo(() => {
    const loader = new THREE.TextureLoader();
    const maxAniso = Math.min(16, gl.capabilities.getMaxAnisotropy());
    const cache = new Map<string, THREE.Texture>();

    const loadTex = (src: string, highAniso = false) => {
      const existing = cache.get(src);
      if (existing) return existing;
      const t = loader.load(src);
      t.colorSpace = THREE.SRGBColorSpace;
      t.minFilter = THREE.LinearMipmapLinearFilter;
      t.magFilter = THREE.LinearFilter;
      if (highAniso) t.anisotropy = maxAniso;
      cache.set(src, t);
      return t;
    };

    const labelItems = CHAPTER_03_ROTUNDA_EXHIBITS.map((p) => {
      const title = p.wallLabel ?? `${p.num} · ${p.indexLabel}`;
      const subtitle = p.wallSubtitle ?? "2020 · The Gaming Era";
      const meta = p.wallMeta ?? "CHAPTER 03";
      if (typeof document === "undefined") {
        return { canvas: null, tex: null, title, subtitle, meta };
      }
      const c = document.createElement("canvas");
      c.width = 768;
      c.height = 176;
      paintRotundaWallLabel(c, title, subtitle, meta);
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.minFilter = THREE.LinearFilter;
      tex.magFilter = THREE.LinearFilter;
      tex.anisotropy = maxAniso;
      return { canvas: c, tex, title, subtitle, meta };
    });

    return {
      ch1Textures: CHAPTER_01_PANELS.map((p) => loadTex(p.src, false)),
      ch2Textures: CHAPTER_02_PANELS.map((p) => loadTex(p.src, true)),
      ch3Textures: CHAPTER_03_ROTUNDA_EXHIBITS.map((p) => loadTex(p.src, true)),
      ch3WallLabelItems: labelItems,
    };
  }, [gl]);

  // Re-paint Chapter 03 wall labels once custom Google Fonts finish loading
  useEffect(() => {
    let cancelled = false;
    if (typeof document !== "undefined" && document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (cancelled) return;
        ch3WallLabelItems.forEach((item) => {
          if (item.canvas && item.tex) {
            paintRotundaWallLabel(item.canvas, item.title, item.subtitle, item.meta);
            item.tex.needsUpdate = true;
          }
        });
      });
    }
    return () => {
      cancelled = true;
    };
  }, [ch3WallLabelItems]);

  useEffect(() => {
    return () => {
      const disposed = new Set<THREE.Texture>();
      [...ch1Textures, ...ch2Textures, ...ch3Textures].forEach((t) => {
        if (!disposed.has(t)) {
          disposed.add(t);
          t.dispose();
        }
      });
      ch3WallLabelItems.forEach((it) => it.tex?.dispose());
    };
  }, [ch1Textures, ch2Textures, ch3Textures, ch3WallLabelItems]);

  // Geometries
  const geos = useMemo(() => {
    const ch1Tile = createCurvedTileGeometry(2.65, 1.62, CH1_RADIUS, 12);
    const ch1Echo = createCurvedTileGeometry(2.65, 1.62, CH1_RADIUS, 8);

    const pts = [
      new THREE.Vector2(0.01, 0.0),
      new THREE.Vector2(0.16, 0.02),
      new THREE.Vector2(0.19, 0.35),
      new THREE.Vector2(0.22, 0.78),
      new THREE.Vector2(0.20, 1.05),
      new THREE.Vector2(0.25, 1.32),
      new THREE.Vector2(0.17, 1.43),
      new THREE.Vector2(0.065, 1.48),
      new THREE.Vector2(0.06, 1.54),
      new THREE.Vector2(0.01, 1.55),
    ];
    const figBody = new THREE.LatheGeometry(pts, 28);
    figBody.scale(1.08, 1.0, 0.62);
    const figHead = new THREE.SphereGeometry(0.125, 24, 24);
    figHead.scale(0.94, 1.12, 1.0);

    const ch2HeroGeos = CHAPTER_02_PANELS.map((p) => {
      if (p.aspect < 1) return createCurvedTileGeometry(2.38 * p.aspect, 2.38, CH2_RADIUS, 14);
      if (p.aspect < 1.5) return createCurvedTileGeometry(2.08 * p.aspect, 2.08, CH2_RADIUS, 14);
      return createCurvedTileGeometry(3.45, 3.45 / p.aspect, CH2_RADIUS, 16);
    });
    const ch2EchoGeo = createCurvedTileGeometry(3.15, 1.88, CH2_RADIUS + 0.3, 10);

    // Chapter 03 Full 360° Sunlit Rotunda Cylinder (radius = 13.0, height = 9.2, 96 segments)
    const ch3CylinderWall = new THREE.CylinderGeometry(
      CH3_ROTUNDA_RADIUS,
      CH3_ROTUNDA_RADIUS,
      CH3_WALL_HEIGHT,
      96,
      1,
      true
    );

    // Chapter 03 Balanced Museum Proportions for all 12 Exhibits
    const ch3Dims = CHAPTER_03_ROTUNDA_EXHIBITS.map((p) => {
      if (p.aspect > 2.0) return { w: 3.55, h: 3.55 / p.aspect }; // 21:9
      if (p.aspect > 1.55) return { w: 3.15, h: 3.15 / p.aspect }; // 16:9
      if (p.aspect < 1.0) return { w: 2.75 * p.aspect, h: 2.75 }; // 9:16 portrait
      return { w: 2.85, h: 2.85 / p.aspect }; // 4:3
    });

    // 140 Delicate Golden Sunbeam Dust Motes inside the Rotunda
    const moteCount = 140;
    const motePos = new Float32Array(moteCount * 3);
    const motePhase = new Float32Array(moteCount);
    let seed = 42020;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    for (let i = 0; i < moteCount; i++) {
      const a = rand() * TWO_PI;
      const r = 1.5 + rand() * (CH3_ROTUNDA_RADIUS - 2.6);
      motePos[i * 3] = Math.sin(a) * r;
      motePos[i * 3 + 1] = -2.2 + rand() * 6.0;
      motePos[i * 3 + 2] = -Math.cos(a) * r;
      motePhase[i] = rand();
    }
    const ch3MotesGeo = new THREE.BufferGeometry();
    ch3MotesGeo.setAttribute("position", new THREE.BufferAttribute(motePos, 3));
    ch3MotesGeo.setAttribute("aPhase", new THREE.BufferAttribute(motePhase, 1));

    return {
      ch1Tile,
      ch1Echo,
      figBody,
      figHead,
      ch2HeroGeos,
      ch2EchoGeo,
      ch3CylinderWall,
      ch3Dims,
      ch3MotesGeo,
    };
  }, []);

  useEffect(() => {
    return () => {
      geos.ch1Tile.dispose();
      geos.ch1Echo.dispose();
      geos.figBody.dispose();
      geos.figHead.dispose();
      geos.ch2HeroGeos.forEach((g) => g.dispose());
      geos.ch2EchoGeo.dispose();
      geos.ch3CylinderWall.dispose();
      geos.ch3MotesGeo.dispose();
    };
  }, [geos]);

  // Materials
  const mats = useMemo(() => {
    const ch1Floor = new THREE.ShaderMaterial({
      vertexShader: SIMPLE_VERTEX,
      fragmentShader: CH1_FLOOR_FRAGMENT,
      transparent: true,
      uniforms: { uOpacity: { value: 0 }, uOverhead: { value: 0 } },
    });
    const ch1Shadow = new THREE.ShaderMaterial({
      vertexShader: SIMPLE_VERTEX,
      fragmentShader: CH1_SHADOW_FRAGMENT,
      transparent: true,
      depthWrite: false,
      uniforms: { uOpacity: { value: 0 } },
    });
    const silhouette = new THREE.ShaderMaterial({
      vertexShader: SILHOUETTE_VERTEX,
      fragmentShader: SILHOUETTE_FRAGMENT,
      transparent: true,
      uniforms: { uOpacity: { value: 0 } },
    });
    const ch1WallHeroes = ch1Textures.map((tex) => {
      const m = new THREE.ShaderMaterial({
        vertexShader: SIMPLE_VERTEX,
        fragmentShader: CH1_WALL_HERO_FRAGMENT,
        transparent: true,
        uniforms: {
          uTex: { value: tex },
          uOpacity: { value: 0 },
          uDim: { value: 0 },
          uHover: { value: 0 },
        },
      });
      m.customProgramCacheKey = () => "ch1-wall-hero";
      return m;
    });
    const ch1Floaters = ch1Textures.map((tex) => {
      const m = new THREE.ShaderMaterial({
        vertexShader: SIMPLE_VERTEX,
        fragmentShader: CH1_FLOATING_FRAGMENT,
        transparent: true,
        depthWrite: false,
        uniforms: { uTex: { value: tex }, uOpacity: { value: 0 } },
      });
      m.customProgramCacheKey = () => "ch1-floater";
      return m;
    });

    const ch2Heroes = ch2Textures.map((tex) => {
      const m = new THREE.ShaderMaterial({
        vertexShader: SIMPLE_VERTEX,
        fragmentShader: CH2_HERO_FRAGMENT,
        transparent: true,
        uniforms: {
          uTex: { value: tex },
          uOpacity: { value: 0 },
          uHover: { value: 0 },
          uDim: { value: 0 },
        },
      });
      m.customProgramCacheKey = () => "ch2-hero";
      return m;
    });
    const ch2Floor = new THREE.ShaderMaterial({
      vertexShader: SIMPLE_VERTEX,
      fragmentShader: CH2_FLOOR_FRAGMENT,
      transparent: true,
      depthWrite: false,
      uniforms: { uOpacity: { value: 0 } },
    });

    // Chapter 03 Warm Sunlit Architectural Plaster Wall & Honey-Limestone Floor
    const ch3PlasterWall = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#f7f2e7"),
      roughness: 0.94,
      metalness: 0.0,
      side: THREE.BackSide,
      transparent: true,
      opacity: 0,
    });
    const ch3MatteFloor = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#ebe1cc"),
      roughness: 0.92,
      metalness: 0.0,
      transparent: true,
      opacity: 0,
    });
    const ch3SunlitFloorGlow = new THREE.ShaderMaterial({
      vertexShader: SIMPLE_VERTEX,
      fragmentShader: CH3_SUNLIT_FLOOR_FRAGMENT,
      transparent: true,
      depthWrite: false,
      uniforms: { uOpacity: { value: 0 } },
    });

    // Warm Honey-Oak / Champagne-Gold Museum Frames (exact Zestwell warmth!)
    const ch3HeroFrameMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#d4b472"),
      roughness: 0.46,
      metalness: 0.12,
      transparent: true,
      opacity: 0,
    });
    const ch3CompanionFrameMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#dcc698"),
      roughness: 0.56,
      metalness: 0.06,
      transparent: true,
      opacity: 0,
    });
    const ch3MatBoard = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#fbf9f3"),
      roughness: 0.94,
      metalness: 0.0,
      transparent: true,
      opacity: 0,
    });
    const ch3DropShadow = new THREE.ShaderMaterial({
      vertexShader: SIMPLE_VERTEX,
      fragmentShader: CH3_DROP_SHADOW_FRAGMENT,
      transparent: true,
      depthWrite: false,
      uniforms: { uOpacity: { value: 0 } },
    });

    const ch3Arts = ch3Textures.map((tex) => {
      const m = new THREE.ShaderMaterial({
        vertexShader: SIMPLE_VERTEX,
        fragmentShader: CH3_ART_FRAGMENT,
        transparent: true,
        uniforms: {
          uTex: { value: tex },
          uOpacity: { value: 0 },
          uHover: { value: 0 },
        },
      });
      m.customProgramCacheKey = () => "ch3-art";
      return m;
    });

    const ch3WallLabels = ch3WallLabelItems.map(
      (it) =>
        new THREE.MeshBasicMaterial({
          map: it.tex ?? undefined,
          transparent: true,
          opacity: 0,
          depthWrite: false,
        })
    );

    const ch3Motes = new THREE.ShaderMaterial({
      vertexShader: CH3_MOTES_VERTEX,
      fragmentShader: CH3_MOTES_FRAGMENT,
      transparent: true,
      depthWrite: false,
      uniforms: {
        uTime: { value: 0 },
        uOpacity: { value: 0 },
        uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 2) },
      },
    });

    return {
      ch1Floor,
      ch1Shadow,
      silhouette,
      ch1WallHeroes,
      ch1Floaters,
      ch2Heroes,
      ch2Floor,
      ch3PlasterWall,
      ch3MatteFloor,
      ch3SunlitFloorGlow,
      ch3HeroFrameMat,
      ch3CompanionFrameMat,
      ch3MatBoard,
      ch3DropShadow,
      ch3Arts,
      ch3WallLabels,
      ch3Motes,
    };
  }, [ch1Textures, ch2Textures, ch3Textures, ch3WallLabelItems]);

  // Instanced Echoes for Ch01 & Ch02 (raycast disabled so hero meshes always receive hover/click)
  const ch1Echoes = useMemo(() => {
    const buckets: Array<Array<{ angle: number; row: number; fade: number }>> = [
      [],
      [],
      [],
    ];
    for (const row of [-1, 0, 1, 2]) {
      for (let col = -4; col <= 4; col++) {
        if (row === 0 && col >= -1 && col <= 1) continue;
        const angle = col * CH1_COL_STEP;
        const fade = Math.max(
          0.08,
          0.28 - Math.max(0, Math.abs(col) - 1) * 0.055 - Math.abs(row) * 0.065
        );
        const texIdx = (((col * 2 + row + 9) % 3) + 3) % 3;
        buckets[texIdx].push({ angle, row, fade });
      }
    }
    const dummy = new THREE.Object3D();
    return buckets.map((items, texIdx) => {
      const geo = geos.ch1Echo.clone();
      const fades = new Float32Array(items.length);
      items.forEach((it, i) => (fades[i] = it.fade));
      geo.setAttribute("aFade", new THREE.InstancedBufferAttribute(fades, 1));
      const mat = new THREE.ShaderMaterial({
        vertexShader: ECHO_INSTANCED_VERTEX,
        fragmentShader: ECHO_INSTANCED_FRAGMENT,
        transparent: true,
        depthWrite: false,
        uniforms: {
          uTex: { value: ch1Textures[texIdx] },
          uOpacity: { value: 0 },
          uDim: { value: 0 },
          uTint: { value: new THREE.Color("#e8dfd0") },
        },
      });
      mat.customProgramCacheKey = () => "shared-echo-instanced";
      const mesh = new THREE.InstancedMesh(geo, mat, items.length);
      mesh.frustumCulled = false;
      mesh.raycast = NO_RAYCAST;
      items.forEach((it, i) => {
        dummy.position.set(
          Math.sin(it.angle) * (CH1_RADIUS + 0.08),
          CH1_CENTER_Y + it.row * CH1_ROW_STEP,
          CH1_CENTER_Z - Math.cos(it.angle) * (CH1_RADIUS + 0.08)
        );
        dummy.rotation.set(0, -it.angle, 0);
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
      });
      mesh.instanceMatrix.needsUpdate = true;
      return { geo, mat, mesh };
    });
  }, [geos.ch1Echo, ch1Textures]);

  const ch2Echoes = useMemo(() => {
    const buckets: Array<
      Array<{ angle: number; row: number; fade: number; zExtra: number }>
    > = [[], [], []];
    for (const row of [-1, 0, 1]) {
      for (let col = -4; col <= 4; col++) {
        if (row === 0 && col >= -1 && col <= 1) continue;
        const angle = col * CH2_COL_STEP;
        const distCol = Math.max(0, Math.abs(col) - 1);
        const fade = Math.max(0.08, 0.30 - distCol * 0.06 - Math.abs(row) * 0.075);
        const zExtra = Math.abs(row) * 0.45 + distCol * 0.25;
        const texIdx = (((col * 5 + row * 2 + 12) % 3) + 3) % 3;
        buckets[texIdx].push({ angle, row, fade, zExtra });
      }
    }
    const dummy = new THREE.Object3D();
    return buckets.map((items, texIdx) => {
      const geo = geos.ch2EchoGeo.clone();
      const fades = new Float32Array(items.length);
      items.forEach((it, i) => (fades[i] = it.fade));
      geo.setAttribute("aFade", new THREE.InstancedBufferAttribute(fades, 1));
      const mat = new THREE.ShaderMaterial({
        vertexShader: ECHO_INSTANCED_VERTEX,
        fragmentShader: ECHO_INSTANCED_FRAGMENT,
        transparent: true,
        depthWrite: false,
        uniforms: {
          uTex: { value: ch2Textures[texIdx] },
          uOpacity: { value: 0 },
          uDim: { value: 0 },
          uTint: { value: new THREE.Color("#8ecae6") },
        },
      });
      mat.customProgramCacheKey = () => "shared-echo-instanced";
      const mesh = new THREE.InstancedMesh(geo, mat, items.length);
      mesh.frustumCulled = false;
      mesh.raycast = NO_RAYCAST;
      items.forEach((it, i) => {
        const r = CH2_RADIUS + 0.35 + it.zExtra;
        dummy.position.set(
          Math.sin(it.angle) * r,
          it.row * CH2_ROW_STEP,
          -Math.cos(it.angle) * r
        );
        dummy.rotation.set(0, -it.angle, 0);
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
      });
      mesh.instanceMatrix.needsUpdate = true;
      return { geo, mat, mesh };
    });
  }, [geos.ch2EchoGeo, ch2Textures]);

  useEffect(() => {
    return () => {
      mats.ch1Floor.dispose();
      mats.ch1Shadow.dispose();
      mats.silhouette.dispose();
      mats.ch1WallHeroes.forEach((m) => m.dispose());
      mats.ch1Floaters.forEach((m) => m.dispose());
      mats.ch2Heroes.forEach((m) => m.dispose());
      mats.ch2Floor.dispose();
      mats.ch3PlasterWall.dispose();
      mats.ch3MatteFloor.dispose();
      mats.ch3SunlitFloorGlow.dispose();
      mats.ch3HeroFrameMat.dispose();
      mats.ch3CompanionFrameMat.dispose();
      mats.ch3MatBoard.dispose();
      mats.ch3DropShadow.dispose();
      mats.ch3Arts.forEach((m) => m.dispose());
      mats.ch3WallLabels.forEach((m) => m.dispose());
      mats.ch3Motes.dispose();
      ch1Echoes.forEach((b) => {
        b.geo.dispose();
        b.mat.dispose();
      });
      ch2Echoes.forEach((b) => {
        b.geo.dispose();
        b.mat.dispose();
      });
    };
  }, [mats, ch1Echoes, ch2Echoes]);

  // Scene group refs
  const ch1GroupRef = useRef<THREE.Group | null>(null);
  const ch2GroupRef = useRef<THREE.Group | null>(null);
  const ch3GroupRef = useRef<THREE.Group | null>(null);
  const ch3RotundaRef = useRef<THREE.Group | null>(null);
  const ch1WallRefs = useRef<(THREE.Mesh | null)[]>([null, null, null]);
  const ch1FloatRefs = useRef<(THREE.Mesh | null)[]>([null, null, null]);
  const ch2HeroRefs = useRef<(THREE.Mesh | null)[]>([null, null, null]);
  const ch2EchoGroupRef = useRef<THREE.Group | null>(null);
  const ch3ExhibitRefs = useRef<(THREE.Group | null)[]>(
    new Array(CH3_SLOTS_COUNT).fill(null)
  );

  // Damped runtime states
  const smoothCh1Prog = useRef(0);
  const smoothCh1ToCh2 = useRef(0);
  const smoothCh2ToCh3 = useRef(0);
  const smoothCh2Angle = useRef(CH2_MIN_ANGLE);
  const smoothCh3RotY = useRef(0);
  const ch3TargetRotY = useRef(0);
  const smoothVelTilt = useRef(0);
  const smoothMouseX = useRef(0);
  const smoothMouseY = useRef(0);

  const ch1FloatOp = useRef([1, 0, 0]);
  const ch1FloatX = useRef([-0.18, 0.7, 0.7]);
  const ch1HoverSmooth = useRef([0, 0, 0]);

  const ch2HoverSmooth = useRef([0, 0, 0]);
  const ch2LiftSmooth = useRef([0, 0, 0]);
  const ch2DimSmooth = useRef([0, 0, 0]);
  const ch2EchoDimSmooth = useRef(0);

  const ch3HoverSmooth = useRef<number[]>(new Array(CH3_SLOTS_COUNT).fill(0));
  const ch3LiftSmooth = useRef<number[]>(new Array(CH3_SLOTS_COUNT).fill(0));

  // Chapter 02 Click-to-Fly Camera State
  const ch2Flight = useRef({
    lastTarget: null as number | null,
    progress: 1,
    arcPullback: false,
    fromPos: new THREE.Vector3(),
    fromLook: new THREE.Vector3(),
    curPos: new THREE.Vector3(0, 0.06, -3.6),
    curLook: new THREE.Vector3(0, 0, -12.2),
  });

  // Chapter 03 Zestwell 1.0s Two-Step Rotunda Dolly State
  const ch3Flight = useRef({
    lastTarget: null as number | null,
    progress: 1,
    fromPos: new THREE.Vector3(0, 0.12, 6.2),
    fromLook: new THREE.Vector3(0, 0.15, -13.0),
    curPos: new THREE.Vector3(0, 0.12, 6.2),
    curLook: new THREE.Vector3(0, 0.15, -13.0),
  });

  const camPos = useRef(new THREE.Vector3(0, 0.55, 10.6));
  const camLook = useRef(new THREE.Vector3(0, 0.15, -4.5));
  const ch1Pos = useMemo(() => new THREE.Vector3(), []);
  const ch1Look = useMemo(() => new THREE.Vector3(), []);
  const ch2Pos = useMemo(() => new THREE.Vector3(), []);
  const ch2Look = useMemo(() => new THREE.Vector3(), []);
  const ch2DestPos = useMemo(() => new THREE.Vector3(), []);
  const ch2DestLook = useMemo(() => new THREE.Vector3(), []);
  const ch3Pos = useMemo(() => new THREE.Vector3(), []);
  const ch3Look = useMemo(() => new THREE.Vector3(), []);
  const ch3DestPos = useMemo(() => new THREE.Vector3(), []);
  const ch3DestLook = useMemo(() => new THREE.Vector3(), []);
  const blendedPos = useMemo(() => new THREE.Vector3(), []);
  const blendedLook = useMemo(() => new THREE.Vector3(), []);
  const bgScratch = useMemo(() => new THREE.Color("#050505"), []);
  const bgMidScratch = useMemo(() => new THREE.Color("#050505"), []);

  const ch1FloatingDims = useMemo(
    () =>
      CHAPTER_01_PANELS.map((panel) => {
        if (panel.aspect < 1) return { w: 3.05 * panel.aspect, h: 3.05 };
        if (panel.aspect < 1.5) return { w: 2.65 * panel.aspect, h: 2.65 };
        return { w: 4.35, h: 4.35 / panel.aspect };
      }),
    []
  );

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const st = stateRef.current;
    const aspect = size.width / Math.max(1, size.height);
    const isMobile = aspect < 0.95;

    smoothCh1Prog.current = damp(smoothCh1Prog.current, st.ch1Progress, 0.06, dt);
    smoothCh1ToCh2.current = damp(smoothCh1ToCh2.current, st.ch1ToCh2, 0.06, dt);
    smoothCh2ToCh3.current = damp(smoothCh2ToCh3.current, st.ch2ToCh3, 0.06, dt);
    smoothMouseX.current = damp(smoothMouseX.current, st.mouseX, 0.06, dt);
    smoothMouseY.current = damp(smoothMouseY.current, st.mouseY, 0.06, dt);

    const p1 = Math.max(0, Math.min(1, smoothCh1Prog.current));
    const t12 = Math.max(0, Math.min(1, smoothCh1ToCh2.current));
    const t23 = Math.max(0, Math.min(1, smoothCh2ToCh3.current));
    const reveal = st.stageReveal;

    // Seamless background & fog cross-fade: #050505 -> #04080e -> #f6f1e4 sunlit rotunda
    bgMidScratch.lerpColors(BG_CH1, BG_CH2, t12);
    bgScratch.lerpColors(bgMidScratch, BG_CH3, t23);
    scene.background = bgScratch;
    if (scene.fog instanceof THREE.Fog) {
      scene.fog.color.copy(bgScratch);
      scene.fog.near = THREE.MathUtils.lerp(14, 16, t23);
      scene.fog.far = THREE.MathUtils.lerp(38, 36, t23);
    }

    // Smooth FOV shift: 44deg in Ch01/Ch02 -> 46deg sweeping Zestwell rotunda perspective in Ch03
    if (camera instanceof THREE.PerspectiveCamera) {
      const targetFov = THREE.MathUtils.lerp(44, 46, t23);
      if (Math.abs(camera.fov - targetFov) > 0.02) {
        camera.fov = targetFov;
        camera.updateProjectionMatrix();
      }
    }

    const ch1Vis = reveal * (1 - smoothstep(0.15, 0.85, t12));
    const ch2Vis =
      reveal * smoothstep(0.15, 0.85, t12) * (1 - smoothstep(0.15, 0.85, t23));
    const ch3Vis =
      reveal *
      smoothstep(0.15, 0.85, t23) *
      (1 - smoothstep(0.2, 0.92, st.ch3ToCh4));

    /* ---------- CHAPTER 01 (UNTOUCHED) ---------- */
    const overheadArc = smoothstep(0.22, 0.37, p1) * (1 - smoothstep(0.37, 0.54, p1));
    const otsBlend = smoothstep(0.36, 0.54, p1);
    const detachAmt = smoothstep(0.42, 0.56, p1);

    const wideZ = isMobile ? 12.2 : 9.8;
    const wPosX = smoothMouseX.current * 0.45;
    const wPosY = 0.42 + smoothMouseY.current * 0.2;
    const wPosZ = wideZ - p1 * 1.4;

    const otsPosX = (isMobile ? 0.35 : 1.05) + smoothMouseX.current * 0.12;
    const otsPosY = (isMobile ? -0.18 : -0.3) + smoothMouseY.current * 0.12;
    const otsPosZ = isMobile ? 5.35 : 4.35;
    const otsLookX = (isMobile ? 0.0 : 0.32) + smoothMouseX.current * 0.06;
    const otsLookY = (isMobile ? -0.22 : 0.02) + smoothMouseY.current * 0.05;
    const otsLookZ = -2.4;

    const bPosX = THREE.MathUtils.lerp(wPosX, otsPosX, otsBlend);
    const bPosY = THREE.MathUtils.lerp(wPosY, otsPosY, otsBlend);
    const bPosZ = THREE.MathUtils.lerp(wPosZ, otsPosZ, otsBlend);
    const bLookX = THREE.MathUtils.lerp(smoothMouseX.current * 0.2, otsLookX, otsBlend);
    const bLookY = THREE.MathUtils.lerp(0.18, otsLookY, otsBlend);
    const bLookZ = THREE.MathUtils.lerp(-4.8, otsLookZ, otsBlend);

    ch1Pos.set(
      THREE.MathUtils.lerp(bPosX, 0.55 + smoothMouseX.current * 0.2, overheadArc),
      THREE.MathUtils.lerp(bPosY, isMobile ? 6.6 : 5.75, overheadArc),
      THREE.MathUtils.lerp(bPosZ, 3.9, overheadArc)
    );
    ch1Look.set(
      THREE.MathUtils.lerp(bLookX, 0, overheadArc),
      THREE.MathUtils.lerp(bLookY, -1.95, overheadArc),
      THREE.MathUtils.lerp(bLookZ, 1.85, overheadArc)
    );

    if (ch1GroupRef.current) ch1GroupRef.current.visible = ch1Vis > 0.004;
    if (ch1Vis > 0.004) {
      mats.ch1Floor.uniforms.uOpacity.value = ch1Vis;
      mats.ch1Floor.uniforms.uOverhead.value = overheadArc;
      mats.ch1Shadow.uniforms.uOpacity.value = ch1Vis;
      mats.silhouette.uniforms.uOpacity.value = ch1Vis;

      const wallDim = detachAmt * 0.88;
      for (const b of ch1Echoes) {
        b.mat.uniforms.uOpacity.value = ch1Vis;
        b.mat.uniforms.uDim.value = wallDim;
      }

      for (let i = 0; i < 3; i++) {
        const isHov = ch1Hovered === i && detachAmt < 0.2 && t12 < 0.2;
        ch1HoverSmooth.current[i] = damp(ch1HoverSmooth.current[i], isHov ? 1 : 0, 0.08, dt);
        const h = ch1HoverSmooth.current[i];

        mats.ch1WallHeroes[i].uniforms.uOpacity.value = ch1Vis;
        mats.ch1WallHeroes[i].uniforms.uDim.value = wallDim;
        mats.ch1WallHeroes[i].uniforms.uHover.value = h;

        const mesh = ch1WallRefs.current[i];
        if (mesh) {
          const angle = (i - 1) * CH1_COL_STEP;
          const r = CH1_RADIUS - h * 0.34;
          mesh.position.set(
            Math.sin(angle) * r,
            CH1_CENTER_Y,
            CH1_CENTER_Z - Math.cos(angle) * r
          );
        }
      }

      const active1 = st.ch1ActiveIndex;
      for (let i = 0; i < 3; i++) {
        const isThis = i === active1;
        const targetOp = isThis ? detachAmt * ch1Vis : 0;
        ch1FloatOp.current[i] = damp(ch1FloatOp.current[i], targetOp, 0.06, dt);

        const baseX = isMobile ? 0 : -0.18;
        const targetX = isThis
          ? baseX - smoothMouseX.current * 0.08
          : i < active1
            ? baseX - 0.85
            : baseX + 0.85;
        ch1FloatX.current[i] = damp(ch1FloatX.current[i], targetX, 0.06, dt);

        mats.ch1Floaters[i].uniforms.uOpacity.value = ch1FloatOp.current[i];
        const fm = ch1FloatRefs.current[i];
        if (fm) {
          fm.visible = ch1FloatOp.current[i] > 0.005;
          fm.position.set(
            ch1FloatX.current[i],
            (isMobile ? 0.34 : 0.14) - smoothMouseY.current * 0.05,
            -2.35 + detachAmt * 0.35
          );
          fm.scale.setScalar(0.86 + 0.14 * detachAmt);
        }
      }
    }

    /* ---------- CHAPTER 02 (UNTOUCHED) ---------- */
    const zoomed2 = st.ch2ZoomedIndex;
    const ch2TargetAngle = THREE.MathUtils.clamp(
      zoomed2 !== null
        ? (zoomed2 - 1) * CH2_COL_STEP
        : THREE.MathUtils.lerp(CH2_MIN_ANGLE, CH2_MAX_ANGLE, st.ch2ScrollProgress) +
            st.ch2DragOffset,
      CH2_MIN_ANGLE - 0.12,
      CH2_MAX_ANGLE + 0.12
    );
    smoothCh2Angle.current = damp(smoothCh2Angle.current, ch2TargetAngle, 0.075, dt);

    const f2 = ch2Flight.current;
    if (zoomed2 !== f2.lastTarget) {
      f2.arcPullback = f2.lastTarget !== null && zoomed2 !== null;
      f2.lastTarget = zoomed2;
      f2.fromPos.copy(f2.curPos);
      f2.fromLook.copy(f2.curLook);
      f2.progress = 0;
    }

    if (zoomed2 !== null) {
      computeCh2ZoomTarget(zoomed2, isMobile, ch2DestPos, ch2DestLook);
      ch2DestPos.x += smoothMouseX.current * 0.06;
      ch2DestPos.y += smoothMouseY.current * 0.04;
    } else {
      const a2 = smoothCh2Angle.current;
      const sin2 = Math.sin(a2);
      const cos2 = Math.cos(a2);
      const p2X = sin2 * CH2_RADIUS;
      const p2Z = -cos2 * CH2_RADIUS;
      const n2X = -sin2;
      const n2Z = cos2;
      const r2X = cos2;
      const r2Z = sin2;

      const ch2BrowseDist = isMobile ? 10.6 : 8.6;
      ch2DestPos.set(
        p2X + n2X * ch2BrowseDist + r2X * smoothMouseX.current * 0.42,
        0.06 + smoothMouseY.current * 0.24,
        p2Z + n2Z * ch2BrowseDist + r2Z * smoothMouseX.current * 0.42
      );
      ch2DestLook.set(
        p2X + r2X * smoothMouseX.current * 0.14,
        0,
        p2Z + r2Z * smoothMouseX.current * 0.14
      );
    }

    if (f2.progress < 1) {
      f2.progress = Math.min(1, f2.progress + dt / CH2_FLIGHT_DURATION);
      const eased = easeInOutCubic(f2.progress);
      f2.curPos.lerpVectors(f2.fromPos, ch2DestPos, eased);
      f2.curLook.lerpVectors(f2.fromLook, ch2DestLook, eased);
      if (f2.arcPullback) {
        f2.curPos.z += Math.sin(Math.PI * eased) * 0.72;
      }
    } else {
      f2.curPos.copy(ch2DestPos);
      f2.curLook.copy(ch2DestLook);
    }
    ch2Pos.copy(f2.curPos);
    ch2Look.copy(f2.curLook);

    if (ch2GroupRef.current) ch2GroupRef.current.visible = ch2Vis > 0.004;
    if (ch2Vis > 0.004) {
      mats.ch2Floor.uniforms.uOpacity.value = ch2Vis * (zoomed2 !== null ? 0.45 : 1.0);
      if (ch2EchoGroupRef.current) {
        ch2EchoGroupRef.current.position.x = -smoothMouseX.current * 0.14;
        ch2EchoGroupRef.current.position.y = -smoothMouseY.current * 0.1;
      }

      const ch2HoveringAny = ch2Hovered !== null && zoomed2 === null;
      const targetEchoDim = zoomed2 !== null ? 0.92 : ch2HoveringAny ? 0.48 : 0;
      ch2EchoDimSmooth.current = damp(ch2EchoDimSmooth.current, targetEchoDim, 0.075, dt);
      for (const b of ch2Echoes) {
        b.mat.uniforms.uOpacity.value = ch2Vis;
        b.mat.uniforms.uDim.value = ch2EchoDimSmooth.current;
      }

      for (let i = 0; i < 3; i++) {
        const isZoomedThis = zoomed2 === i;
        const isHov = ch2Hovered === i && t12 > 0.45 && t23 < 0.45;
        const targetHover = isZoomedThis ? 0.55 : isHov ? 1 : 0;
        const targetLift = isZoomedThis ? 0.25 : isHov ? 0.25 : 0;
        const targetDim =
          zoomed2 !== null
            ? isZoomedThis
              ? 0
              : 0.85
            : ch2HoveringAny && !isHov
              ? 0.45
              : 0;

        ch2HoverSmooth.current[i] = damp(ch2HoverSmooth.current[i], targetHover, 0.1, dt);
        ch2LiftSmooth.current[i] = damp(ch2LiftSmooth.current[i], targetLift, 0.1, dt);
        ch2DimSmooth.current[i] = damp(ch2DimSmooth.current[i], targetDim, 0.08, dt);

        const angle = (i - 1) * CH2_COL_STEP;
        const r = CH2_RADIUS - ch2LiftSmooth.current[i];
        const mesh = ch2HeroRefs.current[i];
        if (mesh) mesh.position.set(Math.sin(angle) * r, 0, -Math.cos(angle) * r);

        mats.ch2Heroes[i].uniforms.uOpacity.value = ch2Vis;
        mats.ch2Heroes[i].uniforms.uHover.value = ch2HoverSmooth.current[i];
        mats.ch2Heroes[i].uniforms.uDim.value = ch2DimSmooth.current[i];
      }
    }

    /* ---------- CHAPTER 03 — FULL 360° SUNLIT ZESTWELL ROTUNDA ---------- */
    const zoomed3 = st.ch3ZoomedIndex;

    if (zoomed3 !== null) {
      // Shortest angular path so the EXACT clicked exhibit rotates dead-center to -Z (0deg):
      // Rotating point (sin(a)*R, -cos(a)*R) by +theta around Y gives x' = sin(a - theta)*R,
      // so theta = +slotAngle puts that exact clicked image dead-center!
      const slotAngle = zoomed3 * CH3_SLOT_ANGLE;
      ch3TargetRotY.current = nearestAngle(smoothCh3RotY.current, slotAngle);
    } else {
      // At ch3ScrollProgress = 0 (entering from Chapter 02), rotY = 0 so Chapter 03's
      // 3 main scenes (-30°, 0°, +30°) are immediately centered right in front of you!
      ch3TargetRotY.current = st.ch3ScrollProgress * 1.15 + st.ch3DragOffset;
    }
    smoothCh3RotY.current = damp(
      smoothCh3RotY.current,
      ch3TargetRotY.current,
      zoomed3 !== null ? 0.095 : 0.075,
      dt
    );
    if (ch3RotundaRef.current) {
      ch3RotundaRef.current.rotation.y = smoothCh3RotY.current;
    }

    const f3 = ch3Flight.current;
    if (zoomed3 !== f3.lastTarget) {
      f3.lastTarget = zoomed3;
      f3.fromPos.copy(f3.curPos);
      f3.fromLook.copy(f3.curLook);
      f3.progress = 0;
    }

    if (zoomed3 !== null) {
      // Step-1 Close-Up Dolly: Camera glides right up close to the EXACT clicked image
      // while adjacent ±30° paintings remain softly visible at the left & right edges!
      const exhibitAspect = CHAPTER_03_ROTUNDA_EXHIBITS[zoomed3]?.aspect ?? 1.33;
      const zoomDist = isMobile
        ? exhibitAspect > 1.8
          ? 6.4
          : exhibitAspect < 1
            ? 5.2
            : 5.7
        : exhibitAspect > 1.8
          ? 4.75
          : exhibitAspect < 1
            ? 4.65
            : 4.55;
      ch3DestPos.set(
        smoothMouseX.current * 0.07,
        CH3_ART_Y - 0.08 + smoothMouseY.current * 0.05,
        -(CH3_FRAME_RADIUS - zoomDist)
      );
      ch3DestLook.set(0, CH3_ART_Y - 0.1, -CH3_FRAME_RADIUS);
    } else {
      // Wide off-center rotunda perspective (00:00 - 00:03):
      // Paintings sweep hugely past both foreground edges into the sunlit circular distance!
      ch3DestPos.set(
        smoothMouseX.current * 0.34,
        0.12 + smoothMouseY.current * 0.16,
        isMobile ? 7.4 : 6.15
      );
      ch3DestLook.set(
        smoothMouseX.current * 0.15,
        0.16,
        -CH3_ROTUNDA_RADIUS
      );
    }

    if (f3.progress < 1) {
      f3.progress = Math.min(1, f3.progress + dt / CH3_ZOOM_DURATION);
      const eased = easeInOutCubic(f3.progress);
      f3.curPos.lerpVectors(f3.fromPos, ch3DestPos, eased);
      f3.curLook.lerpVectors(f3.fromLook, ch3DestLook, eased);
    } else {
      f3.curPos.copy(ch3DestPos);
      f3.curLook.copy(ch3DestLook);
    }
    ch3Pos.copy(f3.curPos);
    ch3Look.copy(f3.curLook);

    if (ch3GroupRef.current) ch3GroupRef.current.visible = ch3Vis > 0.004;
    if (ch3Vis > 0.004) {
      mats.ch3PlasterWall.opacity = ch3Vis;
      mats.ch3MatteFloor.opacity = ch3Vis;
      mats.ch3SunlitFloorGlow.uniforms.uOpacity.value = ch3Vis;
      mats.ch3HeroFrameMat.opacity = ch3Vis;
      mats.ch3CompanionFrameMat.opacity = ch3Vis;
      mats.ch3MatBoard.opacity = ch3Vis;
      mats.ch3DropShadow.uniforms.uOpacity.value = ch3Vis;
      mats.ch3Motes.uniforms.uTime.value = state.clock.elapsedTime;
      mats.ch3Motes.uniforms.uOpacity.value = ch3Vis;

      for (let i = 0; i < CH3_SLOTS_COUNT; i++) {
        const isHov = ch3Hovered === i && st.ch3StoryOpenIndex === null && t23 > 0.45;
        ch3HoverSmooth.current[i] = damp(ch3HoverSmooth.current[i], isHov ? 1 : 0, 0.1, dt);
        ch3LiftSmooth.current[i] = damp(
          ch3LiftSmooth.current[i],
          isHov && zoomed3 === null ? 0.22 : 0,
          0.1,
          dt
        );

        mats.ch3Arts[i].uniforms.uOpacity.value = ch3Vis;
        mats.ch3Arts[i].uniforms.uHover.value = ch3HoverSmooth.current[i];
        mats.ch3WallLabels[i].opacity = ch3Vis * 0.94;

        const grp = ch3ExhibitRefs.current[i];
        if (grp) {
          const angle = i * CH3_SLOT_ANGLE;
          const r = CH3_FRAME_RADIUS - ch3LiftSmooth.current[i];
          grp.position.set(Math.sin(angle) * r, CH3_ART_Y, -Math.cos(angle) * r);
        }
      }
    }

    /* ---------- FINAL UNIFIED CAMERA BLEND ---------- */
    blendedPos.lerpVectors(ch1Pos, ch2Pos, t12).lerp(ch3Pos, t23);
    blendedLook.lerpVectors(ch1Look, ch2Look, t12).lerp(ch3Look, t23);

    const inActiveFlight =
      (t12 > 0.85 && t23 < 0.15 && f2.progress < 1) ||
      (t23 > 0.85 && f3.progress < 1);
    const camFactor = inActiveFlight ? 0.36 : t23 > 0.5 ? 0.14 : t12 > 0.5 ? 0.14 : 0.06;

    camPos.current.set(
      damp(camPos.current.x, blendedPos.x, camFactor, dt),
      damp(camPos.current.y, blendedPos.y, camFactor, dt),
      damp(camPos.current.z, blendedPos.z, camFactor, dt)
    );
    camLook.current.set(
      damp(camLook.current.x, blendedLook.x, camFactor, dt),
      damp(camLook.current.y, blendedLook.y, camFactor, dt),
      damp(camLook.current.z, blendedLook.z, camFactor, dt)
    );

    camera.position.copy(camPos.current);
    camera.lookAt(camLook.current);

    const targetRollDeg =
      t12 > 0.45 && t23 < 0.45 && st.ch2ZoomedIndex === null
        ? THREE.MathUtils.clamp(st.scrollVelocity * 0.032, -1.4, 1.4)
        : 0;
    smoothVelTilt.current = damp(smoothVelTilt.current, targetRollDeg, 0.08, dt);
    if (Math.abs(smoothVelTilt.current) > 0.002) {
      camera.rotateZ(THREE.MathUtils.degToRad(smoothVelTilt.current));
    }
  });

  return (
    <>
      <color attach="background" args={["#050505"]} />
      <fog attach="fog" args={["#050505", 14, 38]} />

      {/* =========================================================
          CHAPTER 01 GROUP: ATELIER NORD WARM CURVED GALLERY (#050505)
          ========================================================= */}
      <group ref={ch1GroupRef}>
        <mesh
          raycast={NO_RAYCAST}
          rotation={[-Math.PI / 2, 0, 0]}
          position={[0, CH1_FLOOR_Y, CH1_CENTER_Z]}
          material={mats.ch1Floor}
        >
          <planeGeometry args={[28, 28, 1, 1]} />
        </mesh>

        <mesh
          raycast={NO_RAYCAST}
          rotation={[-Math.PI / 2, 0, 0]}
          position={[0.04, CH1_FLOOR_Y + 0.012, CH1_CENTER_Z + 0.14]}
          material={mats.ch1Shadow}
        >
          <planeGeometry args={[1.3, 1.75, 1, 1]} />
        </mesh>

        <group position={[0, CH1_FLOOR_Y, CH1_CENTER_Z]}>
          <mesh raycast={NO_RAYCAST} geometry={geos.figBody} material={mats.silhouette} />
          <mesh
            raycast={NO_RAYCAST}
            geometry={geos.figHead}
            material={mats.silhouette}
            position={[0, 1.66, 0]}
          />
        </group>

        {ch1Echoes.map((b, idx) => (
          <primitive key={`ch1-echo-${idx}`} object={b.mesh} />
        ))}

        {CHAPTER_01_PANELS.map((panel, idx) => {
          const angle = (idx - 1) * CH1_COL_STEP;
          return (
            <mesh
              key={panel.id}
              ref={(el) => {
                ch1WallRefs.current[idx] = el;
              }}
              geometry={geos.ch1Tile}
              material={mats.ch1WallHeroes[idx]}
              position={[
                Math.sin(angle) * CH1_RADIUS,
                CH1_CENTER_Y,
                CH1_CENTER_Z - Math.cos(angle) * CH1_RADIUS,
              ]}
              rotation={[0, -angle, 0]}
              onPointerOver={(e) => {
                e.stopPropagation();
                setCh1Hovered(idx);
                onCursorHoverChange("view");
              }}
              onPointerOut={(e) => {
                e.stopPropagation();
                setCh1Hovered((p) => (p === idx ? null : p));
                onCursorHoverChange("none");
              }}
              onClick={(e) => {
                e.stopPropagation();
                if (!isCleanClick(e.clientX, e.clientY)) return;
                onSelectCh1Panel(idx);
              }}
            />
          );
        })}

        {CHAPTER_01_PANELS.map((panel, idx) => {
          const dim = ch1FloatingDims[idx];
          return (
            <mesh
              key={`ch1-float-${panel.id}`}
              raycast={NO_RAYCAST}
              ref={(el) => {
                ch1FloatRefs.current[idx] = el;
              }}
              material={mats.ch1Floaters[idx]}
              position={[-0.18, 0.14, -2.0]}
              visible={false}
            >
              <planeGeometry args={[dim.w, dim.h, 1, 1]} />
            </mesh>
          );
        })}
      </group>

      {/* =========================================================
          CHAPTER 02 GROUP: MIDNIGHT-BLUE 3D CURVED COMIC WALL (#04080e)
          ========================================================= */}
      <group ref={ch2GroupRef} visible={false}>
        <mesh
          raycast={NO_RAYCAST}
          rotation={[-Math.PI / 2, 0, 0]}
          position={[0, -3.5, -CH2_RADIUS * 0.65]}
          material={mats.ch2Floor}
        >
          <planeGeometry args={[30, 22, 1, 1]} />
        </mesh>

        <group ref={ch2EchoGroupRef}>
          {ch2Echoes.map((b, idx) => (
            <primitive key={`ch2-echo-${idx}`} object={b.mesh} />
          ))}
        </group>

        {CHAPTER_02_PANELS.map((panel, idx) => {
          const angle = (idx - 1) * CH2_COL_STEP;
          return (
            <mesh
              key={panel.id}
              ref={(el) => {
                ch2HeroRefs.current[idx] = el;
              }}
              geometry={geos.ch2HeroGeos[idx]}
              material={mats.ch2Heroes[idx]}
              position={[Math.sin(angle) * CH2_RADIUS, 0, -Math.cos(angle) * CH2_RADIUS]}
              rotation={[0, -angle, 0]}
              onPointerOver={(e) => {
                e.stopPropagation();
                setCh2Hovered(idx);
                onCursorHoverChange("enter");
              }}
              onPointerOut={(e) => {
                e.stopPropagation();
                setCh2Hovered((p) => (p === idx ? null : p));
                onCursorHoverChange("none");
              }}
              onClick={(e) => {
                e.stopPropagation();
                if (!isCleanClick(e.clientX, e.clientY)) return;
                onSelectCh2Panel(idx);
              }}
            />
          );
        })}
      </group>

      {/* =========================================================
          CHAPTER 03 GROUP: FULL 360° SUNLIT ARCHITECTURAL ROTUNDA (ZESTWELL)
          ========================================================= */}
      <group ref={ch3GroupRef} visible={false}>
        {/* Warm Sunlit Daylight Rotunda Lighting with Real Soft Cast Shadows */}
        <hemisphereLight args={["#fffef9", "#e4d7bd", 2.65]} />
        <directionalLight
          position={[4.5, 10.0, 6.5]}
          intensity={1.15}
          color="#fff7e6"
          castShadow
          shadow-mapSize={[2048, 2048]}
          shadow-radius={5}
          shadow-bias={-0.0005}
          shadow-normalBias={0.03}
          shadow-camera-left={-15}
          shadow-camera-right={15}
          shadow-camera-top={10}
          shadow-camera-bottom={-10}
          shadow-camera-near={1}
          shadow-camera-far={38}
        />

        {/* Seamless Sunlit Floor (#ebe1cc) + Warm Golden Sunlight Pool */}
        <mesh
          raycast={NO_RAYCAST}
          rotation={[-Math.PI / 2, 0, 0]}
          position={[0, CH3_FLOOR_Y, 0]}
          material={mats.ch3MatteFloor}
          receiveShadow
        >
          <circleGeometry args={[CH3_ROTUNDA_RADIUS + 1.5, 96]} />
        </mesh>
        <mesh
          raycast={NO_RAYCAST}
          rotation={[-Math.PI / 2, 0, 0]}
          position={[0, CH3_FLOOR_Y + 0.01, 0]}
          material={mats.ch3SunlitFloorGlow}
        >
          <planeGeometry args={[CH3_ROTUNDA_RADIUS * 2.05, CH3_ROTUNDA_RADIUS * 2.05, 1, 1]} />
        </mesh>

        {/* Delicate Sunlit Dust Motes Drifting in the Rotunda Air */}
        <points
          raycast={NO_RAYCAST}
          geometry={geos.ch3MotesGeo}
          material={mats.ch3Motes}
        />

        {/* Rotating 360° Cylindrical Rotunda Wall + 12 Real Framed Comic Exhibits */}
        <group ref={ch3RotundaRef}>
          <mesh
            raycast={NO_RAYCAST}
            geometry={geos.ch3CylinderWall}
            material={mats.ch3PlasterWall}
            position={[0, CH3_WALL_CENTER_Y, 0]}
            receiveShadow
          />

          {CHAPTER_03_ROTUNDA_EXHIBITS.map((exhibit, idx) => {
            const angle = idx * CH3_SLOT_ANGLE;
            const dim = geos.ch3Dims[idx];
            const matW = dim.w + CH3_MAT_PAD * 2;
            const matH = dim.h + CH3_MAT_PAD * 2;
            const outerW = matW + CH3_BEZEL * 2;
            const outerH = matH + CH3_BEZEL * 2;
            const frameMat = exhibit.isHeroScene
              ? mats.ch3HeroFrameMat
              : mats.ch3CompanionFrameMat;

            return (
              <group
                key={`rotunda-slot-${idx}-${exhibit.id}`}
                ref={(el) => {
                  ch3ExhibitRefs.current[idx] = el;
                }}
                position={[
                  Math.sin(angle) * CH3_FRAME_RADIUS,
                  CH3_ART_Y,
                  -Math.cos(angle) * CH3_FRAME_RADIUS,
                ]}
                rotation={[0, -angle, 0]}
              >
                {/* Soft Feathered Wall Drop-Shadow behind the Frame */}
                <mesh
                  raycast={NO_RAYCAST}
                  material={mats.ch3DropShadow}
                  position={[-0.06, -0.08, -CH3_FRAME_DEPTH * 0.5 - 0.02]}
                >
                  <planeGeometry args={[outerW + 0.58, outerH + 0.58, 1, 1]} />
                </mesh>

                {/* Real 3D Honey-Oak Museum Frame Box (depth = 0.09, casts real shadow) */}
                <mesh
                  castShadow
                  receiveShadow
                  material={frameMat}
                  onPointerOver={(e) => {
                    e.stopPropagation();
                    setCh3Hovered(idx);
                    const isCentered = stateRef.current.ch3ZoomedIndex === idx;
                    onCh3CenteredHoverChange(isCentered);
                    onCursorHoverChange(isCentered ? "open" : "look-closer");
                  }}
                  onPointerOut={(e) => {
                    e.stopPropagation();
                    setCh3Hovered((p) => (p === idx ? null : p));
                    onCh3CenteredHoverChange(false);
                    onCursorHoverChange("none");
                  }}
                  onClick={(e) => {
                    e.stopPropagation();
                    if (!isCleanClick(e.clientX, e.clientY)) return;
                    onCh3FrameClick(idx);
                  }}
                >
                  <boxGeometry args={[outerW, outerH, CH3_FRAME_DEPTH]} />
                </mesh>

                {/* Warm Archival Conservation Mat Board */}
                <mesh
                  raycast={NO_RAYCAST}
                  material={mats.ch3MatBoard}
                  position={[0, 0, CH3_FRAME_DEPTH * 0.5 + 0.002]}
                >
                  <planeGeometry args={[matW, matH, 1, 1]} />
                </mesh>

                {/* High-Anisotropy Comic Artwork Surface */}
                <mesh
                  material={mats.ch3Arts[idx]}
                  position={[0, 0, CH3_FRAME_DEPTH * 0.5 + 0.005]}
                  onPointerOver={(e) => {
                    e.stopPropagation();
                    setCh3Hovered(idx);
                    const isCentered = stateRef.current.ch3ZoomedIndex === idx;
                    onCh3CenteredHoverChange(isCentered);
                    onCursorHoverChange(isCentered ? "open" : "look-closer");
                  }}
                  onPointerOut={(e) => {
                    e.stopPropagation();
                    setCh3Hovered((p) => (p === idx ? null : p));
                    onCh3CenteredHoverChange(false);
                    onCursorHoverChange("none");
                  }}
                  onClick={(e) => {
                    e.stopPropagation();
                    if (!isCleanClick(e.clientX, e.clientY)) return;
                    onCh3FrameClick(idx);
                  }}
                >
                  <planeGeometry args={[dim.w, dim.h, 1, 1]} />
                </mesh>

                {/* Clean 3-Line Museum Wall Typography Directly Beneath Frame (left-aligned with frame edge like Zestwell) */}
                <mesh
                  raycast={NO_RAYCAST}
                  material={mats.ch3WallLabels[idx]}
                  position={[
                    -outerW * 0.5 + 1.12,
                    -(outerH * 0.5) - 0.36,
                    -CH3_FRAME_DEPTH * 0.25,
                  ]}
                >
                  <planeGeometry args={[2.35, 0.54, 1, 1]} />
                </mesh>
              </group>
            );
          })}
        </group>
      </group>
    </>
  );
}

export default function AtelierChaptersCanvas(props: AtelierChaptersCanvasProps) {
  const isActive = props.active !== false;
  return (
    <Canvas
      frameloop={isActive ? "always" : "never"}
      flat
      shadows
      dpr={[1, 2]}
      gl={{
        antialias: true,
        alpha: false,
        powerPreference: "high-performance",
      }}
      onPointerMissed={(e) => {
        if (e.type !== "click") return;
        const st = props.stateRef.current;
        if (st.ch2ZoomedIndex !== null && st.ch2ToCh3 < 0.45) {
          props.onStepBackCh2();
        } else if (
          st.ch3ZoomedIndex !== null &&
          st.ch3StoryOpenIndex === null &&
          st.ch2ToCh3 >= 0.45
        ) {
          props.onStepBackCh3();
        }
      }}
      camera={{ fov: 44, near: 0.1, far: 72, position: [0, 0.55, 10.6] }}
      style={{ width: "100%", height: "100%", display: "block" }}
    >
      <UnifiedChaptersScene {...props} />
    </Canvas>
  );
}
