import { describe, expect, it } from 'vitest';
import {
  BRONZE_BELL_PARTIALS,
  CARILLON_SCALE,
  clampPan,
  computeBellPartialFrequencies,
  speedOfSoundDelaySec,
} from '../src/core/audio-math.ts';

describe('procedural Web Audio acoustic math', () => {
  it('provides 10 ascending inharmonic bronze bell partials', () => {
    expect(BRONZE_BELL_PARTIALS).toHaveLength(10);
    const freqs = computeBellPartialFrequencies(220);
    expect(freqs[0]).toBe(110);
    expect(freqs[2]).toBe(220);
    for (let i = 1; i < freqs.length; i += 1) {
      expect(freqs[i]!).toBeGreaterThan(freqs[i - 1]!);
    }
  });

  it('orders the 8-key pentatonic carillon scale strictly upward', () => {
    expect(CARILLON_SCALE).toHaveLength(8);
    for (let i = 1; i < CARILLON_SCALE.length; i += 1) {
      expect(CARILLON_SCALE[i]!.frequencyHz).toBeGreaterThan(CARILLON_SCALE[i - 1]!.frequencyHz);
    }
  });

  it('clamps stereo panning and speed-of-sound delays within physical bounds', () => {
    expect(clampPan(-1)).toBe(-0.82);
    expect(clampPan(0.5)).toBe(0);
    expect(clampPan(2)).toBe(0.82);

    expect(speedOfSoundDelaySec(0)).toBe(0.36);
    expect(speedOfSoundDelaySec(1)).toBe(0.14);
  });
});
