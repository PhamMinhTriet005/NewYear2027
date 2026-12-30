export type ShellType = 'chrysanthemum' | 'kamuro' | 'willow' | 'crossette';
export type ShellPalette = 'gold' | 'vermilion' | 'azure' | 'silver';

export interface LaunchRequest {
  readonly startX: number;
  readonly startY: number;
  readonly targetX: number;
  readonly targetY: number;
  readonly shellType: ShellType;
  readonly palette: ShellPalette;
  readonly wish?: string;
}

export interface Point2D {
  readonly x: number;
  readonly y: number;
}

export interface Rocket {
  x: number;
  y: number;
  vx: number;
  vy: number;
  targetY: number;
  age: number;
  maxAge: number;
  shellType: ShellType;
  palette: ShellPalette;
  color: string;
  wish?: string;
  trail: Point2D[];
}

export interface SparkParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  age: number;
  maxLife: number;
  drag: number;
  gravity: number;
  radius: number;
  color: string;
  strobeSpeed: number;
  strobePhase: number;
  canSplit: boolean;
  hasSplit: boolean;
  trail: Point2D[];
}

export interface SkyFlash {
  readonly x: number;
  readonly y: number;
  readonly color: string;
  age: number;
  readonly maxAge: number;
  readonly radius: number;
}

export interface FloatingWish {
  readonly text: string;
  readonly x: number;
  y: number;
  readonly color: string;
  age: number;
  readonly maxAge: number;
}

export interface DetonationEvent {
  readonly x: number;
  readonly y: number;
  readonly normalizedX: number;
  readonly normalizedAltitude: number;
  readonly shellType: ShellType;
}

export const MINERAL_PALETTES: Record<ShellPalette, readonly string[]> = {
  gold: ['#fff5dc', '#f4d58d', '#d4af5a', '#e3a54c'],
  vermilion: ['#fff1de', '#f28c6b', '#d44937', '#e8be6f'],
  azure: ['#f5f9ff', '#b4d5f5', '#7eaad9', '#e4c47d'],
  silver: ['#ffffff', '#e6edf6', '#b7c6db', '#f3d99d'],
};

export const MAX_PARTICLES = 2400;
const TRAIL_LENGTH = 8;

export class PyrotechnicsWorld {
  public readonly rockets: Rocket[] = [];
  public readonly particles: SparkParticle[] = [];
  public readonly flashes: SkyFlash[] = [];
  public readonly wishes: FloatingWish[] = [];
  private rng: () => number;
  private windPhase = 0;

  public constructor(rng: () => number = Math.random) {
    this.rng = rng;
  }

  public launchShell(req: LaunchRequest): void {
    const colors = MINERAL_PALETTES[req.palette];
    const flightDuration = 0.62 + this.rng() * 0.28;
    const gravity = 240;
    const vx = (req.targetX - req.startX) / flightDuration;
    const vy =
      (req.targetY - req.startY - 0.5 * gravity * flightDuration * flightDuration) / flightDuration;

    this.rockets.push({
      x: req.startX,
      y: req.startY,
      vx,
      vy,
      targetY: req.targetY,
      age: 0,
      maxAge: flightDuration,
      shellType: req.shellType,
      palette: req.palette,
      color: colors[0] ?? '#fff5dc',
      wish: req.wish?.trim() ? req.wish.trim().slice(0, 68) : undefined,
      trail: [{ x: req.startX, y: req.startY }],
    });
  }

