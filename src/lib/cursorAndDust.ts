export interface CursorFrameState {
  targetX: number;
  targetY: number;
  visible: boolean;
  section2Morph: number; // 0 = Section 1 Kinetic Reticle, 1 = Section 2 Bioluminescent Firefly
  scrollVelocity: number;
  time: number;
}

interface TrailPoint {
  x: number;
  y: number;
}

interface MicroSpark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  hue: "gold" | "amber";
}

interface DustParticle {
  x: number;
  y: number;
  z: number; // parallax depth factor 0.25..1.0
  radius: number;
  vx: number;
  vy: number;
  phase: number;
  baseAlpha: number;
  tint: "gold" | "sage" | "amber";
}

const TRAIL_LENGTH = 14;
const DUST_COUNT = 120;

export class KineticCursorAndDustEngine {
  private cursorCanvas: HTMLCanvasElement;
  private cursorCtx: CanvasRenderingContext2D | null;
  private dustCanvas: HTMLCanvasElement;
  private dustCtx: CanvasRenderingContext2D | null;

  private width = 1;
  private height = 1;
  private dpr = 1;

  // Core dot & spring-damped orbital ring (lerp 0.16)
  public coreX = -200;
  public coreY = -200;
  public ringX = -200;
  public ringY = -200;
  private prevRingX = -200;
  private prevRingY = -200;
  private initialized = false;
  private alpha = 0;

  private trail: TrailPoint[] = [];
  private sparks: MicroSpark[] = [];
  private dust: DustParticle[] = [];
  private sparkCooldown = 0;

  // Parallax smoothed offset for foreground pollen dust
  private dustParallaxX = 0;
  private dustParallaxY = 0;

  constructor(cursorCanvas: HTMLCanvasElement, dustCanvas: HTMLCanvasElement) {
    this.cursorCanvas = cursorCanvas;
    this.cursorCtx = cursorCanvas.getContext("2d");
    this.dustCanvas = dustCanvas;
    this.dustCtx = dustCanvas.getContext("2d");

    this.resize(window.innerWidth, window.innerHeight);
    this.initDust();
  }

  public resize(width: number, height: number) {
    this.width = Math.max(1, width);
    this.height = Math.max(1, height);
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);

