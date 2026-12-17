// The logic of the IP calculator, without the DOM: it parses an IPv4 or IPv6
// address with a prefix length or a netmask, and works out the network, the
// range, the type of the address, the reverse DNS zone, and the subnets. IPv4
// uses numbers; IPv6 uses BigInt (without BigInt, IPv6 gives the error
// ip_no_bigint). Tested by tests/unit/ip.test.ts.
import { fill } from "../../lib/text.ts";

export const MAX_LENGTH = 100;
export const MAX_SUBNETS = 64;
export const MAX_SPLIT = 16;

// Arithmetic on number (IPv4) or bigint (IPv6), so the code that works on
// either family is written once.
export interface Arith<N> {
  zero: N;
  one: N;
  of(n: number): N;
  pow(k: number): N;
  add(a: N, b: N): N;
  sub(a: N, b: N): N;
  mod(a: N, b: N): N;
  lt(a: N, b: N): boolean;
}

const NUM: Arith<number> = {
  zero: 0,
  one: 1,
  of: (n) => n,
  pow: (k) => 2 ** k,
  add: (a, b) => a + b,
  sub: (a, b) => a - b,
  mod: (a, b) => a % b,
  lt: (a, b) => a < b,
};

const BIG: Arith<bigint> | null =
  typeof BigInt === "function"
    ? {
        zero: BigInt(0),
        one: BigInt(1),
        of: (n) => BigInt(n),
        pow: (k) => BigInt(2) ** BigInt(k),
        add: (a, b) => a + b,
        sub: (a, b) => a - b,
        mod: (a, b) => a % b,
        lt: (a, b) => a < b,
      }
    : null;

// An error with the i18n key of its message and the values for the message.
export class IpError extends Error {
  readonly key: string;
  readonly values: Record<string, string | number>;

  constructor(key: string, values: Record<string, string | number> = {}) {
    super(key);
    this.key = key;
    this.values = values;
  }
}

// IPv4: four decimal numbers from 0 to 255, without leading zeros.
export function parseV4(text: string): number | null {
  const parts = text.split(".");
  if (parts.length !== 4) return null;
  let value = 0;
  for (const part of parts) {
    if (!/^\d{1,3}$/.test(part)) return null;
    if (part.length > 1 && part[0] === "0") throw new IpError("ip_error_leading_zero", { 0: text });
    const n = Number(part);
    if (n > 255) return null;
    value = value * 256 + n;
  }
  return value;
}

export const v4Octets = (n: number): number[] => [24, 16, 8, 0].map((shift) => Math.floor(n / 2 ** shift) % 256);
export const v4ToString = (n: number): string => v4Octets(n).join(".");

function big(): Arith<bigint> {
  if (!BIG) throw new IpError("ip_no_bigint");
  return BIG;
}

// IPv6: eight groups of up to four hex digits, with at most one "::" and an
// optional IPv4 address at the end.
export function parseV6(text: string): bigint | null {
  const math = big();
  let address = text;
  const tail = /(\d+\.\d+\.\d+\.\d+)$/.exec(address);
  if (tail?.[1]) {
    const v4 = parseV4(tail[1]);
    if (v4 === null) return null;
    const high = Math.floor(v4 / 65536);
    address = `${address.slice(0, tail.index)}${high.toString(16)}:${(v4 % 65536).toString(16)}`;
  }
  const halves = address.split("::");
  if (halves.length > 2) return null;
  const groups = (half: string | undefined) => (half ? half.split(":") : []);
  const left = groups(halves[0]);
  const right = halves.length === 2 ? groups(halves[1]) : [];
  if (![...left, ...right].every((group) => /^[0-9a-f]{1,4}$/i.test(group))) return null;
  const count = left.length + right.length;
  if (halves.length === 2 ? count > 7 : count !== 8) return null;
  const all = [...left, ...Array<string>(8 - count).fill("0"), ...right];
  return all.reduce((value, group) => value * math.of(65536) + math.of(parseInt(group, 16)), math.zero);
}

