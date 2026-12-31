import type { MeridianWaveEntry } from '../core/meridians.ts';
import { WORLD_LAND_RINGS } from '../data/world-land.ts';

const DEG2RAD = Math.PI / 180;

export interface ProjectedPoint {
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly visible: boolean;
}

/**
 * Pure 3D orthographic spherical projection centered on (centerLonDeg, centerLatDeg).
 * Positive z faces the observer; z <= 0 lies on the far hemisphere.
 */
export function projectSphericalPoint(
  lonDeg: number,
  latDeg: number,
  centerLonDeg: number,
  centerLatDeg: number,
  radius: number,
  cx: number,
  cy: number,
): ProjectedPoint {
  const phi = latDeg * DEG2RAD;
  const phi0 = centerLatDeg * DEG2RAD;
  const dLambda = (lonDeg - centerLonDeg) * DEG2RAD;

  const cosPhi = Math.cos(phi);
  const sinPhi = Math.sin(phi);
  const cosPhi0 = Math.cos(phi0);
  const sinPhi0 = Math.sin(phi0);
  const cosD = Math.cos(dLambda);
  const sinD = Math.sin(dLambda);

  const z = sinPhi0 * sinPhi + cosPhi0 * cosPhi * cosD;
  const x = cx + radius * cosPhi * sinD;
  const y = cy - radius * (cosPhi0 * sinPhi - sinPhi0 * cosPhi * cosD);

  return { x, y, z, visible: z > 0 };
}

export interface ObservatoryGlobeOptions {
  readonly onSelectZone?: (zoneId: string) => void;
}

interface HitBeacon {
  readonly zoneId: string;
  readonly x: number;
  readonly y: number;
  readonly r: number;
}

/**
 * Interactive Draggable 3D Orthographic Brass-and-Obsidian Observatory Globe.
 * Renders real Natural Earth 110m coastlines, curved latitude/longitude graticules,
 * golden atmospheric Fresnel halo, 3D sweeping 00:00 midnight meridian arc,
 * great-circle city linkages, and clickable 38-UTC city beacons.
 */
export class ObservatoryGlobe {
  private readonly canvas: HTMLCanvasElement;
  private readonly ctx: CanvasRenderingContext2D;
  private readonly options: ObservatoryGlobeOptions;
  private readonly resizeObserver: ResizeObserver | null;

  private width = 680;
  private height = 560;
  private radius = 225;
  private cx = 340;
  private cy = 280;

  private centerLon = 10;
  private centerLat = 18;
  private targetLon = 10;
  private targetLat = 18;
  private velLon = 0;
  private velLat = 0;
  private autoFollow = true;

  private isDragging = false;
  private dragMoved = false;
  private lastPointerX = 0;
  private lastPointerY = 0;

  private entries: readonly MeridianWaveEntry[] = [];
  private midnightLon = 0;
  private selectedZoneId: string | null = 'utc+0000';
  private hitBeacons: HitBeacon[] = [];
  private rafId: number | null = null;
  private elapsed = 0;
  private lastTs = 0;
  private paused = false;

  public constructor(canvas: HTMLCanvasElement, options: ObservatoryGlobeOptions = {}) {
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('2D context unavailable for ObservatoryGlobe');
    }
    this.canvas = canvas;
    this.ctx = ctx;
    this.options = options;