    for (const c of [this.cursorCanvas, this.dustCanvas]) {
      c.width = Math.round(this.width * this.dpr);
      c.height = Math.round(this.height * this.dpr);
      c.style.width = `${this.width}px`;
      c.style.height = `${this.height}px`;
    }
  }

  private initDust() {
    this.dust = [];
    for (let i = 0; i < DUST_COUNT; i++) {
      const roll = Math.random();
      const tint: DustParticle["tint"] =
        roll < 0.45 ? "gold" : roll < 0.8 ? "sage" : "amber";
      this.dust.push({
        x: Math.random() * this.width,
        y: Math.random() * this.height,
        z: 0.28 + Math.random() * 0.72,
        radius: 0.9 + Math.random() * 2.3,
        vx: (Math.random() - 0.5) * 0.22,
        vy: -(0.08 + Math.random() * 0.26),
        phase: Math.random() * Math.PI * 2,
        baseAlpha: 0.14 + Math.random() * 0.36,
        tint,
      });
    }
  }

  public updateAndDraw(state: CursorFrameState) {
    const { targetX, targetY, visible, section2Morph, scrollVelocity, time } = state;

    // 1. Update foreground 3D pollen dust
    this.drawForegroundDust(targetX, targetY, visible, section2Morph, scrollVelocity, time);

    // 2. Update & draw cursor
    const ctx = this.cursorCtx;
    if (!ctx) return;

    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    ctx.clearRect(0, 0, this.width, this.height);

    // Smooth opacity
    const targetAlpha = visible ? 1 : 0;
    this.alpha += (targetAlpha - this.alpha) * 0.16;

    if (visible && !this.initialized) {
      this.coreX = targetX;
      this.coreY = targetY;
      this.ringX = targetX;
      this.ringY = targetY;
      this.prevRingX = targetX;
      this.prevRingY = targetY;
      this.trail = Array.from({ length: TRAIL_LENGTH }, () => ({
        x: targetX,
        y: targetY,
      }));
      this.initialized = true;
    }

    if (!this.initialized || this.alpha < 0.005) {
      return;
    }

    // Core dot follows tightly; orbital ring / firefly orb uses damped spring lerp 0.16
    this.coreX += (targetX - this.coreX) * 0.46;
    this.coreY += (targetY - this.coreY) * 0.46;

    this.prevRingX = this.ringX;
    this.prevRingY = this.ringY;
    this.ringX += (targetX - this.ringX) * 0.16;
    this.ringY += (targetY - this.ringY) * 0.16;

    const vx = this.ringX - this.prevRingX;
    const vy = this.ringY - this.prevRingY;
    const speed = Math.hypot(vx, vy);
    const angle = Math.atan2(vy, vx);

    // Update 14-point Bezier trail behind core dot
    this.trail.unshift({ x: this.coreX, y: this.coreY });
    if (this.trail.length > TRAIL_LENGTH) {
      this.trail.pop();
    }

    const m = Math.max(0, Math.min(1, section2Morph));
    const reticleWeight = 1 - m;

    // --- Section 1: 14-point fading Bezier ribbon trail ---
    if (reticleWeight > 0.02 && this.trail.length >= 3) {
      ctx.save();
      ctx.lineCap = "round";
      ctx.lineJoin = "round";

      for (let i = 1; i < this.trail.length - 1; i++) {
        const t = 1 - i / (this.trail.length - 1);
        const p0 = this.trail[i - 1];
        const p1 = this.trail[i];
        const p2 = this.trail[i + 1];
        const mid1X = (p0.x + p1.x) * 0.5;
        const mid1Y = (p0.y + p1.y) * 0.5;
        const mid2X = (p1.x + p2.x) * 0.5;
        const mid2Y = (p1.y + p2.y) * 0.5;

        ctx.beginPath();
        ctx.moveTo(mid1X, mid1Y);
        ctx.quadraticCurveTo(p1.x, p1.y, mid2X, mid2Y);
        ctx.strokeStyle = `rgba(243, 247, 235, ${(t * t * 0.34 * reticleWeight * this.alpha).toFixed(3)})`;
        ctx.lineWidth = Math.max(0.5, t * 2.1);
        ctx.stroke();
      }
      ctx.restore();
    }

    // --- Section 1: Velocity-stretched 1px orbital ring (30px diameter) ---
    if (reticleWeight > 0.01) {
      const stretch = Math.min(0.42, speed * 0.018);
      const scaleX = 1 + stretch;
      const scaleY = 1 / (1 + stretch * 0.68);

      ctx.save();
      ctx.translate(this.ringX, this.ringY);
      ctx.rotate(angle);
      ctx.scale(scaleX, scaleY);

      ctx.beginPath();
      ctx.arc(0, 0, 15, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(232, 238, 224, ${(0.45 * reticleWeight * this.alpha).toFixed(3)})`;
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.restore();
    }

    // --- Section 2: Bioluminescent Garden Firefly Orb (#f2c94c core + #e87d3e aura) ---
    if (m > 0.01) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";

      // Outer warm amber aura
      const auraRadius = 38 + Math.sin(time * 3.2) * 3.5 + Math.min(14, speed * 0.5);
      const auraGrad = ctx.createRadialGradient(
        this.ringX,
        this.ringY,
        0,
        this.ringX,
        this.ringY,
        auraRadius
      );
      auraGrad.addColorStop(0, `rgba(242, 201, 76, ${(0.52 * m * this.alpha).toFixed(3)})`);
      auraGrad.addColorStop(0.36, `rgba(232, 125, 62, ${(0.28 * m * this.alpha).toFixed(3)})`);
      auraGrad.addColorStop(1, "rgba(232, 125, 62, 0)");

      ctx.fillStyle = auraGrad;
      ctx.beginPath();
      ctx.arc(this.ringX, this.ringY, auraRadius, 0, Math.PI * 2);
      ctx.fill();

      // Inner luminous golden orb
      const coreGrad = ctx.createRadialGradient(
        this.coreX,
        this.coreY,
        0,
        this.coreX,
        this.coreY,
        10
      );
      coreGrad.addColorStop(0, `rgba(255, 249, 224, ${(0.95 * m * this.alpha).toFixed(3)})`);
      coreGrad.addColorStop(0.45, `rgba(242, 201, 76, ${(0.72 * m * this.alpha).toFixed(3)})`);
      coreGrad.addColorStop(1, "rgba(242, 201, 76, 0)");

      ctx.fillStyle = coreGrad;
      ctx.beginPath();
      ctx.arc(this.coreX, this.coreY, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Emit 3-5 tiny fading golden pollen/spore micro-sparks on fast movement
      if (this.sparkCooldown > 0) this.sparkCooldown--;
      if (speed > 7.5 && m > 0.35 && this.sparkCooldown <= 0) {
        const burstCount = 3 + Math.floor(Math.random() * 3); // 3 to 5 sparks
        for (let k = 0; k < burstCount; k++) {
          if (this.sparks.length > 48) this.sparks.shift();
          const spreadAngle = angle + Math.PI + (Math.random() - 0.5) * 1.8;
          const spd = 0.6 + Math.random() * 1.9;
          this.sparks.push({
            x: this.coreX + (Math.random() - 0.5) * 6,
            y: this.coreY + (Math.random() - 0.5) * 6,
            vx: Math.cos(spreadAngle) * spd,
            vy: Math.sin(spreadAngle) * spd - 0.25,
            life: 0,
            maxLife: 24 + Math.random() * 24,
            size: 1.1 + Math.random() * 1.6,
            hue: Math.random() < 0.68 ? "gold" : "amber",
          });
        }
        this.sparkCooldown = 4;
      }
    }

    // Update & render micro-sparks
    if (this.sparks.length > 0) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = this.sparks.length - 1; i >= 0; i--) {
        const sp = this.sparks[i];
        sp.life += 1;
        if (sp.life >= sp.maxLife) {
          this.sparks.splice(i, 1);
          continue;
        }
        sp.x += sp.vx;
        sp.y += sp.vy;
        sp.vx *= 0.96;
        sp.vy *= 0.96;

        const lifeT = 1 - sp.life / sp.maxLife;
        const color =
          sp.hue === "gold"
            ? `rgba(242, 201, 76, ${(lifeT * lifeT * 0.85).toFixed(3)})`
            : `rgba(232, 125, 62, ${(lifeT * lifeT * 0.78).toFixed(3)})`;
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, sp.size * (0.5 + 0.5 * lifeT), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // --- Razor-sharp 4px core dot (morphs cleanly from #f3f7eb to warm #fff7d6) ---
    ctx.save();
    const r = Math.round(243 + (255 - 243) * m);
    const g = Math.round(247 + (246 - 247) * m);
    const b = Math.round(235 + (210 - 235) * m);
    ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${this.alpha.toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(this.coreX, this.coreY, 2 + m * 0.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  private drawForegroundDust(
    targetX: number,
    targetY: number,
    visible: boolean,
    section2Morph: number,
    scrollVelocity: number,
    time: number
  ) {
    const ctx = this.dustCtx;
    if (!ctx) return;

    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    ctx.clearRect(0, 0, this.width, this.height);

    // Smooth foreground dust visibility (subtle in Section 1, lush in Section 2)
    const visibilityScale = 0.22 + section2Morph * 0.78;

    const normX = visible ? targetX / this.width - 0.5 : 0;
    const normY = visible ? targetY / this.height - 0.5 : 0;
    this.dustParallaxX += (-normX * 42 - this.dustParallaxX) * 0.05;
    this.dustParallaxY += (-normY * 32 - this.dustParallaxY) * 0.05;

    const velPushY = Math.max(-6, Math.min(6, -scrollVelocity * 0.08));

    ctx.save();
    for (let i = 0; i < this.dust.length; i++) {
      const p = this.dust[i];
      p.x += p.vx + Math.sin(time * 0.55 + p.phase) * 0.14;
      p.y += p.vy + velPushY * p.z;

      // Wrap around viewport seamlessly
      if (p.y < -12) p.y = this.height + 12;
      if (p.y > this.height + 12) p.y = -12;
      if (p.x < -12) p.x = this.width + 12;
      if (p.x > this.width + 12) p.x = -12;

      const drawX = p.x + this.dustParallaxX * p.z;
      const drawY = p.y + this.dustParallaxY * p.z;
      const twinkle = 0.65 + 0.35 * Math.sin(time * 1.6 + p.phase);
      const a = p.baseAlpha * twinkle * visibilityScale;

      if (a < 0.01) continue;

      const rgb =
        p.tint === "gold"
          ? "242, 201, 76"
          : p.tint === "amber"
            ? "232, 125, 62"
            : "230, 238, 217";

      const grad = ctx.createRadialGradient(drawX, drawY, 0, drawX, drawY, p.radius * 2.2);
      grad.addColorStop(0, `rgba(${rgb}, ${a.toFixed(3)})`);
      grad.addColorStop(0.5, `rgba(${rgb}, ${(a * 0.38).toFixed(3)})`);
      grad.addColorStop(1, `rgba(${rgb}, 0)`);

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(drawX, drawY, p.radius * 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}
