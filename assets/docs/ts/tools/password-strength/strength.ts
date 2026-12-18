// Password Strength logic, without the DOM, so the unit tests can run it in
// Node.js (tests/unit/password_strength.test.ts). The page is
// password_strength.ts; the documentation is
// content/<language>/docs/linux/tools/password_strength.md.
//
// The estimate follows the idea of zxcvbn (Wheeler, 2016) in a smaller form:
// find the patterns an attacker tries first (the 10,000 most common passwords
// of SecLists, also with capitals and l33t; years; repeats; sequences;
// keyboard rows), give each a number of guesses, and take the cheapest way to
// cover the whole password with patterns and random characters. log2 of that
// number of guesses is the entropy after patterns.

export const MAX_LENGTH = 256;

export type Kind = "common" | "year" | "repeat" | "sequence" | "keyboard" | "random";

export interface Match {
  kind: Kind;
  start: number;
  // One past the last character.
  end: number;
  token: string;
  log2: number;
  // For "common": the rank in the list (1 = the most common).
  rank?: number;
  l33t?: boolean;
}

// The common passwords, lowercase, with their rank.
export type Dictionary = Map<string, number>;

export function dictionary(list: string): Dictionary {
  const map: Dictionary = new Map();
  list.split(/\r?\n/).forEach((line, i) => {
    const word = line.trim().toLowerCase();
    if (word && !map.has(word)) map.set(word, i + 1);
  });
  return map;
}

// --- Character sets -----------------------------------------------------------

export interface Sets {
  lower: boolean;
  upper: boolean;
  digits: boolean;
  symbols: boolean;
  other: boolean;
}

