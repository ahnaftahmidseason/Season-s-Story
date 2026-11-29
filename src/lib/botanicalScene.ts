import * as THREE from "three";

// Fernhollow botanical color palette
const BOTANICAL_PALETTE = [
  { color: new THREE.Color("#4a7c3a"), weight: 0.44 }, // Deep forest moss green
  { color: new THREE.Color("#e87d3e"), weight: 0.16 }, // Warm amber-orange
  { color: new THREE.Color("#d95b8c"), weight: 0.14 }, // Soft magenta
  { color: new THREE.Color("#f2c94c"), weight: 0.14 }, // Golden yellow
  { color: new THREE.Color("#9c7be8"), weight: 0.12 }, // Violet-lavender
];

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function pickPaletteColor(rand: () => number): THREE.Color {
  const r = rand();
  let acc = 0;
  for (const entry of BOTANICAL_PALETTE) {
    acc += entry.weight;
    if (r <= acc) {
      // Subtle organic hue/lightness variation per leaf/petal
      const c = entry.color.clone();
      c.offsetHSL((rand() - 0.5) * 0.035, (rand() - 0.5) * 0.08, (rand() - 0.5) * 0.07);
      return c;
    }
  }
  return BOTANICAL_PALETTE[0].color.clone();
}

/**
 * Create a sculpted organic leaf/petal BufferGeometry with subtle curvature
 * so instanced botanical clusters feel lush and 3D.
 */
function createPetalGeometry(): THREE.BufferGeometry {
  const geo = new THREE.PlaneGeometry(0.32, 0.62, 3, 5);
  const pos = geo.attributes.position;

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    // Normalize y from -0.31..0.31 -> 0..1
    const t = (y + 0.31) / 0.62;
    // Taper into organic pointed petal/leaf silhouette
    const widthProfile = Math.sin(Math.pow(t, 0.78) * Math.PI);
    const curvedX = x * widthProfile;
    // Gentle cup & arch along length
    const archZ = Math.sin(t * Math.PI) * 0.065 - Math.abs(curvedX) * 0.22;
    pos.setXYZ(i, curvedX, y, archZ);
  }
  geo.computeVertexNormals();
  return geo;
}