export function v6Groups(n: bigint): number[] {
  const math = big();
  const groups: number[] = [];
  let value = n;
  for (let i = 0; i < 8; i++) {
    groups.unshift(Number(value % math.of(65536)));
    value /= math.of(65536);
  }
  return groups;
}

export const v6Expanded = (n: bigint): string =>
  v6Groups(n)
    .map((g) => g.toString(16).padStart(4, "0"))
    .join(":");

// The IPv4-mapped IPv6 form of an IPv4 address (RFC 4291, ::ffff:0:0/96), in
// hex groups: the short form (::ffff:c0a8:a0f) and the full form. Plain number
// math, so it works without BigInt.
export function v4Mapped(n: number): { short: string; full: string } {
  const high = Math.floor(n / 65536);
  const low = n % 65536;
  const pad = (x: number) => x.toString(16).padStart(4, "0");
  return {
    short: `::ffff:${high.toString(16)}:${low.toString(16)}`,
    full: `0000:0000:0000:0000:0000:ffff:${pad(high)}:${pad(low)}`,
  };
}

// The IPv4-mapped IPv6 rows of an IPv4 address: the address in short and full
// form, and its network (the prefix plus 96 bits).
export function mappedRows(number: number, prefix: number, t: Record<string, string>): [string, string][] {
  const text = (key: string) => t[key] ?? key;
  const address = v4Mapped(number);
  const network = v4Mapped(block(V4, number, prefix).network);
  return [
    [text("ip_row_address"), address.short],
    [text("ip_row_expanded"), address.full],
    [text("ip_row_network"), `${network.short}/${prefix + 96}`],
  ];
}

// The short form of RFC 5952: lowercase, no leading zeros, and "::" for the
// longest run of two or more zero groups (the first one on a tie).
export function v6ToString(n: bigint): string {
  const groups = v6Groups(n);
  const g = (i: number) => groups[i] ?? 0;
  if (groups.slice(0, 5).every((x) => x === 0) && g(5) === 0xffff) {
    return `::ffff:${v4ToString(g(6) * 65536 + g(7))}`;
  }
  let best = { start: -1, length: 0 };
  for (let i = 0; i < 8;) {
    if (g(i) !== 0) {
      i += 1;
      continue;
    }
    let j = i;
    while (j < 8 && g(j) === 0) j += 1;
    if (j - i > best.length) best = { start: i, length: j - i };
    i = j;
  }
  const hex = groups.map((x) => x.toString(16));
  if (best.length < 2) return hex.join(":");
  const head = hex.slice(0, best.start).join(":");
  const rest = hex.slice(best.start + best.length).join(":");
  return `${head}::${rest}`;
}

// A special range: its first address, prefix, type (i18n key ip_type_*), and RFC.
type TypeRange = readonly [string, number, string, string];

// Special ranges (RFC 6890 and the IANA registries), the most specific first.
const V4_TYPES: readonly TypeRange[] = [
  ["255.255.255.255", 32, "broadcast", "919"],
  ["0.0.0.0", 8, "this_network", "1122"],
  ["10.0.0.0", 8, "private", "1918"],
  ["100.64.0.0", 10, "shared", "6598"],
  ["127.0.0.0", 8, "loopback", "1122"],
  ["169.254.0.0", 16, "link_local", "3927"],
  ["172.16.0.0", 12, "private", "1918"],
  ["192.0.0.0", 24, "ietf", "6890"],
  ["192.0.2.0", 24, "documentation", "5737"],
  ["192.88.99.0", 24, "relay6to4", "7526"],
  ["192.168.0.0", 16, "private", "1918"],
  ["198.18.0.0", 15, "benchmark", "2544"],
  ["198.51.100.0", 24, "documentation", "5737"],
  ["203.0.113.0", 24, "documentation", "5737"],
  ["224.0.0.0", 4, "multicast", "5771"],
  ["240.0.0.0", 4, "reserved", "1112"],
];
const V6_TYPES: readonly TypeRange[] = [
  ["::", 128, "unspecified", "4291"],
  ["::1", 128, "loopback", "4291"],
  ["::ffff:0:0", 96, "mapped", "4291"],
  ["64:ff9b::", 96, "nat64", "6052"],
  ["100::", 64, "discard", "6666"],
  ["2001:db8::", 32, "documentation", "3849"],
  ["2001::", 32, "teredo", "4380"],
  ["2002::", 16, "sixtofour", "3056"],
  ["fc00::", 7, "ula", "4193"],
  ["fe80::", 10, "link_local", "4291"],
  ["ff00::", 8, "multicast", "4291"],
  ["2000::", 3, "global", "4291"],
];

