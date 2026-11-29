"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { CHAPTER_08_SCENES, type Chapter08Scene } from "@/data/storyChaptersData";
import type { CursorHoverMode } from "@/components/DynamicCursor";

gsap.registerPlugin(ScrollTrigger);

interface Chapter08UntoldExpeditionProps {
  onSectionActiveChange: (active: boolean) => void;
  onCursorHoverChange: (mode: CursorHoverMode) => void;
  onLightboxStateChange: (open: boolean) => void;
}

/* =========================================================
   OPTIMIZED 60 FPS CUSTOM GLSL SHADERS
   - Vertex: Silky damped 3D liquid-silk cursor ripple
   - Fragment: Early-out when uProgress <= 0.001 (ZERO idle noise cost!)
               Molten burning-gold 2D Simplex dissolve during transitions
   ========================================================= */
const EXPEDITION_ART_VERTEX = /* glsl */ `
  uniform float uTime;
  uniform vec2 uHoverUV;
  uniform float uStrength;
  varying vec2 vUv;
  varying float vRipple;

  void main() {
    vUv = uv;
    vec3 pos = position;
    if (uStrength > 0.002) {
      float dist = distance(uv, uHoverUV);
      float wave = sin(dist * 14.0 - uTime * 5.0) * exp(-dist * 3.5) * uStrength;
      pos.z += wave * 0.20;
      vRipple = wave;
    } else {
      vRipple = 0.0;
    }
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const EXPEDITION_ART_FRAGMENT = /* glsl */ `
  uniform sampler2D uTexCurrent;
  uniform sampler2D uTexNext;
  uniform float uProgress;
  uniform float uTime;
  uniform vec2 uHoverUV;
  uniform float uHoverActive;
  varying vec2 vUv;
  varying float vRipple;

  vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
  vec2 mod289(vec2 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
  vec3 permute(vec3 x) { return mod289(((x * 34.0) + 1.0) * x); }

  float snoise(vec2 v) {
    const vec4 C = vec4(
      0.211324865405187,
      0.366025403784439,
      -0.577350269189626,
      0.024390243902439
    );
    vec2 i  = floor(v + dot(v, C.yy));
    vec2 x0 = v - i + dot(i, C.xx);
    vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
    vec4 x12 = x0.xyxy + C.xxzz;
    x12.xy -= i1;
    i = mod289(i);
    vec3 p = permute(permute(i.y + vec3(0.0, i1.y, 1.0)) + i.x + vec3(0.0, i1.x, 1.0));
    vec3 m = max(0.5 - vec3(dot(x0, x0), dot(x12.xy, x12.xy), dot(x12.zw, x12.zw)), 0.0);
    m = m * m;
    m = m * m;
    vec3 x = 2.0 * fract(p * C.www) - 1.0;
    vec3 h = abs(x) - 0.5;
    vec3 ox = floor(x + 0.5);
    vec3 a0 = x - ox;
    m *= 1.79284291400159 - 0.85373472095314 * (a0 * a0 + h * h);
    vec3 g;
    g.x = a0.x * x0.x + h.x * x0.y;
    g.yz = a0.yz * x12.xz + h.yz * x12.yw;
    return 130.0 * dot(m, g);
  }

  void main() {
    vec3 curCol = texture2D(uTexCurrent, vUv).rgb;
    vec3 col = curCol;

    // Only compute 2D Simplex burning-gold dissolve while actively transitioning!
    if (uProgress > 0.001 && uProgress < 0.999) {
      vec3 nextCol = texture2D(uTexNext, vUv).rgb;
      float n1 = snoise(vUv * 4.2 + vec2(0.0, uTime * 0.06)) * 0.5 + 0.5;
      float radialBias = length(vUv - 0.5) * 0.22;
      float n = clamp(n1 - radialBias + 0.11, 0.0, 1.0);

      float threshold = mix(-0.16, 1.16, uProgress);
      float mask = smoothstep(threshold - 0.055, threshold + 0.055, n);
      float edgeBand = 1.0 - smoothstep(0.0, 0.12, abs(n - threshold));
      float hotCore = 1.0 - smoothstep(0.0, 0.036, abs(n - threshold));
      float burnActive = sin(uProgress * 3.14159265);

      vec3 burnColor = mix(vec3(1.0, 0.615, 0.258), vec3(1.0, 0.957, 0.80), hotCore);
      col = mix(nextCol, curCol, mask) + burnColor * edgeBand * burnActive * 1.45;
    } else if (uProgress >= 0.999) {
      col = texture2D(uTexNext, vUv).rgb;
    }

    // Subtle warm golden specular sheen following cursor
    if (uHoverActive > 0.005) {
      float hDist = distance(vUv, uHoverUV);
      float sheen = exp(-hDist * hDist * 6.5) * uHoverActive * 0.15;
      col += vec3(0.95, 0.80, 0.48) * (sheen + abs(vRipple) * 0.08);
    }

    // Ultra-refined hairline antique-gold edge
    float edgeX = min(vUv.x, 1.0 - vUv.x);
    float edgeY = min(vUv.y, 1.0 - vUv.y);
    float border = 1.0 - smoothstep(0.0018, 0.0055, min(edgeX, edgeY));
    col = mix(col, vec3(0.91, 0.745, 0.42), border * 0.38);

    gl_FragColor = vec4(col, 1.0);
  }
`;

function damp(current: number, target: number, factor60: number, dt: number): number {
  const k = 1 - Math.pow(1 - factor60, Math.min(dt, 0.05) * 60);
  return current + (target - current) * k;
}

function getTargetPlaneSize(aspect: number, isMobile: boolean): { w: number; h: number } {
  if (isMobile) {
    if (aspect < 1) return { w: 2.55 * aspect, h: 2.55 };
    return { w: 3.1, h: 3.1 / aspect };
  }
  if (aspect > 1.55) return { w: 4.35, h: 4.35 / aspect }; // 16:9
  if (aspect < 1) return { w: 3.2 * aspect, h: 3.2 }; // 9:16
  return { w: 3.85, h: 3.85 / aspect }; // 4:3
}

interface ExpeditionArtSceneProps {
  activeIndex: number;
  pulseSignal: number;
  onArtClick: () => void;
  onCursorHoverChange: (mode: CursorHoverMode) => void;
}

function ExpeditionArtScene({
  activeIndex,
  pulseSignal,
  onArtClick,
  onCursorHoverChange,
}: ExpeditionArtSceneProps) {
  const { size, gl } = useThree();
  const isMobile = size.width / Math.max(1, size.height) < 0.9;

  const textures = useMemo(() => {
    const loader = new THREE.TextureLoader();
    const maxAniso = Math.min(8, gl.capabilities.getMaxAnisotropy());
    return CHAPTER_08_SCENES.map((s) => {
      const t = loader.load(s.src);
      t.colorSpace = THREE.SRGBColorSpace;
      t.minFilter = THREE.LinearMipmapLinearFilter;
      t.magFilter = THREE.LinearFilter;
      t.anisotropy = maxAniso;
      return t;
    });
  }, [gl]);

  useEffect(() => {
    return () => {
      textures.forEach((t) => t.dispose());
    };
  }, [textures]);

  const artMat = useMemo(() => {
    return new THREE.ShaderMaterial({
      vertexShader: EXPEDITION_ART_VERTEX,
      fragmentShader: EXPEDITION_ART_FRAGMENT,
      uniforms: {
        uTexCurrent: { value: textures[0] },
        uTexNext: { value: textures[0] },
        uProgress: { value: 0 },
        uTime: { value: 0 },
        uHoverUV: { value: new THREE.Vector2(0.5, 0.5) },
        uStrength: { value: 0 },
        uHoverActive: { value: 0 },
      },
    });
  }, [textures]);

  useEffect(() => {
    return () => artMat.dispose();
  }, [artMat]);

  const artMeshRef = useRef<THREE.Mesh | null>(null);
  const prevSceneIdxRef = useRef(0);
  const dissolveRef = useRef({ progress: 0 });
  const lastPulseRef = useRef(pulseSignal);

  const targetHoverUV = useRef(new THREE.Vector2(0.5, 0.5));
  const curHoverUV = useRef(new THREE.Vector2(0.5, 0.5));
  const prevHoverUV = useRef(new THREE.Vector2(0.5, 0.5));
  const hoverActiveTarget = useRef(0);
  const hoverActiveCur = useRef(0);
  const rippleStrength = useRef(0);

  const curSizeRef = useRef(
    getTargetPlaneSize(CHAPTER_08_SCENES[0].aspect, isMobile)
  );

  // Trigger Molten Burning-Gold 2D Simplex Dissolve on scene change
  useEffect(() => {
    const prevIdx = prevSceneIdxRef.current;
    if (activeIndex === prevIdx) return;

    artMat.uniforms.uTexCurrent.value = textures[prevIdx];
    artMat.uniforms.uTexNext.value = textures[activeIndex];
    dissolveRef.current.progress = 0;
    artMat.uniforms.uProgress.value = 0;

    gsap.killTweensOf(dissolveRef.current);
    gsap.to(dissolveRef.current, {
      progress: 1,
      duration: 1.05,
      ease: "power2.inOut",
      onUpdate: () => {
        artMat.uniforms.uProgress.value = dissolveRef.current.progress;
      },
      onComplete: () => {
        artMat.uniforms.uTexCurrent.value = textures[activeIndex];
        artMat.uniforms.uProgress.value = 0;
      },
    });

    prevSceneIdxRef.current = activeIndex;
  }, [activeIndex, artMat, textures]);

  useEffect(() => {
    if (pulseSignal !== lastPulseRef.current) {
      lastPulseRef.current = pulseSignal;
      rippleStrength.current = Math.min(0.85, rippleStrength.current + 0.35);
    }
  }, [pulseSignal]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    artMat.uniforms.uTime.value = state.clock.elapsedTime;

    // Smoothly scale 32x32 artwork plane to exact natural aspect ratio (100% uncropped)
    const targetDim = getTargetPlaneSize(
      CHAPTER_08_SCENES[activeIndex]?.aspect ?? 1.33,
      isMobile
    );
    curSizeRef.current.w = damp(curSizeRef.current.w, targetDim.w, 0.1, dt);
    curSizeRef.current.h = damp(curSizeRef.current.h, targetDim.h, 0.1, dt);
    if (artMeshRef.current) {
      artMeshRef.current.scale.set(curSizeRef.current.w, curSizeRef.current.h, 1);
      // Subtle luxury breathing float
      artMeshRef.current.position.y = 0.24 + Math.sin(state.clock.elapsedTime * 0.9) * 0.035;
    }

    // Silky damped Liquid-Silk Cursor Ripple
    prevHoverUV.current.copy(curHoverUV.current);
    curHoverUV.current.lerp(targetHoverUV.current, 0.14);
    const uvSpeed = curHoverUV.current.distanceTo(prevHoverUV.current) * 60;
    hoverActiveCur.current = damp(hoverActiveCur.current, hoverActiveTarget.current, 0.1, dt);

    const targetRipple = Math.min(0.95, uvSpeed * 1.35) * hoverActiveCur.current;
    rippleStrength.current = damp(rippleStrength.current, targetRipple, 0.08, dt);

    artMat.uniforms.uHoverUV.value.copy(curHoverUV.current);
    artMat.uniforms.uHoverActive.value = hoverActiveCur.current;
    artMat.uniforms.uStrength.value = rippleStrength.current;
  });

  return (
    <mesh
      ref={artMeshRef}
      position={[0, 0.24, 0]}
      material={artMat}
      onPointerOver={(e) => {
        e.stopPropagation();
        hoverActiveTarget.current = 1;
        if (e.uv) targetHoverUV.current.copy(e.uv);
        onCursorHoverChange("unseal");
      }}
      onPointerMove={(e) => {
        e.stopPropagation();
        hoverActiveTarget.current = 1;
        if (e.uv) targetHoverUV.current.copy(e.uv);
      }}
      onPointerOut={(e) => {
        e.stopPropagation();
        hoverActiveTarget.current = 0;
        onCursorHoverChange("none");
      }}
      onClick={(e) => {
        e.stopPropagation();
        onArtClick();
      }}
    >
      <planeGeometry args={[1, 1, 32, 32]} />
    </mesh>
  );
}

export default function Chapter08UntoldExpedition({
  onSectionActiveChange,
  onCursorHoverChange,
  onLightboxStateChange,
}: Chapter08UntoldExpeditionProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [inView, setInView] = useState(false);
  const [pulseSignal, setPulseSignal] = useState(0);
  const [lightboxScene, setLightboxScene] = useState<Chapter08Scene | null>(null);

  const [odoPrimary, setOdoPrimary] = useState("CREDITS · 30 / 30");
  const [odoDimmed, setOdoDimmed] = useState(false);

  const rootRef = useRef<HTMLElement | null>(null);
  const pinStageRef = useRef<HTMLDivElement | null>(null);

  const activeIndexRef = useRef(0);
  const manualOverrideUntilRef = useRef(0);

  useEffect(() => {
    activeIndexRef.current = activeIndex;
  }, [activeIndex]);

  const openLightbox = useCallback(() => {
    const scene = CHAPTER_08_SCENES[activeIndexRef.current];
    if (!scene) return;
    setLightboxScene(scene);
    onLightboxStateChange(true);
    onCursorHoverChange("none");
  }, [onCursorHoverChange, onLightboxStateChange]);

  const closeLightbox = useCallback(() => {
    setLightboxScene(null);
    onLightboxStateChange(false);
  }, [onLightboxStateChange]);

  const selectScene = useCallback((idx: number) => {
    const norm =
      ((idx % CHAPTER_08_SCENES.length) + CHAPTER_08_SCENES.length) %
      CHAPTER_08_SCENES.length;
    manualOverrideUntilRef.current = performance.now() + 1000;
    setActiveIndex(norm);
    setPulseSignal((n) => n + 1);
  }, []);

  useEffect(() => {
    if (!lightboxScene) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeLightbox();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [closeLightbox, lightboxScene]);

  // Live Rolling GSAP Odometer per Scene
  useEffect(() => {
    setOdoDimmed(false);
    const obj = { v1: 0, v2: 0 };
    let dimTimer: number | null = null;
    let tween: gsap.core.Tween | null = null;

    if (activeIndex === 0) {
      tween = gsap.to(obj, {
        v1: 30,
        duration: 0.85,
        ease: "power2.out",
        onUpdate: () => {
          setOdoPrimary(`CREDITS · ${String(Math.round(obj.v1)).padStart(2, "0")} / 30`);
        },
      });
    } else if (activeIndex === 1) {
      tween = gsap.to(obj, {
        v1: 30,
        duration: 0.95,
        ease: "power2.out",
        onUpdate: () => {
          setOdoPrimary(`VIDEOS · ${String(Math.round(obj.v1)).padStart(2, "0")} CRAFTED`);
        },
      });
    } else {
      tween = gsap.to(obj, {
        v1: 30000,
        v2: 200,
        duration: 1.2,
        ease: "power2.out",
        onUpdate: () => {
          setOdoPrimary(
            `${Math.round(obj.v1).toLocaleString("en-US")} VIEWS · ${Math.round(obj.v2)} SUBS`
          );
        },
        onComplete: () => {
          dimTimer = window.setTimeout(() => {
            setOdoDimmed(true);
            setOdoPrimary("CREDITS · 00");
          }, 2600);
        },
      });
    }

    return () => {
      tween?.kill();
      if (dimTimer !== null) window.clearTimeout(dimTimer);
    };
  }, [activeIndex]);

  // Pinned 100vh 3-Scene Burning-Gold Scrubbing (opens immediately after Ch07ToCh08Transition — zero duplicate intro!)
  useEffect(() => {
    const ctx = gsap.context(() => {
      if (rootRef.current) {
        ScrollTrigger.create({
          trigger: rootRef.current,
          start: "top 85%",
          end: "bottom bottom",
          onEnter: () => {
            setInView(true);
            onSectionActiveChange(true);
          },
          onLeaveBack: () => {
            setInView(false);
            onCursorHoverChange("none");
          },
        });
      }

      if (pinStageRef.current) {
        ScrollTrigger.create({
          trigger: pinStageRef.current,
          start: "top top",
          end: "+=210%",
          pin: true,
          scrub: true,
          anticipatePin: 1,
          onUpdate: (self) => {
            if (performance.now() < manualOverrideUntilRef.current) return;
            const p = self.progress;
            const nextIdx = p < 0.33 ? 0 : p < 0.67 ? 1 : 2;
            if (nextIdx !== activeIndexRef.current) {
              setActiveIndex(nextIdx);
            }
          },
        });
      }
    }, rootRef);

    return () => ctx.revert();
  }, [onCursorHoverChange, onSectionActiveChange]);

  const activeScene = CHAPTER_08_SCENES[activeIndex] ?? CHAPTER_08_SCENES[0];

  return (
    <section
      ref={rootRef}
      aria-label="Chapter 08 — Untold Expedition"
      className="relative z-20 pointer-events-auto w-full bg-[#080604] text-[#f4ebd9]"
    >
      {/* Pinned 100vh Premium GLSL Exhibition Stage (Immediately Visible After Wormhole Bridge) */}
      <div
        ref={pinStageRef}
        className="relative w-full h-screen overflow-hidden bg-[#080604]"
      >
        <div className="relative w-full h-full">
          {/* Restrained Warm Amber-Gold Architectural Light Column (Zero Clutter) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-0"
            style={{
              background:
                "radial-gradient(ellipse 44% 58% at 50% 44%, rgba(232, 190, 107, 0.11) 0%, rgba(255, 157, 66, 0.04) 42%, rgba(8, 6, 4, 0) 74%)",
            }}
          />

          {/* Subtle Architectural Meridian Horizon Rule */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-10 sm:inset-x-16 top-[46%] h-[1px] z-0"
            style={{
              background:
                "linear-gradient(90deg, rgba(232,190,107,0) 0%, rgba(232,190,107,0.16) 22%, rgba(232,190,107,0) 40%, rgba(232,190,107,0) 60%, rgba(232,190,107,0.16) 78%, rgba(232,190,107,0) 100%)",
            }}
          />

          {/* Ultra-Lightweight 60 FPS WebGL GLSL Artwork Canvas (1 Mesh, 0 Lights!) */}
          <div className="absolute inset-0 z-10">
            <Canvas
              frameloop={inView ? "always" : "never"}
              dpr={[1, 1.5]}
              gl={{
                antialias: false,
                alpha: true,
                powerPreference: "high-performance",
              }}
              camera={{ fov: 42, near: 0.1, far: 30, position: [0, 0, 6.8] }}
              style={{ width: "100%", height: "100%", display: "block" }}
            >
              <ExpeditionArtScene
                activeIndex={activeIndex}
                pulseSignal={pulseSignal}
                onArtClick={openLightbox}
                onCursorHoverChange={onCursorHoverChange}
              />
            </Canvas>
          </div>

          {/* Minimal Architectural Corner Registration Hairlines (Subtle Museum Frame Framing) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-6 sm:inset-x-12 md:inset-x-16 inset-y-20 sm:inset-y-24 z-15"
          >
            <span className="absolute top-0 left-0 w-4 h-4 border-t border-l border-[#e8be6b]/28" />
            <span className="absolute top-0 right-0 w-4 h-4 border-t border-r border-[#e8be6b]/28" />
            <span className="absolute bottom-0 left-0 w-4 h-4 border-b border-l border-[#e8be6b]/28" />
            <span className="absolute bottom-0 right-0 w-4 h-4 border-b border-r border-[#e8be6b]/28" />
          </div>

          {/* Top Bar: Chapter Title + Live Rolling GSAP Odometer */}
          <header className="pointer-events-none absolute top-0 inset-x-0 z-20 flex items-start justify-between px-6 sm:px-10 md:px-14 pt-7 sm:pt-9">
            <div className="font-serif-editorial text-lg sm:text-xl tracking-[0.02em] text-[#f4ebd9]">
              Chapter 08 · Untold Expedition
            </div>

            <div
              className={`text-[11px] sm:text-xs font-mono tracking-[0.24em] uppercase tabular-nums transition-all duration-700 ${
                odoDimmed
                  ? "text-[#f4ebd9]/38"
                  : activeIndex === 2
                    ? "text-[#e8be6b] drop-shadow-[0_0_12px_rgba(232,190,107,0.55)]"
                    : "text-[#e8be6b]/85"
              }`}
            >
              {odoPrimary}
            </div>
          </header>

          {/* Bottom-Left: Active Scene Title & Bangla Story (Zero Box) */}
          <div className="pointer-events-none absolute left-6 sm:left-10 md:left-14 bottom-7 sm:bottom-10 z-20 max-w-[46ch] text-left">
            <div key={activeScene.id} className="transition-opacity duration-500">
              <div className="text-[10.5px] font-mono tracking-[0.28em] uppercase text-[#e8be6b]/80 mb-2 tabular-nums">
                {activeScene.counter} · 2024
              </div>
              <h3 className="font-serif-editorial text-3xl sm:text-4xl md:text-5xl leading-[1.04] tracking-[-0.01em] text-[#f4ebd9]">
                {activeScene.title}
              </h3>
              <p className="mt-3 font-bn text-[15.5px] sm:text-[16.5px] leading-[1.88] text-[#d8ccb8]/88">
                {activeScene.storyBn}
              </p>
            </div>
          </div>

          {/* Bottom-Right: Minimal Clickable Scene Ticks (01 · 02 · 03) + Next → */}
          <div className="absolute right-6 sm:right-10 md:right-14 bottom-7 sm:bottom-10 z-20 flex items-center gap-5 sm:gap-6">
            <nav aria-label="Chapter 08 scenes" className="flex items-center gap-3">
              {CHAPTER_08_SCENES.map((scene, idx) => {
                const active = activeIndex === idx;
                return (
                  <button
                    key={scene.id}
                    type="button"
                    onClick={() => selectScene(idx)}
                    className={`text-[11px] font-mono tracking-[0.2em] transition-colors ${
                      active
                        ? "text-[#e8be6b] font-semibold"
                        : "text-[#f4ebd9]/38 hover:text-[#f4ebd9]/80"
                    }`}
                  >
                    {scene.num}
                  </button>
                );
              })}
            </nav>

            <button
              type="button"
              onClick={() => selectScene((activeIndex + 1) % CHAPTER_08_SCENES.length)}
              className="text-[11px] font-mono tracking-[0.22em] uppercase text-[#ff9d42] hover:text-[#fff4cc] transition-colors"
            >
              Next →
            </button>
          </div>
        </div>
      </div>

      {/* Distraction-Free Fullscreen Uncropped Lightbox */}
      <div
        data-overlay="true"
        data-open={lightboxScene !== null ? "true" : "false"}
        onClick={closeLightbox}
        role="dialog"
        aria-modal="true"
        aria-label={lightboxScene?.title ?? "Fullscreen artwork view"}
        className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#080604]/[0.96] backdrop-blur-md px-5 sm:px-10 py-8 transition-all duration-400 data-[open=false]:opacity-0 data-[open=false]:pointer-events-none data-[open=true]:opacity-100 data-[open=true]:pointer-events-auto"
      >
        {lightboxScene && (
          <>
            <img
              src={lightboxScene.src}
              alt={lightboxScene.alt}
              className="max-h-[86vh] max-w-[92vw] w-auto h-auto object-contain block shadow-[0_34px_92px_rgba(0,0,0,0.88)]"
            />
            <div className="mt-5 text-[10.5px] font-mono tracking-[0.26em] uppercase text-[#e8be6b]/75">
              {lightboxScene.counter} · CLICK ANYWHERE OR PRESS ESC TO CLOSE
            </div>
          </>
        )}
      </div>
    </section>
  );
}