export function sets(password: string): Sets {
  return {
    lower: /[a-z]/.test(password),
    upper: /[A-Z]/.test(password),
    digits: /[0-9]/.test(password),
    symbols: /[!-/:-@[-`{-~ ]/.test(password),
    other: /[^\x20-\x7e]/.test(password),
  };
}

// The number of characters an attacker tries per position for this password.
export function pool(password: string): number {
  const s = sets(password);
  return (
    (s.lower ? 26 : 0) + (s.upper ? 26 : 0) + (s.digits ? 10 : 0) + (s.symbols ? 33 : 0) + (s.other ? 100 : 0) || 1
  );
}

// --- Patterns -------------------------------------------------------------------

const L33T: Record<string, string> = {
  "4": "a",
  "@": "a",
  "8": "b",
  "(": "c",
  "3": "e",
  "6": "g",
  "1": "i",
  "!": "i",
  "|": "l",
  "0": "o",
  $: "s",
  "5": "s",
  "7": "t",
  "+": "t",
  "2": "z",
};

const unl33t = (text: string) => [...text].map((c) => L33T[c] ?? c).join("");

// log2 of the ways to put the capitals in a word (zxcvbn): none or all is
// cheap, only the first one too, the rest counts the combinations.
function capitals(token: string): number {
  const upper = [...token].filter((c) => /[A-Z]/.test(c)).length;
  const lower = [...token].filter((c) => /[a-z]/.test(c)).length;
  if (upper === 0) return 0;
  if (lower === 0 || /^[A-Z][^A-Z]+$/.test(token) || /^[^A-Z]+[A-Z]$/.test(token)) return 1;
  let ways = 0;
  for (let k = 1; k <= Math.min(upper, lower); k++) ways += binomial(upper + lower, k);
  return Math.log2(ways);
}

function binomial(n: number, k: number): number {
  let r = 1;
  for (let i = 1; i <= k; i++) r = (r * (n - k + i)) / i;
  return r;
}

function commonMatches(password: string, words: Dictionary): Match[] {
  const matches: Match[] = [];
  const lower = password.toLowerCase();
  for (let i = 0; i < password.length; i++) {
    for (let j = i + 3; j <= Math.min(password.length, i + 32); j++) {
      const token = password.slice(i, j);
      const plain = lower.slice(i, j);
      const direct = words.get(plain);
      const subbed = unl33t(plain);
      const viaL33t = subbed !== plain ? words.get(subbed) : undefined;
      const rank = direct ?? viaL33t;
      if (rank === undefined) continue;
      const l33t = direct === undefined;
      const log2 = Math.log2(rank) + capitals(token) + (l33t ? 1 : 0);
      matches.push({ kind: "common", start: i, end: j, token, log2, rank, l33t });
    }
  }
  return matches;
}

function yearMatches(password: string): Match[] {
  const matches: Match[] = [];
  for (const m of password.matchAll(/(19|20)\d\d/g)) {
    const start = m.index ?? 0;
    // About 120 plausible years.
    matches.push({ kind: "year", start, end: start + 4, token: m[0], log2: Math.log2(120) });
  }
  return matches;
}

// Whether a text is a repeat of a shorter part, such as "abab".
const isRepeat = (text: string) => /^(.+?)\1+$/s.test(text);

function repeatMatches(password: string, words: Dictionary, units: Map<string, number>): Match[] {
  const matches: Match[] = [];
  // Positions are UTF-16 indices, as in the other patterns.
  const n = password.length;
  // A unit of any length up to half the password, repeated at least twice
  // (three times for one character). Only the longest run from a start that
  // does not continue an earlier run of the same unit, and only a unit that is
  // not itself a repeat ("abab" is "ab" twice), so the number of matches stays
  // small.
  for (let i = 0; i < n; i++) {
    for (let length = 1; i + 2 * length <= n; length++) {
      const unit = password.slice(i, i + length);
      if (i >= length && password.slice(i - length, i) === unit) continue;
      let count = 1;
      while (password.startsWith(unit, i + count * length)) count++;
      if (count < (length === 1 ? 3 : 2) || (length > 1 && isRepeat(unit))) continue;
      // The unit is guessed as a password of its own (zxcvbn), then the count.
      let unitLog2 = units.get(unit);
      if (unitLog2 === undefined) {
        unitLog2 = analyse(unit, words, units).bits;
        units.set(unit, unitLog2);
      }
      const end = i + count * length;
      matches.push({ kind: "repeat", start: i, end, token: password.slice(i, end), log2: unitLog2 + Math.log2(count) });
    }
  }
  return matches;
}

const SEQUENCES = ["abcdefghijklmnopqrstuvwxyz", "0123456789"];
const ROWS = ["qwertyuiop", "asdfghjkl", "zxcvbnm", "azertyuiop", "qsdfghjklm", "wxcvbn", "qwertzuiop", "yxcvbnm"];

// Runs of at least `min` characters that follow a line forward or backward.
function runs(password: string, lines: string[], min: number, kind: Kind, start: (first: string) => number): Match[] {
  const matches: Match[] = [];
  const lower = password.toLowerCase();
  for (const line of lines) {
    for (const text of [line, [...line].reverse().join("")]) {
      let i = 0;
      while (i < lower.length) {
        let j = i;
        while (j + 1 < lower.length) {
          const a = text.indexOf(lower.charAt(j));
          if (a < 0 || text.charAt(a + 1) !== lower.charAt(j + 1)) break;
          j++;
        }
        if (j - i + 1 >= min) {
          const token = password.slice(i, j + 1);
          matches.push({ kind, start: i, end: j + 1, token, log2: Math.log2(start(token.charAt(0)) * token.length) });
          i = j + 1;
        } else {
          i++;
        }
      }
    }
  }
  return matches;
}

function sequenceMatches(password: string): Match[] {
  // An obvious start (a, z, 0, 1, 9) is cheaper to guess.
  return runs(password, SEQUENCES, 3, "sequence", (c) =>
    "az019".includes(c.toLowerCase()) ? 4 : /\d/.test(c) ? 10 : 26,
  );
}

function keyboardMatches(password: string): Match[] {
  return runs(password, ROWS, 4, "keyboard", () => 40);
}

export function patterns(password: string, words: Dictionary, units: Map<string, number> = new Map()): Match[] {
  return [
    ...commonMatches(password, words),
    ...yearMatches(password),
    ...repeatMatches(password, words, units),
    ...sequenceMatches(password),
    ...keyboardMatches(password),
  ];
}

// --- The cheapest cover -------------------------------------------------------

export interface Analysis {
  length: number;
  sets: Sets;
  pool: number;
  // log2 of the guesses for random characters of this pool.
  bruteBits: number;
  // log2 of the guesses after patterns (never more than bruteBits).
  bits: number;
  // The patterns of the cheapest cover, in order (random parts included).
  cover: Match[];
}

// Dynamic programming over the positions: best[i] is the cheapest way to
// cover the first i characters, with one random character costing log2(pool)
// bits. The order of the patterns adds log2(n!) for n patterns, as zxcvbn does.
// units: the analysed repeat units of this call, shared with the nested calls.
export function analyse(password: string, words: Dictionary, units: Map<string, number> = new Map()): Analysis {
  const text = [...password].slice(0, MAX_LENGTH).join("");
  const n = text.length;
  const p = pool(text);
  const charBits = Math.log2(p);
  const found = patterns(text, words, units);
  const best: { log2: number; count: number; matches: Match[] }[] = [{ log2: 0, count: 0, matches: [] }];
  for (let i = 1; i <= n; i++) {
    const prev = best[i - 1] ?? { log2: 0, count: 0, matches: [] };
    let choice = { log2: prev.log2 + charBits, count: prev.count, matches: prev.matches, random: true };
    for (const m of found) {
      if (m.end !== i) continue;
      const before = best[m.start] ?? { log2: 0, count: 0, matches: [] };
      const log2 = before.log2 + m.log2;
      const score = log2 + Math.log2(factorial(before.count + 1));
      const current = choice.log2 + Math.log2(factorial(choice.count));
      if (score < current) choice = { log2, count: before.count + 1, matches: [...before.matches, m], random: false };
    }
    best[i] = { log2: choice.log2, count: choice.count, matches: choice.matches };
  }
  const last = best[n] ?? { log2: 0, count: 0, matches: [] };
  const bruteBits = n * charBits;
  const bits = n === 0 ? 0 : Math.min(bruteBits, last.log2 + Math.log2(factorial(last.count)));
  return { length: n, sets: sets(text), pool: p, bruteBits, bits, cover: withRandom(text, last.matches) };
}

function factorial(n: number): number {
  let r = 1;
  for (let i = 2; i <= n; i++) r *= i;
  return r;
}

// The cover with the parts between the patterns as "random".
function withRandom(text: string, matches: Match[]): Match[] {
  const out: Match[] = [];
  let at = 0;
  for (const m of matches) {
    if (m.start > at) out.push({ kind: "random", start: at, end: m.start, token: text.slice(at, m.start), log2: 0 });
    out.push(m);
    at = m.end;
  }
  if (at < text.length) out.push({ kind: "random", start: at, end: text.length, token: text.slice(at), log2: 0 });
  return out;
}

// --- Verdicts -------------------------------------------------------------------

// Guesses per second for the four attacks.
export const ATTACKS = {
  online_limited: 100 / 3600,
  online: 10,
  offline_slow: 1e4,
  offline_fast: 1e10,
} as const;
export type Attack = keyof typeof ATTACKS;

// The time to try every guess, in seconds (log2 of guesses minus log2 rate).
export const seconds = (bits: number, attack: Attack) => 2 ** bits / ATTACKS[attack];

// 0 very weak, 1 weak, 2 fair, 3 strong, 4 very strong.
export function score(bits: number): number {
  if (bits < 28) return 0;
  if (bits < 36) return 1;
  if (bits < 60) return 2;
  if (bits < 80) return 3;
  return 4;
}

// The duration as an i18n key (time_*) and a count.
export function duration(secondsValue: number): { key: string; count: number } {
  const units: [string, number][] = [
    ["century", 100 * 365.25 * 86400],
    ["year", 365.25 * 86400],
    ["month", 30.44 * 86400],
    ["day", 86400],
    ["hour", 3600],
    ["minute", 60],
    ["second", 1],
  ];
  if (!(secondsValue >= 1)) return { key: "time_instant", count: 0 };
  if (secondsValue >= 100 * 100 * 365.25 * 86400) return { key: "time_forever", count: 0 };
  for (const [unit, size] of units) {
    if (secondsValue >= size) return { key: `time_${unit}`, count: Math.floor(secondsValue / size) };
  }
  return { key: "time_instant", count: 0 };
}

// The tips for an analysis, as i18n keys (strength_tip_*).
export function tips(analysis: Analysis): string[] {
  const kinds = new Set(analysis.cover.map((m) => m.kind));
  const out: string[] = [];
  if (kinds.has("common")) out.push("strength_tip_common");
  if (kinds.has("year")) out.push("strength_tip_year");
  if (kinds.has("sequence") || kinds.has("keyboard")) out.push("strength_tip_sequence");
  if (kinds.has("repeat")) out.push("strength_tip_repeat");
  if (analysis.length < 12) out.push("strength_tip_length");
  if (analysis.bits < 60) out.push("strength_tip_generator");
  return out;
}