export interface Family<N> {
  name: "IPv4" | "IPv6";
  bits: 32 | 128;
  math: Arith<N>;
  parse(text: string): N | null;
  format(n: N): string;
  // The labels of the reverse DNS name: octets (IPv4) or nibbles (IPv6).
  labels(n: N): string[];
  types: readonly TypeRange[];
  fallback: string;
}

const V4: Family<number> = {
  name: "IPv4",
  bits: 32,
  math: NUM,
  parse: parseV4,
  format: v4ToString,
  labels: (n) => v4Octets(n).map(String),
  types: V4_TYPES,
  fallback: "public",
};

const v6 = (): Family<bigint> => ({
  name: "IPv6",
  bits: 128,
  math: big(),
  parse: parseV6,
  format: v6ToString,
  labels: (n) => v6Expanded(n).replace(/:/g, "").split(""),
  types: V6_TYPES,
  fallback: "reserved",
});

interface AddressOf<V extends 4 | 6, N> {
  version: V;
  family: Family<N>;
  number: N;
  prefix: number;
  zone: string;
}

export type Address = AddressOf<4, number> | AddressOf<6, bigint>;

export function typeOf<N>(family: Family<N>, address: N): { key: string; rfc: string } {
  const { math } = family;
  for (const [base, prefix, key, rfc] of family.types) {
    const size = math.pow(family.bits - prefix);
    if (math.sub(address, math.mod(address, size)) === family.parse(base)) return { key, rfc };
  }
  return { key: family.fallback, rfc: "" };
}

// The prefix length of an IPv4 netmask such as 255.255.255.0, or -1.
function maskPrefix(text: string): number {
  const mask = parseV4(text);
  let prefix = -1;
  for (let p = 0; p <= 32 && mask !== null; p++) {
    if (2 ** 32 - 2 ** (32 - p) === mask) prefix = p;
  }
  return prefix;
}

// The prefix after the address: "/24", "/255.255.255.0", or " 255.255.255.0".
function parsePrefix(prefixText: string, bits: number, v4: boolean): number {
  if (!prefixText) return bits;
  if (/^\d{1,3}$/.test(prefixText)) {
    const prefix = Number(prefixText);
    if (prefix > bits) throw new IpError("ip_error_prefix", { 0: bits, 1: prefixText });
    return prefix;
  }
  if (v4 && prefixText.includes(".")) {
    const prefix = maskPrefix(prefixText);
    if (prefix < 0) throw new IpError("ip_error_mask", { 0: prefixText });
    return prefix;
  }
  throw new IpError("ip_error_prefix", { 0: bits, 1: prefixText });
}

