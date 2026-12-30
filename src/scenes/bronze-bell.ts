/**
 * Sculpted Cast-Bronze Midnight Observatory Bell SVG.
 * Exposes #bell-body, #bell-clapper, and .bell-ring elements for strike animations.
 */
export function renderBronzeBellSvg(): string {
  return `
  <svg viewBox="0 0 360 370" role="img" aria-label="Cast-bronze midnight observatory bell">
    <defs>
      <linearGradient id="bronzeBodyGrad" x1="12%" y1="0%" x2="88%" y2="0%">
        <stop offset="0%" stop-color="#5e441c" />
        <stop offset="28%" stop-color="#c8a45d" />
        <stop offset="46%" stop-color="#f4dca2" />
        <stop offset="68%" stop-color="#9e7834" />
        <stop offset="100%" stop-color="#483314" />
      </linearGradient>
      <linearGradient id="yokeWoodGrad" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#3c2b1e" />
        <stop offset="100%" stop-color="#1e1510" />
      </linearGradient>
    </defs>

    <!-- Concentric Golden Acoustic Resonance Rings -->
    <g id="bell-rings" pointer-events="none">
      <circle class="bell-ring" cx="180" cy="215" r="78" fill="none" stroke="#e4c47d" stroke-width="1.5" />
      <circle class="bell-ring" cx="180" cy="215" r="108" fill="none" stroke="#c8a45d" stroke-width="1.1" />
      <circle class="bell-ring" cx="180" cy="215" r="138" fill="none" stroke="rgba(200,164,93,0.65)" stroke-width="0.9" />
      <circle class="bell-ring" cx="180" cy="215" r="164" fill="none" stroke="rgba(212,73,55,0.45)" stroke-width="0.8" />
    </g>

    <!-- Architectural Belfry Frame -->
    <line x1="34" y1="36" x2="326" y2="36" stroke="rgba(200,164,93,0.45)" stroke-width="2" />
    <rect x="116" y="24" width="128" height="24" rx="2" fill="url(#yokeWoodGrad)" stroke="#c8a45d" stroke-width="1.2" />
    <circle cx="132" cy="36" r="3" fill="#c8a45d" />
    <circle cx="228" cy="36" r="3" fill="#c8a45d" />

    <!-- Swinging Bell Assembly (pivots around yoke axis 180, 48) -->
    <g id="bell-body" transform-origin="180px 48px">
      <!-- Crown Cannons -->
      <path
        d="M 156 48 C 156 70 166 76 180 76 C 194 76 204 70 204 48"
        fill="none"
        stroke="#c8a45d"
        stroke-width="6"
      />
      <rect x="172" y="48" width="16" height="28" fill="#8f6b2c" stroke="#e4c47d" stroke-width="1" />

      <!-- Clapper Rod & Ball -->
      <g id="bell-clapper" transform-origin="180px 94px">
        <line x1="180" y1="96" x2="180" y2="286" stroke="#8b6b33" stroke-width="4" />
        <circle cx="180" cy="292" r="16" fill="url(#bronzeBodyGrad)" stroke="#f4dca2" stroke-width="1.2" />
      </g>

      <!-- Bell Cast Profile -->
      <path
        d="M 142 82
           C 122 86 112 104 108 144
           C 103 196 86 244 62 274
           L 298 274
           C 274 244 257 196 252 144
           C 248 104 238 86 218 82 Z"
        fill="url(#bronzeBodyGrad)"
        stroke="#f4dca2"
        stroke-width="1.4"
      />

      <!-- Sound Bow Lip -->
      <ellipse cx="180" cy="276" rx="118" ry="13" fill="#2c1f0e" stroke="#e4c47d" stroke-width="1.6" />

      <!-- Engraved Inscription Bands -->
      <path d="M 111 124 Q 180 132 249 124" fill="none" stroke="rgba(24,18,10,0.65)" stroke-width="2" />
      <path d="M 106 154 Q 180 163 254 154" fill="none" stroke="rgba(24,18,10,0.65)" stroke-width="2" />
      <text
        x="180"
        y="146"
        text-anchor="middle"
        fill="#1e150c"
        font-family="IBM Plex Mono, monospace"
        font-size="11"
        font-weight="500"
        letter-spacing="3"
      >MMXXVII · 00:00</text>

      <!-- Ornamental Meridian Medallion on Waist -->
      <circle cx="180" cy="204" r="22" fill="none" stroke="rgba(24,18,10,0.55)" stroke-width="1.2" />
      <polygon
        points="180,185 184,200 199,204 184,208 180,223 176,208 161,204 176,200"
        fill="rgba(24,18,10,0.55)"
      />
      <path d="M 80 250 Q 180 262 280 250" fill="none" stroke="rgba(244,220,162,0.55)" stroke-width="1.4" />
    </g>

    <text
      x="180"
      y="354"
      text-anchor="middle"
      fill="rgba(200,164,93,0.78)"
      font-family="IBM Plex Mono, monospace"
      font-size="9"
      letter-spacing="2.2"
    >CLICK BELL OR PRESS SPACE TO TOLL</text>
  </svg>`;
}
