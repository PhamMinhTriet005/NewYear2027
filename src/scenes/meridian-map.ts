import type { MeridianWaveEntry } from '../core/meridians.ts';

const MAP_W = 1000;
const MAP_H = 460;

export function projectLonLat(
  lon: number,
  lat: number,
): { readonly x: number; readonly y: number } {
  const x = ((lon + 180) / 360) * MAP_W;
  const y = ((90 - lat) / 180) * MAP_H;
  return { x: Number(x.toFixed(1)), y: Number(y.toFixed(1)) };
}

/**
 * Clean, curated cartographic silhouettes for an observatory equirectangular world chart
 * (zero bloated GeoJSON payload, unmistakable continental recognition).
 */
const CONTINENT_PATHS = [
  // North & Central America
  'M 42 74 L 96 58 L 154 58 L 210 74 L 258 92 L 298 112 L 278 136 L 260 156 L 244 176 L 222 184 L 222 204 L 248 222 L 268 234 L 260 242 L 234 226 L 208 205 L 184 186 L 160 152 L 138 116 L 94 98 L 48 92 Z',
  // Greenland
  'M 342 28 L 408 24 L 424 54 L 392 84 L 358 76 Z',
  // South America
  'M 272 240 L 314 236 L 356 262 L 386 286 L 376 322 L 348 360 L 320 402 L 302 410 L 294 374 L 284 328 L 268 278 Z',
  // Europe
  'M 468 128 L 482 104 L 502 88 L 534 72 L 574 66 L 598 78 L 584 114 L 562 126 L 542 134 L 516 142 L 494 140 L 474 144 Z',
  // UK & Ireland
  'M 476 106 L 486 98 L 492 114 L 482 120 Z',
  // Africa
  'M 462 162 L 506 154 L 552 164 L 592 184 L 616 218 L 604 260 L 586 306 L 556 346 L 534 342 L 518 294 L 508 256 L 482 238 L 456 214 L 454 186 Z',
  // Madagascar
  'M 622 284 L 632 280 L 630 310 L 618 308 Z',
  // Asia & Middle East
  'M 574 78 L 636 62 L 722 58 L 814 68 L 916 74 L 948 92 L 908 118 L 872 136 L 856 174 L 832 200 L 800 212 L 784 236 L 760 226 L 746 196 L 720 202 L 702 224 L 686 204 L 664 176 L 634 186 L 604 182 L 590 156 L 570 132 Z',
  // Japan
  'M 880 134 L 896 142 L 888 164 L 874 160 Z',
  // Maritime Southeast Asia
  'M 786 244 L 826 248 L 852 256 L 844 266 L 796 260 Z',
  // Australia
  'M 812 292 L 868 282 L 914 302 L 920 340 L 890 364 L 846 356 L 810 340 Z',
  // New Zealand
  'M 968 358 L 982 350 L 976 382 L 962 384 Z',
  // Antarctica Shelf Hairline
  'M 40 444 L 960 444 L 960 454 L 40 454 Z',
];

/**
 * Renders the 38-Meridian Global Midnight Wave Map SVG.
 */
