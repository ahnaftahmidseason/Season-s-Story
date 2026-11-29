"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { CHAPTER_01_PANELS } from "@/data/chapter01Data";

export interface GalleryRuntimeState {
  /** 0..1 progress across Chapter 01 scroll runway */
  progress: number;
  /** 0..1 reveal opacity coming out of Section 1 ParticleHero */
  reveal: number;
  /** Active panel index 0 | 1 | 2 */
  activeIndex: number;
  /** Normalized pointer -1..1 */
  mouseX: number;
  mouseY: number;
}

interface AtelierGalleryCanvasProps {
  stateRef: React.MutableRefObject<GalleryRuntimeState>;
  activeIndex: number;
  onSelectPanel: (index: number) => void;
  onPanelHoverChange?: (hovering: boolean) => void;
}

const WALL_RADIUS = 11.4;
const WALL_CENTER_Z = 2.2;
const WALL_CENTER_Y = 0.45;
const COL_STEP = 0.275;
const ROW_STEP = 2.02;
const TILE_W = 2.65;
const TILE_H = 1.62;
const FLOOR_Y = -2.25;

function smoothstep(e0: number, e1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - e0) / (e1 - e0)));
  return t * t * (3 - 2 * t);
}

function createCurvedTileGeometry(
  width: number,
  height: number,
  radius: number,
  segmentsX = 12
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
  return geo;
}

/* =========================================================
   SHADERS (Matte Floor Spotlight, Echo Wall, Hero Frames, Figure)
   ========================================================= */
const FLOOR_VERTEX = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const FLOOR_FRAGMENT = /* glsl */ `
  uniform float uReveal;
  uniform float uOverhead;
  varying vec2 vUv;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  void main() {
    // Spotlight centered directly under the standing figure
    vec2 center = vec2(0.5, 0.5);
    vec2 p = (vUv - center) * 2.0;
    float d = length(vec2(p.x * 0.92, p.y * 1.05));

    float pool = exp(-d * d * 4.8);
    float outerFalloff = exp(-d * d * 1.45);
    float grain = (hash(floor(vUv * 420.0)) - 0.5) * 0.014;

    // Warm-beige matte architectural gallery light pool (#dcd0bc -> #050505)
    vec3 voidBlack = vec3(0.0196, 0.0196, 0.0196);
    vec3 warmBeige = vec3(0.42, 0.375, 0.315);
    vec3 softUmber = vec3(0.11, 0.098, 0.084);

    vec3 col = voidBlack;
    col = mix(col, softUmber, outerFalloff * 0.85);
    col = mix(col, warmBeige, pool * (0.68 + uOverhead * 0.22));
    col += grain * (pool + 0.15);

    gl_FragColor = vec4(col, uReveal);
  }
`;

const SHADOW_FRAGMENT = /* glsl */ `
  uniform float uReveal;
  varying vec2 vUv;
  void main() {
    vec2 p = (vUv - 0.5) * 2.0;
    float d = length(vec2(p.x * 1.1, p.y * 0.72));
    float soft = smoothstep(1.0, 0.12, d);
    gl_FragColor = vec4(0.01, 0.01, 0.01, soft * 0.78 * uReveal);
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
  uniform float uReveal;
  uniform float uDim;
  varying vec2 vUv;
  varying float vFade;

  void main() {
    if (uReveal < 0.005) discard;
    vec3 raw = texture2D(uTex, vUv).rgb;
    float lum = dot(raw, vec3(0.299, 0.587, 0.114));
    // Subtle desaturated museum echo tile
    vec3 col = mix(vec3(lum), raw, 0.16);
    float vignette = smoothstep(0.95, 0.22, length((vUv - 0.5) * 1.4));
    float dimFactor = mix(1.0, 0.18, uDim);
    col *= vFade * (0.58 + 0.42 * vignette) * dimFactor;
    gl_FragColor = vec4(col, uReveal * mix(0.9, 0.45, uDim));
  }
`;