  public detonateAt(
    x: number,
    y: number,
    shellType: ShellType,
    palette: ShellPalette,
    wish?: string,
  ): void {
    const colors = MINERAL_PALETTES[palette];
    const flashColor = colors[1] ?? '#f4d58d';

    this.flashes.push({
      x,
      y,
      color: flashColor,
      age: 0,
      maxAge: 0.42,
      radius: shellType === 'kamuro' ? 170 : 135,
    });

    if (wish) {
      this.wishes.push({
        text: wish,
        x,
        y,
        color: colors[0] ?? '#fff5dc',
        age: 0,
        maxAge: 4.5,
      });
    }

    const recipe = this.getRecipe(shellType);
    const availableSlots = Math.max(0, MAX_PARTICLES - this.particles.length);
    const count = Math.min(recipe.count, availableSlots);

    for (let i = 0; i < count; i += 1) {
      // Uniformly sample 3D unit sphere and apply weak perspective depth for true spherical volume.
      const z = this.rng() * 2 - 1;
      const phi = this.rng() * Math.PI * 2;
      const ring = Math.sqrt(Math.max(0, 1 - z * z));
      const depthScale = 1 / (1 + (z + 1) * 0.24);
      const speedJitter = recipe.speed * (0.76 + this.rng() * 0.34);

      const vx = Math.cos(phi) * ring * speedJitter * depthScale;
      const vy = Math.sin(phi) * ring * speedJitter * depthScale;
      const color = colors[Math.floor(this.rng() * colors.length)] ?? '#fff5dc';

      this.particles.push({
        x,
        y,
        vx,
        vy,
        age: 0,
        maxLife: recipe.life * (0.78 + this.rng() * 0.44),
        drag: recipe.drag,
        gravity: recipe.gravity,
        radius: recipe.radius * (0.7 + depthScale * 0.55),
        color,
        strobeSpeed: recipe.strobeSpeed > 0 ? recipe.strobeSpeed * (0.7 + this.rng() * 0.6) : 0,
        strobePhase: this.rng() * Math.PI * 2,
        canSplit: shellType === 'crossette',
        hasSplit: false,
        trail: [{ x, y }],
      });
    }

    // Add bright inner pistil core for chrysanthemum shells.
    if (shellType === 'chrysanthemum') {
      const pistilCount = Math.min(44, Math.max(0, MAX_PARTICLES - this.particles.length));
      for (let i = 0; i < pistilCount; i += 1) {
        const angle = (i / Math.max(1, pistilCount)) * Math.PI * 2 + this.rng() * 0.14;
        const speed = 78 + this.rng() * 26;
        this.particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          age: 0,
          maxLife: 1.05 + this.rng() * 0.35,
          drag: 0.26,
          gravity: 96,
          radius: 1.8,
          color: colors[0] ?? '#fff5dc',
          strobeSpeed: 0,
          strobePhase: 0,
          canSplit: false,
          hasSplit: false,
          trail: [{ x, y }],
        });
      }
    }
  }

  public step(rawDt: number, width: number, horizonY: number): DetonationEvent[] {
    // Clamp delta time to survive tab switches without numerical explosion.
    const dt = Math.min(0.05, Math.max(0, rawDt));
    if (dt === 0) {
      return [];
    }

    this.windPhase += dt * 0.6;
    const windX = Math.sin(this.windPhase) * 14;
    const detonations: DetonationEvent[] = [];

    // 1. Update ascending rockets
    for (let i = this.rockets.length - 1; i >= 0; i -= 1) {
      const rocket = this.rockets[i]!;
      rocket.age += dt;
      rocket.vy += 240 * dt;
      rocket.x += rocket.vx * dt;
      rocket.y += rocket.vy * dt;
      rocket.trail.push({ x: rocket.x, y: rocket.y });
      if (rocket.trail.length > 10) {
        rocket.trail.shift();
      }

      if (rocket.age >= rocket.maxAge || rocket.y <= rocket.targetY) {
        this.detonateAt(rocket.x, rocket.y, rocket.shellType, rocket.palette, rocket.wish);
        detonations.push({
          x: rocket.x,
          y: rocket.y,
          normalizedX: width > 0 ? Math.min(1, Math.max(0, rocket.x / width)) : 0.5,
          normalizedAltitude:
            horizonY > 0 ? Math.min(1, Math.max(0, 1 - rocket.y / horizonY)) : 0.65,
          shellType: rocket.shellType,
        });
        this.rockets.splice(i, 1);
      }
    }

    // 2. Update sparks & Crossette 4-way secondary splits
    const secondarySplits: SparkParticle[] = [];
    for (let i = this.particles.length - 1; i >= 0; i -= 1) {
      const p = this.particles[i]!;
      p.age += dt;
      if (p.age >= p.maxLife || p.y > horizonY + 8) {
        this.particles.splice(i, 1);
        continue;
      }

      // Frame-rate independent exponential air drag
      const dragFactor = Math.pow(p.drag, dt);
      p.vx = p.vx * dragFactor + windX * dt * 0.35;
      p.vy = p.vy * dragFactor + p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;

      p.trail.push({ x: p.x, y: p.y });
      if (p.trail.length > TRAIL_LENGTH) {
        p.trail.shift();
      }

      if (p.canSplit && !p.hasSplit && p.age / p.maxLife >= 0.52) {
        p.hasSplit = true;
        const baseAngle = this.rng() * Math.PI * 0.5;
        for (let k = 0; k < 4; k += 1) {
          if (this.particles.length + secondarySplits.length >= MAX_PARTICLES) {
            break;
          }
          const a = baseAngle + k * (Math.PI * 0.5);
          const subSpeed = 68 + this.rng() * 24;
          secondarySplits.push({
            x: p.x,
            y: p.y,
            vx: p.vx * 0.3 + Math.cos(a) * subSpeed,
            vy: p.vy * 0.3 + Math.sin(a) * subSpeed,
            age: 0,
            maxLife: 0.72 + this.rng() * 0.25,
            drag: 0.22,
            gravity: 118,
            radius: 1.5,
            color: p.color,
            strobeSpeed: 18,
            strobePhase: this.rng() * Math.PI * 2,
            canSplit: false,
            hasSplit: true,
            trail: [{ x: p.x, y: p.y }],
          });
        }
      }
    }

    for (const sub of secondarySplits) {
      this.particles.push(sub);
    }

    // 3. Decay flashes
    for (let i = this.flashes.length - 1; i >= 0; i -= 1) {
      const f = this.flashes[i]!;
      f.age += dt;
      if (f.age >= f.maxAge) {
        this.flashes.splice(i, 1);
      }
    }

    // 4. Drift floating wish inscriptions
    for (let i = this.wishes.length - 1; i >= 0; i -= 1) {
      const w = this.wishes[i]!;
      w.age += dt;
      w.y -= 10 * dt;
      if (w.age >= w.maxAge) {
        this.wishes.splice(i, 1);
      }
    }

    return detonations;
  }

  public clear(): void {
    this.rockets.length = 0;
    this.particles.length = 0;
    this.flashes.length = 0;
    this.wishes.length = 0;
  }

  private getRecipe(shellType: ShellType): {
    readonly count: number;
    readonly speed: number;
    readonly life: number;
    readonly drag: number;
    readonly gravity: number;
    readonly radius: number;
    readonly strobeSpeed: number;
  } {
    switch (shellType) {
      case 'kamuro':
        return {
          count: 195,
          speed: 192,
          life: 2.35,
          drag: 0.19,
          gravity: 108,
          radius: 1.9,
          strobeSpeed: 22,
        };
      case 'willow':
        return {
          count: 145,
          speed: 158,
          life: 2.85,
          drag: 0.28,
          gravity: 132,
          radius: 1.75,
          strobeSpeed: 8,
        };
      case 'crossette':
        return {
          count: 42,
          speed: 208,
          life: 1.75,
          drag: 0.34,
          gravity: 92,
          radius: 2.5,
          strobeSpeed: 0,
        };
      case 'chrysanthemum':
      default:
        return {
          count: 150,
          speed: 218,
          life: 1.82,
          drag: 0.22,
          gravity: 96,
          radius: 2.0,
          strobeSpeed: 0,
        };
    }
  }
}
