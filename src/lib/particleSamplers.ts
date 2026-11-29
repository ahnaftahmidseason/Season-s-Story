export const PARTICLE_COUNT = 65_000;

export interface ParticleDataset {
  ringPositions: Float32Array;
  portraitPositions: Float32Array;
  textPositions: Float32Array;
  luminance: Float32Array; // vec2 per particle: [portraitLum, textLum]
  randoms: Float32Array; // vec3 per particle: [phase, sizeSeed, swirlSeed]
}

/** Deterministic PRNG for reproducible sub-pixel jitter and swirl variation. */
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

/** Load an image URL into an HTMLImageElement. */
function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = src;
  });
}

/**
 * Generate Stage 0 initial swirling ring coordinates.
 */
function buildRingPositions(count: number, rand: () => number): Float32Array {
  const positions = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2 + (rand() - 0.5) * 0.25;
    // Concentrate near a crisp luminous ring with subtle radial halo
    const radialOffset = (rand() + rand() - 1.0) * 0.28;
    const radius = 1.65 + radialOffset;
    const zWave = Math.sin(angle * 3.0) * 0.14 + (rand() - 0.5) * 0.22;

    positions[i * 3] = Math.cos(angle) * radius;
    positions[i * 3 + 1] = Math.sin(angle) * radius;
    positions[i * 3 + 2] = zWave;
  }
  return positions;
}

interface SampledPoint {
  x: number;
  y: number;
  z: number;
  lum: number;
  sortKey: number;
}

/**
 * Sample Stage 1 (detailed man portrait) from a high-contrast monochrome portrait image
 * on a 400px-wide offscreen canvas using Sobel edge detection + contrast-stretched
 * luminance (pow(lum, 1.35)) + tight sub-pixel jitter (0.4 / w) + radial 3D facial relief.
 */
