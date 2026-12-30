import type { EphemerisMilestone } from '../core/calendar.ts';

const ROMAN_HOURS = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];

/**
 * Handcrafted Observatory Regulator & Anchor Escapement Dial SVG.
 * Exposes named groups for live animation:
 *  - #escapement-balance (oscillating balance wheel)
 *  - #escapement-pallet (rocking anchor pallet fork)
 *  - #escapement-wheel (15-tooth brass escape wheel)
 *  - #escapement-second-hand (sweeping chronometer seconds hand)
 *  - #escapement-tension-arc (vermilion midnight jumper spring tension arc)
 *  - #escapement-year-text (mechanical calendar aperture: 2026 -> 2027)
 */
export function renderEscapementDialSvg(): string {
  const ticks: string[] = [];
  for (let i = 0; i < 60; i += 1) {
    const angle = (i * 6 - 90) * (Math.PI / 180);
    const isMajor = i % 5 === 0;
    const rOuter = 194;
    const rInner = isMajor ? 178 : 186;
    const x1 = (220 + Math.cos(angle) * rInner).toFixed(2);
    const y1 = (220 + Math.sin(angle) * rInner).toFixed(2);
    const x2 = (220 + Math.cos(angle) * rOuter).toFixed(2);
    const y2 = (220 + Math.sin(angle) * rOuter).toFixed(2);
    ticks.push(
      `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${isMajor ? '#e4c47d' : 'rgba(200,164,93,0.42)'}" stroke-width="${isMajor ? '1.6' : '0.85'}" />`,
    );
  }

  const romans = ROMAN_HOURS.map((num, idx) => {
    const angle = (idx * 30 - 90) * (Math.PI / 180);
    const x = (220 + Math.cos(angle) * 158).toFixed(2);
    const y = (220 + Math.sin(angle) * 158 + 5).toFixed(2);
    return `<text x="${x}" y="${y}" text-anchor="middle" fill="#f2ece1" font-family="Cormorant Garamond, Georgia, serif" font-size="16" font-weight="600" letter-spacing="1">${num}</text>`;
  }).join('');

  // 15-tooth escape wheel centered at (220, 152)
  const teeth: string[] = [];
  for (let i = 0; i < 15; i += 1) {
    const a1 = i * 24 * (Math.PI / 180);
    const a2 = (i * 24 + 9) * (Math.PI / 180);
    const a3 = (i * 24 + 16) * (Math.PI / 180);
    const x1 = (Math.cos(a1) * 28).toFixed(2);
    const y1 = (Math.sin(a1) * 28).toFixed(2);
    const x2 = (Math.cos(a2) * 39).toFixed(2);
    const y2 = (Math.sin(a2) * 39).toFixed(2);
    const x3 = (Math.cos(a3) * 28).toFixed(2);
    const y3 = (Math.sin(a3) * 28).toFixed(2);
    teeth.push(`L ${x1} ${y1} L ${x2} ${y2} L ${x3} ${y3}`);
  }
  const escapeWheelPath = `M 28 0 ${teeth.join(' ')} Z`;

  return `
  <svg viewBox="0 0 440 440" role="img" aria-label="Observatory regulator dial with live mechanical escapement">
    <defs>
      <radialGradient id="dialPlateGrad" cx="50%" cy="44%" r="54%">
        <stop offset="0%" stop-color="#17243e" />
        <stop offset="70%" stop-color="#0b1322" />
        <stop offset="100%" stop-color="#060a13" />
      </radialGradient>
      <linearGradient id="brassRimGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#f2d796" />
        <stop offset="48%" stop-color="#c8a45d" />
        <stop offset="100%" stop-color="#7c5d26" />
      </linearGradient>
    </defs>

    <!-- Outer Bezel & Chapter Rings -->
    <circle cx="220" cy="220" r="212" fill="url(#dialPlateGrad)" stroke="url(#brassRimGrad)" stroke-width="2.2" />
    <circle cx="220" cy="220" r="203" fill="none" stroke="rgba(200,164,93,0.38)" stroke-width="0.8" />
    <circle cx="220" cy="220" r="140" fill="none" stroke="rgba(200,164,93,0.28)" stroke-width="0.8" stroke-dasharray="2 4" />
    <circle cx="220" cy="220" r="126" fill="none" stroke="rgba(200,164,93,0.35)" stroke-width="1" />

    <!-- 60 Precision Graduations & Roman Numerals -->
    <g>${ticks.join('')}</g>
    <g>${romans}</g>

    <!-- Vermilion Spring-Tension Arc (Midnight Jumper Reserve) -->
    <circle
      id="escapement-tension-arc"
      cx="220"
      cy="220"
      r="133"
      fill="none"
      stroke="#d44937"
      stroke-width="2.6"
      stroke-linecap="round"
      stroke-dasharray="836"
      stroke-dashoffset="836"
      transform="rotate(-90 220 220)"
    />

    <!-- Escape Wheel Assembly (Upper Aperture) -->
    <g transform="translate(220 152)">
      <circle r="44" fill="rgba(7,11,20,0.65)" stroke="rgba(200,164,93,0.34)" stroke-width="0.9" />
      <g id="escapement-wheel">
        <path d="${escapeWheelPath}" fill="none" stroke="#c8a45d" stroke-width="1.25" />
        <circle r="19" fill="none" stroke="rgba(200,164,93,0.55)" stroke-width="1" />
        <line x1="-19" y1="0" x2="19" y2="0" stroke="#c8a45d" stroke-width="1" />
        <line x1="0" y1="-19" x2="0" y2="19" stroke="#c8a45d" stroke-width="1" />
        <circle r="4.5" fill="#b83b2a" stroke="#f2d796" stroke-width="1" />
      </g>
    </g>

    <!-- Anchor Pallet Fork -->
    <g transform="translate(220 212)">
      <g id="escapement-pallet">
        <path
          d="M 0 0 L -24 -26 L -18 -31 L -6 -16 L 6 -16 L 18 -31 L 24 -26 L 0 0 L 0 28"
          fill="none"
          stroke="#e4c47d"
          stroke-width="2"
          stroke-linejoin="round"
        />
        <circle cx="-21" cy="-28" r="2.2" fill="#d44937" />
        <circle cx="21" cy="-28" r="2.2" fill="#d44937" />
        <circle cx="0" cy="0" r="3.8" fill="#070b14" stroke="#e4c47d" stroke-width="1.4" />
      </g>
    </g>

    <!-- Oscillating Balance Wheel & Hairspring (Lower Aperture) -->
    <g transform="translate(220 282)">
      <circle r="46" fill="rgba(7,11,20,0.65)" stroke="rgba(200,164,93,0.34)" stroke-width="0.9" />
      <g id="escapement-balance">
        <circle r="38" fill="none" stroke="url(#brassRimGrad)" stroke-width="2.4" />
        <line x1="-38" y1="0" x2="38" y2="0" stroke="#c8a45d" stroke-width="1.4" />
        <line x1="0" y1="-38" x2="0" y2="38" stroke="#c8a45d" stroke-width="1.4" />
        <!-- Poising weights -->
        <circle cx="38" cy="0" r="2.8" fill="#f2d796" />
        <circle cx="-38" cy="0" r="2.8" fill="#f2d796" />
        <circle cx="0" cy="38" r="2.8" fill="#f2d796" />
        <circle cx="0" cy="-38" r="2.8" fill="#f2d796" />
        <!-- Blued-steel hairspring spiral -->
        <path
          d="M 0 0 C 4 -4 8 -2 8 3 C 8 9 -2 12 -8 9 C -15 5 -16 -6 -10 -13 C -3 -20 11 -19 17 -10"
          fill="none"
          stroke="#8eb4d9"
          stroke-width="1.15"
        />
        <circle r="4.5" fill="#b83b2a" stroke="#f2d796" stroke-width="1" />
      </g>
    </g>

    <!-- Mechanical Calendar Jumper Window (3 o'clock) -->
    <g transform="translate(285 206)">
      <rect
        x="0"
        y="0"
        width="54"
        height="28"
        rx="2"
        fill="#070b14"
        stroke="#c8a45d"
        stroke-width="1.2"
      />
      <text
        id="escapement-year-text"
        x="27"
        y="19"
        text-anchor="middle"
        fill="#fff5dc"
        font-family="IBM Plex Mono, monospace"
        font-size="13"
        font-weight="500"
        letter-spacing="1.2"
      >2026</text>
    </g>

    <!-- Inscription Label (9 o'clock) -->
    <text
      x="128"
      y="218"
      text-anchor="middle"
      fill="rgba(200,164,93,0.85)"
      font-family="IBM Plex Mono, monospace"
      font-size="7.5"
      letter-spacing="1.8"
    >OBSERVATORY</text>
    <text
      x="128"
      y="230"
      text-anchor="middle"
      fill="rgba(242,236,225,0.68)"
      font-family="IBM Plex Mono, monospace"
      font-size="7.5"
      letter-spacing="1.8"
    >00:00 · 1 HZ</text>

    <!-- Sweeping Brass Seconds Hand -->
    <g id="escapement-second-hand" transform="rotate(0 220 220)">
      <line x1="220" y1="252" x2="220" y2="38" stroke="#e4c47d" stroke-width="1.4" />
      <polygon points="220,30 216.5,45 223.5,45" fill="#d44937" />
      <circle cx="220" cy="220" r="6" fill="#0e172a" stroke="#e4c47d" stroke-width="1.6" />
      <circle cx="220" cy="220" r="2.2" fill="#d44937" />
    </g>
  </svg>`;
}

