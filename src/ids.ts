/**
 * Time-sortable and opaque ids — from iQ-iUX `src/lib/global/server/ids.ts`
 * (verbatim math; the iUX-specific PUBLIC_PREFIXES table stays app-side).
 * Worker-safe and browser-safe: randomness comes from `globalThis.crypto`
 * (WebCrypto), no `node:crypto`, no imports.
 */

/** UUIDv7: 48-bit big-endian unix-ms timestamp + random, version 7, RFC variant. */
export function uuid7(now: number = Date.now()): string {
  const b = new Uint8Array(16)
  globalThis.crypto.getRandomValues(b)
  b[0] = Number((BigInt(now) >> 40n) & 0xffn)
  b[1] = Number((BigInt(now) >> 32n) & 0xffn)
  b[2] = Number((BigInt(now) >> 24n) & 0xffn)
  b[3] = Number((now >> 16) & 0xff)
  b[4] = Number((now >> 8) & 0xff)
  b[5] = Number(now & 0xff)
  b[6] = ((b[6] ?? 0) & 0x0f) | 0x70 // version 7
  b[8] = ((b[8] ?? 0) & 0x3f) | 0x80 // RFC variant
  const h = Array.from(b)
    .map((x) => x.toString(16).padStart(2, '0'))
    .join('')
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`
}

/** Lowercase digits + consonant-only letters — no `01ilo` lookalikes, safe in URLs. */
const ALPHABET = 'abcdefghijkmnpqrstuvwxyz0123456789'

/** `prefix_<n random chars>` — short opaque public id (`usr_kx2mq8vr0pt4`). */
export function publicId(prefix: string, len = 12): string {
  const b = new Uint8Array(len)
  globalThis.crypto.getRandomValues(b)
  const s = Array.from(b)
    .map((x) => ALPHABET[x % ALPHABET.length])
    .join('')
  return `${prefix}_${s}`
}