async function samplePortrait(
  imageUrl: string,
  count: number,
  rand: () => number
): Promise<SampledPoint[]> {
  const img = await loadImage(imageUrl);

  const w = 400;
  const h = Math.max(1, Math.round((w * img.naturalHeight) / img.naturalWidth));

  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) {
    throw new Error("Unable to acquire 2D canvas context for portrait sampling.");
  }

  ctx.clearRect(0, 0, w, h);
  ctx.drawImage(img, 0, 0, w, h);

  const { data } = ctx.getImageData(0, 0, w, h);
  const pixelCount = w * h;
  const lumGrid = new Float32Array(pixelCount);
  const alphaGrid = new Float32Array(pixelCount);

  let minY = h;
  let maxY = 0;
  let minX = w;
  let maxX = 0;

  for (let y = 0; y < h; y++) {
    const row = y * w;
    for (let x = 0; x < w; x++) {
      const idx = row + x;
      const o = idx * 4;
      const a = data[o + 3] / 255;
      alphaGrid[idx] = a;
      if (a > 0.1) {
        const l =
          ((0.299 * data[o] + 0.587 * data[o + 1] + 0.114 * data[o + 2]) / 255) * a;
        lumGrid[idx] = l;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
      }
    }
  }

  const subjMinY = minY < maxY ? minY : 0;
  const subjMaxY = minY < maxY ? maxY : h - 1;
  const subjMinX = minX < maxX ? minX : 0;
  const subjMaxX = minX < maxX ? maxX : w - 1;
  const subjH = Math.max(1, subjMaxY - subjMinY);
  const subjW = Math.max(1, subjMaxX - subjMinX);

  // Sobel edge magnitude + contrast-stretched luminance pow(lum, 1.35)
  const weights = new Float32Array(pixelCount);
  const stretchedGrid = new Float32Array(pixelCount);
  const edgeGrid = new Float32Array(pixelCount);

  let totalWeight = 0;

  for (let y = 1; y < h - 1; y++) {
    const row = y * w;
    const normY = (y - subjMinY) / subjH;
    // Softly feather the bottom 12% of the hoodie so it dissolves into #0b0c0a without a hard crop line
    const bottomFade =
      normY > 0.86 ? Math.max(0, 1.0 - (normY - 0.86) / 0.14) : 1.0;

    for (let x = 1; x < w - 1; x++) {
      const idx = row + x;
      const alpha = alphaGrid[idx];
      if (alpha < 0.15) {
        continue;
      }

      const lum = lumGrid[idx];
      // Keep deep dark shadows (inner hood lining, pupils, dark hair crevices) as clean negative space
      if (lum < 0.04) {
        continue;
      }

      const tl = lumGrid[idx - w - 1];
      const tc = lumGrid[idx - w];
      const tr = lumGrid[idx - w + 1];
      const ml = lumGrid[idx - 1];
      const mr = lumGrid[idx + 1];
      const bl = lumGrid[idx + w - 1];
      const bc = lumGrid[idx + w];
      const br = lumGrid[idx + w + 1];

      const gx = -tl + tr - 2 * ml + 2 * mr - bl + br;
      const gy = -tl - 2 * tc - tr + bl + 2 * bc + br;
      const sobel = Math.min(1.0, Math.hypot(gx, gy) * 0.62);

      const stretched = Math.pow(lum, 1.35);
      stretchedGrid[idx] = stretched;
      edgeGrid[idx] = sobel;

      // Boost facial region slightly so eyes, brows, nose, lips, mustache & curly hair are razor-sharp
      const normX = (x - subjMinX) / subjW;
      const inFaceBox =
        normX > 0.22 && normX < 0.78 && normY > 0.04 && normY < 0.72 ? 1.35 : 0.72;

      const weight =
        (stretched * 0.74 + Math.pow(sobel, 0.85) * 1.35) * inFaceBox * bottomFade;
      if (weight > 0.014) {
        weights[idx] = weight;
        totalWeight += weight;
      }
    }
  }

  // Build compact CDF over active pixels
  const activeIndices: number[] = [];
  const cdf: number[] = [];
  let accum = 0;

  for (let i = 0; i < pixelCount; i++) {
    const wt = weights[i];
    if (wt > 0) {
      accum += wt / totalWeight;
      activeIndices.push(i);
      cdf.push(accum);
    }
  }

  const worldHeight = 4.45;
  const worldWidth = worldHeight * (subjW / subjH);
  const jitterU = 0.4 / w;
  const jitterV = 0.4 / h;

  const points: SampledPoint[] = new Array(count);
  const maxCdfIdx = cdf.length - 1;

  for (let i = 0; i < count; i++) {
    const r = rand();
    // Binary search on CDF
    let lo = 0;
    let hi = maxCdfIdx;
    while (lo < hi) {
      const mid = (lo + hi) >>> 1;
      if (cdf[mid] < r) {
        lo = mid + 1;
      } else {
        hi = mid;
      }
    }

    const pixIdx = activeIndices[lo];
    const px = pixIdx % w;
    const py = (pixIdx - px) / w;

    // Tight sub-pixel jitter (0.4 / w) normalized to the subject's tight bounding box
    const u = (px - subjMinX + 0.5) / subjW + (rand() - 0.5) * jitterU;
    const v = (py - subjMinY + 0.5) / subjH + (rand() - 0.5) * jitterV;

    const x = (u - 0.5) * worldWidth;
    const y = (0.5 - v) * worldHeight;

    const stretched = stretchedGrid[pixIdx];
    const edge = edgeGrid[pixIdx];

    // Radial facial depth mapped onto Z-axis for realistic 3D relief
    const dx = (u - 0.5) / 0.31;
    const dy = (v - 0.42) / 0.36;
    const r2 = dx * dx + dy * dy;
    const radialHeadCurve = Math.max(0, 1.0 - r2);
    const facialRelief = Math.pow(radialHeadCurve, 0.85) * 0.68;
    const lumRelief = stretched * 0.42 + edge * 0.1;
    const z = (facialRelief + lumRelief - 0.34) * 0.85;

    // Subtle luminance-driven brightness variation
    const lum = Math.min(1.0, Math.max(0.22, 0.26 + stretched * 0.62 + edge * 0.24));

    // Coherent spatial key for organic morph flow
    const sortKey = Math.atan2(y, x) + (rand() - 0.5) * 0.35;
    points[i] = { x, y, z, lum, sortKey };
  }

  return points;
}

/**
 * Sample Stage 2 (Bengali text "আমার গল্প") on a 1600x500 offscreen canvas
 * after ensuring Google Font "Noto Sans Bengali" (700/800) is loaded.
 */
