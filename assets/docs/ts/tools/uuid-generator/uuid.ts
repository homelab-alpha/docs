// UUID generator logic (RFC 9562), without the DOM, so the unit tests can run
// it in Node.js (tests/unit/uuid_generator.test.ts). The page is
// uuid_generator.ts; the documentation is
// content/<language>/docs/linux/tools/uuid_generator.md.
//
// Versions: 1 and 6 (time and a random node), 3 and 5 (a namespace and a name,
// with MD5 and SHA-1), 4 (random), 7 (Unix time in milliseconds, sortable),
// and the NIL and Max UUIDs. The 60-bit timestamps of versions 1 and 6 are
// computed with 16-bit limbs, not BigInt, so they work in every browser.
import { md5 } from "../security-shared/md5.ts";
import { cryptoSource, randomBelow, randomBytes, type RandomSource } from "../security-shared/random.ts";

export const VERSIONS = ["v1", "v3", "v4", "v5", "v6", "v7", "nil", "max"] as const;
export type Version = (typeof VERSIONS)[number];
export const OUTPUTS = ["raw", "json", "yaml"] as const;
export type Output = (typeof OUTPUTS)[number];

export const MIN_QUANTITY = 1;
export const MAX_QUANTITY = 500;
export const DEFAULT_QUANTITY = 5;
export const MAX_NAME_LENGTH = 1024;

// The namespaces of RFC 9562, section 6.6.
export const NAMESPACES = {
  dns: "6ba7b810-9dad-11d1-80b4-00c04fd430c8",
  url: "6ba7b811-9dad-11d1-80b4-00c04fd430c8",
  oid: "6ba7b812-9dad-11d1-80b4-00c04fd430c8",
  x500: "6ba7b814-9dad-11d1-80b4-00c04fd430c8",
} as const;

// An i18n key (uuid_error_*) for input that gives no UUID.
export class UuidError extends Error {
  readonly key: string;
  constructor(key: string) {
    super(key);
    this.key = key;
  }
}

// --- Bytes and text -------------------------------------------------------

const hex = (bytes: Uint8Array) => Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");

// The canonical form: 8-4-4-4-12 lowercase hex digits.
export function stringify(bytes: Uint8Array): string {
  const h = hex(bytes);
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}

// The 16 bytes of a UUID in any common spelling: with or without hyphens or
// braces, upper or lower case, or as urn:uuid:. Null for anything else.
export function parse(text: string): Uint8Array | null {
  let s = text.trim().toLowerCase();
  if (s.startsWith("urn:uuid:")) s = s.slice(9);
  if (s.startsWith("{") && s.endsWith("}")) s = s.slice(1, -1);
  if (/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(s)) s = s.replace(/-/g, "");
  if (!/^[0-9a-f]{32}$/.test(s)) return null;
  return Uint8Array.from({ length: 16 }, (_, i) => Number.parseInt(s.slice(i * 2, i * 2 + 2), 16));
}

// Sets the version (high nibble of byte 6) and the RFC 9562 variant (10xx in
// byte 8).
function mark(bytes: Uint8Array, version: number): Uint8Array {
  bytes[6] = ((bytes[6] ?? 0) & 0x0f) | (version << 4);
  bytes[8] = ((bytes[8] ?? 0) & 0x3f) | 0x80;
  return bytes;
}

// --- 64-bit numbers as four 16-bit limbs (big-endian) -----------------------

type Limbs = [number, number, number, number];

const at = (a: Limbs, i: number) => a[i] ?? 0;

function limbsOf(n: number): Limbs {
  const limbs: Limbs = [0, 0, 0, 0];
  for (let i = 3; i >= 0; i--) {
    limbs[i] = n % 65536;
    n = Math.floor(n / 65536);
  }
  return limbs;
}

function limbsFromHex(text: string): Limbs {
  const h = text.padStart(16, "0");
  return [0, 1, 2, 3].map((i) => Number.parseInt(h.slice(i * 4, i * 4 + 4), 16)) as Limbs;
}

function add(a: Limbs, b: Limbs): Limbs {
  const out: Limbs = [0, 0, 0, 0];
  let carry = 0;
  for (let i = 3; i >= 0; i--) {
    const sum = at(a, i) + at(b, i) + carry;
    out[i] = sum % 65536;
    carry = Math.floor(sum / 65536);
  }
  return out;
}

function subtract(a: Limbs, b: Limbs): Limbs {
  const out: Limbs = [0, 0, 0, 0];
  let borrow = 0;
  for (let i = 3; i >= 0; i--) {
    let diff = at(a, i) - at(b, i) - borrow;
    borrow = diff < 0 ? 1 : 0;
    if (diff < 0) diff += 65536;
    out[i] = diff;
  }
  return out;
}

