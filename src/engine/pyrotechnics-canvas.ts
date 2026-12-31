import {
  PyrotechnicsWorld,
  type DetonationEvent,
  type ShellPalette,
  type ShellType,
} from './pyrotechnics-physics.ts';
import { observeElementVisibility, type VisibilityGateHandle } from './viewport-gate.ts';

export interface PyrotechnicsStageOptions {
  readonly transparentBackdrop?: boolean;
  readonly showWaterReflection?: boolean;
  readonly showStarfield?: boolean;
  readonly onLaunch?: (normalizedX: number) => void;
  readonly onDetonate?: (event: DetonationEvent) => void;
}

interface BackdropStar {
  readonly x: number;
  readonly y: number;
  readonly r: number;
  readonly color: string;
  readonly phase: number;
  readonly isSirius?: boolean;
}

/**
 * High-FPS Canvas 2D renderer for 3D-projected pyrotechnics.
 * Performance hardened:
 *  - Viewport-gated via observeElementVisibility (0% CPU/GPU when off-screen)
 *  - Pre-cached sky & water gradients on resize, DPR capped at 1.5
 *  - Pre-rendered offscreen additive glow sprites (zero shadowBlur overhead)
 */
export class PyrotechnicsStage {
  private readonly canvas: HTMLCanvasElement;
  private readonly ctx: CanvasRenderingContext2D;
  private readonly options: PyrotechnicsStageOptions;
  private readonly world = new PyrotechnicsWorld();
  private readonly glowCache = new Map<string, HTMLCanvasElement>();
  private readonly visibilityGate: VisibilityGateHandle;

  private stars: BackdropStar[] = [];
  private skyGrad: CanvasGradient | null = null;
  private waterGrad: CanvasGradient | null = null;
  private width = 800;
  private height = 450;
  private horizonY = 350;
  private rafId: number | null = null;
  private lastTs = 0;
  private elapsed = 0;
  private burstCount = 0;
  private active = false;
  private readonly reducedMotion: boolean;
  private readonly resizeObserver: ResizeObserver | null;