export function renderMeridianMapSvg(
  entries: readonly MeridianWaveEntry[],
  midnightLongitudeDeg: number,
  selectedZoneId: string | null,
): string {
  const graticule: string[] = [];
  for (let lon = -165; lon <= 180; lon += 15) {
    const { x } = projectLonLat(lon, 0);
    const isPrime = lon === 0;
    graticule.push(
      `<line x1="${x}" y1="0" x2="${x}" y2="${MAP_H}" stroke="${isPrime ? 'rgba(200,164,93,0.42)' : 'rgba(200,164,93,0.1)'}" stroke-width="${isPrime ? '1' : '0.6'}" stroke-dasharray="${isPrime ? '' : '2 4'}" />`,
    );
  }
  for (let lat = -60; lat <= 60; lat += 30) {
    const { y } = projectLonLat(0, lat);
    const isEq = lat === 0;
    graticule.push(
      `<line x1="0" y1="${y}" x2="${MAP_W}" y2="${y}" stroke="${isEq ? 'rgba(200,164,93,0.34)' : 'rgba(200,164,93,0.1)'}" stroke-width="${isEq ? '0.9' : '0.6'}" />`,
    );
  }

  const sweepX = projectLonLat(midnightLongitudeDeg, 0).x;

  // Approximate International Date Line zig-zagging eastward around UTC+14 Kiribati.
  const dateLine =
    'M 998 0 L 998 92 L 972 118 L 998 148 L 998 205 L 44 218 L 44 252 L 998 268 L 998 460';

  const shortCityLabel = (id: string, fallback: string): string => {
    const custom: Record<string, string> = {
      'utc-0500': 'NYC',
      'utc-0800': 'LA',
      'utc-0600': 'Mexico',
      'utc-1200': 'Baker',
      'utc+1300': 'Auckland',
      'utc+0100': 'Paris',
      'utc+0000': 'London',
    };
    return custom[id] ?? fallback.split(' ')[0] ?? fallback;
  };

  const beacons = entries
    .map(({ zone, status }) => {
      const { x, y } = projectLonLat(zone.lon, zone.lat);
      const isSelected = zone.id === selectedZoneId;
      const isCrossing = status === 'crossing';
      const isArrived = status === 'in-2027';
      const radius = isSelected ? 5.6 : zone.featured ? 4.1 : 2.9;
      const fill = isCrossing ? '#d44937' : isArrived ? '#e4c47d' : '#53627a';
      const stroke = isSelected ? '#fff5dc' : isArrived ? '#070b14' : 'rgba(242,236,225,0.4)';

      const pulse =
        isCrossing || isSelected
          ? `<circle class="meridian-beacon-pulse" cx="${x}" cy="${y}" r="8" fill="none" stroke="${isCrossing ? '#d44937' : '#e4c47d'}" stroke-width="1.3" />`
          : '';

      const clampedLabelX = Math.min(MAP_W - 34, Math.max(26, x));
      const labelY =
        zone.id === 'utc+0100' || zone.id === 'utc-1200'
          ? y + 14
          : zone.id === 'utc+0000'
            ? y - 11
            : y - 9;
      const label =
        zone.featured || isSelected
          ? `<text x="${clampedLabelX}" y="${labelY}" text-anchor="middle" fill="${isArrived || isCrossing ? '#f2ece1' : 'rgba(197,206,219,0.62)'}" font-family="IBM Plex Mono, monospace" font-size="8.2" letter-spacing="0.4">${shortCityLabel(zone.id, zone.city)}</text>`
          : '';

      return `
        <g class="meridian-beacon" data-zone-id="${zone.id}" role="button" tabindex="0" aria-label="${zone.city} (${zone.offsetLabel}) — ${status}">
          ${pulse}
          <circle cx="${x}" cy="${y}" r="${radius}" fill="${fill}" stroke="${stroke}" stroke-width="${isSelected ? '1.8' : '1'}" />
          ${label}
        </g>`;
    })
    .join('');

  return `
  <svg viewBox="0 0 ${MAP_W} ${MAP_H}" role="img" aria-label="World map tracking the 2027 midnight wave across 38 UTC offsets">
    <defs>
      <linearGradient id="meridianSweepGlow" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stop-color="rgba(212,73,55,0)" />
        <stop offset="50%" stop-color="rgba(212,73,55,0.34)" />
        <stop offset="100%" stop-color="rgba(212,73,55,0)" />
      </linearGradient>
    </defs>

    <rect width="${MAP_W}" height="${MAP_H}" fill="#070d19" />
    <g>${graticule.join('')}</g>

    <!-- Continental Cartography -->
    <g fill="#16233c" stroke="rgba(200,164,93,0.36)" stroke-width="0.9">
      ${CONTINENT_PATHS.map((d) => `<path d="${d}" />`).join('')}
    </g>

    <!-- International Date Line Reference -->
    <path d="${dateLine}" fill="none" stroke="rgba(142,180,217,0.35)" stroke-width="1" stroke-dasharray="4 4" />

    <!-- Active Solar Midnight Sweep Beam -->
    <rect x="${(sweepX - 24).toFixed(1)}" y="0" width="48" height="${MAP_H}" fill="url(#meridianSweepGlow)" pointer-events="none" />
    <line id="meridian-sweep-line" x1="${sweepX}" y1="0" x2="${sweepX}" y2="${MAP_H}" stroke="#d44937" stroke-width="1.6" pointer-events="none" />
    <text x="${Math.min(MAP_W - 60, Math.max(60, sweepX))}" y="18" text-anchor="middle" fill="#fff5dc" font-family="IBM Plex Mono, monospace" font-size="9" letter-spacing="1.4">00:00 MERIDIAN</text>

    <!-- Coordinate Axis Labels -->
    <text x="14" y="${MAP_H - 12}" fill="rgba(200,164,93,0.7)" font-family="IBM Plex Mono, monospace" font-size="8.5" letter-spacing="1.2">180° W · BAKER UTC-12</text>
    <text x="500" y="${MAP_H - 12}" text-anchor="middle" fill="rgba(200,164,93,0.7)" font-family="IBM Plex Mono, monospace" font-size="8.5" letter-spacing="1.2">0° PRIME MERIDIAN</text>
    <text x="${MAP_W - 14}" y="${MAP_H - 12}" text-anchor="end" fill="rgba(200,164,93,0.7)" font-family="IBM Plex Mono, monospace" font-size="8.5" letter-spacing="1.2">180° E · KIRITIMATI UTC+14</text>

    <!-- 38 UTC Meridian Beacons -->
    <g>${beacons}</g>
  </svg>`;
}