// The input: an address, then "/prefix", "/netmask", or " netmask". A zone
// (fe80::1%eth0) is kept for the display only.
export function parse(text: string): Address {
  const value = text.trim();
  if (value === "") throw new IpError("ip_empty");
  const match = /^([^\s/]+)(?:\s*\/\s*|\s+)?(\S*)$/.exec(value);
  if (!match) throw new IpError("ip_error_address", { 0: value });
  const written = match[1] ?? "";
  const prefixText = match[2] ?? "";
  let address = written;
  let zone = "";
  const zoneMatch = /%[\w.-]+$/.exec(address);
  if (zoneMatch) {
    zone = zoneMatch[0];
    address = address.slice(0, zoneMatch.index);
  }
  if (address.includes(":")) {
    const family = v6();
    const number = family.parse(address);
    if (number === null) throw new IpError("ip_error_address", { 0: written });
    return { version: 6, family, number, prefix: parsePrefix(prefixText, family.bits, false), zone };
  }
  if (zone) throw new IpError("ip_error_address", { 0: written });
  const number = V4.parse(address);
  if (number === null) throw new IpError("ip_error_address", { 0: written });
  return { version: 4, family: V4, number, prefix: parsePrefix(prefixText, V4.bits, true), zone };
}

export interface Range<N> {
  size: N;
  network: N;
  last: N;
}

// The network that holds an address, and its first and last address.
export function block<N>(family: Family<N>, number: N, prefix: number): Range<N> {
  const { math } = family;
  const size = math.pow(family.bits - prefix);
  const network = math.sub(number, math.mod(number, size));
  return { size, network, last: math.sub(math.add(network, size), math.one) };
}

// The first and last host. IPv4 leaves out the network and broadcast address,
// except for /31 (RFC 3021) and /32.
export function hostRange<N>(family: Family<N>, prefix: number, range: Range<N>): [N, N] {
  const { math } = family;
  if (family.bits === 32 && prefix <= 30) return [math.add(range.network, math.one), math.sub(range.last, math.one)];
  return [range.network, range.last];
}

// Reverse DNS: one zone at an octet (IPv4) or nibble (IPv6) boundary, or a
// list of zones when the prefix is between two boundaries.
export function reverseZone<N>(family: Family<N>, range: Range<N>, prefix: number, template: string): string {
  const v4 = family.bits === 32;
  const step = v4 ? 8 : 4;
  const suffix = v4 ? "in-addr.arpa" : "ip6.arpa";
  const zone = (n: N, count: number) => [...family.labels(n).slice(0, count).reverse(), suffix].join(".");
  const count = Math.ceil(prefix / step);
  if (prefix % step === 0) return zone(range.network, count);
  return fill(template, {
    0: 2 ** (step - (prefix % step)),
    1: zone(range.network, count),
    2: zone(range.last, count),
  });
}

// The 32 bits of an IPv4 address in octets, each split into its network part
// and its host part.
export function binaryOctets(n: number, prefix: number): { net: string; host: string }[] {
  const bits = n.toString(2).padStart(32, "0");
  const octets: { net: string; host: string }[] = [];
  for (let i = 0; i < 32; i += 8) {
    const octet = bits.slice(i, i + 8);
    const cut = Math.max(0, Math.min(8, prefix - i));
    octets.push({ net: octet.slice(0, cut), host: octet.slice(cut) });
  }
  return octets;
}

export interface Subnets<N> {
  count: N;
  size: N;
  // The first MAX_SUBNETS: number, network with prefix, and host range.
  rows: [string, string, string][];
}

// The network split into subnets with a longer prefix.
export function subnets<N>(family: Family<N>, range: Range<N>, prefix: number, newPrefix: number): Subnets<N> {
  const { math } = family;
  const count = math.pow(newPrefix - prefix);
  const size = math.pow(family.bits - newPrefix);
  const rows: [string, string, string][] = [];
  let network = range.network;
  for (let i = 0; i < MAX_SUBNETS && math.lt(math.of(i), count); i++) {
    const sub = block(family, network, newPrefix);
    const [first, last] = hostRange(family, newPrefix, sub);
    rows.push([
      String(i + 1),
      `${family.format(sub.network)}/${newPrefix}`,
      `${family.format(first)} – ${family.format(last)}`,
    ]);
    network = math.add(network, size);
  }
  return { count, size, rows };
}

