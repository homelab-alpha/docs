// ULID generator logic (github.com/ulid/spec), without the DOM, so the unit
// tests can run it in Node.js (tests/unit/ulid_generator.test.ts). The page
// is ulid_generator.ts; the documentation is
// content/<language>/docs/linux/tools/ulid_generator.md.
//
// A ULID is 128 bits: 48 bits of Unix time in milliseconds and 80 random
// bits, written as 26 characters of Crockford's Base32. ULIDs sort by time as
// text. Monotonic ULIDs made in the same millisecond add 1 to the random part
// of the previous one, so they also sort in the order they were made.
import { cryptoSource, randomBytes, type RandomSource } from "../security-shared/random.ts";

// Crockford's Base32: no I, L, O, or U.
export const ALPHABET = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";
export const LENGTH = 26;
// The largest time a ULID can hold: 2^48 - 1 milliseconds (the year 10889).
export const MAX_TIME = 2 ** 48 - 1;

export const OUTPUTS = ["raw", "json", "yaml"] as const;
export type Output = (typeof OUTPUTS)[number];

export const MIN_QUANTITY = 1;
export const MAX_QUANTITY = 500;
export const DEFAULT_QUANTITY = 5;

// The state of a page: the time and random part of the last ULID, for
// monotonic ULIDs.
export interface UlidState {
  now: () => number;
  source: RandomSource;
  lastTime: number;
  lastRandom: Uint8Array;
}

export function createState(now: () => number = Date.now, source: RandomSource = cryptoSource): UlidState {
  return { now, source, lastTime: -1, lastRandom: new Uint8Array(10) };
}

// The 26 characters of 16 bytes: 130 bits of output for 128 bits of input, so
// the first character only holds the top 3 bits (0 to 7).
export function encode(bytes: Uint8Array): string {
  let text = "";
  let buffer = 0;
  let bits = 2; // two leading zero bits pad 128 to 130
  for (const byte of bytes) {
    buffer = (buffer << 8) | byte;
    bits += 8;
    while (bits >= 5) {
      bits -= 5;
      text += ALPHABET[(buffer >> bits) & 31];
    }
    buffer &= (1 << bits) - 1;
  }
  return text;
}

// The 16 bytes of a ULID, in upper or lower case. Null for anything that is
// not 26 characters of Crockford's Base32 starting with 0 to 7.
export function decodeBytes(text: string): Uint8Array | null {
  const s = text.trim().toUpperCase();
  if (s.length !== LENGTH || !/^[0-7][0-9A-HJKMNP-TV-Z]{25}$/.test(s)) return null;
  const bytes = new Uint8Array(16);
  let buffer = 0;
  let bits = -2; // drop the two padding bits of the first character
  let index = 0;
  for (const char of s) {
    const value = ALPHABET.indexOf(char);
    if (bits < 0) {
      buffer = value & 7;
      bits = 3;
      continue;
    }
    buffer = (buffer << 5) | value;
    bits += 5;
    if (bits >= 8) {
      bits -= 8;
      bytes[index++] = (buffer >> bits) & 0xff;
      buffer &= (1 << bits) - 1;
    }
  }
  return bytes;
}

// Adds 1 to the 80-bit random part; false when it overflows.
function increment(random: Uint8Array): boolean {
  for (let i = random.length - 1; i >= 0; i--) {
    const value = (random[i] ?? 0) + 1;
    random[i] = value & 0xff;
    if (value <= 0xff) return true;
  }
  return false;
}

function bytesOf(time: number, random: Uint8Array): Uint8Array {
  const bytes = new Uint8Array(16);
  let t = time;
  for (let i = 5; i >= 0; i--) {
    bytes[i] = t % 256;
    t = Math.floor(t / 256);
  }
  bytes.set(random, 6);
  return bytes;
}

// One ULID. Monotonic: in the same millisecond (or when the clock goes back),
// the random part of the last ULID plus 1. If that overflows (after 2^80 ULIDs
// in one millisecond), the next millisecond starts with a new random part.
export function next(state: UlidState, monotonic: boolean): string {
  let time = Math.min(MAX_TIME, Math.max(0, Math.floor(state.now())));
  let random: Uint8Array;
  if (monotonic && time <= state.lastTime) {
    time = state.lastTime;
    random = state.lastRandom.slice();
    if (!increment(random)) {
      time = Math.min(MAX_TIME, time + 1);
      random = randomBytes(10, state.source);
    }
  } else {
    random = randomBytes(10, state.source);
  }
  state.lastTime = Math.max(state.lastTime, time);
  state.lastRandom = random;
  return encode(bytesOf(time, random));
}

export function clampQuantity(value: string | number): number {
  const n = typeof value === "number" ? value : Number.parseInt(value, 10);
  if (!Number.isFinite(n)) return DEFAULT_QUANTITY;
  return Math.min(MAX_QUANTITY, Math.max(MIN_QUANTITY, Math.trunc(n)));
}

export function generate(state: UlidState, quantity: number, monotonic: boolean): string[] {
  return Array.from({ length: clampQuantity(quantity) }, () => next(state, monotonic));
}

// The list as raw lines, a JSON array, or a YAML list.
export function output(list: string[], kind: Output): string {
  if (kind === "json") return JSON.stringify(list, null, 2);
  if (kind === "yaml") return list.map((ulid) => `- "${ulid}"`).join("\n");
  return list.join("\n");
}

export interface Decoded {
  ulid: string;
  // Unix time in milliseconds.
  time: number;
  // The 16 random characters.
  random: string;
  // The same 128 bits as a UUID (8-4-4-4-12 hex).
  uuid: string;
}

export function decode(text: string): Decoded | null {
  const bytes = decodeBytes(text);
  if (!bytes) return null;
  const ulid = encode(bytes);
  let time = 0;
  for (let i = 0; i < 6; i++) time = time * 256 + (bytes[i] ?? 0);
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
  const uuid = `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
  return { ulid, time, random: ulid.slice(10), uuid };
}
