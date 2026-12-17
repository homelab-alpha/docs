// Cryptographically secure randomness for the security tools, without the DOM
// (tests/unit/security_random.test.ts). Every random value comes from
// crypto.getRandomValues, the CSPRNG of the browser; Math.random is never used
// (tests/unit/security_tools.test.ts checks that).

// Fills an array with random 32-bit values. A parameter, so the tests can use
// a fixed source.
export type RandomSource = (values: Uint32Array<ArrayBuffer>) => Uint32Array<ArrayBuffer>;

export const cryptoSource: RandomSource = (values) => crypto.getRandomValues(values);

const RANGE = 2 ** 32;

// A uniform integer from 0 to n - 1. Rejection sampling: a value at or above
// the largest multiple of n below 2^32 is drawn again, so there is no modulo
// bias.
export function randomBelow(n: number, source: RandomSource = cryptoSource): number {
  if (!Number.isInteger(n) || n < 1 || n > RANGE) throw new RangeError("n must be an integer from 1 to 2^32");
  const limit = RANGE - (RANGE % n);
  const value = new Uint32Array(1);
  for (;;) {
    source(value);
    const x = value[0] ?? 0;
    if (x < limit) return x % n;
  }
}

// Random bytes, such as a salt or the random part of a UUID or ULID.
export function randomBytes(length: number, source: RandomSource = cryptoSource): Uint8Array {
  const words = new Uint32Array(Math.ceil(length / 4));
  source(words);
  return new Uint8Array(words.buffer, 0, length).slice();
}
