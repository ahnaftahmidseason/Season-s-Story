import * as THREE from "three";
import { COMIC_SCENES, type ComicSceneItem } from "@/config/storyTimeline";

export const GALLERY_RADIUS = 11.2;
export const COL_ANGLE_STEP = 0.34; // radians between adjacent panels
export const HERO_COUNT = COMIC_SCENES.length;
const PANEL_W = 3.2;
const PANEL_H = 1.8;
const ROW_STEP = 2.26;

export function getHeroAngle(index: number): number {
  return (index - (HERO_COUNT - 1) * 0.5) * COL_ANGLE_STEP;
}

export function getGalleryAngleRange(): { min: number; max: number } {
  return {
    min: getHeroAngle(0),
    max: getHeroAngle(HERO_COUNT - 1),
  };
}

function createCurvedPanelGeometry(
  width: number,
  height: number,
  radius: number,
  segmentsX = 16
): THREE.BufferGeometry {
  const geo = new THREE.PlaneGeometry(width, height, segmentsX, 1);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const angle = x / radius;
    const curvedX = Math.sin(angle) * radius;
    const curvedZ = radius - Math.cos(angle) * radius;
    pos.setXYZ(i, curvedX, y, curvedZ);
  }
  geo.computeVertexNormals();
  return geo;
}

const HERO_PANEL_VERTEX = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const HERO_PANEL_FRAGMENT = /* glsl */ `
  uniform sampler2D uTex;
  uniform sampler2D uVideoTex;
  uniform float uHasVideo;
  uniform float uVideoMix;
  uniform float uHover;
  uniform float uDim;
  uniform float uOpacity;
  uniform vec3 uAccent;

  varying vec2 vUv;

  float roundedBoxSDF(vec2 p, vec2 b, float r) {
    vec2 q = abs(p) - b + r;
    return min(max(q.x, q.y), 0.0) + length(max(q, 0.0)) - r;
  }

  void main() {
    if (uOpacity < 0.005) discard;

    vec2 aspectUv = (vUv - 0.5) * vec2(1.7778, 1.0);
    float sdf = roundedBoxSDF(aspectUv, vec2(0.8889, 0.5), 0.032);
    float mask = 1.0 - smoothstep(-0.006, 0.004, sdf);
    if (mask < 0.01) discard;

    vec4 imgColor = texture2D(uTex, vUv);
    vec4 color = imgColor;

    if (uHasVideo > 0.5 && uVideoMix > 0.001) {
      vec4 vidColor = texture2D(uVideoTex, vUv);
      color = mix(imgColor, vidColor, clamp(uVideoMix, 0.0, 1.0));
    }

    float edgeBand = smoothstep(-0.045, -0.004, sdf) * mask;
    vec3 rimGlow = mix(vec3(0.92, 0.94, 0.88), uAccent, 0.58) * edgeBand * (0.14 + uHover * 0.55);

    float bright = (1.0 + uHover * 0.10) * mix(1.0, 0.24, clamp(uDim, 0.0, 1.0));
    vec3 finalRgb = color.rgb * bright + rimGlow * mix(1.0, 0.15, uDim);

    gl_FragColor = vec4(finalRgb, mask * uOpacity);
  }
`;

const FRAME_BORDER_FRAGMENT = /* glsl */ `
  uniform float uHover;
  uniform float uDim;
  uniform float uOpacity;
  uniform vec3 uAccent;

  varying vec2 vUv;

  float roundedBoxSDF(vec2 p, vec2 b, float r) {
    vec2 q = abs(p) - b + r;
    return min(max(q.x, q.y), 0.0) + length(max(q, 0.0)) - r;
  }

  void main() {
    if (uOpacity < 0.005) discard;
    vec2 aspectUv = (vUv - 0.5) * vec2(1.7778, 1.0);
    float sdf = roundedBoxSDF(aspectUv, vec2(0.8889, 0.5), 0.036);
    float outerMask = 1.0 - smoothstep(-0.005, 0.006, sdf);
    if (outerMask < 0.01) discard;

    float edgeLine = smoothstep(-0.032, -0.002, sdf);
    float sheen = clamp((1.0 - vUv.x) * 0.5 + vUv.y * 0.5, 0.0, 1.0);
    vec3 baseMetal = mix(vec3(0.06, 0.07, 0.075), vec3(0.18, 0.20, 0.21), sheen * 0.65);
    vec3 edgeTint = mix(vec3(0.45, 0.48, 0.46), uAccent, 0.35 + uHover * 0.55);

    vec3 col = mix(baseMetal, edgeTint, edgeLine * (0.35 + uHover * 0.65));
    float dimFactor = mix(1.0, 0.22, uDim);
    float alpha = outerMask * uOpacity * mix(0.86, 0.96, uHover) * dimFactor;

    gl_FragColor = vec4(col * dimFactor, alpha);
  }
`;

