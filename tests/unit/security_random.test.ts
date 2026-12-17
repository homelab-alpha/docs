// Unit tests of the shared randomness of the security tools
// (assets/docs/ts/tools/security-shared/random.ts).
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { randomBelow, randomBytes, type RandomSource } from "../../assets/docs/ts/tools/security-shared/random.ts";

// A source that returns the given 32-bit values in turn.
function fixed(values: number[]): RandomSource {
  let i = 0;
  return (array) => {
    for (let j = 0; j < array.length; j++) array[j] = values[i++ % values.length] ?? 0;
    return array;
  };
}

describe("security random", () => {
  it("stays within the range", () => {
    for (const n of [1, 2, 3, 10, 62, 76, 1000]) {
      for (let i = 0; i < 2000; i++) {
        const x = randomBelow(n);
        assert.ok(Number.isInteger(x) && x >= 0 && x < n, `${x} for ${n}`);
      }
    }
  });

  it("draws again above the last whole multiple (no modulo bias)", () => {
    // For n = 3 the limit is 2^32 - 1: that value is rejected, the next is used.
    assert.equal(randomBelow(3, fixed([0xffffffff, 5])), 2);
    // For n = 10 the limit is 4294967290; 4294967295 % 10 would favor 0 to 5.
    assert.equal(randomBelow(10, fixed([4294967295, 4294967290, 7])), 7);
    assert.equal(randomBelow(10, fixed([4294967289])), 9);
  });

  it("refuses a range that is not a whole number from 1 to 2^32", () => {
    for (const n of [0, -1, 1.5, Number.NaN, 2 ** 32 + 1]) assert.throws(() => randomBelow(n), RangeError);
  });

  it("is roughly uniform", () => {
    // Chi-square with 5 degrees of freedom; 30 is far above the 0.1% point
    // (20.5), so a correct generator fails this almost never.
    const n = 6;
    const draws = 60_000;
    const counts = new Array<number>(n).fill(0);
    for (let i = 0; i < draws; i++) {
      const x = randomBelow(n);
      counts[x] = (counts[x] ?? 0) + 1;
    }
    const expected = draws / n;
    const chi = counts.reduce((sum, c) => sum + (c - expected) ** 2 / expected, 0);
    assert.ok(chi < 30, `chi-square ${chi}`);
  });

  it("makes random bytes of the given length", () => {
    for (const length of [0, 1, 3, 4, 16, 33]) assert.equal(randomBytes(length).length, length);
    const a = randomBytes(32);
    const b = randomBytes(32);
    assert.notDeepEqual(a, b);
  });
});
