import type { DispatchEmblem, DispatchSeal } from '../core/card-codec.ts';

/**
 * Three bespoke copperplate-style SVG vignettes for the 2027 Meridian Dispatch broadsheet.
 */
export function renderDispatchEmblemSvg(emblem: DispatchEmblem): string {
  if (emblem === 'armillary') {
    return `
    <svg viewBox="0 0 120 120" role="img" aria-label="Engraved armillary sphere emblem">
      <circle cx="60" cy="60" r="46" fill="none" stroke="#16181d" stroke-width="1.2" />
      <ellipse cx="60" cy="60" rx="46" ry="18" fill="none" stroke="#16181d" stroke-width="1.1" transform="rotate(-23.5 60 60)" />
      <ellipse cx="60" cy="60" rx="22" ry="46" fill="none" stroke="#16181d" stroke-width="1" />
      <ellipse cx="60" cy="60" rx="46" ry="14" fill="none" stroke="#b83b2a" stroke-width="1.2" />
      <line x1="60" y1="6" x2="60" y2="114" stroke="#16181d" stroke-width="1.1" />
      <circle cx="60" cy="60" r="6" fill="#b83b2a" />
      <path d="M 42 110 L 78 110" stroke="#16181d" stroke-width="1.6" />
    </svg>`;
  }

  if (emblem === 'compass') {
    return `
    <svg viewBox="0 0 120 120" role="img" aria-label="Engraved cartographic compass rose emblem">
      <circle cx="60" cy="60" r="44" fill="none" stroke="#16181d" stroke-width="1" />
      <circle cx="60" cy="60" r="36" fill="none" stroke="#16181d" stroke-width="0.7" stroke-dasharray="2 3" />
      <polygon points="60,12 67,53 60,60 53,53" fill="#b83b2a" />
      <polygon points="60,108 67,67 60,60 53,67" fill="#16181d" />
      <polygon points="108,60 67,67 60,60 67,53" fill="#16181d" />
      <polygon points="12,60 53,67 60,60 53,53" fill="#16181d" />
      <polygon points="90,30 66,58 60,60 62,54" fill="none" stroke="#16181d" stroke-width="1" />
      <polygon points="30,30 58,54 60,60 54,58" fill="none" stroke="#16181d" stroke-width="1" />
      <polygon points="90,90 62,66 60,60 66,62" fill="none" stroke="#16181d" stroke-width="1" />
      <polygon points="30,90 54,62 60,60 58,66" fill="none" stroke="#16181d" stroke-width="1" />
      <circle cx="60" cy="60" r="4.5" fill="#faf6ee" stroke="#16181d" stroke-width="1.2" />
    </svg>`;
  }

  // Default: Sirius Meridian star emblem
  return `
  <svg viewBox="0 0 120 120" role="img" aria-label="Engraved Sirius meridian star emblem">
    <circle cx="60" cy="60" r="44" fill="none" stroke="#16181d" stroke-width="0.9" stroke-dasharray="2 4" />
    <line x1="60" y1="6" x2="60" y2="114" stroke="#b83b2a" stroke-width="0.9" />
    <line x1="12" y1="60" x2="108" y2="60" stroke="#16181d" stroke-width="0.7" />
    <polygon
      points="60,16 66,52 102,60 66,68 60,104 54,68 18,60 54,52"
      fill="#16181d"
    />
    <polygon
      points="60,34 63,56 86,60 63,64 60,86 57,64 34,60 57,56"
      fill="#faf6ee"
    />
    <circle cx="60" cy="60" r="4.5" fill="#b83b2a" />
    <circle cx="34" cy="36" r="2" fill="#16181d" />
    <circle cx="88" cy="34" r="1.8" fill="#16181d" />
    <circle cx="84" cy="88" r="2" fill="#16181d" />
  </svg>`;
}

/**
 * Handcrafted organic vermilion wax-seal medallion SVG.
 */
export function renderWaxSealSvg(seal: DispatchSeal): string {
  const labels: Record<
    DispatchSeal,
    { readonly top: string; readonly center: string; readonly bottom: string }
  > = {
    mmxxvii: { top: 'MERIDIAN', center: 'MMXXVII', bottom: 'JAN · 01' },
    'zero-hour': { top: 'OBSERVATORY', center: '00:00', bottom: '2027' },
    terra38: { top: 'PLANETARY', center: 'TERRA 38', bottom: 'UTC WAVE' },
  };
  const copy = labels[seal];

  return `
  <svg viewBox="0 0 120 120" role="img" aria-label="Vermilion wax seal stamped ${copy.center}">
    <defs>
      <radialGradient id="waxGrad" cx="38%" cy="32%" r="68%">
        <stop offset="0%" stop-color="#df5a47" />
        <stop offset="58%" stop-color="#b83b2a" />
        <stop offset="100%" stop-color="#761f14" />
      </radialGradient>
    </defs>
    <!-- Organic Hand-Poured Wax Edge -->
    <path
      d="M 62 7 C 79 6 95 14 104 28 C 113 42 114 60 109 76 C 104 92 91 107 74 111 C 57 115 38 112 24 101 C 10 90 6 70 9 52 C 12 34 24 16 41 10 C 48 7 55 7 62 7 Z"
      fill="url(#waxGrad)"
      stroke="#691a10"
      stroke-width="1.4"
    />
    <!-- Recessed Stamp Rim -->
    <circle cx="60" cy="60" r="39" fill="none" stroke="rgba(255,245,220,0.42)" stroke-width="1.4" />
    <circle cx="60" cy="60" r="34" fill="rgba(105,26,16,0.28)" stroke="rgba(255,245,220,0.28)" stroke-width="0.9" stroke-dasharray="2 2.5" />
    <text x="60" y="42" text-anchor="middle" fill="#fff5dc" font-family="IBM Plex Mono, monospace" font-size="6.8" letter-spacing="1.6">${copy.top}</text>
    <text x="60" y="65" text-anchor="middle" fill="#fff5dc" font-family="Cormorant Garamond, Georgia, serif" font-size="14.5" font-weight="700" letter-spacing="1">${copy.center}</text>
    <text x="60" y="82" text-anchor="middle" fill="rgba(255,245,220,0.85)" font-family="IBM Plex Mono, monospace" font-size="6.8" letter-spacing="1.6">${copy.bottom}</text>
  </svg>`;
}