    this.resize();
    this.resizeObserver =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => this.resize()) : null;
    this.resizeObserver?.observe(this.canvas);

    this.bindPointerEvents();
    document.addEventListener('visibilitychange', this.handleVisibility);
    this.startLoop();
  }

  public setState(
    entries: readonly MeridianWaveEntry[],
    midnightLon: number,
    selectedZoneId: string | null,
    slewToTarget = false,
  ): void {
    this.entries = entries;
    this.midnightLon = midnightLon;
    this.selectedZoneId = selectedZoneId;

    if (slewToTarget) {
      const target = entries.find((e) => e.zone.id === selectedZoneId)?.zone;
      if (target) {
        this.targetLon = target.lon;
        this.targetLat = Math.max(-36, Math.min(44, target.lat * 0.55 + 10));
        this.autoFollow = true;
      }
    }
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
    if (!this.paused) {
      this.lastTs = performance.now();
    }
  };

  private bindPointerEvents(): void {
    this.canvas.addEventListener('pointerdown', (e) => {
      this.isDragging = true;
      this.dragMoved = false;
      this.autoFollow = false;
      this.velLon = 0;
      this.velLat = 0;
      this.lastPointerX = e.clientX;
      this.lastPointerY = e.clientY;
      this.canvas.setPointerCapture(e.pointerId);
      this.canvas.style.cursor = 'grabbing';
    });

    this.canvas.addEventListener('pointermove', (e) => {
      if (!this.isDragging) return;
      const dx = e.clientX - this.lastPointerX;
      const dy = e.clientY - this.lastPointerY;
      if (Math.abs(dx) + Math.abs(dy) > 3) {
        this.dragMoved = true;
      }
      this.lastPointerX = e.clientX;
      this.lastPointerY = e.clientY;

      const scale = 140 / Math.max(120, this.radius);
      this.centerLon = this.wrapLon(this.centerLon - dx * scale);
      this.centerLat = Math.max(-68, Math.min(68, this.centerLat + dy * scale * 0.8));
      this.velLon = -dx * scale * 0.55;
      this.velLat = dy * scale * 0.4;
    });

    const release = (e: PointerEvent): void => {
      if (!this.isDragging) return;
      this.isDragging = false;
      this.canvas.style.cursor = 'grab';
      if (!this.dragMoved) {
        const rect = this.canvas.getBoundingClientRect();
        const px = e.clientX - rect.left;
        const py = e.clientY - rect.top;
        this.tryPickBeacon(px, py);
      }
    };

    this.canvas.addEventListener('pointerup', release);
    this.canvas.addEventListener('pointercancel', release);
  }

  private tryPickBeacon(px: number, py: number): void {
    let best: HitBeacon | null = null;
    let bestDist = 20;
    for (const b of this.hitBeacons) {
      const d = Math.hypot(px - b.x, py - b.y);
      if (d < bestDist) {
        bestDist = d;
        best = b;
      }
    }
    if (best) {
      this.options.onSelectZone?.(best.zoneId);
    }
  }

  private wrapLon(lon: number): number {
    let v = lon;
    while (v > 180) v -= 360;
    while (v < -180) v += 360;
    return v;
  }

  private resize(): void {
    const rect = this.canvas.getBoundingClientRect();
    const cssW = Math.max(300, Math.round(rect.width || 640));
    const cssH = Math.max(320, Math.round(rect.height || 520));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    this.width = cssW;
    this.height = cssH;
    this.cx = cssW * 0.5;
    this.cy = cssH * 0.5;
    this.radius = Math.min(cssW, cssH) * 0.41;

    this.canvas.width = Math.round(cssW * dpr);
    this.canvas.height = Math.round(cssH * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  private startLoop(): void {
    this.lastTs = performance.now();
    const frame = (now: number): void => {
      const dt = Math.min(0.05, Math.max(0, (now - this.lastTs) / 1000));
      this.lastTs = now;
      if (!this.paused) {
        this.elapsed += dt;
        this.updateCamera(dt);
        this.render();
      }
      this.rafId = requestAnimationFrame(frame);
    };
    this.rafId = requestAnimationFrame(frame);
  }

  private updateCamera(dt: number): void {
    if (this.isDragging) return;
    if (this.autoFollow) {
      let dLon = this.targetLon - this.centerLon;
      while (dLon > 180) dLon -= 360;
      while (dLon < -180) dLon += 360;
      const ease = 1 - Math.exp(-5.5 * dt);
      this.centerLon = this.wrapLon(this.centerLon + dLon * ease);
      this.centerLat += (this.targetLat - this.centerLat) * ease;
    } else {
      const damp = Math.exp(-3.4 * dt);
      this.velLon *= damp;
      this.velLat *= damp;
      this.centerLon = this.wrapLon(this.centerLon + this.velLon * dt * 24 + dt * 2.2);
      this.centerLat = Math.max(-68, Math.min(68, this.centerLat + this.velLat * dt * 20));
    }
  }

  private render(): void {
    const ctx = this.ctx;
    const { cx, cy, radius } = this;
    ctx.clearRect(0, 0, this.width, this.height);

    // 1. Subtle exterior brass astrolabe degree ring
    this.drawOuterBezel(ctx, cx, cy, radius);

    // 2. Soft golden-azure atmospheric Fresnel glow behind the sphere
    const halo = ctx.createRadialGradient(cx, cy, radius * 0.86, cx, cy, radius * 1.24);
    halo.addColorStop(0, 'rgba(200, 164, 93, 0.24)');
    halo.addColorStop(0.55, 'rgba(110, 152, 206, 0.08)');
    halo.addColorStop(1, 'rgba(7, 11, 20, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(cx, cy, radius * 1.24, 0, Math.PI * 2);
    ctx.fill();

    // 3. Clipped spherical ocean surface
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.clip();

    const oceanGrad = ctx.createRadialGradient(
      cx - radius * 0.32,
      cy - radius * 0.28,
      radius * 0.12,
      cx,
      cy,
      radius * 1.05,
    );
    oceanGrad.addColorStop(0, '#13223e');
    oceanGrad.addColorStop(0.62, '#0a1326');
    oceanGrad.addColorStop(1, '#040812');
    ctx.fillStyle = oceanGrad;
    ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);

    // 4. Curved 3D Latitude & Longitude Graticules
    this.drawGraticules(ctx);

    // 5. Real Natural Earth 110m Continental Polygons
    this.drawContinents(ctx);

    // 6. Glowing 00:00 Midnight Meridian Great-Circle Beam
    this.drawMidnightMeridian(ctx);

    // 7. Great-circle golden chain connecting arrived world cities
    this.drawArrivalArcs(ctx);

    // 8. Inner atmospheric rim shadow & subtle limb illumination
    const rimGrad = ctx.createRadialGradient(cx, cy, radius * 0.72, cx, cy, radius);
    rimGrad.addColorStop(0, 'rgba(7, 11, 20, 0)');
    rimGrad.addColorStop(0.84, 'rgba(7, 11, 20, 0.22)');
    rimGrad.addColorStop(1, 'rgba(228, 196, 125, 0.32)');
    ctx.fillStyle = rimGrad;
    ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);
    ctx.restore();

    // 9. Crisp brass horizon rim
    ctx.strokeStyle = 'rgba(200, 164, 93, 0.62)';
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.stroke();

    // 10. Front-hemisphere interactive 38-UTC city beacons & labels
    this.drawBeacons(ctx);
  }

  private drawOuterBezel(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    radius: number,
  ): void {
    const outerR = radius + 16;
    ctx.save();
    ctx.strokeStyle = 'rgba(200, 164, 93, 0.24)';
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.arc(cx, cy, outerR, 0, Math.PI * 2);
    ctx.stroke();

    for (let deg = 0; deg < 360; deg += 5) {
      const a = deg * DEG2RAD;
      const major = deg % 30 === 0;
      const r0 = outerR - (major ? 7 : 3.5);
      const r1 = outerR + (major ? 3 : 0);
      ctx.strokeStyle = major ? 'rgba(228, 196, 125, 0.56)' : 'rgba(200, 164, 93, 0.22)';
      ctx.lineWidth = major ? 1.1 : 0.7;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0);
      ctx.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
      ctx.stroke();
    }
    ctx.restore();
  }

  private drawGraticules(ctx: CanvasRenderingContext2D): void {
    const { cx, cy, radius } = this;
    ctx.save();

    // Parallels of latitude
    for (let lat = -60; lat <= 60; lat += 30) {
      ctx.strokeStyle = lat === 0 ? 'rgba(200, 164, 93, 0.34)' : 'rgba(200, 164, 93, 0.11)';
      ctx.lineWidth = lat === 0 ? 1.0 : 0.65;
      ctx.beginPath();
      let started = false;
      for (let lon = -180; lon <= 180; lon += 4) {
        const pt = projectSphericalPoint(lon, lat, this.centerLon, this.centerLat, radius, cx, cy);
        if (pt.visible) {
          if (!started) {
            ctx.moveTo(pt.x, pt.y);
            started = true;
          } else {
            ctx.lineTo(pt.x, pt.y);
          }
        } else {
          started = false;
        }
      }
      ctx.stroke();
    }

    // Meridians of longitude (every 15 degrees = 1 hour)
    for (let lon = -165; lon <= 180; lon += 15) {
      const isPrime = lon === 0;
      ctx.strokeStyle = isPrime ? 'rgba(200, 164, 93, 0.38)' : 'rgba(200, 164, 93, 0.1)';
      ctx.lineWidth = isPrime ? 1.05 : 0.6;
      ctx.beginPath();
      let started = false;
      for (let lat = -85; lat <= 85; lat += 4) {
        const pt = projectSphericalPoint(lon, lat, this.centerLon, this.centerLat, radius, cx, cy);
        if (pt.visible) {
          if (!started) {
            ctx.moveTo(pt.x, pt.y);
            started = true;
          } else {
            ctx.lineTo(pt.x, pt.y);
          }
        } else {
          started = false;
        }
      }
      ctx.stroke();
    }

    ctx.restore();
  }

  private drawContinents(ctx: CanvasRenderingContext2D): void {
    const { cx, cy, radius } = this;
    ctx.save();
    ctx.fillStyle = '#172844';
    ctx.strokeStyle = 'rgba(214, 180, 108, 0.52)';
    ctx.lineWidth = 0.85;
    ctx.lineJoin = 'round';

    for (const ring of WORLD_LAND_RINGS) {
      let anyVisible = false;
      const projected: ProjectedPoint[] = [];
      for (let i = 0; i < ring.length; i += 2) {
        const lon = ring[i]!;
        const lat = ring[i + 1]!;
        const pt = projectSphericalPoint(lon, lat, this.centerLon, this.centerLat, radius, cx, cy);
        projected.push(pt);
        if (pt.visible) anyVisible = true;
      }
      if (!anyVisible) continue;

      ctx.beginPath();
      let drawing = false;
      for (const pt of projected) {
        if (pt.z >= -0.08) {
          // Project near-limb vertices slightly onto the sphere boundary for smooth horizon wrap
          let px = pt.x;
          let py = pt.y;
          if (pt.z < 0) {
            const dx = px - cx;
            const dy = py - cy;
            const len = Math.hypot(dx, dy) || 1;
            px = cx + (dx / len) * radius;
            py = cy + (dy / len) * radius;
          }
          if (!drawing) {
            ctx.moveTo(px, py);
            drawing = true;
          } else {
            ctx.lineTo(px, py);
          }
        } else {
          drawing = false;
        }
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }

  private drawMidnightMeridian(ctx: CanvasRenderingContext2D): void {
    const { cx, cy, radius } = this;
    ctx.save();

    // Soft glowing vermilion-gold sweep along the live 00:00 longitude arc
    for (const [width, color] of [
      [14, 'rgba(212, 73, 55, 0.16)'],
      [5, 'rgba(228, 196, 125, 0.35)'],
      [1.7, 'rgba(255, 245, 220, 0.92)'],
    ] as const) {
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.lineCap = 'round';
      ctx.beginPath();
      let started = false;
      for (let lat = -86; lat <= 86; lat += 2.5) {
        const pt = projectSphericalPoint(
          this.midnightLon,
          lat,
          this.centerLon,
          this.centerLat,
          radius,
          cx,
          cy,
        );
        if (pt.visible) {
          if (!started) {
            ctx.moveTo(pt.x, pt.y);
            started = true;
          } else {
            ctx.lineTo(pt.x, pt.y);
          }
        } else {
          started = false;
        }
      }
      ctx.stroke();
    }
    ctx.restore();
  }

  private drawArrivalArcs(ctx: CanvasRenderingContext2D): void {
    const { cx, cy, radius } = this;
    const arrivedFeatured = this.entries.filter(
      (e) => e.zone.featured && (e.status === 'in-2027' || e.status === 'crossing'),
    );
    if (arrivedFeatured.length < 2) return;

    ctx.save();
    ctx.strokeStyle = 'rgba(228, 196, 125, 0.34)';
    ctx.lineWidth = 1.05;

    for (let i = 1; i < arrivedFeatured.length; i += 1) {
      const a = arrivedFeatured[i - 1]!.zone;
      const b = arrivedFeatured[i]!.zone;
      ctx.beginPath();
      let started = false;
      const steps = 18;
      for (let s = 0; s <= steps; s += 1) {
        const t = s / steps;
        let dLon = b.lon - a.lon;
        if (dLon > 180) dLon -= 360;
        if (dLon < -180) dLon += 360;
        const lon = a.lon + dLon * t;
        const lat = a.lat + (b.lat - a.lat) * t;
        const lift = 1 + Math.sin(t * Math.PI) * 0.04;
        const pt = projectSphericalPoint(
          lon,
          lat,
          this.centerLon,
          this.centerLat,
          radius * lift,
          cx,
          cy,
        );
        if (pt.visible) {
          if (!started) {
            ctx.moveTo(pt.x, pt.y);
            started = true;
          } else {
            ctx.lineTo(pt.x, pt.y);
          }
        } else {
          started = false;
        }
      }
      ctx.stroke();
    }
    ctx.restore();
  }

  private drawBeacons(ctx: CanvasRenderingContext2D): void {
    const { cx, cy, radius } = this;
    const nextHits: HitBeacon[] = [];
    ctx.save();
    ctx.font = '500 9.5px "IBM Plex Mono", monospace';
    ctx.textAlign = 'center';

    for (const { zone, status } of this.entries) {
      const pt = projectSphericalPoint(
        zone.lon,
        zone.lat,
        this.centerLon,
        this.centerLat,
        radius,
        cx,
        cy,
      );
      if (pt.z <= 0.06) continue;

      const isSelected = zone.id === this.selectedZoneId;
      const isCrossing = status === 'crossing';
      const isArrived = status === 'in-2027';
      const r = isSelected ? 5.8 : zone.featured ? 4.0 : 2.6;
      nextHits.push({ zoneId: zone.id, x: pt.x, y: pt.y, r: Math.max(12, r * 2.5) });

      if (isSelected || isCrossing) {
        const pulse = (this.elapsed * 0.85) % 1;
        ctx.strokeStyle = isCrossing
          ? `rgba(212, 73, 55, ${(1 - pulse).toFixed(2)})`
          : `rgba(228, 196, 125, ${(1 - pulse).toFixed(2)})`;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, r + pulse * 14, 0, Math.PI * 2);
        ctx.stroke();
      }

      ctx.fillStyle = isCrossing ? '#d44937' : isArrived ? '#f0d084' : '#6c7c96';
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, r, 0, Math.PI * 2);
      ctx.fill();

      if (isSelected) {
        ctx.strokeStyle = '#fff5dc';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }

      if ((zone.featured || isSelected) && pt.z > 0.25) {
        const shortName = zone.city.split('&')[0]?.trim() ?? zone.city;
        ctx.fillStyle = isSelected
          ? '#fff5dc'
          : isArrived || isCrossing
            ? 'rgba(242, 236, 225, 0.92)'
            : 'rgba(197, 206, 219, 0.56)';
        ctx.fillText(shortName, pt.x, pt.y - r - 6);
      }
    }

    ctx.restore();
    this.hitBeacons = nextHits;
  }
}
