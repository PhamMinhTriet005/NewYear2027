import { describe, expect, it } from 'vitest';
import { NEW_YEAR_2027_UTC_MS } from '../src/core/calendar.ts';
import {
  MERIDIAN_ZONES,
  WAVE_DURATION_HOURS,
  WAVE_END_UTC_MS,
  WAVE_START_UTC_MS,
  computeMidnightWaveState,
  scrubberHoursToUtcMs,
  utcMsToScrubberHours,
} from '../src/core/meridians.ts';

describe('38-meridian planetary midnight wave engine', () => {
  it('defines all 38 distinct UTC offsets ordered strictly westward', () => {
    expect(MERIDIAN_ZONES).toHaveLength(38);
    expect(MERIDIAN_ZONES[0]?.offsetMinutes).toBe(840);
    expect(MERIDIAN_ZONES[MERIDIAN_ZONES.length - 1]?.offsetMinutes).toBe(-720);

    for (let i = 1; i < MERIDIAN_ZONES.length; i += 1) {
      const prev = MERIDIAN_ZONES[i - 1]!;
      const curr = MERIDIAN_ZONES[i]!;
      expect(curr.offsetMinutes).toBeLessThan(prev.offsetMinutes);
    }
  });

  it('reports zero arrived before Kiritimati and 1 at exact UTC+14 start', () => {
    const before = computeMidnightWaveState(WAVE_START_UTC_MS - 1_000);
    expect(before.arrivedCount).toBe(0);
    expect(before.activeZone).toBeNull();
    expect(before.nextZone?.id).toBe('utc+1400');

    const start = computeMidnightWaveState(WAVE_START_UTC_MS);
    expect(start.arrivedCount).toBe(1);
    expect(start.activeZone?.city).toBe('Kiritimati');
    expect(start.nextZone?.id).toBe('utc+1345');
  });

  it('reaches Prime Meridian London at exact UTC midnight 2027', () => {
    const state = computeMidnightWaveState(NEW_YEAR_2027_UTC_MS);
    expect(state.activeZone?.id).toBe('utc+0000');
    expect(state.arrivedCount).toBe(24);
    expect(state.midnightLongitudeDeg).toBeCloseTo(0, 5);
  });

  it('completes all 38 offsets at Baker Island 26 hours after Kiritimati', () => {
    const end = computeMidnightWaveState(WAVE_END_UTC_MS);
    expect(end.arrivedCount).toBe(38);
    expect(end.progressRatio).toBe(1);
    expect(end.activeZone?.id).toBe('utc-1200');
    expect(end.nextZone).toBeNull();
  });

  it('round-trips scrubber hours cleanly across the 26-hour window', () => {
    const midUtc = scrubberHoursToUtcMs(14);
    expect(midUtc).toBe(NEW_YEAR_2027_UTC_MS);
    expect(utcMsToScrubberHours(midUtc)).toBe(14);
    expect(utcMsToScrubberHours(WAVE_END_UTC_MS + 10_000)).toBe(WAVE_DURATION_HOURS);
  });
});