const SHADOW_BACKING_FRAGMENT = /* glsl */ `
  uniform float uHover;
  uniform float uOpacity;
  varying vec2 vUv;

  void main() {
    if (uOpacity < 0.005) discard;
    vec2 p = (vUv - 0.5) * 2.0;
    float d = length(vec2(p.x * 0.85, p.y * 1.05));
    float shadow = smoothstep(1.05, 0.15, d);
    gl_FragColor = vec4(0.0, 0.0, 0.0, shadow * (0.58 + uHover * 0.18) * uOpacity);
  }
`;

// Instanced Echo Panels: 1 single compiled shader program shared across all 44 echo panels!
const ECHO_INSTANCED_VERTEX = /* glsl */ `
  attribute float aFadeWeight;
  varying vec2 vUv;
  varying float vFadeWeight;

  void main() {
    vUv = uv;
    vFadeWeight = aFadeWeight;
    gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0);
  }
`;

const ECHO_INSTANCED_FRAGMENT = /* glsl */ `
  uniform sampler2D uTex;
  uniform float uOpacity;
  uniform float uDim;

  varying vec2 vUv;
  varying float vFadeWeight;

  float roundedBoxSDF(vec2 p, vec2 b, float r) {
    vec2 q = abs(p) - b + r;
    return min(max(q.x, q.y), 0.0) + length(max(q, 0.0)) - r;
  }

  void main() {
    if (uOpacity < 0.005) discard;
    vec2 aspectUv = (vUv - 0.5) * vec2(1.7778, 1.0);
    float sdf = roundedBoxSDF(aspectUv, vec2(0.8889, 0.5), 0.03);
    float mask = 1.0 - smoothstep(-0.008, 0.008, sdf);
    if (mask < 0.01) discard;

    vec3 raw = texture2D(uTex, vUv).rgb;
    float lum = dot(raw, vec3(0.299, 0.587, 0.114));
    vec3 desat = mix(vec3(lum), raw, 0.26);
    float edgeVignette = smoothstep(0.95, 0.25, length((vUv - 0.5) * 1.45));

    float bright = vFadeWeight * mix(1.0, 0.24, uDim);
    vec3 col = desat * bright * (0.65 + 0.35 * edgeVignette);
    float border = smoothstep(-0.018, -0.002, sdf) * 0.09 * vFadeWeight * mix(1.0, 0.2, uDim);

    gl_FragColor = vec4(col + vec3(border), mask * uOpacity * mix(0.85, 0.35, uDim));
  }
`;

const FLOOR_GLOW_VERTEX = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const FLOOR_GLOW_FRAGMENT = /* glsl */ `
  uniform float uOpacity;
  uniform float uTime;
  uniform float uDim;

  varying vec2 vUv;

  void main() {
    if (uOpacity < 0.005) discard;
    vec2 p = (vUv - 0.5) * 2.0;
    float d = length(p);
    float core = exp(-d * d * 3.8);
    float halo = exp(-d * d * 1.35);
    float pulse = 0.92 + 0.08 * sin(uTime * 0.75);

    vec3 warmGold = vec3(0.84, 0.62, 0.36);
    vec3 deepTeal = vec3(0.14, 0.27, 0.25);
    vec3 col = mix(deepTeal, warmGold, core * 0.68) * pulse;

    float alpha = (core * 0.24 + halo * 0.14) * uOpacity * mix(1.0, 0.55, uDim);
    gl_FragColor = vec4(col, alpha);
  }
`;