async function sampleBengaliText(
  text: string,
  count: number,
  rand: () => number
): Promise<SampledPoint[]> {
  // Wait for document fonts AND explicitly trigger Noto Sans Bengali glyph loading
  if (typeof document !== "undefined" && "fonts" in document) {
    try {
      await Promise.all([
        document.fonts.load(`800 220px "Noto Sans Bengali"`, text),
        document.fonts.load(`700 220px "Noto Sans Bengali"`, text),
      ]);
    } catch {
      // Proceed to document.fonts.ready fallback
    }
    await document.fonts.ready;
  }

  const canvasW = 1600;
  const canvasH = 500;
  const canvas = document.createElement("canvas");
  canvas.width = canvasW;
  canvas.height = canvasH;

  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) {
    throw new Error("Unable to acquire 2D canvas context for text sampling.");
  }

  ctx.clearRect(0, 0, canvasW, canvasH);
  ctx.fillStyle = "#ffffff";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  let fontSize = 225;
  ctx.font = `800 ${fontSize}px "Noto Sans Bengali", sans-serif`;
  const measured = ctx.measureText(text);
  const maxAllowedW = canvasW * 0.88;
  if (measured.width > maxAllowedW) {
    fontSize = Math.floor(fontSize * (maxAllowedW / measured.width));
    ctx.font = `800 ${fontSize}px "Noto Sans Bengali", sans-serif`;
  }

  // Render clean high-resolution Bengali glyphs (preserving matras and conjuncts like ল্প)
  ctx.fillText(text, canvasW / 2, canvasH / 2 + 12);

  const { data } = ctx.getImageData(0, 0, canvasW, canvasH);

  // Collect all filled pixels & compute exact bounding box
  const filledX: number[] = [];
  const filledY: number[] = [];
  const filledAlpha: number[] = [];
  const isEdgeArr: number[] = [];

  let minX = canvasW;
  let maxX = 0;
  let minY = canvasH;
  let maxY = 0;

  for (let y = 1; y < canvasH - 1; y++) {
    const row = y * canvasW;
    for (let x = 1; x < canvasW - 1; x++) {
      const a = data[(row + x) * 4 + 3];
      if (a > 48) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;

        // Detect glyph contour for crisp edge emphasis & slight 3D bevel
        const aL = data[(row + x - 1) * 4 + 3];
        const aR = data[(row + x + 1) * 4 + 3];
        const aU = data[(row - canvasW + x) * 4 + 3];
        const aD = data[(row + canvasW + x) * 4 + 3];
        const edge = aL < 120 || aR < 120 || aU < 120 || aD < 120 ? 1 : 0;

        filledX.push(x);
        filledY.push(y);
        filledAlpha.push(a / 255);
        isEdgeArr.push(edge);
      }
    }
  }

  const totalFilled = filledX.length;
  if (totalFilled === 0) {
    throw new Error("No pixels were sampled for Bengali text.");
  }

  const boxW = Math.max(1, maxX - minX);
  const boxH = Math.max(1, maxY - minY);
  const centerX = (minX + maxX) * 0.5;
  const centerY = (minY + maxY) * 0.5;

  // World-space dimensions: large, crisp, centered horizontally
  const targetWorldW = 6.2;
  const scale = targetWorldW / boxW;

  const points: SampledPoint[] = new Array(count);

  for (let i = 0; i < count; i++) {
    // Evenly distribute across all filled pixels (using stratified + random coverage)
    const idx = Math.floor(rand() * totalFilled);
    const px = filledX[idx] + (rand() - 0.5) * 0.65;
    const py = filledY[idx] + (rand() - 0.5) * 0.65;
    const alpha = filledAlpha[idx];
    const edge = isEdgeArr[idx];

    const x = (px - centerX) * scale;
    const y = (centerY - py) * scale;

    // Slight volumetric 3D Z-depth variation so text feels sculpted and alive
    const normX = (px - centerX) / (boxW * 0.5);
    const gentleArc = (1.0 - normX * normX) * 0.14;
    const thickness = edge ? (rand() - 0.5) * 0.08 : (rand() - 0.5) * 0.22;
    const z = gentleArc + thickness - 0.05;

    const lum = Math.min(1.0, 0.58 + alpha * 0.28 + edge * 0.14);
    const sortKey = Math.atan2(y * 2.2, x) + (rand() - 0.5) * 0.35;

    points[i] = { x, y, z, lum, sortKey };
  }

  return points;
}

/**
 * Build the complete 65,000-particle dataset for Stage 0 (ring), Stage 1 (portrait),
 * and Stage 2 (Bengali text "আমার গল্প").
 */
export async function buildParticleDataset(
  portraitUrl = "/images/man-portrait.png",
  bengaliText = "আমার গল্প"
): Promise<ParticleDataset> {
  const rand = mulberry32(20261126);

  const [portraitPts, textPts] = await Promise.all([
    samplePortrait(portraitUrl, PARTICLE_COUNT, rand),
    sampleBengaliText(bengaliText, PARTICLE_COUNT, rand),
  ]);

  // Sort both clouds by a coherent angular key so the morph flows smoothly like a current
  portraitPts.sort((a, b) => a.sortKey - b.sortKey);
  textPts.sort((a, b) => a.sortKey - b.sortKey);

  const ringPositions = buildRingPositions(PARTICLE_COUNT, rand);
  const portraitPositions = new Float32Array(PARTICLE_COUNT * 3);
  const textPositions = new Float32Array(PARTICLE_COUNT * 3);
  const luminance = new Float32Array(PARTICLE_COUNT * 2);
  const randoms = new Float32Array(PARTICLE_COUNT * 3);

  for (let i = 0; i < PARTICLE_COUNT; i++) {
    const p = portraitPts[i];
    const t = textPts[i];

    portraitPositions[i * 3] = p.x;
    portraitPositions[i * 3 + 1] = p.y;
    portraitPositions[i * 3 + 2] = p.z;

    textPositions[i * 3] = t.x;
    textPositions[i * 3 + 1] = t.y;
    textPositions[i * 3 + 2] = t.z;

    luminance[i * 2] = p.lum;
    luminance[i * 2 + 1] = t.lum;

    randoms[i * 3] = rand(); // phase offset
    randoms[i * 3 + 1] = rand(); // point size seed (1.2 - 2.2px)
    randoms[i * 3 + 2] = (rand() - 0.5) * 2.0; // swirl velocity seed
  }

  return {
    ringPositions,
    portraitPositions,
    textPositions,
    luminance,
    randoms,
  };
}
