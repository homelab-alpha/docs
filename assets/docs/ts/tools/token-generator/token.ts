// Token generator logic, without the DOM, so the unit tests can run it in
// Node.js (tests/unit/token_generator.test.ts). The page is token_generator.ts;
// the documentation is content/<language>/docs/linux/tools/token_generator.md.
import { cryptoSource, randomBelow, type RandomSource } from "../security-shared/random.ts";

export const UPPER = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
export const LOWER = "abcdefghijklmnopqrstuvwxyz";
export const DIGITS = "0123456789";
// Safe in most shells and configuration files: no quotes, backslash, or
// brackets.
export const DEFAULT_SYMBOLS = "!#$%&*+-=?@^_~";
// Characters that look alike in many fonts.
export const LOOK_ALIKES = "0Oo1lI|";

export const MIN_LENGTH = 8;
export const MAX_LENGTH = 512;
export const DEFAULT_LENGTH = 16;
export const MIN_QUANTITY = 1;
export const MAX_QUANTITY = 500;
export const DEFAULT_QUANTITY = 1;
export const MAX_SYMBOLS = 32;
// 256 bits of entropy keep 128 bits against Grover's algorithm on a quantum
// computer, the usual level for a key.
export const QUANTUM_BITS = 256;

export interface TokenOptions {
  upper: boolean;
  lower: boolean;
  digits: boolean;
  symbols: boolean;
  symbolSet: string;
  avoidLookAlikes: boolean;
  everyType: boolean;
  length: number;
}

export const DEFAULT_OPTIONS: TokenOptions = {
  upper: true,
  lower: true,
  digits: true,
  symbols: false,
  symbolSet: DEFAULT_SYMBOLS,
  avoidLookAlikes: false,
  everyType: true,
  length: DEFAULT_LENGTH,
};

// An i18n key (token_error_*) for a choice that gives no token.
export class TokenError extends Error {
  readonly key: string;
  constructor(key: string) {
    super(key);
    this.key = key;
  }
}

// A whole number within the bounds; anything else gives the fallback.
export function clamp(value: string | number, min: number, max: number, fallback: number): number {
  const n = typeof value === "number" ? value : Number.parseInt(value, 10);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, Math.trunc(n)));
}

// The symbols of a set that a token may use: printable ASCII that is not a
// letter, digit, or space, each once, at most MAX_SYMBOLS.
export function cleanSymbols(text: string): string {
  const seen = new Set<string>();
  for (const char of text) {
    const code = char.charCodeAt(0);
    if (char.length !== 1 || code < 33 || code > 126 || /[A-Za-z0-9]/.test(char)) continue;
    seen.add(char);
    if (seen.size === MAX_SYMBOLS) break;
  }
  return [...seen].join("");
}

// The chosen character sets, each without the look-alikes when asked. A set
// that ends up empty is left out.
export function charsets(options: TokenOptions): string[] {
  const sets: string[] = [];
  if (options.upper) sets.push(UPPER);
  if (options.lower) sets.push(LOWER);
  if (options.digits) sets.push(DIGITS);
  if (options.symbols) sets.push(cleanSymbols(options.symbolSet));
  return sets
    .map((set) => (options.avoidLookAlikes ? [...set].filter((c) => !LOOK_ALIKES.includes(c)).join("") : set))
    .filter((set) => set !== "");
}

// Checks the options; throws a TokenError when they give no token.
function check(options: TokenOptions): string[] {
  if (options.symbols && cleanSymbols(options.symbolSet) === "") throw new TokenError("token_error_symbols");
  const sets = charsets(options);
  if (sets.length === 0) throw new TokenError("token_error_none");
  return sets;
}

// One token. Every character is drawn uniformly from all chosen characters.
// With "every type at least once", a token that misses a type is drawn again
// (rejection), so every valid token is equally likely; filling in one of each
// type and shuffling would not be.
export function generate(options: TokenOptions, source: RandomSource = cryptoSource): string {
  const sets = check(options);
  const alphabet = sets.join("");
  const length = clamp(options.length, MIN_LENGTH, MAX_LENGTH, DEFAULT_LENGTH);
  for (let attempt = 0; attempt < 100_000; attempt++) {
    let token = "";
    for (let i = 0; i < length; i++) token += alphabet[randomBelow(alphabet.length, source)];
    if (!options.everyType || sets.every((set) => [...set].some((c) => token.includes(c)))) return token;
  }
  // Not reachable: at MIN_LENGTH 8 the worst case (all four types, one symbol)
  // still accepts about 8% of the attempts.
  throw new TokenError("token_error_none");
}

// A number of tokens.
export function generateMany(options: TokenOptions, quantity: number, source: RandomSource = cryptoSource): string[] {
  const count = clamp(quantity, MIN_QUANTITY, MAX_QUANTITY, DEFAULT_QUANTITY);
  return Array.from({ length: count }, () => generate(options, source));
}

// The entropy of one token in bits: log2 of the number of possible tokens.
// With "every type at least once" that number is counted by inclusion and
// exclusion: all strings, minus those that miss a type, and so on.
export function entropy(options: TokenOptions, length = options.length): number {
  const sets = charsets(options);
  const n = sets.reduce((sum, set) => sum + set.length, 0);
  if (n <= 1) return 0;
  const bits = length * Math.log2(n);
  if (!options.everyType) return bits;
  let share = 0;
  const count = sets.length;
  for (let mask = 0; mask < 1 << count; mask++) {
    let missing = 0;
    let size = 0;
    for (let i = 0; i < count; i++) {
      if (mask & (1 << i)) {
        missing += 1;
        size += sets[i]?.length ?? 0;
      }
    }
    share += (missing % 2 ? -1 : 1) * Math.pow(1 - size / n, length);
  }
  return share > 0 ? bits + Math.log2(share) : 0;
}

// The shortest length that gives QUANTUM_BITS of entropy, or null when even
// MAX_LENGTH does not.
export function quantumLength(options: TokenOptions): number | null {
  for (let length = MIN_LENGTH; length <= MAX_LENGTH; length++) {
    if (entropy(options, length) >= QUANTUM_BITS) return length;
  }
  return null;
}

// The number of different characters a token can hold.
export function alphabetSize(options: TokenOptions): number {
  return charsets(options).reduce((sum, set) => sum + set.length, 0);
}
