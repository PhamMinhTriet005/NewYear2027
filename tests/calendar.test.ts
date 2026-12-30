import { describe, expect, it } from 'vitest';
import {
  EPHEMERIS_MILESTONES,
  NEW_YEAR_2027_UTC_MS,
  RehearsalClock,
  computeCountdownSnapshot,
  padTwo,
} from '../src/core/calendar.ts';

describe('calendar & horological chronometer core', () => {
  it('computes exact countdown values before UTC midnight 2027', () => {
    const oneDayAndFiveSecBefore = NEW_YEAR_2027_UTC_MS - (86_400_000 + 5_250);
    const snap = computeCountdownSnapshot(oneDayAndFiveSecBefore, NEW_YEAR_2027_UTC_MS, 'utc');
    expect(snap.isPast).toBe(false);
    expect(snap.activeYear).toBe(2026);
    expect(snap.days).toBe(1);
    expect(snap.hours).toBe(0);
    expect(snap.minutes).toBe(0);
    expect(snap.seconds).toBe(5);
    expect(snap.milliseconds).toBe(250);
    expect(snap.springTension).toBe(0);
  });

  it('builds mechanical jumper spring tension during the final 60 seconds', () => {
    const atThirtySec = computeCountdownSnapshot(
      NEW_YEAR_2027_UTC_MS - 30_000,
      NEW_YEAR_2027_UTC_MS,
      'utc',
    );
    const atTwoSec = computeCountdownSnapshot(
      NEW_YEAR_2027_UTC_MS - 2_000,
      NEW_YEAR_2027_UTC_MS,
      'utc',
    );
    expect(atThirtySec.springTension).toBeCloseTo(0.25, 2);
    expect(atTwoSec.springTension).toBeGreaterThan(0.9);
    expect(atTwoSec.springTension).toBeLessThanOrEqual(1);
  });

  it('switches cleanly to elapsed 2027 mode at and after midnight', () => {
    const atMidnight = computeCountdownSnapshot(NEW_YEAR_2027_UTC_MS, NEW_YEAR_2027_UTC_MS, 'utc');
    expect(atMidnight.isPast).toBe(true);
    expect(atMidnight.activeYear).toBe(2027);
    expect(atMidnight.seconds).toBe(0);

    const after = computeCountdownSnapshot(
      NEW_YEAR_2027_UTC_MS + 3_661_000,
      NEW_YEAR_2027_UTC_MS,
      'utc',
    );
    expect(after.isPast).toBe(true);
    expect(after.hours).toBe(1);
    expect(after.minutes).toBe(1);
    expect(after.seconds).toBe(1);
  });

  it('triggers justCrossedMidnight exactly once during T-10s rehearsal', () => {
    const clock = new RehearsalClock();
    const startReal = 1_000_000;
    clock.start(startReal, 10, 12);

    const s1 = clock.sample(startReal + 4_000, NEW_YEAR_2027_UTC_MS);
    expect(s1.simulatedNowMs).toBe(NEW_YEAR_2027_UTC_MS - 6_000);
    expect(s1.justCrossedMidnight).toBe(false);

    const s2 = clock.sample(startReal + 10_050, NEW_YEAR_2027_UTC_MS);
    expect(s2.simulatedNowMs).toBe(NEW_YEAR_2027_UTC_MS + 50);
    expect(s2.justCrossedMidnight).toBe(true);

    const s3 = clock.sample(startReal + 11_000, NEW_YEAR_2027_UTC_MS);
    expect(s3.justCrossedMidnight).toBe(false);
    expect(s3.finished).toBe(false);

    const s4 = clock.sample(startReal + 22_000, NEW_YEAR_2027_UTC_MS);
    expect(s4.finished).toBe(true);
    expect(clock.isActive()).toBe(false);
  });

  it('contains verified early-2027 global astronomical milestones and clean zero-padding', () => {
    expect(EPHEMERIS_MILESTONES).toHaveLength(5);
    expect(EPHEMERIS_MILESTONES[0]?.id).toBe('sirius-transit');
    expect(EPHEMERIS_MILESTONES[2]?.id).toBe('earth-perihelion');
    expect(padTwo(7)).toBe('07');
    expect(padTwo(24)).toBe('24');
  });
});
