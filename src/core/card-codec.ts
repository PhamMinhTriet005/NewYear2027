export type DispatchEmblem = 'sirius' | 'armillary' | 'compass';
export type DispatchSeal = 'mmxxvii' | 'zero-hour' | 'terra38';

export interface DispatchPayload {
  readonly recipient: string;
  readonly sender: string;
  readonly city: string;
  readonly message: string;
  readonly emblem: DispatchEmblem;
  readonly seal: DispatchSeal;
}

const VALID_EMBLEMS = new Set<DispatchEmblem>(['sirius', 'armillary', 'compass']);
const VALID_SEALS = new Set<DispatchSeal>(['mmxxvii', 'zero-hour', 'terra38']);
const CARD_PREFIX = '#card=';

function sanitizeText(input: unknown, maxLength: number): string {
  if (typeof input !== 'string') {
    return '';
  }
  // Strip ASCII control characters except standard space and newline.
  let cleaned = '';
  for (let i = 0; i < input.length; i += 1) {
    const code = input.charCodeAt(i);
    if (code === 10 || (code >= 32 && code !== 127)) {
      cleaned += input[i];
    }
  }
  return cleaned.trim().slice(0, maxLength);
}

function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i] ?? 0);
  }
  const base64 = typeof btoa === 'function' ? btoa(binary) : Buffer.from(bytes).toString('base64');
  return base64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function base64UrlToBytes(encoded: string): Uint8Array | null {
  if (!/^[A-Za-z0-9_-]+$/.test(encoded) || encoded.length > 4096) {
    return null;
  }
  const padded =
    encoded.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - (encoded.length % 4)) % 4);
  try {
    if (typeof atob === 'function') {
      const binary = atob(padded);
      const out = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i += 1) {
        out[i] = binary.charCodeAt(i);
      }
      return out;
    }
    return new Uint8Array(Buffer.from(padded, 'base64'));
  } catch {
    return null;
  }
}

export function normalizeDispatchPayload(raw: Partial<DispatchPayload>): DispatchPayload {
  const emblem = VALID_EMBLEMS.has(raw.emblem as DispatchEmblem)
    ? (raw.emblem as DispatchEmblem)
    : 'sirius';
  const seal = VALID_SEALS.has(raw.seal as DispatchSeal) ? (raw.seal as DispatchSeal) : 'mmxxvii';

  return {
    recipient: sanitizeText(raw.recipient, 64) || 'Fellow Traveler',
    sender: sanitizeText(raw.sender, 64) || 'The Meridian Observatory',
    city: sanitizeText(raw.city, 48) || 'Prime Meridian · UTC+00:00',
    message:
      sanitizeText(raw.message, 320) ||
      'May the turning of 2027 find your skies clear, your work unhurried, and your compass steady.',
    emblem,
    seal,
  };
}

export function encodeDispatchHash(payload: DispatchPayload): string {
  const clean = normalizeDispatchPayload(payload);
  const compact = {
    r: clean.recipient,
    s: clean.sender,
    c: clean.city,
    m: clean.message,
    e: clean.emblem,
    x: clean.seal,
  };
  const bytes = new TextEncoder().encode(JSON.stringify(compact));
  return `${CARD_PREFIX}${bytesToBase64Url(bytes)}`;
}

export function decodeDispatchHash(hash: string): DispatchPayload | null {
  if (!hash.startsWith(CARD_PREFIX)) {
    return null;
  }
  const encoded = hash.slice(CARD_PREFIX.length);
  const bytes = base64UrlToBytes(encoded);
  if (!bytes) {
    return null;
  }
  try {
    const parsed: unknown = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes));
    if (typeof parsed !== 'object' || parsed === null) {
      return null;
    }
    const record = parsed as Record<string, unknown>;
    if (typeof record.m !== 'string' || record.m.trim().length === 0) {
      return null;
    }
    return normalizeDispatchPayload({
      recipient: typeof record.r === 'string' ? record.r : undefined,
      sender: typeof record.s === 'string' ? record.s : undefined,
      city: typeof record.c === 'string' ? record.c : undefined,
      message: record.m,
      emblem: record.e as DispatchEmblem,
      seal: record.x as DispatchSeal,
    });
  } catch {
    return null;
  }
}