export interface HeroPanelHandle {
  index: number;
  scene: ComicSceneItem;
  angle: number;
  rootGroup: THREE.Group;
  hitMesh: THREE.Mesh;
  artMaterial: THREE.ShaderMaterial;
  frameMaterial: THREE.ShaderMaterial;
  shadowMaterial: THREE.ShaderMaterial;
  hoverAmount: number;
  dimAmount: number;
  videoMix: number;
}

export interface ComicGalleryBundle {
  group: THREE.Group;
  heroPanels: HeroPanelHandle[];
  hitMeshes: THREE.Mesh[];
  scene6VideoEl: HTMLVideoElement | null;
  getPanelCameraPose: (
    index: number,
    aspect: number,
    fovDeg: number
  ) => { position: THREE.Vector3; lookAt: THREE.Vector3 };
  getBrowseCameraPose: (
    angle: number,
    aspect: number,
    fovDeg: number,
    mouseX: number,
    mouseY: number
  ) => { position: THREE.Vector3; lookAt: THREE.Vector3 };
  update: (params: {
    time: number;
    reveal: number;
    hoveredIndex: number | null;
    focusedIndex: number | null;
    browseAngle: number;
  }) => void;
  dispose: () => void;
}

export function createComicGalleryScene(): ComicGalleryBundle {
  const group = new THREE.Group();
  const textureLoader = new THREE.TextureLoader();

  const textures: THREE.Texture[] = COMIC_SCENES.map((sceneItem) => {
    const tex = textureLoader.load(sceneItem.image);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.magFilter = THREE.LinearFilter;
    return tex;
  });

  // Lazy-loaded Scene 6 live motion-comic video (zero network/decoder load on initial page paint!)
  let scene6VideoEl: HTMLVideoElement | null = null;
  let scene6VideoTex: THREE.VideoTexture | null = null;
  let scene6VideoStarted = false;
  const scene6LiveUrl = COMIC_SCENES[HERO_COUNT - 1]?.liveVideo ?? null;

  if (typeof document !== "undefined" && scene6LiveUrl) {
    scene6VideoEl = document.createElement("video");
    scene6VideoEl.crossOrigin = "anonymous";
    scene6VideoEl.loop = true;
    scene6VideoEl.muted = true;
    scene6VideoEl.playsInline = true;
    scene6VideoEl.preload = "none";
  }

  const artGeo = createCurvedPanelGeometry(PANEL_W, PANEL_H, GALLERY_RADIUS, 16);
  const frameGeo = createCurvedPanelGeometry(
    PANEL_W + 0.14,
    PANEL_H + 0.14,
    GALLERY_RADIUS + 0.04,
    16
  );
  const shadowGeo = createCurvedPanelGeometry(
    PANEL_W + 0.72,
    PANEL_H + 0.72,
    GALLERY_RADIUS + 0.1,
    10
  );

  const heroPanels: HeroPanelHandle[] = [];
  const hitMeshes: THREE.Mesh[] = [];

  // 1. Prime Eye-Level Center Arc: 6 Hero Story Panels (shared shader program cache keys)
  COMIC_SCENES.forEach((sceneItem, idx) => {
    const angle = getHeroAngle(idx);
    const anchor = new THREE.Group();
    anchor.position.set(
      Math.sin(angle) * GALLERY_RADIUS,
      0,
      -Math.cos(angle) * GALLERY_RADIUS
    );
    anchor.rotation.y = -angle;

    const liftGroup = new THREE.Group();
    anchor.add(liftGroup);

    const accentColor = new THREE.Color(sceneItem.accentHex);

    const shadowMaterial = new THREE.ShaderMaterial({
      vertexShader: HERO_PANEL_VERTEX,
      fragmentShader: SHADOW_BACKING_FRAGMENT,
      transparent: true,
      depthWrite: false,
      uniforms: {
        uHover: { value: 0 },
        uOpacity: { value: 0 },
      },
    });
    shadowMaterial.customProgramCacheKey = () => "comic-hero-shadow";

    const shadowMesh = new THREE.Mesh(shadowGeo, shadowMaterial);
    shadowMesh.position.z = -0.09;
    liftGroup.add(shadowMesh);

    const frameMaterial = new THREE.ShaderMaterial({
      vertexShader: HERO_PANEL_VERTEX,
      fragmentShader: FRAME_BORDER_FRAGMENT,
      transparent: true,
      depthWrite: false,
      uniforms: {
        uHover: { value: 0 },
        uDim: { value: 0 },
        uOpacity: { value: 0 },
        uAccent: { value: accentColor },
      },
    });
    frameMaterial.customProgramCacheKey = () => "comic-hero-frame";

    const frameMesh = new THREE.Mesh(frameGeo, frameMaterial);
    frameMesh.position.z = -0.03;
    liftGroup.add(frameMesh);

    const artMaterial = new THREE.ShaderMaterial({
      vertexShader: HERO_PANEL_VERTEX,
      fragmentShader: HERO_PANEL_FRAGMENT,
      transparent: true,
      depthWrite: true,
      uniforms: {
        uTex: { value: textures[idx] },
        uVideoTex: { value: textures[idx] },
        uHasVideo: { value: 0 },
        uVideoMix: { value: 0 },
        uHover: { value: 0 },
        uDim: { value: 0 },
        uOpacity: { value: 0 },
        uAccent: { value: accentColor },
      },
    });
    artMaterial.customProgramCacheKey = () => "comic-hero-art";

    const artMesh = new THREE.Mesh(artGeo, artMaterial);
    artMesh.userData = { heroIndex: idx };
    liftGroup.add(artMesh);

    group.add(anchor);
    hitMeshes.push(artMesh);

    heroPanels.push({
      index: idx,
      scene: sceneItem,
      angle,
      rootGroup: liftGroup,
      hitMesh: artMesh,
      artMaterial,
      frameMaterial,
      shadowMaterial,
      hoverAmount: 0,
      dimAmount: 0,
      videoMix: 0,
    });
  });

  // 2. Atmospheric Echo Panels batched into 6 InstancedMeshes (1 per comic texture, 1 shared shader program!)
  interface EchoPlacement {
    angle: number;
    row: number;
    fadeWeight: number;
  }

  const buckets: EchoPlacement[][] = Array.from({ length: HERO_COUNT }, () => []);
  const echoRows = [-2, -1, 0, 1, 2];
  const minCol = -2;
  const maxCol = HERO_COUNT + 1;

  for (const row of echoRows) {
    for (let col = minCol; col <= maxCol; col++) {
      if (row === 0 && col >= 0 && col < HERO_COUNT) continue;
      const angle = (col - (HERO_COUNT - 1) * 0.5) * COL_ANGLE_STEP;
      const distRow = Math.abs(row);
      const distCol =
        col < 0 ? Math.abs(col) : col >= HERO_COUNT ? col - (HERO_COUNT - 1) : 0;
      const fadeWeight = Math.max(
        0.09,
        0.34 - distRow * 0.095 - distCol * 0.075
      );
      const texIdx = (((col * 5 + row * 3) % HERO_COUNT) + HERO_COUNT) % HERO_COUNT;
      buckets[texIdx].push({ angle, row, fadeWeight });
    }
  }

  const echoMaterials: THREE.ShaderMaterial[] = [];
  const echoGeos: THREE.BufferGeometry[] = [];
  const dummy = new THREE.Object3D();

  buckets.forEach((placements, texIdx) => {
    if (placements.length === 0) return;

    const instGeo = createCurvedPanelGeometry(PANEL_W, PANEL_H, GALLERY_RADIUS, 10);
    const fadeArr = new Float32Array(placements.length);
    placements.forEach((p, idx) => {
      fadeArr[idx] = p.fadeWeight;
    });
    instGeo.setAttribute(
      "aFadeWeight",
      new THREE.InstancedBufferAttribute(fadeArr, 1)
    );
    echoGeos.push(instGeo);

    const instMat = new THREE.ShaderMaterial({
      vertexShader: ECHO_INSTANCED_VERTEX,
      fragmentShader: ECHO_INSTANCED_FRAGMENT,
      transparent: true,
      depthWrite: false,
      uniforms: {
        uTex: { value: textures[texIdx] },
        uOpacity: { value: 0 },
        uDim: { value: 0 },
      },
    });
    instMat.customProgramCacheKey = () => "comic-echo-instanced";
    echoMaterials.push(instMat);

    const instMesh = new THREE.InstancedMesh(instGeo, instMat, placements.length);
    instMesh.frustumCulled = false;

    placements.forEach((p, idx) => {
      dummy.position.set(
        Math.sin(p.angle) * (GALLERY_RADIUS + 0.12),
        p.row * ROW_STEP,
        -Math.cos(p.angle) * (GALLERY_RADIUS + 0.12)
      );
      dummy.rotation.set(0, -p.angle, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      instMesh.setMatrixAt(idx, dummy.matrix);
    });
    instMesh.instanceMatrix.needsUpdate = true;
    group.add(instMesh);
  });

  // 3. Soft Warm Radial Floor Spotlight Glow beneath the sweeping curved wall
  const floorGeo = new THREE.PlaneGeometry(24, 18, 1, 1);
  const floorMat = new THREE.ShaderMaterial({
    vertexShader: FLOOR_GLOW_VERTEX,
    fragmentShader: FLOOR_GLOW_FRAGMENT,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uOpacity: { value: 0 },
      uTime: { value: 0 },
      uDim: { value: 0 },
    },
  });
  floorMat.customProgramCacheKey = () => "comic-floor-glow";

  const floorMesh = new THREE.Mesh(floorGeo, floorMat);
  floorMesh.rotation.x = -Math.PI * 0.5;
  floorMesh.position.set(0, -3.55, -GALLERY_RADIUS * 0.72);
  group.add(floorMesh);

  let echoDimSmooth = 0;

  return {
    group,
    heroPanels,
    hitMeshes,
    scene6VideoEl,
    getBrowseCameraPose: (angle, aspect, fovDeg, mouseX, mouseY) => {
      const tanHalfFov = Math.tan(THREE.MathUtils.degToRad(fovDeg * 0.5));
      const distDesktop = 8.3;
      const distMobile = Math.min(10.8, 3.8 / (2 * tanHalfFov * Math.max(aspect, 0.42)));
      const browseDist = aspect < 0.95 ? Math.max(distDesktop, distMobile) : distDesktop;

      const sinA = Math.sin(angle);
      const cosA = Math.cos(angle);

      const panelX = sinA * GALLERY_RADIUS;
      const panelZ = -cosA * GALLERY_RADIUS;
      const normalX = -sinA;
      const normalZ = cosA;
      const rightX = cosA;
      const rightZ = sinA;

      const camPos = new THREE.Vector3(
        panelX + normalX * browseDist + rightX * mouseX * 0.55,
        0.08 + mouseY * 0.28,
        panelZ + normalZ * browseDist + rightZ * mouseX * 0.55
      );
      const lookTarget = new THREE.Vector3(
        panelX + rightX * mouseX * 0.18,
        -0.05 + mouseY * 0.1,
        panelZ + rightZ * mouseX * 0.18
      );
      return { position: camPos, lookAt: lookTarget };
    },
    getPanelCameraPose: (index, aspect, fovDeg) => {
      const clamped = Math.max(0, Math.min(HERO_COUNT - 1, index));
      const angle = getHeroAngle(clamped);
      const tanHalfFov = Math.tan(THREE.MathUtils.degToRad(fovDeg * 0.5));

      const sinA = Math.sin(angle);
      const cosA = Math.cos(angle);

      const panelX = sinA * GALLERY_RADIUS;
      const panelZ = -cosA * GALLERY_RADIUS;
      const normalX = -sinA;
      const normalZ = cosA;
      const rightX = cosA;
      const rightZ = sinA;

      const isMobile = aspect < 1.02;
      if (isMobile) {
        const fitWidthDist = 3.65 / (2 * tanHalfFov * Math.max(aspect, 0.42));
        const zoomDist = Math.max(4.5, Math.min(7.2, fitWidthDist));
        return {
          position: new THREE.Vector3(
            panelX + normalX * zoomDist,
            -0.55,
            panelZ + normalZ * zoomDist
          ),
          lookAt: new THREE.Vector3(panelX, -0.78, panelZ),
        };
      }

      const zoomDist = 3.72;
      const rightOffset = 0.88;
      return {
        position: new THREE.Vector3(
          panelX + normalX * zoomDist + rightX * rightOffset,
          0.02,
          panelZ + normalZ * zoomDist + rightZ * rightOffset
        ),
        lookAt: new THREE.Vector3(
          panelX + rightX * rightOffset,
          0.0,
          panelZ + rightZ * rightOffset
        ),
      };
    },
    update: ({ time, reveal, hoveredIndex, focusedIndex, browseAngle }) => {
      const isFocused = focusedIndex !== null;
      echoDimSmooth += ((isFocused ? 1 : 0) - echoDimSmooth) * 0.08;

      for (const panel of heroPanels) {
        const isHovered = hoveredIndex === panel.index && !isFocused;
        const isThisFocused = focusedIndex === panel.index;

        const targetHover = isHovered || isThisFocused ? 1 : 0;
        const targetDim = isFocused && !isThisFocused ? 1 : 0;
        const targetLift = isHovered ? 0.35 : isThisFocused ? 0.22 : 0;

        panel.hoverAmount += (targetHover - panel.hoverAmount) * 0.12;
        panel.dimAmount += (targetDim - panel.dimAmount) * 0.09;
        panel.rootGroup.position.z += (targetLift - panel.rootGroup.position.z) * 0.12;

        // Lazy-start Scene 6 live looping video only when zoomed into Scene 6
        if (panel.index === HERO_COUNT - 1 && scene6VideoEl && scene6LiveUrl) {
          if (isThisFocused) {
            if (!scene6VideoStarted) {
              scene6VideoStarted = true;
              scene6VideoEl.src = scene6LiveUrl;
              scene6VideoEl.load();
              scene6VideoTex = new THREE.VideoTexture(scene6VideoEl);
              scene6VideoTex.colorSpace = THREE.SRGBColorSpace;
              scene6VideoTex.minFilter = THREE.LinearFilter;
              scene6VideoTex.magFilter = THREE.LinearFilter;
              panel.artMaterial.uniforms.uVideoTex.value = scene6VideoTex;
              panel.artMaterial.uniforms.uHasVideo.value = 1;
            }
            if (scene6VideoEl.paused) {
              scene6VideoEl.play().catch(() => {});
            }
          }
          const targetVid =
            isThisFocused && scene6VideoTex && scene6VideoEl.readyState >= 2 ? 1 : 0;
          panel.videoMix += (targetVid - panel.videoMix) * 0.055;
        }

        panel.artMaterial.uniforms.uHover.value = panel.hoverAmount;
        panel.artMaterial.uniforms.uDim.value = panel.dimAmount;
        panel.artMaterial.uniforms.uOpacity.value = reveal;
        panel.artMaterial.uniforms.uVideoMix.value = panel.videoMix;

        panel.frameMaterial.uniforms.uHover.value = panel.hoverAmount;
        panel.frameMaterial.uniforms.uDim.value = panel.dimAmount;
        panel.frameMaterial.uniforms.uOpacity.value = reveal;

        panel.shadowMaterial.uniforms.uHover.value = panel.hoverAmount;
        panel.shadowMaterial.uniforms.uOpacity.value = reveal;
      }

      for (const mat of echoMaterials) {
        mat.uniforms.uOpacity.value = reveal;
        mat.uniforms.uDim.value = echoDimSmooth;
      }

      const spotAngle =
        focusedIndex !== null ? getHeroAngle(focusedIndex) : browseAngle;
      floorMesh.position.x = Math.sin(spotAngle) * (GALLERY_RADIUS * 0.62);
      floorMesh.position.z = -Math.cos(spotAngle) * (GALLERY_RADIUS * 0.62);
      floorMat.uniforms.uOpacity.value = reveal;
      floorMat.uniforms.uTime.value = time;
      floorMat.uniforms.uDim.value = echoDimSmooth;
    },
    dispose: () => {
      artGeo.dispose();
      frameGeo.dispose();
      shadowGeo.dispose();
      echoGeos.forEach((g) => g.dispose());
      floorGeo.dispose();
      floorMat.dispose();
      textures.forEach((t) => t.dispose());
      scene6VideoTex?.dispose();
      if (scene6VideoEl) {
        scene6VideoEl.pause();
        scene6VideoEl.src = "";
      }
      heroPanels.forEach((p) => {
        p.artMaterial.dispose();
        p.frameMaterial.dispose();
        p.shadowMaterial.dispose();
      });
      echoMaterials.forEach((m) => m.dispose());
    },
  };
}
