interface AcousticWave {
  readonly x: number;
  readonly y: number;
  readonly lobes: number;
  readonly color: string;
  readonly maxRadius: number;
  age: number;
  readonly maxAge: number;
}

interface DustMote {
  x: number;
  y: number;
  vy: number;
  vx: number;
  r: number;
  phase: number;
}

/**
 * Live golden Cymatic / acoustic interference wave backdrop for Act V's Belfry.
 * Emits sacred standing-wave brass ripples whenever the Great Bell or A-K chimes sound.
 */
export class CymaticsBackdrop {
  private readonly canvas: HTMLCanvasElement;
  private readonly ctx: CanvasRenderingContext2D;
  private readonly resizeObserver: ResizeObserver | null;
  private readonly waves: AcousticWave[] = [];
  private motes: DustMote[] = [];
  private width = 1200;
  private height = 700;
  private elapsed = 0;
  private lastTs = 0;
  private rafId: number | null = null;
  private paused = false;

  public constructor(canvas: HTMLCanvasElement) {
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('2D context unavailable for CymaticsBackdrop');
    }
    this.canvas = canvas;
    this.ctx = ctx;

    this.resize();
    this.resizeObserver =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => this.resize()) : null;
    this.resizeObserver?.observe(this.canvas);

    document.addEventListener('visibilitychange', this.handleVisibility);
    this.startLoop();
  }

  public pulseBell(): void {
    const cx = this.width * 0.5;
    const cy = this.height * 0.34;
    this.waves.push(
      {
        x: cx,
        y: cy,
        lobes: 6,
        color: '#e4c47d',
        maxRadius: Math.max(this.width, this.height) * 0.62,
        age: 0,
        maxAge: 2.9,
      },
      {
        x: cx,
        y: cy,
        lobes: 12,
        color: '#d44937',
        maxRadius: Math.max(this.width, this.height) * 0.48,
        age: -0.16,
        maxAge: 2.4,
      },
    );
  }

  public pulseChime(normalizedX: number, noteIndex: number): void {
    const x = this.width * (0.14 + normalizedX * 0.72);
    const y = this.height * (0.45 + ((noteIndex % 3) - 1) * 0.12);
    this.waves.push({
      x,
      y,
      lobes: 4 + (noteIndex % 5) * 2,
      color: noteIndex % 2 === 0 ? '#f4dca2' : '#8eb4d9',
      maxRadius: Math.min(this.width, this.height) * 0.38,
      age: 0,
      maxAge: 1.75,
    });
  }

  public destroy(): void {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    this.resizeObserver?.disconnect();
    document.removeEventListener('visibilitychange', this.handleVisibility);
  }

  private readonly handleVisibility = (): void => {
    this.paused = document.hidden;
    if (!this.paused) this.lastTs = performance.now();
  };

  private resize(): void {
    const rect = this.canvas.getBoundingClientRect();
    const cssW = Math.max(320, Math.round(rect.width || 1000));
    const cssH = Math.max(420, Math.round(rect.height || 680));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    this.width = cssW;
    this.height = cssH;
    this.canvas.width = Math.round(cssW * dpr);
    this.canvas.height = Math.round(cssH * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    this.motes = Array.from({ length: 36 }, (_, i) => ({
      x: ((i * 197.3) % 1) * cssW,
      y: ((i * 311.7) % 1) * cssH,
      vy: -(4 + (i % 5) * 1.8),
      vx: ((i % 3) - 1) * 2.2,
      r: 0.7 + (i % 3) * 0.45,
      phase: i * 0.9,
    }));
  }

  private startLoop(): void {
    this.lastTs = performance.now();
    const frame = (now: number): void => {
      const dt = Math.min(0.05, Math.max(0, (now - this.lastTs) / 1000));
      this.lastTs = now;
      if (!this.paused) {
        this.elapsed += dt;
        this.render(dt);
      }
      this.rafId = requestAnimationFrame(frame);
    };
    this.rafId = requestAnimationFrame(frame);
  }

  private render(dt: number): void {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.width, this.height);

    // Floating candlelit brass dust motes
    ctx.save();
    for (const m of this.motes) {
      m.y += m.vy * dt;
      m.x += Math.sin(this.elapsed * 0.6 + m.phase) * 4 * dt;
      if (m.y < -10) m.y = this.height + 10;
      if (m.x < -10) m.x = this.width + 10;
      if (m.x > this.width + 10) m.x = -10;
      const alpha = 0.14 + 0.18 * Math.sin(this.elapsed * 1.3 + m.phase);
      ctx.fillStyle = `rgba(228, 196, 125, ${alpha.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Expanding harmonic standing-wave interference curves
    ctx.globalCompositeOperation = 'lighter';
    for (let i = this.waves.length - 1; i >= 0; i -= 1) {
      const w = this.waves[i]!;
      w.age += dt;
      if (w.age >= w.maxAge) {
        this.waves.splice(i, 1);
        continue;
      }
      if (w.age < 0) continue;

      const t = w.age / w.maxAge;
      const eased = 1 - Math.pow(1 - t, 3);
      const baseR = 26 + eased * w.maxRadius;
      const alpha = Math.pow(1 - t, 1.45) * 0.52;
      const modAmp = (1 - t) * 10;

      ctx.strokeStyle = w.color;
      ctx.globalAlpha = alpha;
      ctx.lineWidth = 1.35 * (1 - t * 0.5);
      ctx.beginPath();
      const steps = 96;
      for (let s = 0; s <= steps; s += 1) {
        const theta = (s / steps) * Math.PI * 2;
        const r = baseR + Math.sin(theta * w.lobes + this.elapsed * 1.5) * modAmp;
        const px = w.x + Math.cos(theta) * r;
        const py = w.y + Math.sin(theta) * r;
        if (s === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.stroke();
    }
    ctx.restore();
  }
}
