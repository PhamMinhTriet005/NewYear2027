/**
 * Engraved copperplate-style SVG star chart of the real January 1, 2027 midnight sky:
 * Sirius (Canis Major) culminating due south below Orion and the Winter Hexagon.
 * Tagged with .draw-constellation paths for GSAP DrawSVGPlugin scroll choreography.
 */
export function renderConstellationsSvg(): string {
  const stars = [
    // Sirius & Canis Major
    { name: 'SIRIUS (-1.46)', x: 280, y: 274, r: 4.8, color: '#fff5dc', labelDx: 0, labelDy: -14 },
    { name: 'Mirzam', x: 238, y: 286, r: 2.3, color: '#8eb4d9', labelDx: -6, labelDy: 16 },
    { name: 'Wezen', x: 302, y: 318, r: 2.2, color: '#e4c47d', labelDx: 26, labelDy: 3 },
    { name: 'Adhara', x: 282, y: 332, r: 2.4, color: '#8eb4d9', labelDx: -6, labelDy: 15 },
    { name: 'Aludra', x: 326, y: 334, r: 1.9, color: '#8eb4d9', labelDx: 10, labelDy: 15 },
    // Orion
    { name: 'Betelgeuse', x: 204, y: 126, r: 3.6, color: '#e08b63', labelDx: 8, labelDy: -10 },
    { name: 'Bellatrix', x: 152, y: 136, r: 2.4, color: '#8eb4d9', labelDx: -10, labelDy: -10 },
    { name: 'Alnitak', x: 194, y: 184, r: 2.3, color: '#fff5dc', labelDx: 18, labelDy: 14 },
    { name: 'Alnilam', x: 180, y: 180, r: 2.4, color: '#fff5dc', labelDx: 4, labelDy: -11 },
    { name: 'Mintaka', x: 166, y: 175, r: 2.1, color: '#fff5dc', labelDx: -22, labelDy: 14 },
    { name: 'Rigel', x: 144, y: 232, r: 3.5, color: '#9cc7f2', labelDx: -4, labelDy: 16 },
    { name: 'Saiph', x: 204, y: 238, r: 2.2, color: '#8eb4d9', labelDx: 14, labelDy: 16 },
    // Winter Hexagon Companions
    { name: 'Procyon', x: 368, y: 164, r: 3.2, color: '#fff5dc', labelDx: 0, labelDy: -11 },
    { name: 'Pollux', x: 378, y: 84, r: 2.8, color: '#e4c47d', labelDx: 16, labelDy: 14 },
    { name: 'Castor', x: 356, y: 66, r: 2.4, color: '#fff5dc', labelDx: -4, labelDy: -10 },
    { name: 'Capella', x: 198, y: 46, r: 3.3, color: '#f4dca2', labelDx: 0, labelDy: -10 },
    { name: 'Aldebaran', x: 84, y: 128, r: 3.1, color: '#df8c5c', labelDx: 0, labelDy: -11 },
  ];

  const starMarkup = stars
    .map(
      (s) => `
      <g>
        ${s.r >= 4 ? `<circle cx="${s.x}" cy="${s.y}" r="11" fill="none" stroke="rgba(255,245,220,0.42)" stroke-width="0.9" /><line x1="${s.x - 16}" y1="${s.y}" x2="${s.x + 16}" y2="${s.y}" stroke="rgba(255,245,220,0.55)" stroke-width="0.8" /><line x1="${s.x}" y1="${s.y - 16}" x2="${s.x}" y2="${s.y + 16}" stroke="rgba(255,245,220,0.55)" stroke-width="0.8" />` : ''}
        <circle cx="${s.x}" cy="${s.y}" r="${s.r}" fill="${s.color}" />
        <text x="${s.x + s.labelDx}" y="${s.y + s.labelDy}" text-anchor="middle" fill="${s.r >= 4 ? '#fff5dc' : 'rgba(242,236,225,0.74)'}" font-family="IBM Plex Mono, monospace" font-size="${s.r >= 4 ? '9.5' : '8'}" letter-spacing="0.8">${s.name}</text>
      </g>`,
    )
    .join('');

  return `
  <svg viewBox="0 0 560 370" role="img" aria-label="January 1, 2027 midnight sky chart showing Sirius crossing the southern meridian">
    <rect width="560" height="370" fill="#070c17" stroke="rgba(200,164,93,0.38)" stroke-width="1" />

    <!-- Coordinate Grid & Southern Meridian Transit Line -->
    <line x1="280" y1="14" x2="280" y2="356" stroke="rgba(212,73,55,0.58)" stroke-width="1.1" stroke-dasharray="4 4" />
    <path d="M 16 190 Q 280 154 544 190" fill="none" stroke="rgba(142,180,217,0.24)" stroke-width="0.9" stroke-dasharray="3 5" />
    <text x="288" y="28" fill="#d44937" font-family="IBM Plex Mono, monospace" font-size="8.5" letter-spacing="1.4">SOUTHERN MERIDIAN · 180°</text>
    <text x="24" y="182" fill="rgba(142,180,217,0.68)" font-family="IBM Plex Mono, monospace" font-size="7.5" letter-spacing="1.2">CELESTIAL EQUATOR</text>

    <!-- Winter Hexagon Outer Trace -->
    <path
      class="draw-constellation"
      d="M 280 274 L 144 232 L 84 128 L 198 46 L 378 84 L 368 164 Z"
      fill="none"
      stroke="rgba(200,164,93,0.44)"
      stroke-width="1"
      stroke-dasharray="5 5"
    />

    <!-- Canis Major Constellation Trace -->
    <path
      class="draw-constellation"
      d="M 238 286 L 280 274 L 302 318 L 282 332 M 302 318 L 326 334"
      fill="none"
      stroke="#e4c47d"
      stroke-width="1.35"
    />

    <!-- Orion Constellation Trace -->
    <path
      class="draw-constellation"
      d="M 152 136 L 204 126 L 194 184 L 204 238 L 144 232 L 166 175 Z M 166 175 L 180 180 L 194 184"
      fill="none"
      stroke="#8eb4d9"
      stroke-width="1.25"
    />

    <!-- Gemini Twin Link -->
    <path
      class="draw-constellation"
      d="M 356 66 L 378 84"
      fill="none"
      stroke="#e4c47d"
      stroke-width="1.2"
    />

    <!-- Stars -->
    <g>${starMarkup}</g>

    <!-- Horizon Line -->
    <line x1="16" y1="352" x2="544" y2="352" stroke="rgba(200,164,93,0.34)" stroke-width="1" />
    <text x="536" y="344" text-anchor="end" fill="rgba(200,164,93,0.7)" font-family="IBM Plex Mono, monospace" font-size="8" letter-spacing="1.2">JAN 01, 2027 · 00:00 LOCAL</text>
  </svg>`;
}