  public constructor(canvas: HTMLCanvasElement, options: PyrotechnicsStageOptions = {}) {
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('2D rendering context unavailable');
    }
    this.canvas = canvas;
    this.ctx = ctx;
    this.options = options;
    this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    this.resize();
    this.resizeObserver =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => this.resize()) : null;
    this.resizeObserver?.observe(this.canvas);

    this.visibilityGate = observeElementVisibility(this.canvas, (isVisible) => {
      this.active = isVisible;
      if (isVisible) {
        this.startLoop();
      } else {
        this.stopLoop();
      }
    });

    if (this.visibilityGate.isActive()) {
      this.active = true;
      this.startLoop();
    }
  }

  public getBurstCount(): number {
    return this.burstCount;
  }

  public launchAtPixels(
    clientX: number,
    clientY: number,
    shellType: ShellType,
    palette: ShellPalette,
    wish?: string,
  ): void {
    const rect = this.canvas.getBoundingClientRect();
    const targetX = Math.min(this.width - 42, Math.max(42, clientX - rect.left));
    const targetY = Math.min(this.horizonY - 64, Math.max(48, clientY - rect.top));
    this.launchNormalized(targetX / this.width, targetY / this.horizonY, shellType, palette, wish);
  }

  public launchNormalized(
    normX: number,
    normY: number,
    shellType: ShellType,
    palette: ShellPalette,
    wish?: string,
  ): void {
    const targetX = Math.min(this.width - 42, Math.max(42, normX * this.width));
    const targetY = Math.min(this.horizonY - 64, Math.max(48, normY * this.horizonY));
    const startX = Math.min(this.width - 48, Math.max(48, targetX + (Math.random() - 0.5) * 90));
    const startY = this.horizonY;

    this.burstCount += 1;
    this.options.onLaunch?.(targetX / Math.max(1, this.width));
    this.world.launchShell({
      startX,
      startY,
      targetX,
      targetY,
      shellType,
      palette,
      wish,
    });

    if (this.active && this.rafId === null) {
      this.startLoop();
    }
  }

  public fireChoreographedSalvo(count = 10): void {
    const types: readonly ShellType[] = ['chrysanthemum', 'kamuro', 'willow', 'crossette'];
    const palettes: readonly ShellPalette[] = ['gold', 'vermilion', 'azure', 'silver'];

    for (let i = 0; i < count; i += 1) {
      const delayMs = i * (this.reducedMotion ? 520 : 320) + Math.random() * 140;
      window.setTimeout(() => {
        if (!this.active) {
          return;
        }
        const normX = 0.14 + (i / Math.max(1, count - 1)) * 0.72 + (Math.random() - 0.5) * 0.08;
        const normY = 0.18 + Math.random() * 0.36;
        const shellType = types[i % types.length] ?? 'chrysanthemum';
        const palette = palettes[i % palettes.length] ?? 'gold';
        this.launchNormalized(normX, normY, shellType, palette);
      }, delayMs);
    }
  }

  public clear(): void {
    this.world.clear();
  }

  public destroy(): void {
    this.stopLoop();
    this.resizeObserver?.disconnect();
    this.visibilityGate.destroy();
  }

  private resize(): void {
    const rect = this.canvas.getBoundingClientRect();
    const cssW = Math.max(300, Math.round(rect.width || this.canvas.clientWidth || 800));
    const cssH = Math.max(240, Math.round(rect.height || this.canvas.clientHeight || 460));
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);

    this.width = cssW;
    this.height = cssH;
    this.horizonY = this.options.showWaterReflection ? Math.round(cssH * 0.74) : cssH;

    this.canvas.width = Math.round(cssW * dpr);
    this.canvas.height = Math.round(cssH * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Pre-cache static backdrop gradients once per resize
    const sky = this.ctx.createLinearGradient(0, 0, 0, this.horizonY);
    sky.addColorStop(0, '#03060d');
    sky.addColorStop(0.58, '#091122');
    sky.addColorStop(0.88, '#121f38');
    sky.addColorStop(1, '#1d2b45');
    this.skyGrad = sky;

    const water = this.ctx.createLinearGradient(0, this.horizonY, 0, this.height);
    water.addColorStop(0, '#0a1428');
    water.addColorStop(0.5, '#060c19');
    water.addColorStop(1, '#03060c');
    this.waterGrad = water;

    this.buildStarfield();
    if (this.active) {
      this.render();
    }
  }

  private buildStarfield(): void {
    const starPalette = ['#fff6e0', '#d8e6f8', '#f2d9a0', '#b7d0ec'];
    const count = this.options.showStarfield ? 104 : 42;
    const list: BackdropStar[] = [];
    let seed = 20270101;
    const next = (): number => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };

    for (let i = 0; i < count; i += 1) {
      list.push({
        x: next() * this.width,
        y: next() * (this.horizonY - 26),
        r: 0.55 + next() * 1.15,
        color: starPalette[Math.floor(next() * starPalette.length)] ?? '#fff6e0',
        phase: next() * Math.PI * 2,
      });
    }

    if (this.options.showStarfield) {
      list.push({
        x: this.width * 0.5,
        y: this.horizonY * 0.4,
        r: 2.6,
        color: '#fff9eb',
        phase: 0,
        isSirius: true,
      });
    }
    this.stars = list;
  }

  private getGlowSprite(color: string): HTMLCanvasElement {
    const cached = this.glowCache.get(color);
    if (cached) return cached;
    const sprite = document.createElement('canvas');
    sprite.width = 32;
    sprite.height = 32;
    const sctx = sprite.getContext('2d');
    if (sctx) {
      const grad = sctx.createRadialGradient(16, 16, 1, 16, 16, 16);
      grad.addColorStop(0, color);
      grad.addColorStop(0.32, color + '88');
      grad.addColorStop(1, color + '00');
      sctx.fillStyle = grad;
      sctx.fillRect(0, 0, 32, 32);
    }
    this.glowCache.set(color, sprite);
    return sprite;
  }

  private startLoop(): void {
    if (this.rafId !== null) return;
    this.lastTs = performance.now();
    const frame = (now: number): void => {
      if (!this.active) {
        this.rafId = null;
        return;
      }
      const dt = Math.min(0.05, Math.max(0, (now - this.lastTs) / 1000));
      this.lastTs = now;
      this.elapsed += dt;
      const detonations = this.world.step(dt, this.width, this.horizonY);
      for (const event of detonations) {
        this.options.onDetonate?.(event);
      }
      this.render();
      this.rafId = requestAnimationFrame(frame);
    };
    this.rafId = requestAnimationFrame(frame);
  }

  private stopLoop(): void {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  private render(): void {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.width, this.height);

    if (!this.options.transparentBackdrop && this.skyGrad) {
      ctx.fillStyle = this.skyGrad;
      ctx.fillRect(0, 0, this.width, this.horizonY);
    }

    if (this.options.showStarfield) {
      this.renderStars(ctx);
    }

    if (this.world.smoke.length > 0) {
      ctx.save();
      for (const s of this.world.smoke) {
        const t = s.age / s.maxAge;
        const alpha = Math.sin(t * Math.PI) * 0.085;
        if (alpha <= 0.005) continue;
        const grad = ctx.createRadialGradient(s.x, s.y, 4, s.x, s.y, s.radius);
        grad.addColorStop(0, `rgba(215, 200, 178, ${alpha.toFixed(3)})`);
        grad.addColorStop(1, 'rgba(14, 23, 42, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const f of this.world.flashes) {
      const t = 1 - f.age / f.maxAge;
      const grad = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.radius);
      grad.addColorStop(0, `rgba(255, 246, 224, ${(t * 0.34).toFixed(3)})`);
      grad.addColorStop(0.5, `rgba(212, 165, 90, ${(t * 0.14).toFixed(3)})`);
      grad.addColorStop(1, 'rgba(255, 245, 220, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(f.x - f.radius, f.y - f.radius, f.radius * 2, f.radius * 2);
    }

    for (const r of this.world.rockets) {
      this.drawTrail(ctx, r.trail, r.color, 1.7, 0.92);
      const sprite = this.getGlowSprite(r.color);
      ctx.drawImage(sprite, r.x - 10, r.y - 10, 20, 20);
    }

    for (const p of this.world.particles) {
      const ageFrac = p.age / p.maxLife;
      const lifeRatio = 1 - ageFrac;
      let alpha = Math.max(0, Math.min(1, lifeRatio * 1.18));
      if (p.strobeSpeed > 0) {
        alpha *= 0.48 + 0.52 * Math.sin(this.elapsed * p.strobeSpeed + p.strobePhase);
      }
      if (alpha < 0.03) continue;

      const activeColor = ageFrac > 0.56 ? p.tailColor : p.color;
      this.drawTrail(ctx, p.trail, activeColor, p.radius * 0.95, alpha * 0.78);
      const sprite = this.getGlowSprite(activeColor);
      const size = p.radius * 7.8;
      ctx.globalAlpha = alpha;
      ctx.drawImage(sprite, p.x - size * 0.5, p.y - size * 0.5, size, size);
    }
    ctx.restore();

    if (this.world.wishes.length > 0) {
      ctx.save();
      ctx.textAlign = 'center';
      ctx.font = 'italic 500 20px "Cormorant Garamond", Georgia, serif';
      for (const w of this.world.wishes) {
        const progress = w.age / w.maxAge;
        const alpha =
          progress < 0.16 ? progress / 0.16 : progress > 0.72 ? (1 - progress) / 0.28 : 1;
        ctx.globalAlpha = Math.max(0, Math.min(1, alpha)) * 0.95;
        ctx.fillStyle = w.color;
        ctx.fillText(w.text, Math.min(this.width - 130, Math.max(130, w.x)), w.y);
      }
      ctx.restore();
    }

    if (this.options.showWaterReflection) {
      this.renderSkylineSilhouette(ctx);
      this.renderWaterReflection(ctx);
    }
  }

  private renderSkylineSilhouette(ctx: CanvasRenderingContext2D): void {
    const w = this.width;
    const h = this.horizonY;
    ctx.save();
    ctx.fillStyle = '#060a14';
    ctx.beginPath();
    ctx.moveTo(0, h);
    ctx.lineTo(0, h - 18);
    ctx.quadraticCurveTo(w * 0.14, h - 36, w * 0.28, h - 16);
    ctx.lineTo(w * 0.36, h - 16);
    ctx.lineTo(w * 0.37, h - 30);
    ctx.arc(w * 0.4, h - 30, Math.min(26, w * 0.028), Math.PI, 0, false);
    ctx.lineTo(w * 0.44, h - 14);
    ctx.lineTo(w * 0.56, h - 14);
    ctx.quadraticCurveTo(w * 0.65, h - 34, w * 0.74, h - 14);
    ctx.lineTo(w * 0.78, h - 14);
    ctx.lineTo(w * 0.785, h - 46);
    ctx.lineTo(w * 0.793, h - 62);
    ctx.lineTo(w * 0.801, h - 46);
    ctx.lineTo(w * 0.806, h - 16);
    ctx.quadraticCurveTo(w * 0.9, h - 30, w, h - 16);
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = 'rgba(244, 213, 141, 0.55)';
    for (let i = 0; i < 18; i += 1) {
      const lx = ((i + 0.5) / 18) * w + Math.sin(i * 4.2) * 14;
      const ly = h - 4 - (i % 3) * 3;
      ctx.fillRect(lx, ly, 2, 2);
    }
    ctx.restore();
  }

  private renderStars(ctx: CanvasRenderingContext2D): void {
    ctx.save();
    for (const s of this.stars) {
      const twinkle = this.reducedMotion
        ? 0.82
        : 0.55 + 0.45 * Math.sin(this.elapsed * 1.45 + s.phase);
      ctx.globalAlpha = twinkle;
      ctx.fillStyle = s.color;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();

      if (s.isSirius) {
        ctx.strokeStyle = 'rgba(255, 246, 224, 0.52)';
        ctx.lineWidth = 0.85;
        ctx.beginPath();
        ctx.moveTo(s.x - 12, s.y);
        ctx.lineTo(s.x + 12, s.y);
        ctx.moveTo(s.x, s.y - 12);
        ctx.lineTo(s.x, s.y + 12);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  private renderWaterReflection(ctx: CanvasRenderingContext2D): void {
    const waterH = this.height - this.horizonY;
    if (this.waterGrad) {
      ctx.fillStyle = this.waterGrad;
      ctx.fillRect(0, this.horizonY, this.width, waterH);
    }

    ctx.strokeStyle = 'rgba(200, 164, 93, 0.24)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, this.horizonY);
    ctx.lineTo(this.width, this.horizonY);
    ctx.stroke();

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    for (const f of this.world.flashes) {
      const t = 1 - f.age / f.maxAge;
      const refY = this.horizonY + (this.horizonY - f.y) * 0.24;
      const grad = ctx.createRadialGradient(f.x, refY, 4, f.x, refY, f.radius * 0.8);
      grad.addColorStop(0, `rgba(244, 213, 141, ${(t * 0.22).toFixed(3)})`);
      grad.addColorStop(1, 'rgba(244, 213, 141, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(f.x - f.radius, this.horizonY, f.radius * 2, waterH);
    }

    for (let i = 0; i < this.world.particles.length; i += 2) {
      const p = this.world.particles[i]!;
      const distAbove = this.horizonY - p.y;
      if (distAbove <= 0) continue;
      const refY = this.horizonY + distAbove * 0.3;
      if (refY >= this.height) continue;
      const shimmer = Math.sin(this.elapsed * 5.6 + i * 0.7) * 7;
      const alpha = Math.max(0, 1 - p.age / p.maxLife) * 0.28;
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x - 6 + shimmer, refY, 12, 1.8);
    }
    ctx.restore();
  }

  private drawTrail(
    ctx: CanvasRenderingContext2D,
    trail: readonly { readonly x: number; readonly y: number }[],
    color: string,
    lineWidth: number,
    alpha: number,
  ): void {
    if (trail.length < 2) return;
    ctx.strokeStyle = color;
    ctx.lineWidth = lineWidth;
    ctx.lineCap = 'round';
    for (let i = 1; i < trail.length; i += 1) {
      const prev = trail[i - 1]!;
      const curr = trail[i]!;
      ctx.globalAlpha = (i / trail.length) * alpha;
      ctx.beginPath();
      ctx.moveTo(prev.x, prev.y);
      ctx.lineTo(curr.x, curr.y);
      ctx.stroke();
    }
  }
}
