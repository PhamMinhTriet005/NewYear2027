export interface BellPartial {
  readonly ratio: number;
  readonly gain: number;
  readonly decaySec: number;
  /** Subtle beating offset in Hz for paired cast-bronze acoustic shimmer. */
  readonly beatHz: number;
}

/**
 * Verified 10-partial inharmonic modal series modeled on cast bronze observatory
 * and temple midnight bells (hum, prime, minor-third tierce, quint, nominal, upper partials).
 */
export const BRONZE_BELL_PARTIALS: readonly BellPartial[] = [
  { ratio: 0.5, gain: 0.42, decaySec: 6.4, beatHz: 0.55 },
  { ratio: 0.92, gain: 0.16, decaySec: 4.8, beatHz: 0.7 },
  { ratio: 1.0, gain: 0.38, decaySec: 4.6, beatHz: 0.85 },
  { ratio: 1.183, gain: 0.28, decaySec: 3.7, beatHz: 1.1 },
  { ratio: 1.506, gain: 0.21, decaySec: 3.0, beatHz: 0.0 },
  { ratio: 2.0, gain: 0.3, decaySec: 2.5, beatHz: 0.95 },
  { ratio: 2.514, gain: 0.14, decaySec: 1.8, beatHz: 0.0 },
  { ratio: 2.74, gain: 0.11, decaySec: 1.4, beatHz: 0.0 },
  { ratio: 3.011, gain: 0.09, decaySec: 1.1, beatHz: 0.0 },
  { ratio: 4.07, gain: 0.06, decaySec: 0.7, beatHz: 0.0 },
];

export interface CarillonNote {
  readonly key: string;
  readonly label: string;
  readonly frequencyHz: number;
}

/**
 * Luminous D-major pentatonic carillon scale (A S D F G H J K) so any user improvisation
 * or 12-stroke rhythmic arrangement resolves harmonically without clash.
 */
export const CARILLON_SCALE: readonly CarillonNote[] = [
  { key: 'a', label: 'D4', frequencyHz: 293.66 },
  { key: 's', label: 'E4', frequencyHz: 329.63 },
  { key: 'd', label: 'F#4', frequencyHz: 369.99 },
  { key: 'f', label: 'A4', frequencyHz: 440.0 },
  { key: 'g', label: 'B4', frequencyHz: 493.88 },
  { key: 'h', label: 'D5', frequencyHz: 587.33 },
  { key: 'j', label: 'E5', frequencyHz: 659.25 },
  { key: 'k', label: 'F#5', frequencyHz: 739.99 },
];

export function clampPan(normalizedX: number): number {
  const clamped = Math.min(1, Math.max(0, normalizedX));
  return Number(((clamped * 2 - 1) * 0.82).toFixed(4));
}

/**
 * Maps burst altitude (0 = high/distant, 1 = low/near) to speed-of-sound delay in seconds.
 */
export function speedOfSoundDelaySec(normalizedAltitude: number): number {
  const clamped = Math.min(1, Math.max(0, normalizedAltitude));
  return Number((0.14 + (1 - clamped) * 0.22).toFixed(3));
}

export function computeBellPartialFrequencies(fundamentalHz: number): readonly number[] {
  const safeBase = Math.max(55, Math.min(880, fundamentalHz));
  return BRONZE_BELL_PARTIALS.map((p) => Number((safeBase * p.ratio).toFixed(2)));
}