function multiply(a: Limbs, k: number): Limbs {
  const out: Limbs = [0, 0, 0, 0];
  let carry = 0;
  for (let i = 3; i >= 0; i--) {
    const product = at(a, i) * k + carry;
    out[i] = product % 65536;
    carry = Math.floor(product / 65536);
  }
  return out;
}

function divide(a: Limbs, k: number): Limbs {
  const out: Limbs = [0, 0, 0, 0];
  let rest = 0;
  for (let i = 0; i < 4; i++) {
    const value = rest * 65536 + at(a, i);
    out[i] = Math.floor(value / k);
    rest = value % k;
  }
  return out;
}

const compare = (a: Limbs, b: Limbs) => {
  for (let i = 0; i < 4; i++) if (at(a, i) !== at(b, i)) return at(a, i) < at(b, i) ? -1 : 1;
  return 0;
};

const toNumber = (a: Limbs) => ((a[0] * 65536 + a[1]) * 65536 + a[2]) * 65536 + a[3];
const toHex = (a: Limbs, digits: number) =>
  a
    .map((limb) => limb.toString(16).padStart(4, "0"))
    .join("")
    .slice(-digits);

// 100-nanosecond intervals between 1582-10-15 (the Gregorian epoch of UUIDs)
// and 1970-01-01.
const GREGORIAN_OFFSET = limbsFromHex("01b21dd213814000");

// --- Generators -----------------------------------------------------------

// The state of a page: the last timestamps (so UUIDs of versions 1, 6, and 7
// keep increasing), and the random node and clock sequence of versions 1 and
// 6. RFC 9562 recommends a random node with the multicast bit set instead of
// a MAC address.
export interface UuidState {
  now: () => number;
  source: RandomSource;
  node: Uint8Array;
  clockSequence: number;
  lastTicks: Limbs;
  lastMs: number;
  counter: number;
}

export function createState(now: () => number = Date.now, source: RandomSource = cryptoSource): UuidState {
  const node = randomBytes(6, source);
  node[0] = (node[0] ?? 0) | 0x01;
  return {
    now,
    source,
    node,
    clockSequence: randomBelow(0x4000, source),
    lastTicks: [0, 0, 0, 0],
    lastMs: -1,
    counter: 0,
  };
}

// The next Gregorian timestamp in 100-ns intervals, always higher than the
// last one of this page.
function nextTicks(state: UuidState): Limbs {
  let ticks = add(multiply(limbsOf(state.now()), 10000), GREGORIAN_OFFSET);
  if (compare(ticks, state.lastTicks) <= 0) ticks = add(state.lastTicks, [0, 0, 0, 1]);
  state.lastTicks = ticks;
  return ticks;
}

function timeBased(state: UuidState, version: 1 | 6): Uint8Array {
  const t = toHex(nextTicks(state), 15);
  const time = version === 1 ? `${t.slice(7)}${t.slice(3, 7)}1${t.slice(0, 3)}` : `${t.slice(0, 12)}6${t.slice(12)}`;
  const bytes = new Uint8Array(16);
  for (let i = 0; i < 8; i++) bytes[i] = Number.parseInt(time.slice(i * 2, i * 2 + 2), 16);
  bytes[8] = 0x80 | ((state.clockSequence >> 8) & 0x3f);
  bytes[9] = state.clockSequence & 0xff;
  bytes.set(state.node, 10);
  return bytes;
}

// Version 7: 48 bits of Unix time in milliseconds, then a 12-bit counter that
// starts at a random value below 2048 in every new millisecond (RFC 9562,
// method 1), then 62 random bits. UUIDs made in the same millisecond still
// sort in the order they were made.
function v7(state: UuidState): Uint8Array {
  let ms = state.now();
  if (ms <= state.lastMs) {
    ms = state.lastMs;
    state.counter += 1;
    if (state.counter > 0xfff) {
      ms += 1;
      state.counter = randomBelow(0x800, state.source);
    }
  } else {
    state.counter = randomBelow(0x800, state.source);
  }
  state.lastMs = ms;
  const bytes = randomBytes(16, state.source);
  const time = toHex(limbsOf(ms), 12);
  for (let i = 0; i < 6; i++) bytes[i] = Number.parseInt(time.slice(i * 2, i * 2 + 2), 16);
  bytes[6] = 0x70 | (state.counter >> 8);
  bytes[7] = state.counter & 0xff;
  return mark(bytes, 7);
}

// SHA-1 for version 5. A parameter, so Node.js and the browser can both use
// WebCrypto.
export type Sha1 = (data: Uint8Array<ArrayBuffer>) => Promise<ArrayBuffer>;
export const webSha1: Sha1 = (data) => crypto.subtle.digest("SHA-1", data);

