export type ClockMode = 'local' | 'utc';

export interface CountdownSnapshot {
  readonly mode: ClockMode;
  readonly isPast: boolean;
  readonly isRehearsal: boolean;
  readonly activeYear: 2026 | 2027;
  readonly targetMs: number;
  readonly deltaMs: number;
  readonly days: number;
  readonly hours: number;
  readonly minutes: number;
  readonly seconds: number;
  readonly milliseconds: number;
  /** Progress through the current second (0..1) for smooth balance-wheel sweep. */
  readonly secondProgress: number;
  /** Spring tension (0..1) building across the final 60 seconds before midnight. */
  readonly springTension: number;
}

export interface EphemerisMilestone {
  readonly id: string;
  readonly dateLabel: string;
  readonly utcLabel: string;
  readonly title: string;
  readonly subtitle: string;
  readonly coordinate: string;
  /** Moon illuminated fraction (0 = New Moon, 1 = Full Moon). */
  readonly moonIllumination: number;
  readonly moonLabel: string;
  /** Earth orbital marker angle around the Sun in degrees. */
  readonly orbitalAngleDeg: number;
  readonly summary: string;
}

export const NEW_YEAR_2027_UTC_MS = Date.UTC(2027, 0, 1, 0, 0, 0, 0);

export const EPHEMERIS_MILESTONES: readonly EphemerisMilestone[] = [
  {
    id: 'sirius-transit',
    dateLabel: 'DEC 31 · 23:59',
    utcLabel: 'LOCAL SOLAR MIDNIGHT',
    title: 'Culmination of Sirius',
    subtitle: 'Alpha Canis Majoris crosses due south at zero hour',
    coordinate: 'RA 06h 45m · DEC -16 deg 43 min',
    moonIllumination: 0.32,
    moonLabel: '32% Waning Crescent',
    orbitalAngleDeg: 99,
    summary:
      'Known to classical astronomers as the New Year Star, Sirius reaches its highest point directly over the southern meridian right as local clocks strike midnight.',
  },
  {
    id: 'first-dawn',
    dateLabel: 'JAN 01 · 00:00',
    utcLabel: '26-HOUR PLANETARY CROSSING',
    title: 'The 38-Meridian Threshold',
    subtitle: 'New Year sweeps westward from Kiritimati to Baker Island',
    coordinate: 'UTC+14:00 -> UTC-12:00',
    moonIllumination: 0.31,
    moonLabel: '31% Waning Crescent',
    orbitalAngleDeg: 100.5,
    summary:
      'Because the crescent moon waits until pre-dawn hours to rise, midnight 2027 unfolds beneath an uncommonly dark celestial vault ideal for starlight and pyrotechnics.',
  },
  {
    id: 'earth-perihelion',
    dateLabel: 'JAN 03 · 02:33',
    utcLabel: '02:33 UTC · PERIHELION',
    title: 'Closest Pass to the Sun',
    subtitle: '147,099,894 km at peak orbital velocity of 30.29 km/s',
    coordinate: '0.9833 AU · SOLAR LONGITUDE 282.5 deg',
    moonIllumination: 0.19,
    moonLabel: '19% Waning Crescent',
    orbitalAngleDeg: 102.9,
    summary:
      'Fifty hours into 2027, Earth swings through perihelion, moving faster along its heliocentric ellipse than on any other morning of the calendar year.',
  },
  {
    id: 'quadrantids-peak',
    dateLabel: 'JAN 04 · 01:00',
    utcLabel: '01:00 UTC · METEOR MAXIMUM',
    title: 'Quadrantids Zenith Stream',
    subtitle: '80 to 120 meteors per hour under a dark crescent sky',
    coordinate: 'RADIANT BOOTES · RA 15h 20m · DEC +49 deg',
    moonIllumination: 0.13,
    moonLabel: '13% Waning Crescent',
    orbitalAngleDeg: 104,
    summary:
      'Debris from ancient asteroid 2003 EH1 ignites across the northern atmosphere in a brief six-hour peak virtually undisturbed by moonlight.',
  },
  {
    id: 'first-new-moon',
    dateLabel: 'JAN 07 · 20:24',
    utcLabel: '20:24 UTC · LUNATION 1287',
    title: 'First New Moon of 2027',
    subtitle: 'Zero percent lunar illumination inaugurates the first lunar cycle',
    coordinate: 'ELONGATION 0.0 deg · CONJUNCTION',
    moonIllumination: 0.0,
    moonLabel: '0% New Moon',
    orbitalAngleDeg: 107.8,
    summary:
      'A week after the Gregorian turn, Sun and Moon align in conjunction, resetting Earth’s tidal and lunar cadence for the new year ahead.',
  },
];

