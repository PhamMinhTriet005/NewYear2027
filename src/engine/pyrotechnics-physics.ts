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
  tailColor: string;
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

export interface SmokeCloud {
  x: number;
  y: number;
  readonly vx: number;
  readonly vy: number;
  radius: number;
  readonly color: string;
  age: number;
  readonly maxAge: number;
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
  gold: ['#fff6e0', '#f4d58d', '#d4af5a', '#df8c4e'],
  vermilion: ['#fff1de', '#f59c78', '#d44937', '#e8be6f'],
  azure: ['#f5faff', '#b4d8f8', '#74a5d8', '#e4c47d'],
  silver: ['#ffffff', '#e6edf6', '#b7c6db', '#f3d99d'],
};

export const MAX_PARTICLES = 2600;
const TRAIL_LENGTH = 9;

export class PyrotechnicsWorld {
  public readonly rockets: Rocket[] = [];
  public readonly particles: SparkParticle[] = [];
  public readonly flashes: SkyFlash[] = [];
  public readonly smoke: SmokeCloud[] = [];
  public readonly wishes: FloatingWish[] = [];
  private rng: () => number;
  private windPhase = 0;

  public constructor(rng: () => number = Math.random) {
    this.rng = rng;
  }

  public launchShell(req: LaunchRequest): void {
    const colors = MINERAL_PALETTES[req.palette];
    const flightDuration = 0.6 + this.rng() * 0.28;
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
      color: colors[0] ?? '#fff6e0',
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
      maxAge: 0.48,
      radius: shellType === 'kamuro' ? 210 : 160,
    });

    // Spawn 2 soft luminous pyrotechnic smoke clouds drifting downwind
    if (this.smoke.length < 18) {
      for (let s = 0; s < 2; s += 1) {
        this.smoke.push({
          x: x + (this.rng() - 0.5) * 32,
          y: y + (this.rng() - 0.5) * 24,
          vx: 8 + this.rng() * 10,
          vy: -4 - this.rng() * 6,
          radius: 42 + this.rng() * 28,
          color: flashColor,
          age: 0,
          maxAge: 3.4 + this.rng() * 1.4,
        });
      }
    }

    if (wish) {
      this.wishes.push({
        text: wish,
        x,
        y,
        color: colors[0] ?? '#fff6e0',
        age: 0,
        maxAge: 4.8,
      });
    }

    const recipe = this.getRecipe(shellType);
    const availableSlots = Math.max(0, MAX_PARTICLES - this.particles.length);
    const count = Math.min(recipe.count, availableSlots);

    for (let i = 0; i < count; i += 1) {
      const z = this.rng() * 2 - 1;
      const phi = this.rng() * Math.PI * 2;
      const ring = Math.sqrt(Math.max(0, 1 - z * z));
      const depthScale = 1 / (1 + (z + 1) * 0.24);
      const speedJitter = recipe.speed * (0.78 + this.rng() * 0.34);

      const vx = Math.cos(phi) * ring * speedJitter * depthScale;
      const vy = Math.sin(phi) * ring * speedJitter * depthScale;
      const color = colors[Math.floor(this.rng() * (colors.length - 1))] ?? '#fff6e0';
      const tailColor = colors[colors.length - 1] ?? color;

      this.particles.push({
        x,
        y,
        vx,
        vy,
        age: 0,
        maxLife: recipe.life * (0.8 + this.rng() * 0.42),
        drag: recipe.drag,
        gravity: recipe.gravity,
        radius: recipe.radius * (0.72 + depthScale * 0.56),
        color,
        tailColor,
        strobeSpeed: recipe.strobeSpeed > 0 ? recipe.strobeSpeed * (0.7 + this.rng() * 0.6) : 0,
        strobePhase: this.rng() * Math.PI * 2,
        canSplit: shellType === 'crossette',
        hasSplit: false,
        trail: [{ x, y }],
      });
    }

    // Contrasting incandescent pistil core + equatorial ring accent for chrysanthemum shells
    if (shellType === 'chrysanthemum') {
      const pistilCount = Math.min(54, Math.max(0, MAX_PARTICLES - this.particles.length));
      for (let i = 0; i < pistilCount; i += 1) {
        const angle = (i / Math.max(1, pistilCount)) * Math.PI * 2 + this.rng() * 0.12;
        const speed = 82 + this.rng() * 28;
        this.particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          age: 0,
          maxLife: 1.12 + this.rng() * 0.34,
          drag: 0.25,
          gravity: 96,
          radius: 1.9,
          color: colors[0] ?? '#fff6e0',
          tailColor: colors[2] ?? '#d4af5a',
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
    const dt = Math.min(0.05, Math.max(0, rawDt));
    if (dt === 0) {
      return [];
    }

    this.windPhase += dt * 0.55;
    const windX = Math.sin(this.windPhase) * 15;
    const detonations: DetonationEvent[] = [];

    for (let i = this.rockets.length - 1; i >= 0; i -= 1) {
      const rocket = this.rockets[i]!;
      rocket.age += dt;
      rocket.vy += 240 * dt;
      rocket.x += rocket.vx * dt;
      rocket.y += rocket.vy * dt;
      rocket.trail.push({ x: rocket.x, y: rocket.y });
      if (rocket.trail.length > 11) {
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

    const secondarySplits: SparkParticle[] = [];
    for (let i = this.particles.length - 1; i >= 0; i -= 1) {
      const p = this.particles[i]!;
      p.age += dt;
      if (p.age >= p.maxLife || p.y > horizonY + 8) {
        this.particles.splice(i, 1);
        continue;
      }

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
          const subSpeed = 72 + this.rng() * 24;
          secondarySplits.push({
            x: p.x,
            y: p.y,
            vx: p.vx * 0.3 + Math.cos(a) * subSpeed,
            vy: p.vy * 0.3 + Math.sin(a) * subSpeed,
            age: 0,
            maxLife: 0.78 + this.rng() * 0.28,
            drag: 0.22,
            gravity: 118,
            radius: 1.55,
            color: p.tailColor,
            tailColor: p.color,
            strobeSpeed: 20,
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

    for (let i = this.flashes.length - 1; i >= 0; i -= 1) {
      const f = this.flashes[i]!;
      f.age += dt;
      if (f.age >= f.maxAge) {
        this.flashes.splice(i, 1);
      }
    }

    for (let i = this.smoke.length - 1; i >= 0; i -= 1) {
      const s = this.smoke[i]!;
      s.age += dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.radius += 12 * dt;
      if (s.age >= s.maxAge) {
        this.smoke.splice(i, 1);
      }
    }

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
    this.smoke.length = 0;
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
          count: 215,
          speed: 204,
          life: 2.55,
          drag: 0.19,
          gravity: 110,
          radius: 1.95,
          strobeSpeed: 24,
        };
      case 'willow':
        return {
          count: 165,
          speed: 168,
          life: 3.0,
          drag: 0.27,
          gravity: 136,
          radius: 1.8,
          strobeSpeed: 9,
        };
      case 'crossette':
        return {
          count: 42,
          speed: 216,
          life: 1.78,
          drag: 0.34,
          gravity: 92,
          radius: 2.6,
          strobeSpeed: 0,
        };
      case 'chrysanthemum':
      default:
        return {
          count: 165,
          speed: 228,
          life: 1.92,
          drag: 0.22,
          gravity: 96,
          radius: 2.05,
          strobeSpeed: 0,
        };
    }
  }
}
