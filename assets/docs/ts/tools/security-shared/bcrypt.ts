// bcrypt (Provos and Mazières, 1999; the OpenBSD $2b$ version), without the
// DOM, for the Bcrypt tool and its Web Worker. Not in WebCrypto, so this is
// the site's own code, tested against the OpenBSD and OpenWall test vectors
// and hashes made with the Python bcrypt package in
// tests/unit/security_bcrypt.test.ts.
//
// The password is read as UTF-8 with a closing NUL byte; bcrypt uses at most
// 72 bytes of it ($2b$ cuts there, which is also what $2a$ and $2y$ do for
// passwords of up to 255 bytes).
import { PI_HEX } from "./blowfish_pi.ts";

export const MIN_COST = 4;
export const MAX_COST = 31;
export const MAX_BYTES = 72;

// The Base64 alphabet of bcrypt (not the usual one).
const ALPHABET = "./ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
// "OrpheanBeholderScryDoubt", the text that bcrypt encrypts 64 times.
const MAGIC = [0x4f727068, 0x65616e42, 0x65686f6c, 0x64657253, 0x63727944, 0x6f756274];

const INITIAL = Uint32Array.from({ length: 18 + 1024 }, (_, i) => Number.parseInt(PI_HEX.slice(i * 8, i * 8 + 8), 16));

// --- Base64 of bcrypt (no padding) ------------------------------------------

export function encode64(bytes: Uint8Array, length: number): string {
  let out = "";
  let i = 0;
  const get = (n: number) => bytes[n] ?? 0;
  while (i < length) {
    let c = get(i++);
    out += ALPHABET[(c >> 2) & 0x3f];
    c = (c & 0x03) << 4;
    if (i >= length) {
      out += ALPHABET[c & 0x3f];
      break;
    }
    let d = get(i++);
    c |= (d >> 4) & 0x0f;
    out += ALPHABET[c & 0x3f];
    c = (d & 0x0f) << 2;
    if (i >= length) {
      out += ALPHABET[c & 0x3f];
      break;
    }
    d = get(i++);
    c |= (d >> 6) & 0x03;
    out += ALPHABET[c & 0x3f];
    out += ALPHABET[d & 0x3f];
  }
  return out;
}

// The bytes of bcrypt Base64 text; null for a character outside the alphabet.
export function decode64(text: string, length: number): Uint8Array | null {
  const out: number[] = [];
  const value = (i: number) => (i < text.length ? ALPHABET.indexOf(text.charAt(i)) : -1);
  let i = 0;
  while (i < text.length - 1 && out.length < length) {
    const c1 = value(i++);
    const c2 = value(i++);
    if (c1 < 0 || c2 < 0) return null;
    out.push(((c1 << 2) | ((c2 & 0x30) >> 4)) & 0xff);
    if (out.length >= length || i >= text.length) break;
    const c3 = value(i++);
    if (c3 < 0) return null;
    out.push((((c2 & 0x0f) << 4) | ((c3 & 0x3c) >> 2)) & 0xff);
    if (out.length >= length || i >= text.length) break;
    const c4 = value(i++);
    if (c4 < 0) return null;
    out.push((((c3 & 0x03) << 6) | c4) & 0xff);
  }
  return Uint8Array.from(out);
}

// --- Blowfish -----------------------------------------------------------------

interface State {
  p: Uint32Array;
  s: Uint32Array;
}

function encipher(state: State, lr: Uint32Array, offset: number): void {
  const { p, s } = state;
  const at = (a: Uint32Array, i: number) => a[i] ?? 0;
  let l = at(lr, offset) ^ at(p, 0);
  let r = at(lr, offset + 1);
  for (let i = 1; i <= 16; i += 2) {
    let n = (at(s, l >>> 24) + at(s, 0x100 | ((l >>> 16) & 0xff))) | 0;
    n = (n ^ at(s, 0x200 | ((l >>> 8) & 0xff))) | 0;
    n = (n + at(s, 0x300 | (l & 0xff))) | 0;
    r ^= n ^ at(p, i);
    n = (at(s, r >>> 24) + at(s, 0x100 | ((r >>> 16) & 0xff))) | 0;
    n = (n ^ at(s, 0x200 | ((r >>> 8) & 0xff))) | 0;
    n = (n + at(s, 0x300 | (r & 0xff))) | 0;
    l ^= n ^ at(p, i + 1);
  }
  lr[offset] = r ^ at(p, 17);
  lr[offset + 1] = l;
}

// The next 32 bits of a byte stream that wraps around.
function streamWord(data: Uint8Array, offset: { at: number }): number {
  let word = 0;
  for (let i = 0; i < 4; i++) {
    word = (word << 8) | (data[offset.at] ?? 0);
    offset.at = (offset.at + 1) % data.length;
  }
  return word;
}

