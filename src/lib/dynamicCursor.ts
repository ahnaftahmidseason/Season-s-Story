export type CursorTheme = "hero" | "gallery" | "archive";

export interface DynamicCursorState {
  targetX: number;
  targetY: number;
  visible: boolean;
  theme: CursorTheme;
  enterHover: boolean;
  time: number;
}

interface TrailPoint {
  x: number;
  y: number;
}

const TRAIL_LENGTH = 14;

/**
 * Unified 60 FPS spring-physics custom cursor (lerp 0.15):
 * - Section 1 (hero): 4px sage-white core dot + 30px velocity-stretching orbital ring + 14-pt ribbon trail
 * - Section 2 (gallery): Kinetic lens ring that morphs into frosted liquid-glass "ENTER" pill on panel hover
 * - Section 3 (archive): Calm glowing teal droplet orb with slow breathing pulse
 */
export class DynamicCursorEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D | null;
  private width = 1;
  private height = 1;
  private dpr = 1;

  public coreX = -200;
  public coreY = -200;
  public ringX = -200;
  public ringY = -200;
  private prevRingX = -200;
  private prevRingY = -200;
  private initialized = false;
  public alpha = 0;

  private trail: TrailPoint[] = [];

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.resize(window.innerWidth, window.innerHeight);
  }

  public resize(width: number, height: number) {
    this.width = Math.max(1, width);
    this.height = Math.max(1, height);
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.round(this.width * this.dpr);
    this.canvas.height = Math.round(this.height * this.dpr);
    this.canvas.style.width = `${this.width}px`;
    this.canvas.style.height = `${this.height}px`;
  }

  public update(state: DynamicCursorState): {
    coreX: number;
    coreY: number;
    ringX: number;
    ringY: number;
    speed: number;
    angle: number;
    alpha: number;
  } {
    const { targetX, targetY, visible, theme, enterHover } = state;
    const ctx = this.ctx;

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

    if (ctx) {
      ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      ctx.clearRect(0, 0, this.width, this.height);
    }

    if (!this.initialized || this.alpha < 0.005) {
      return {
        coreX: this.coreX,
        coreY: this.coreY,
        ringX: this.ringX,
        ringY: this.ringY,
        speed: 0,
        angle: 0,
        alpha: 0,
      };
    }

    // Tight core dot + damped spring outer ring (lerp 0.15)
    this.coreX += (targetX - this.coreX) * 0.46;
    this.coreY += (targetY - this.coreY) * 0.46;

    this.prevRingX = this.ringX;
    this.prevRingY = this.ringY;
    this.ringX += (targetX - this.ringX) * 0.15;
    this.ringY += (targetY - this.ringY) * 0.15;

    const vx = this.ringX - this.prevRingX;
    const vy = this.ringY - this.prevRingY;
    const speed = Math.hypot(vx, vy);
    const angle = Math.atan2(vy, vx);

    this.trail.unshift({ x: this.coreX, y: this.coreY });
    if (this.trail.length > TRAIL_LENGTH) {
      this.trail.pop();
    }

    if (ctx && (theme === "hero" || (theme === "gallery" && !enterHover))) {
      const isHero = theme === "hero";
      const trailOpacity = isHero ? 0.34 : 0.18;

      if (this.trail.length >= 3) {
        ctx.save();
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        for (let i = 1; i < this.trail.length - 1; i++) {
          const t = 1 - i / (this.trail.length - 1);
          const p0 = this.trail[i - 1];
          const p1 = this.trail[i];
          const p2 = this.trail[i + 1];
          const m1x = (p0.x + p1.x) * 0.5;
          const m1y = (p0.y + p1.y) * 0.5;
          const m2x = (p1.x + p2.x) * 0.5;
          const m2y = (p1.y + p2.y) * 0.5;

          ctx.beginPath();
          ctx.moveTo(m1x, m1y);
          ctx.quadraticCurveTo(p1.x, p1.y, m2x, m2y);
          ctx.strokeStyle = `rgba(243, 247, 235, ${(t * t * trailOpacity * this.alpha).toFixed(3)})`;
          ctx.lineWidth = Math.max(0.5, t * 2.0);
          ctx.stroke();
        }
        ctx.restore();
      }

      // Velocity-stretched 30px orbital ring
      const stretch = Math.min(0.42, speed * 0.019);
      ctx.save();
      ctx.translate(this.ringX, this.ringY);
      ctx.rotate(angle);
      ctx.scale(1 + stretch, 1 / (1 + stretch * 0.68));
      ctx.beginPath();
      ctx.arc(0, 0, isHero ? 15 : 16, 0, Math.PI * 2);
      ctx.strokeStyle = isHero
        ? `rgba(232, 238, 224, ${(0.45 * this.alpha).toFixed(3)})`
        : `rgba(245, 208, 118, ${(0.52 * this.alpha).toFixed(3)})`;
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.restore();

      // Razor-sharp 4px core dot
      ctx.save();
      ctx.fillStyle = isHero
        ? `rgba(243, 247, 235, ${this.alpha.toFixed(3)})`
        : `rgba(245, 224, 165, ${this.alpha.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(this.coreX, this.coreY, 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    return {
      coreX: this.coreX,
      coreY: this.coreY,
      ringX: this.ringX,
      ringY: this.ringY,
      speed,
      angle,
      alpha: this.alpha,
    };
  }
}