const LEAF_VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uReveal;
  uniform vec3 uMouse;
  uniform float uMouseActive;

  attribute vec3 aInstanceColor;
  attribute vec3 aSeed; // x: phase, y: swaySpeed, z: depthBlur

  varying vec3 vColor;
  varying vec2 vUv;
  varying float vCursorLight;
  varying float vDepthBlur;
  varying float vReveal;

  void main() {
    vUv = uv;
    vColor = aInstanceColor;
    vDepthBlur = aSeed.z;
    vReveal = uReveal;

    // Extract instance world origin from instanceMatrix
    vec3 instCenter = vec3(instanceMatrix[3][0], instanceMatrix[3][1], instanceMatrix[3][2]);
    vec4 localTransformed = instanceMatrix * vec4(position, 1.0);
    vec3 pos = localTransformed.xyz;

    // Gentle organic wind sway
    float phase = aSeed.x;
    float swaySpeed = aSeed.y;
    float tipWeight = uv.y; // tips flutter more than stems
    float windX = sin(uTime * swaySpeed + phase + instCenter.y * 0.7) * 0.085;
    float windY = cos(uTime * swaySpeed * 0.8 + phase + instCenter.x * 0.6) * 0.055;
    float windZ = sin(uTime * swaySpeed * 0.65 + phase * 1.7) * 0.06;

    pos.x += windX * (0.4 + tipWeight * 0.85);
    pos.y += windY * (0.4 + tipWeight * 0.85);
    pos.z += windZ * (0.3 + tipWeight * 0.7);

    // Cursor bloom & parting interaction (warm garden lantern spotlight)
    vec2 toFlora = pos.xy - uMouse.xy;
    float dist = length(toFlora);
    float lightRadius = 2.05;
    float light = smoothstep(lightRadius, 0.0, dist) * uMouseActive;
    vCursorLight = light;

    if (light > 0.001) {
      vec2 dir = dist > 0.001 ? toFlora / dist : vec2(cos(phase), sin(phase));
      float partStrength = light * light * 0.34;
      pos.xy += dir * partStrength * (0.5 + tipWeight * 0.7);
      pos.z += light * 0.18;
    }

    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const LEAF_FRAGMENT_SHADER = /* glsl */ `
  varying vec3 vColor;
  varying vec2 vUv;
  varying float vCursorLight;
  varying float vDepthBlur;
  varying float vReveal;

  void main() {
    // Organic tapered petal alpha mask with soft edge feathering
    vec2 p = vUv * 2.0 - 1.0;
    float radial = length(vec2(p.x * 1.15, p.y));
    float softness = mix(0.24, 0.65, vDepthBlur);
    float mask = smoothstep(1.0, 1.0 - softness, radial);
    if (mask < 0.01) discard;

    // Subtle botanical center vein & tip highlight
    float vein = exp(-abs(p.x) * 8.0) * (1.0 - abs(p.y)) * 0.16;
    float tipGlow = smoothstep(-0.2, 0.9, p.y) * 0.14;

    vec3 baseColor = vColor * (0.86 + vein + tipGlow);

    // Cursor bloom: +60% luminance & warm golden-white highlight
    vec3 warmHighlight = vec3(1.0, 0.955, 0.835);
    vec3 litColor = baseColor * (1.0 + vCursorLight * 0.60);
    litColor = mix(litColor, warmHighlight, clamp(vCursorLight * 0.38, 0.0, 0.45));

    float alpha = mask * mix(0.76, 0.34, vDepthBlur) * vReveal;
    alpha = clamp(alpha * (1.0 + vCursorLight * 0.35), 0.0, 0.95);

    gl_FragColor = vec4(litColor, alpha);
  }
`;

const BOKEH_VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uReveal;
  uniform float uPixelRatio;
  uniform vec3 uMouse;
  uniform float uMouseActive;

  attribute vec3 aColor;
  attribute vec4 aParams; // x: phase, y: baseSize, z: blurFactor (0 sharp..1 bokeh), w: swaySpeed

  varying vec3 vColor;
  varying float vBlur;
  varying float vCursorLight;
  varying float vAlpha;

  void main() {
    float phase = aParams.x;
    float baseSize = aParams.y;
    float blurFactor = aParams.z;
    float swaySpeed = aParams.w;

    vec3 pos = position;

    // Gentle organic wind sway & subtle floating motion
    pos.x += sin(uTime * swaySpeed + phase + pos.y * 0.55) * (0.09 + blurFactor * 0.12);
    pos.y += cos(uTime * swaySpeed * 0.75 + phase + pos.x * 0.45) * (0.07 + blurFactor * 0.09);
    pos.z += sin(uTime * swaySpeed * 0.5 + phase * 1.4) * 0.08;

    // Cursor bloom & gentle parting
    vec2 toPetal = pos.xy - uMouse.xy;
    float dist = length(toPetal);
    float lightRadius = 2.15;
    float light = smoothstep(lightRadius, 0.0, dist) * uMouseActive;
    vCursorLight = light;

    if (light > 0.001) {
      vec2 dir = dist > 0.001 ? toPetal / dist : vec2(cos(phase), sin(phase));
      pos.xy += dir * (light * light * 0.38);
      pos.z += light * 0.22;
    }

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    float perspective = clamp(7.5 / max(1.6, -mvPosition.z), 0.55, 1.85);
    gl_PointSize = baseSize * perspective * (1.0 + light * 0.18) * uPixelRatio;

    vColor = aColor;
    vBlur = blurFactor;
    vAlpha = uReveal * mix(0.84, 0.30, blurFactor);
  }
`;

const BOKEH_FRAGMENT_SHADER = /* glsl */ `
  varying vec3 vColor;
  varying float vBlur;
  varying float vCursorLight;
  varying float vAlpha;

  void main() {
    float d = length(gl_PointCoord - 0.5);

    // Mid-ground petals are sharper; foreground & outer-edge petals are large soft bokeh circles
    float innerEdge = mix(0.24, 0.01, vBlur);
    float circle = smoothstep(0.5, innerEdge, d);
    if (circle < 0.006) discard;

    // Subtle soft bokeh ring sheen on large out-of-focus foreground petals
    float ringHint = smoothstep(0.26, 0.44, d) * smoothstep(0.5, 0.42, d) * vBlur * 0.22;

    // Cursor bloom: +60% luminance & warm golden-white highlight
    vec3 warmHighlight = vec3(1.0, 0.955, 0.84);
    vec3 color = vColor * (1.0 + vCursorLight * 0.60 + ringHint);
    color = mix(color, warmHighlight, clamp(vCursorLight * 0.42, 0.0, 0.5));

    float alpha = clamp(circle * vAlpha * (1.0 + vCursorLight * 0.38), 0.0, 0.92);
    gl_FragColor = vec4(color, alpha);
  }
`;

export interface BotanicalSceneBundle {
  group: THREE.Group;
  update: (params: {
    time: number;
    reveal: number;
    pixelRatio: number;
    localMouse: THREE.Vector3;
    mouseActive: number;
  }) => void;
  dispose: () => void;
}

/**
 * Create the Fernhollow-inspired 3D botanical canopy & bokeh ring.
 * Leaves a clean dark elliptical void in the center for editorial typography.
 */
export function createBotanicalScene(): BotanicalSceneBundle {
  const rand = mulberry32(842913);
  const group = new THREE.Group();

  // --- Layer 1: Instanced Organic Leaves & Petals (1,500 instances) ---
  const LEAF_COUNT = 1500;
  const petalGeo = createPetalGeometry();

  const leafColors = new Float32Array(LEAF_COUNT * 3);
  const leafSeeds = new Float32Array(LEAF_COUNT * 3);

  const leafMaterial = new THREE.ShaderMaterial({
    vertexShader: LEAF_VERTEX_SHADER,
    fragmentShader: LEAF_FRAGMENT_SHADER,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.NormalBlending,
    uniforms: {
      uTime: { value: 0 },
      uReveal: { value: 0 },
      uMouse: { value: new THREE.Vector3(999, 999, 0) },
      uMouseActive: { value: 0 },
    },
  });

  const instancedLeaves = new THREE.InstancedMesh(petalGeo, leafMaterial, LEAF_COUNT);
  instancedLeaves.frustumCulled = false;

  const dummy = new THREE.Object3D();

  for (let i = 0; i < LEAF_COUNT; i++) {
    const angle = rand() * Math.PI * 2;
    // Keep center void clean (rx >= 2.25, ry >= 1.55), lush canopy ring outside
    const ringT = Math.pow(rand(), 0.72);
    const rx = 2.25 + ringT * 3.85;
    const ry = 1.55 + ringT * 2.55;

    const x = Math.cos(angle) * rx + (rand() - 0.5) * 0.45;
    const y = Math.sin(angle) * ry + (rand() - 0.5) * 0.35;
    // Layer from deep background (-2.4) to soft foreground (+1.6)
    const z = (rand() - 0.55) * 3.6;

    // Orient organically radiating outward from the void like a forest canopy opening
    dummy.position.set(x, y, z);
    dummy.rotation.set(
      (rand() - 0.5) * 1.1,
      (rand() - 0.5) * 1.1,
      angle - Math.PI * 0.5 + (rand() - 0.5) * 1.3
    );

    const scaleBase = 0.45 + rand() * 1.25;
    dummy.scale.set(scaleBase * (0.75 + rand() * 0.5), scaleBase, scaleBase);
    dummy.updateMatrix();
    instancedLeaves.setMatrixAt(i, dummy.matrix);

    const color = pickPaletteColor(rand);
    leafColors[i * 3] = color.r;
    leafColors[i * 3 + 1] = color.g;
    leafColors[i * 3 + 2] = color.b;

    // Depth blur factor: mid-ground sharper, foreground & outer edge softer
    const distFromFocal = Math.abs(z - 0.05) / 2.2;
    const outerSoft = Math.max(0, (ringT - 0.55) / 0.45) * 0.45;
    const depthBlur = Math.min(1, distFromFocal * 0.75 + outerSoft);

    leafSeeds[i * 3] = rand() * Math.PI * 2; // phase
    leafSeeds[i * 3 + 1] = 0.45 + rand() * 0.65; // sway speed
    leafSeeds[i * 3 + 2] = depthBlur;
  }

  instancedLeaves.instanceMatrix.needsUpdate = true;
  petalGeo.setAttribute(
    "aInstanceColor",
    new THREE.InstancedBufferAttribute(leafColors, 3)
  );
  petalGeo.setAttribute(
    "aSeed",
    new THREE.InstancedBufferAttribute(leafSeeds, 3)
  );
  group.add(instancedLeaves);

  // --- Layer 2: Soft Bokeh Petals, Canopy Dust & Floral Spores (12,500 points) ---
  const BOKEH_COUNT = 12_500;
  const bokehPos = new Float32Array(BOKEH_COUNT * 3);
  const bokehColors = new Float32Array(BOKEH_COUNT * 3);
  const bokehParams = new Float32Array(BOKEH_COUNT * 4);

  for (let i = 0; i < BOKEH_COUNT; i++) {
    const angle = rand() * Math.PI * 2;
    const layerRoll = rand();

    let rx: number;
    let ry: number;
    let z: number;
    let baseSize: number;
    let blurFactor: number;

    if (layerRoll < 0.08) {
      // Large, dreamy foreground bokeh petals framing the outer edges
      const t = 0.45 + rand() * 0.55;
      rx = 2.75 + t * 3.6;
      ry = 1.9 + t * 2.4;
      z = 1.15 + rand() * 1.45;
      baseSize = 18 + rand() * 28;
      blurFactor = 0.78 + rand() * 0.22;
    } else if (layerRoll < 0.36) {
      // Outer-edge soft bokeh floral clusters
      const t = 0.3 + rand() * 0.7;
      rx = 2.35 + t * 3.9;
      ry = 1.65 + t * 2.6;
      z = -2.6 + rand() * 3.2;
      baseSize = 7 + rand() * 13;
      blurFactor = 0.52 + rand() * 0.42;
    } else {
      // Crisp mid-ground botanical petals & glowing spores framing the center void
      const t = Math.pow(rand(), 0.8);
      rx = 2.05 + t * 3.7;
      ry = 1.42 + t * 2.45;
      z = -1.2 + rand() * 2.1;
      baseSize = 1.8 + rand() * 4.4;
      blurFactor = Math.min(0.65, Math.abs(z) * 0.32 + t * 0.18);
    }

    bokehPos[i * 3] = Math.cos(angle) * rx + (rand() - 0.5) * 0.4;
    bokehPos[i * 3 + 1] = Math.sin(angle) * ry + (rand() - 0.5) * 0.32;
    bokehPos[i * 3 + 2] = z;

    const color = pickPaletteColor(rand);
    bokehColors[i * 3] = color.r;
    bokehColors[i * 3 + 1] = color.g;
    bokehColors[i * 3 + 2] = color.b;

    bokehParams[i * 4] = rand() * Math.PI * 2; // phase
    bokehParams[i * 4 + 1] = baseSize;
    bokehParams[i * 4 + 2] = blurFactor;
    bokehParams[i * 4 + 3] = 0.35 + rand() * 0.55; // sway speed
  }

  const bokehGeo = new THREE.BufferGeometry();
  bokehGeo.setAttribute("position", new THREE.BufferAttribute(bokehPos, 3));
  bokehGeo.setAttribute("aColor", new THREE.BufferAttribute(bokehColors, 3));
  bokehGeo.setAttribute("aParams", new THREE.BufferAttribute(bokehParams, 4));

  const bokehMaterial = new THREE.ShaderMaterial({
    vertexShader: BOKEH_VERTEX_SHADER,
    fragmentShader: BOKEH_FRAGMENT_SHADER,
    transparent: true,
    depthWrite: false,
    blending: THREE.NormalBlending,
    uniforms: {
      uTime: { value: 0 },
      uReveal: { value: 0 },
      uPixelRatio: { value: 1 },
      uMouse: { value: new THREE.Vector3(999, 999, 0) },
      uMouseActive: { value: 0 },
    },
  });

  const bokehPoints = new THREE.Points(bokehGeo, bokehMaterial);
  bokehPoints.frustumCulled = false;
  group.add(bokehPoints);

  return {
    group,
    update: ({ time, reveal, pixelRatio, localMouse, mouseActive }) => {
      leafMaterial.uniforms.uTime.value = time;
      leafMaterial.uniforms.uReveal.value = reveal;
      leafMaterial.uniforms.uMouse.value.copy(localMouse);
      leafMaterial.uniforms.uMouseActive.value = mouseActive;

      bokehMaterial.uniforms.uTime.value = time;
      bokehMaterial.uniforms.uReveal.value = reveal;
      bokehMaterial.uniforms.uPixelRatio.value = pixelRatio;
      bokehMaterial.uniforms.uMouse.value.copy(localMouse);
      bokehMaterial.uniforms.uMouseActive.value = mouseActive;
    },
    dispose: () => {
      petalGeo.dispose();
      leafMaterial.dispose();
      bokehGeo.dispose();
      bokehMaterial.dispose();
    },
  };
}