// Blowfish's key schedule, with the salt mixed in when given (the "expensive
// key schedule" of bcrypt).
function expand(state: State, key: Uint8Array, salt: Uint8Array | null): void {
  const keyOffset = { at: 0 };
  for (let i = 0; i < 18; i++) state.p[i] = (state.p[i] ?? 0) ^ streamWord(key, keyOffset);
  const saltOffset = { at: 0 };
  const lr = new Uint32Array(2);
  const step = (target: Uint32Array, i: number) => {
    if (salt) {
      lr[0] = (lr[0] ?? 0) ^ streamWord(salt, saltOffset);
      lr[1] = (lr[1] ?? 0) ^ streamWord(salt, saltOffset);
    }
    encipher(state, lr, 0);
    target[i] = lr[0] ?? 0;
    target[i + 1] = lr[1] ?? 0;
  };
  for (let i = 0; i < 18; i += 2) step(state.p, i);
  for (let i = 0; i < 1024; i += 2) step(state.s, i);
}

// --- bcrypt ---------------------------------------------------------------------

export function passwordBytes(password: string): Uint8Array {
  const encoded = new TextEncoder().encode(password);
  const key = new Uint8Array(Math.min(encoded.length + 1, MAX_BYTES));
  key.set(encoded.subarray(0, key.length));
  return key;
}

// Whether a password is longer than bcrypt uses (72 bytes, without the NUL).
export const tooLong = (password: string) => new TextEncoder().encode(password).length > MAX_BYTES;

// The 23 bytes of the raw bcrypt hash. Calls onRound between the 2^cost rounds
// when given, so a caller can show progress.
export function rawHash(key: Uint8Array, salt: Uint8Array, cost: number): Uint8Array {
  const state: State = { p: INITIAL.slice(0, 18), s: INITIAL.slice(18) };
  expand(state, key, salt);
  const rounds = 2 ** cost;
  for (let i = 0; i < rounds; i++) {
    expand(state, key, null);
    expand(state, salt, null);
  }
  const text = Uint32Array.from(MAGIC);
  for (let i = 0; i < 64; i++) for (let j = 0; j < 6; j += 2) encipher(state, text, j);
  const out = new Uint8Array(24);
  const view = new DataView(out.buffer);
  text.forEach((word, i) => view.setUint32(i * 4, word, false));
  return out.subarray(0, 23);
}

export interface Parts {
  version: "2a" | "2b" | "2y";
  cost: number;
  salt: string;
  hash: string;
}

const SHAPE = /^\$(2[aby])\$(\d{2})\$([./A-Za-z0-9]{22})([./A-Za-z0-9]{31})$/;

// The parts of a bcrypt hash, or null when it is not one, has a cost outside 4
// to 31, or has a salt that is not canonical: the 22nd salt character holds
// only 2 bits, so its other 4 bits must be 0 (Python's bcrypt refuses such a
// salt too).
export function parse(text: string): Parts | null {
  const m = SHAPE.exec(text.trim());
  if (!m) return null;
  const cost = Number(m[2]);
  if (cost < MIN_COST || cost > MAX_COST) return null;
  const salt = m[3] ?? "";
  if (ALPHABET.indexOf(salt.charAt(21)) % 16 !== 0) return null;
  return { version: m[1] as Parts["version"], cost, salt, hash: m[4] ?? "" };
}

// A bcrypt hash of a password with a salt of 16 bytes.
export function hash(password: string, salt: Uint8Array, cost: number, version: Parts["version"] = "2b"): string {
  if (!Number.isInteger(cost) || cost < MIN_COST || cost > MAX_COST) throw new RangeError("cost");
  if (salt.length !== 16) throw new RangeError("salt");
  const raw = rawHash(passwordBytes(password), salt, cost);
  return `$${version}$${String(cost).padStart(2, "0")}$${encode64(salt, 16)}${encode64(raw, 23)}`;
}

// Whether a password matches a bcrypt hash ($2a$, $2b$, or $2y$). Compares
// every character, so the time does not depend on where they differ.
export function verify(password: string, stored: string): boolean {
  const parts = parse(stored);
  if (!parts) return false;
  const salt = decode64(parts.salt, 16);
  if (!salt || salt.length !== 16) return false;
  const again = hash(password, salt, parts.cost, parts.version);
  const expected = stored.trim();
  let diff = again.length ^ expected.length;
  for (let i = 0; i < Math.max(again.length, expected.length); i++) {
    diff |= again.charCodeAt(i) ^ expected.charCodeAt(i);
  }
  return diff === 0;
}
