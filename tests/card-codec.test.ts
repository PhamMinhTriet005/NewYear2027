import { describe, expect, it } from 'vitest';
import {
  decodeDispatchHash,
  encodeDispatchHash,
  normalizeDispatchPayload,
} from '../src/core/card-codec.ts';

describe('wax-sealed dispatch URL hash codec', () => {
  it('round-trips international Unicode dispatches losslessly', () => {
    const payload = normalizeDispatchPayload({
      recipient: 'Elena & Kenji',
      sender: 'Soren in Reykjavik',
      city: 'Zurich · UTC+01:00',
      message: 'Bonne Annee 2027 — may every meridian bring quiet wonder, clarity, and courage.',
      emblem: 'armillary',
      seal: 'terra38',
    });

    const hash = encodeDispatchHash(payload);
    expect(hash.startsWith('#card=')).toBe(true);

    const decoded = decodeDispatchHash(hash);
    expect(decoded).toEqual(payload);
  });

  it('strips control characters and enforces length caps', () => {
    const normalized = normalizeDispatchPayload({
      recipient: '  Ada\u0000Lovelace\u0007  ',
      message: 'A'.repeat(500),
      emblem: 'sirius',
      seal: 'mmxxvii',
    });

    expect(normalized.recipient).toBe('AdaLovelace');
    expect(normalized.message.length).toBe(320);
  });

  it('rejects malformed, empty, or non-card hashes safely', () => {
    expect(decodeDispatchHash('')).toBeNull();
    expect(decodeDispatchHash('#act-two')).toBeNull();
    expect(decodeDispatchHash('#card=!!!invalid!!!')).toBeNull();
    expect(decodeDispatchHash('#card=' + 'a'.repeat(5000))).toBeNull();
  });
});