// The details of an address as rows of a label (i18n key) and a value.
export function details(
  address: Address,
  t: Record<string, string>,
  formatCount: (n: number | bigint) => string,
): { typeName: string; rows: [string, string][] } {
  const text = (key: string) => t[key] ?? key;
  const rows: [string, string][] = [];
  const row = (key: string, value: string) => rows.push([text(key), value]);
  const type = address.version === 4 ? typeOf(address.family, address.number) : typeOf(address.family, address.number);
  const typeName = type.rfc
    ? fill(text("ip_type_rfc"), { 0: text(`ip_type_${type.key}`), 1: type.rfc })
    : text(`ip_type_${type.key}`);
  const { prefix } = address;

  if (address.version === 4) {
    const { family, number } = address;
    const range = block(family, number, prefix);
    row("ip_row_address", `${family.format(number)}${address.zone}`);
    row("ip_row_network", `${family.format(range.network)}/${prefix}`);
    row("ip_row_netmask", v4ToString(2 ** 32 - range.size));
    row("ip_row_wildcard", v4ToString(range.size - 1));
    if (prefix <= 30) row("ip_row_broadcast", v4ToString(range.last));
    const [first, last] = hostRange(family, prefix, range);
    row("ip_row_first", v4ToString(first));
    row("ip_row_last", v4ToString(last));
    let hosts = formatCount(prefix <= 30 ? range.size - 2 : range.size);
    if (prefix === 31) hosts = fill(text("ip_hosts_31"), { 0: hosts });
    if (prefix === 32) hosts = fill(text("ip_hosts_32"), { 0: hosts });
    row("ip_row_hosts", hosts);
    row("ip_row_total", formatCount(range.size));
    row("ip_row_type", typeName);
    const firstOctet = v4Octets(number)[0] ?? 0;
    row(
      "ip_row_class",
      firstOctet < 128 ? "A" : firstOctet < 192 ? "B" : firstOctet < 224 ? "C" : firstOctet < 240 ? "D" : "E",
    );
    row("ip_row_reverse", reverseZone(family, range, prefix, text("ip_reverse_zones")));
    row("ip_row_hex", `0x${number.toString(16).padStart(8, "0")}`);
    row("ip_row_integer", String(number));
  } else {
    const { family, number } = address;
    const range = block(family, number, prefix);
    row("ip_row_address", `${family.format(number)}${address.zone}`);
    row("ip_row_expanded", v6Expanded(number));
    row("ip_row_network", `${family.format(range.network)}/${prefix}`);
    row("ip_row_first6", v6ToString(range.network));
    row("ip_row_last6", v6ToString(range.last));
    row("ip_row_total", fill(text("ip_power"), { 0: formatCount(range.size), 1: 128 - prefix }));
    if (prefix <= 64) {
      row("ip_row_subnets64", fill(text("ip_power"), { 0: formatCount(family.math.pow(64 - prefix)), 1: 64 - prefix }));
    }
    row("ip_row_type", typeName);
    row("ip_row_reverse", reverseZone(family, range, prefix, text("ip_reverse_zones")));
  }
  return { typeName, rows };
}

// A shared link: #192.168.1.10/24 or #2001:db8::/32 (a space as "_"). Anything
// that is not an address (a heading anchor, a malformed link) gives null.
export function fromHash(raw: string): string | null {
  if (!raw || raw.length > MAX_LENGTH * 3) return null;
  let hash: string;
  try {
    hash = decodeURIComponent(raw).replace(/_/g, " ");
  } catch {
    return null;
  }
  if (hash.length > MAX_LENGTH || !/^[0-9a-fA-F.:/ ]+$/.test(hash)) return null;
  try {
    parse(hash);
    return hash;
  } catch {
    return null;
  }
}

// The hash for an input, or null when it has characters that do not belong in it.
export function toHash(input: string): string | null {
  const value = input.trim().replace(/\s+/g, "_");
  return /^[0-9a-fA-F.:/_]*$/.test(value) ? value : null;
}