const WALL_HERO_VERTEX = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const WALL_HERO_FRAGMENT = /* glsl */ `
  uniform sampler2D uTex;
  uniform float uReveal;
  uniform float uDim;
  uniform float uHover;
  varying vec2 vUv;

  void main() {
    if (uReveal < 0.005) discard;
    vec3 raw = texture2D(uTex, vUv).rgb;
    float lum = dot(raw, vec3(0.299, 0.587, 0.114));
    vec3 dimmed = mix(vec3(lum), raw, mix(1.0, 0.22, uDim));
    float bright = (1.0 + uHover * 0.12) * mix(1.0, 0.16, uDim);
    gl_FragColor = vec4(dimmed * bright, uReveal * mix(1.0, 0.48, uDim));
  }
`;

const FLOATING_FRAME_FRAGMENT = /* glsl */ `
  uniform sampler2D uTex;
  uniform float uOpacity;
  varying vec2 vUv;

  void main() {
    if (uOpacity < 0.005) discard;
    vec4 tex = texture2D(uTex, vUv);
    // Crisp editorial dark hair-line edge
    float edgeX = min(vUv.x, 1.0 - vUv.x);
    float edgeY = min(vUv.y, 1.0 - vUv.y);
    float hair = 1.0 - smoothstep(0.003, 0.008, min(edgeX, edgeY));
    vec3 col = mix(tex.rgb, vec3(0.92, 0.89, 0.82), hair * 0.22);
    gl_FragColor = vec4(col, uOpacity);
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
  uniform float uReveal;
  varying vec3 vNormalView;
  varying vec3 vViewPos;
  varying float vWorldY;

  void main() {
    vec3 n = normalize(vNormalView);
    vec3 v = normalize(vViewPos);
    // Ultra-subtle warm gallery rim light so the dark silhouette reads against #050505
    float fresnel = pow(1.0 - max(0.0, dot(n, v)), 3.2);
    float heightMask = smoothstep(-2.25, -0.4, vWorldY);
    vec3 base = vec3(0.024, 0.024, 0.024);
    vec3 rim = vec3(0.32, 0.28, 0.23) * fresnel * (0.55 + 0.45 * heightMask);
    gl_FragColor = vec4(base + rim, uReveal);
  }
`;

/* =========================================================
   3D SCENE CONTENTS
   ========================================================= */