// Version 3 or 5: the hash of the namespace and the name (as UTF-8).
async function nameBased(version: 3 | 5, namespace: string, name: string, sha1: Sha1): Promise<Uint8Array> {
  const space = parse(namespace);
  if (!space) throw new UuidError("uuid_error_namespace");
  if ([...name].length > MAX_NAME_LENGTH) throw new UuidError("uuid_error_name_length");
  const encoded = new TextEncoder().encode(name);
  const data = new Uint8Array(16 + encoded.length);
  data.set(space);
  data.set(encoded, 16);
  const digest = version === 3 ? md5(data) : new Uint8Array(await sha1(data));
  return mark(digest.slice(0, 16), version);
}

export interface GenerateOptions {
  version: Version;
  quantity: number;
  namespace: string;
  name: string;
}

// Whether a version always gives the same UUID, so the quantity is 1.
export const isFixed = (version: Version) => ["v3", "v5", "nil", "max"].includes(version);

export function clampQuantity(value: string | number): number {
  const n = typeof value === "number" ? value : Number.parseInt(value, 10);
  if (!Number.isFinite(n)) return DEFAULT_QUANTITY;
  return Math.min(MAX_QUANTITY, Math.max(MIN_QUANTITY, Math.trunc(n)));
}

// The UUIDs in canonical form.
export async function generate(options: GenerateOptions, state: UuidState, sha1: Sha1 = webSha1): Promise<string[]> {
  const { version } = options;
  switch (version) {
    case "nil":
      return [stringify(new Uint8Array(16))];
    case "max":
      return [stringify(new Uint8Array(16).fill(0xff))];
    case "v3":
      return [stringify(await nameBased(3, options.namespace, options.name, sha1))];
    case "v5":
      return [stringify(await nameBased(5, options.namespace, options.name, sha1))];
    default: {
      const count = clampQuantity(options.quantity);
      return Array.from({ length: count }, () => {
        if (version === "v1") return stringify(timeBased(state, 1));
        if (version === "v6") return stringify(timeBased(state, 6));
        if (version === "v7") return stringify(v7(state));
        return stringify(mark(randomBytes(16, state.source), 4));
      });
    }
  }
}

// --- Format and output ----------------------------------------------------

export interface FormatOptions {
  uppercase: boolean;
  noHyphens: boolean;
  braces: boolean;
}

export function format(uuid: string, options: FormatOptions): string {
  let s = options.noHyphens ? uuid.replace(/-/g, "") : uuid;
  if (options.uppercase) s = s.toUpperCase();
  return options.braces ? `{${s}}` : s;
}

// The list as raw lines, a JSON array, or a YAML list. YAML strings are
// quoted, because a UUID in braces would read as a mapping.
export function output(list: string[], kind: Output): string {
  if (kind === "json") return JSON.stringify(list, null, 2);
  if (kind === "yaml") return list.map((uuid) => `- "${uuid}"`).join("\n");
  return list.join("\n");
}

// The random bits in one UUID of a version (versions 1 and 6 have a random
// node and clock sequence per page, not per UUID).
export function randomBits(version: Version): number {
  if (version === "v4") return 122;
  if (version === "v7") return 62;
  return 0;
}

// --- Decoder --------------------------------------------------------------

export type Variant = "ncs" | "rfc" | "microsoft" | "future";

export interface Decoded {
  uuid: string;
  special: "nil" | "max" | null;
  version: number;
  variant: Variant;
  // Unix time in milliseconds, for versions 1, 6, and 7.
  time: number | null;
}

export function decode(text: string): Decoded | null {
  const bytes = parse(text);
  if (!bytes) return null;
  const uuid = stringify(bytes);
  if (bytes.every((b) => b === 0)) return { uuid, special: "nil", version: 0, variant: "ncs", time: null };
  if (bytes.every((b) => b === 0xff)) return { uuid, special: "max", version: 15, variant: "future", time: null };
  const v8 = (bytes[8] ?? 0) >> 4;
  const variant: Variant = v8 < 8 ? "ncs" : v8 < 12 ? "rfc" : v8 < 14 ? "microsoft" : "future";
  const version = (bytes[6] ?? 0) >> 4;
  const h = hex(bytes);
  let time: number | null = null;
  if (variant === "rfc" && (version === 1 || version === 6)) {
    const ticks = limbsFromHex(
      version === 1 ? `${h.slice(13, 16)}${h.slice(8, 12)}${h.slice(0, 8)}` : `${h.slice(0, 12)}${h.slice(13, 16)}`,
    );
    if (compare(ticks, GREGORIAN_OFFSET) >= 0) time = toNumber(divide(subtract(ticks, GREGORIAN_OFFSET), 10000));
  } else if (variant === "rfc" && version === 7) {
    time = Number.parseInt(h.slice(0, 12), 16);
  }
  return { uuid, special: null, version, variant, time };
}