/**
 * Generates an engraved astronomical vignette combining Earth's perihelion orbit
 * and the exact waxing/waning crescent illumination for a given early-2027 milestone.
 */
export function renderEphemerisDiagramSvg(milestone: EphemerisMilestone): string {
  const r = 34;
  const illum = Math.min(1, Math.max(0, milestone.moonIllumination));
  // Waning crescent lit on the left limb: terminator bows leftward (sweep=1) when illum < 0.5.
  const rx = Math.abs(r * (1 - 2 * illum)).toFixed(2);
  const sweepTerminator = illum < 0.5 ? 1 : 0;

  const moonLitPath =
    illum <= 0.01
      ? ''
      : `<path d="M 60 ${60 - r} A ${r} ${r} 0 0 0 60 ${60 + r} A ${rx} ${r} 0 0 ${sweepTerminator} 60 ${60 - r} Z" fill="#f2ece1" />`;

  const angleRad = (milestone.orbitalAngleDeg * Math.PI) / 180;
  const earthX = (146 + Math.cos(angleRad) * 44).toFixed(2);
  const earthY = (60 + Math.sin(angleRad) * 28).toFixed(2);

  return `
  <svg viewBox="0 0 210 120" role="img" aria-label="${milestone.title} astronomical diagram">
    <!-- Left: Moon Phase Medallion -->
    <circle cx="60" cy="60" r="46" fill="none" stroke="rgba(200,164,93,0.3)" stroke-width="0.9" stroke-dasharray="2 3" />
    <circle cx="60" cy="60" r="${r}" fill="#0a101d" stroke="#c8a45d" stroke-width="1.2" />
    ${moonLitPath}
    <text x="60" y="114" text-anchor="middle" fill="#c8a45d" font-family="IBM Plex Mono, monospace" font-size="7.5" letter-spacing="1.2">LUNAR DISC</text>

    <!-- Right: Heliocentric Perihelion Ellipse -->
    <ellipse cx="146" cy="60" rx="44" ry="28" fill="none" stroke="rgba(142,180,217,0.45)" stroke-width="1" />
    <circle cx="139" cy="60" r="7" fill="#e4c47d" />
    <circle cx="139" cy="60" r="12" fill="none" stroke="rgba(228,196,125,0.35)" stroke-width="0.8" />
    <line x1="139" y1="60" x2="${earthX}" y2="${earthY}" stroke="rgba(200,164,93,0.55)" stroke-width="0.9" stroke-dasharray="2 2" />
    <circle cx="${earthX}" cy="${earthY}" r="4.2" fill="#8eb4d9" stroke="#fff5dc" stroke-width="1" />
    <text x="146" y="114" text-anchor="middle" fill="#8eb4d9" font-family="IBM Plex Mono, monospace" font-size="7.5" letter-spacing="1.2">ORBITAL ARC</text>
  </svg>`;
}