function AtelierScene({
  stateRef,
  activeIndex,
  onSelectPanel,
  onPanelHoverChange,
}: AtelierGalleryCanvasProps) {
  const { camera, size } = useThree();
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  // Load Chapter 01's 3 comic textures once
  const textures = useMemo(() => {
    const loader = new THREE.TextureLoader();
    return CHAPTER_01_PANELS.map((p) => {
      const t = loader.load(p.src);
      t.colorSpace = THREE.SRGBColorSpace;
      t.minFilter = THREE.LinearMipmapLinearFilter;
      t.magFilter = THREE.LinearFilter;
      return t;
    });
  }, []);

  useEffect(() => {
    return () => {
      textures.forEach((t) => t.dispose());
    };
  }, [textures]);

  // Geometries
  const {
    wallHeroGeo,
    echoGeo,
    silhouetteBodyGeo,
    silhouetteHeadGeo,
  } = useMemo(() => {
    const wallHero = createCurvedTileGeometry(TILE_W, TILE_H, WALL_RADIUS, 12);
    const echo = createCurvedTileGeometry(TILE_W, TILE_H, WALL_RADIUS, 8);

    // Sculpted minimalist standing figure silhouette via smooth Lathe profile (height ~1.72)
    const pts = [
      new THREE.Vector2(0.01, 0.0),
      new THREE.Vector2(0.16, 0.02),
      new THREE.Vector2(0.19, 0.35),
      new THREE.Vector2(0.22, 0.78), // long tailored coat hem
      new THREE.Vector2(0.20, 1.05), // waist
      new THREE.Vector2(0.25, 1.32), // shoulders
      new THREE.Vector2(0.17, 1.43), // upper shoulder slope
      new THREE.Vector2(0.065, 1.48), // neck base
      new THREE.Vector2(0.06, 1.54), // neck top
      new THREE.Vector2(0.01, 1.55),
    ];
    const body = new THREE.LatheGeometry(pts, 28);
    // Gently flatten front-to-back for realistic human torso proportions
    body.scale(1.08, 1.0, 0.62);

    const head = new THREE.SphereGeometry(0.125, 24, 24);
    head.scale(0.94, 1.12, 1.0);

    return {
      wallHeroGeo: wallHero,
      echoGeo: echo,
      silhouetteBodyGeo: body,
      silhouetteHeadGeo: head,
    };
  }, []);

  useEffect(() => {
    return () => {
      wallHeroGeo.dispose();
      echoGeo.dispose();
      silhouetteBodyGeo.dispose();
      silhouetteHeadGeo.dispose();
    };
  }, [wallHeroGeo, echoGeo, silhouetteBodyGeo, silhouetteHeadGeo]);

  // Floor & Shadow materials
  const floorMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: FLOOR_VERTEX,
        fragmentShader: FLOOR_FRAGMENT,
        transparent: true,
        depthWrite: true,
        uniforms: {
          uReveal: { value: 0 },
          uOverhead: { value: 0 },
        },
      }),
    []
  );

  const shadowMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: FLOOR_VERTEX,
        fragmentShader: SHADOW_FRAGMENT,
        transparent: true,
        depthWrite: false,
        uniforms: { uReveal: { value: 0 } },
      }),
    []
  );

  const silhouetteMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: SILHOUETTE_VERTEX,
        fragmentShader: SILHOUETTE_FRAGMENT,
        transparent: true,
        uniforms: { uReveal: { value: 0 } },
      }),
    []
  );

  // 3 Hero Wall Materials (prime center slots)
  const heroWallMats = useMemo(
    () =>
      textures.map((tex) => {
        const mat = new THREE.ShaderMaterial({
          vertexShader: WALL_HERO_VERTEX,
          fragmentShader: WALL_HERO_FRAGMENT,
          transparent: true,
          uniforms: {
            uTex: { value: tex },
            uReveal: { value: 0 },
            uDim: { value: 0 },
            uHover: { value: 0 },
          },
        });
        mat.customProgramCacheKey = () => "atelier-wall-hero";
        return mat;
      }),
    [textures]
  );

  // 3 Detached Floating Frame Materials (for smooth cross-slide/fade in Phase B & C)
  const floatingMats = useMemo(
    () =>
      textures.map((tex) => {
        const mat = new THREE.ShaderMaterial({
          vertexShader: WALL_HERO_VERTEX,
          fragmentShader: FLOATING_FRAME_FRAGMENT,
          transparent: true,
          depthWrite: false,
          uniforms: {
            uTex: { value: tex },
            uOpacity: { value: 0 },
          },
        });
        mat.customProgramCacheKey = () => "atelier-floating-frame";
        return mat;
      }),
    [textures]
  );

  // Build 3 InstancedMeshes for all dimmed desaturated echo tiles around the curved arc
  const echoBundles = useMemo(() => {
    interface Placement {
      angle: number;
      row: number;
      fade: number;
    }
    const buckets: Placement[][] = [[], [], []];
    const rows = [-1, 0, 1, 2];
    const cols = [-4, -3, -2, -1, 0, 1, 2, 3, 4];

    for (const row of rows) {
      for (const col of cols) {
        // Reserve prime eye-level center 3 slots for the 3 Chapter 01 hero frames
        if (row === 0 && col >= -1 && col <= 1) continue;
        const angle = col * COL_STEP;
        const distCol = Math.max(0, Math.abs(col) - 1);
        const distRow = Math.abs(row);
        const fade = Math.max(0.08, 0.28 - distCol * 0.055 - distRow * 0.065);
        const texIdx = (((col * 2 + row + 9) % 3) + 3) % 3;
        buckets[texIdx].push({ angle, row, fade });
      }
    }

    const dummy = new THREE.Object3D();
    return buckets.map((items, texIdx) => {
      const geo = echoGeo.clone();
      const fadeAttr = new Float32Array(items.length);
      items.forEach((it, i) => {
        fadeAttr[i] = it.fade;
      });
      geo.setAttribute("aFade", new THREE.InstancedBufferAttribute(fadeAttr, 1));

      const mat = new THREE.ShaderMaterial({
        vertexShader: ECHO_INSTANCED_VERTEX,
        fragmentShader: ECHO_INSTANCED_FRAGMENT,
        transparent: true,
        depthWrite: false,
        uniforms: {
          uTex: { value: textures[texIdx] },
          uReveal: { value: 0 },
          uDim: { value: 0 },
        },
      });
      mat.customProgramCacheKey = () => "atelier-echo-instanced";

      const mesh = new THREE.InstancedMesh(geo, mat, items.length);
      mesh.frustumCulled = false;

      items.forEach((it, i) => {
        dummy.position.set(
          Math.sin(it.angle) * (WALL_RADIUS + 0.08),
          WALL_CENTER_Y + it.row * ROW_STEP,
          WALL_CENTER_Z - Math.cos(it.angle) * (WALL_RADIUS + 0.08)
        );
        dummy.rotation.set(0, -it.angle, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
      });
      mesh.instanceMatrix.needsUpdate = true;
      return { geo, mat, mesh };
    });
  }, [echoGeo, textures]);

  useEffect(() => {
    return () => {
      floorMat.dispose();
      shadowMat.dispose();
      silhouetteMat.dispose();
      heroWallMats.forEach((m) => m.dispose());
      floatingMats.forEach((m) => m.dispose());
      echoBundles.forEach((b) => {
        b.geo.dispose();
        b.mat.dispose();
      });
    };
  }, [floorMat, shadowMat, silhouetteMat, heroWallMats, floatingMats, echoBundles]);

  // Refs for per-frame smooth animation
  const heroMeshRefs = useRef<(THREE.Mesh | null)[]>([null, null, null]);
  const floatingMeshRefs = useRef<(THREE.Mesh | null)[]>([null, null, null]);
  const floatingOpacityRef = useRef<number[]>([1, 0, 0]);
  const floatingXRef = useRef<number[]>([0, 0.7, 0.7]);
  const hoverSmoothRef = useRef<number[]>([0, 0, 0]);

  // Camera scratch vectors
  const camPos = useRef(new THREE.Vector3(0, 0.55, 10.6));
  const camLook = useRef(new THREE.Vector3(0, 0.15, -4.5));
  const targetPos = useMemo(() => new THREE.Vector3(), []);
  const targetLook = useMemo(() => new THREE.Vector3(), []);
  const smoothProgress = useRef(0);

  useFrame(() => {
    const st = stateRef.current;
    const aspect = size.width / Math.max(1, size.height);
    const isMobile = aspect < 0.95;

    smoothProgress.current += (st.progress - smoothProgress.current) * 0.085;
    const p = Math.max(0, Math.min(1, smoothProgress.current));
    const reveal = st.reveal;

    // Phase breakdown:
    // Phase A (0.00 -> 0.25): Wide curved wall view
    // Phase B (0.25 -> 0.52): Crane overhead looking down at silhouette & shadow -> settle over-the-shoulder
    // Phase C (0.52 -> 1.00): Over-the-shoulder stepping cleanly through the 3 detached panels
    const overheadArc = smoothstep(0.22, 0.37, p) * (1 - smoothstep(0.37, 0.54, p));
    const otsBlend = smoothstep(0.36, 0.54, p);
    const detachAmount = smoothstep(0.42, 0.56, p);

    // Wide View pose (Phase A)
    const wideZ = isMobile ? 12.2 : 9.8;
    const widePosX = st.mouseX * 0.55;
    const widePosY = 0.42 + st.mouseY * 0.22;
    const widePosZ = wideZ - p * 1.4;
    const wideLookX = st.mouseX * 0.25;
    const wideLookY = 0.18;
    const wideLookZ = -4.8;

    // Overhead Crane Pose (Peak of Phase B — looking down at silhouette & warm floor spotlight shadow)
    const overPosX = 0.55 + st.mouseX * 0.3;
    const overPosY = isMobile ? 6.6 : 5.75;
    const overPosZ = 3.9;
    const overLookX = 0.0;
    const overLookY = -1.95;
    const overLookZ = 1.85;

    // Over-the-Shoulder Pose (Phase B settle & Phase C)
    // Desktop: behind the figure's right shoulder -> dark silhouette sits lower-left,
    // detached comic artwork floats crisp center-left, leaving pure pitch-black void in bottom-right for serif title!
    // Mobile: slightly higher & centered so comic frame sits cleanly above bottom-right caption
    const otsPosX = (isMobile ? 0.35 : 1.05) + st.mouseX * 0.18;
    const otsPosY = (isMobile ? -0.18 : -0.3) + st.mouseY * 0.12;
    const otsPosZ = isMobile ? 5.35 : 4.35;
    const otsLookX = (isMobile ? 0.0 : 0.32) + st.mouseX * 0.08;
    const otsLookY = (isMobile ? -0.22 : 0.02) + st.mouseY * 0.05;
    const otsLookZ = -2.4;

    // Blend Wide -> Over-the-Shoulder, then lift smoothly along Overhead Crane Arc in the middle
    const basePosX = THREE.MathUtils.lerp(widePosX, otsPosX, otsBlend);
    const basePosY = THREE.MathUtils.lerp(widePosY, otsPosY, otsBlend);
    const basePosZ = THREE.MathUtils.lerp(widePosZ, otsPosZ, otsBlend);

    const baseLookX = THREE.MathUtils.lerp(wideLookX, otsLookX, otsBlend);
    const baseLookY = THREE.MathUtils.lerp(wideLookY, otsLookY, otsBlend);
    const baseLookZ = THREE.MathUtils.lerp(wideLookZ, otsLookZ, otsBlend);

    targetPos.set(
      THREE.MathUtils.lerp(basePosX, overPosX, overheadArc),
      THREE.MathUtils.lerp(basePosY, overPosY, overheadArc),
      THREE.MathUtils.lerp(basePosZ, overPosZ, overheadArc)
    );
    targetLook.set(
      THREE.MathUtils.lerp(baseLookX, overLookX, overheadArc),
      THREE.MathUtils.lerp(baseLookY, overLookY, overheadArc),
      THREE.MathUtils.lerp(baseLookZ, overLookZ, overheadArc)
    );

    camPos.current.lerp(targetPos, 0.1);
    camLook.current.lerp(targetLook, 0.1);

    camera.position.copy(camPos.current);
    camera.lookAt(camLook.current);

    // Update Floor, Shadow & Silhouette shaders
    floorMat.uniforms.uReveal.value = reveal;
    floorMat.uniforms.uOverhead.value = overheadArc;
    shadowMat.uniforms.uReveal.value = reveal;
    silhouetteMat.uniforms.uReveal.value = reveal;

    // Update Echo Wall dimming
    const wallDim = detachAmount * 0.88;
    for (const bundle of echoBundles) {
      bundle.mat.uniforms.uReveal.value = reveal;
      bundle.mat.uniforms.uDim.value = wallDim;
    }

    // Update 3 Curved Wall Hero Panels (hover lift in Phase A)
    for (let i = 0; i < 3; i++) {
      const isHov = hoveredIdx === i && detachAmount < 0.2;
      hoverSmoothRef.current[i] += ((isHov ? 1 : 0) - hoverSmoothRef.current[i]) * 0.12;
      const h = hoverSmoothRef.current[i];

      heroWallMats[i].uniforms.uReveal.value = reveal;
      heroWallMats[i].uniforms.uDim.value = wallDim;
      heroWallMats[i].uniforms.uHover.value = h;

      const mesh = heroMeshRefs.current[i];
      if (mesh) {
        const angle = (i - 1) * COL_STEP;
        const r = WALL_RADIUS - h * 0.32;
        mesh.position.set(
          Math.sin(angle) * r,
          WALL_CENTER_Y,
          WALL_CENTER_Z - Math.cos(angle) * r
        );
      }
    }

    // Update Detached Floating Center-Stage Hero Frame (smooth slide & cross-fade between 01/02/03)
    const active = st.activeIndex;
    for (let i = 0; i < 3; i++) {
      const isThis = i === active;
      const targetOp = isThis ? detachAmount * reveal : 0;
      floatingOpacityRef.current[i] +=
        (targetOp - floatingOpacityRef.current[i]) * 0.11;

      const baseCenterX = isMobile ? 0 : -0.18;
      const targetSlideX = isThis
        ? baseCenterX - st.mouseX * 0.08
        : i < active
          ? baseCenterX - 0.85
          : baseCenterX + 0.85;
      floatingXRef.current[i] += (targetSlideX - floatingXRef.current[i]) * 0.1;

      floatingMats[i].uniforms.uOpacity.value = floatingOpacityRef.current[i];

      const mesh = floatingMeshRefs.current[i];
      if (mesh) {
        mesh.visible = floatingOpacityRef.current[i] > 0.005;
        const baseY = isMobile ? 0.35 : 0.14;
        const scaleIn = 0.86 + 0.14 * detachAmount;
        mesh.position.set(
          floatingXRef.current[i],
          baseY - st.mouseY * 0.05,
          -2.35 + detachAmount * 0.35
        );
        mesh.scale.setScalar(scaleIn);
      }
    }
  });

  // Compute balanced crisp dimensions for each detached floating panel (16:9, 4:3, 9:16)
  const floatingDimensions = useMemo(() => {
    return CHAPTER_01_PANELS.map((panel) => {
      if (panel.aspect < 1) {
        // 9:16 portrait comic panel: tall & crisp without clipping top/bottom
        const h = 3.05;
        return { w: h * panel.aspect, h };
      }
      if (panel.aspect < 1.5) {
        // 4:3 panel
        const h = 2.65;
        return { w: h * panel.aspect, h };
      }
      // 16:9 wide panel
      const w = 4.35;
      return { w, h: w / panel.aspect };
    });
  }, []);

  return (
    <>
      <color attach="background" args={["#050505"]} />
      <fog attach="fog" args={["#050505", 14, 34]} />

      {/* Matte Dark Floor illuminated by ONE soft warm-beige radial spotlight pool */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, FLOOR_Y, WALL_CENTER_Z]}
        material={floorMat}
      >
        <planeGeometry args={[28, 28, 1, 1]} />
      </mesh>

      {/* Soft Grounded Shadow directly beneath the silhouette figure */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0.04, FLOOR_Y + 0.012, WALL_CENTER_Z + 0.14]}
        material={shadowMat}
      >
        <planeGeometry args={[1.15, 1.55, 1, 1]} />
      </mesh>

      {/* Stylized Dark-Silhouette Figure standing calmly facing the curved wall */}
      <group position={[0, FLOOR_Y, WALL_CENTER_Z]}>
        <mesh geometry={silhouetteBodyGeo} material={silhouetteMat} />
        <mesh
          geometry={silhouetteHeadGeo}
          material={silhouetteMat}
          position={[0, 1.66, 0]}
        />
      </group>

      {/* Dimmed Desaturated Echo Tiles along upper, lower & outer curved arc */}
      {echoBundles.map((bundle, idx) => (
        <primitive key={`echo-${idx}`} object={bundle.mesh} />
      ))}

      {/* 3 Prime Eye-Level Chapter 01 Hero Panels on the Curved Wall */}
      {CHAPTER_01_PANELS.map((panel, idx) => {
        const angle = (idx - 1) * COL_STEP;
        return (
          <mesh
            key={panel.id}
            ref={(el) => {
              heroMeshRefs.current[idx] = el;
            }}
            geometry={wallHeroGeo}
            material={heroWallMats[idx]}
            position={[
              Math.sin(angle) * WALL_RADIUS,
              WALL_CENTER_Y,
              WALL_CENTER_Z - Math.cos(angle) * WALL_RADIUS,
            ]}
            rotation={[0, -angle, 0]}
            onPointerOver={(e) => {
              e.stopPropagation();
              setHoveredIdx(idx);
              onPanelHoverChange?.(true);
            }}
            onPointerOut={(e) => {
              e.stopPropagation();
              setHoveredIdx((prev) => (prev === idx ? null : prev));
              onPanelHoverChange?.(false);
            }}
            onClick={(e) => {
              e.stopPropagation();
              onSelectPanel(idx);
            }}
          />
        );
      })}

      {/* Detached Floating Center-Stage Hero Frames (Phase B & C Over-the-Shoulder View) */}
      {CHAPTER_01_PANELS.map((panel, idx) => {
        const dim = floatingDimensions[idx];
        return (
          <mesh
            key={`float-${panel.id}`}
            ref={(el) => {
              floatingMeshRefs.current[idx] = el;
            }}
            material={floatingMats[idx]}
            position={[-0.18, 0.14, -2.0]}
            visible={false}
          >
            <planeGeometry args={[dim.w, dim.h, 1, 1]} />
          </mesh>
        );
      })}
    </>
  );
}

export default function AtelierGalleryCanvas(props: AtelierGalleryCanvasProps) {
  return (
    <Canvas
      dpr={[1, 2]}
      gl={{
        antialias: false,
        alpha: false,
        powerPreference: "high-performance",
      }}
      camera={{ fov: 44, near: 0.1, far: 60, position: [0, 0.55, 10.6] }}
      style={{ width: "100%", height: "100%", display: "block" }}
    >
      <AtelierScene {...props} />
    </Canvas>
  );
}