export function getNewYearTargetMs(mode: ClockMode): number {
  if (mode === 'utc') {
    return NEW_YEAR_2027_UTC_MS;
  }
  return new Date(2027, 0, 1, 0, 0, 0, 0).getTime();
}

export function computeCountdownSnapshot(
  nowMs: number,
  targetMs: number,
  mode: ClockMode,
  isRehearsal = false,
): CountdownSnapshot {
  const diff = targetMs - nowMs;
  const isPast = diff <= 0;
  const absMs = Math.abs(diff);

  const days = Math.floor(absMs / 86_400_000);
  const hours = Math.floor((absMs % 86_400_000) / 3_600_000);
  const minutes = Math.floor((absMs % 3_600_000) / 60_000);
  const seconds = Math.floor((absMs % 60_000) / 1_000);
  const milliseconds = Math.floor(absMs % 1_000);

  const secondProgress = isPast ? milliseconds / 1_000 : (1_000 - milliseconds) / 1_000;

  let springTension = 0;
  if (!isPast && diff <= 60_000) {
    // Smooth quadratic build as the midnight date-jumper spring winds toward 00:00.
    const ratio = 1 - diff / 60_000;
    springTension = Math.min(1, Math.max(0, ratio * ratio));
  } else if (isPast && absMs < 1_500) {
    // Rapid spring recoil immediately after the mechanical jumper snaps to 2027.
    springTension = Math.max(0, 1 - absMs / 350);
  }

  return {
    mode,
    isPast,
    isRehearsal,
    activeYear: isPast ? 2027 : 2026,
    targetMs,
    deltaMs: diff,
    days,
    hours,
    minutes,
    seconds,
    milliseconds,
    secondProgress,
    springTension,
  };
}

export function padTwo(value: number): string {
  return String(Math.max(0, Math.floor(value))).padStart(2, '0');
}

export class RehearsalClock {
  private active = false;
  private startedAtRealMs = 0;
  private leadMs = 10_000;
  private postMidnightHoldMs = 14_000;
  private crossed = false;

  public start(realNowMs: number, leadSeconds = 10, holdSeconds = 14): void {
    this.active = true;
    this.startedAtRealMs = realNowMs;
    this.leadMs = Math.max(3, leadSeconds) * 1_000;
    this.postMidnightHoldMs = Math.max(4, holdSeconds) * 1_000;
    this.crossed = false;
  }

  public stop(): void {
    this.active = false;
    this.crossed = false;
  }

  public isActive(): boolean {
    return this.active;
  }

  public sample(
    realNowMs: number,
    targetMs: number,
  ): {
    readonly simulatedNowMs: number;
    readonly justCrossedMidnight: boolean;
    readonly finished: boolean;
  } {
    if (!this.active) {
      return { simulatedNowMs: realNowMs, justCrossedMidnight: false, finished: false };
    }
    const elapsed = Math.max(0, realNowMs - this.startedAtRealMs);
    const simulatedNowMs = targetMs - this.leadMs + elapsed;
    const nowCrossed = simulatedNowMs >= targetMs;
    const justCrossedMidnight = nowCrossed && !this.crossed;
    if (nowCrossed) {
      this.crossed = true;
    }
    const finished = elapsed >= this.leadMs + this.postMidnightHoldMs;
    if (finished) {
      this.active = false;
    }
    return { simulatedNowMs, justCrossedMidnight, finished };
  }
}
