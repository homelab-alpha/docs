// Unit tests of the token generator logic
// (assets/docs/ts/tools/token-generator/token.ts).
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  DEFAULT_OPTIONS,
  DEFAULT_SYMBOLS,
  DIGITS,
  LOOK_ALIKES,
  LOWER,
  MAX_LENGTH,
  MAX_QUANTITY,
  MIN_LENGTH,
  TokenError,
  UPPER,
  alphabetSize,
  charsets,
  clamp,
  cleanSymbols,
  entropy,
  generate,
  generateMany,
  quantumLength,
  type TokenOptions,
} from "../../assets/docs/ts/tools/token-generator/token.ts";

// Letters and numbers (62 characters), unless a test turns symbols or the
// look-alikes filter on; the
// defaults themselves are checked in "has the agreed defaults".
const options = (changes: Partial<TokenOptions> = {}): TokenOptions => ({
  ...DEFAULT_OPTIONS,
  symbols: false,
  avoidLookAlikes: false,
  ...changes,
});

describe("token generator: options", () => {
  it("has the agreed defaults", () => {
    assert.deepEqual(DEFAULT_OPTIONS, {
      upper: true,
      lower: true,
      digits: true,
      symbols: true,
      symbolSet: "!#$%&*+-=?@^_~",
      avoidLookAlikes: true,
      everyType: true,
      length: 16,
    });
  });

  it("keeps only printable ASCII symbols, each once", () => {
    assert.equal(cleanSymbols("!!a Z9 #é€\t$\u0000~"), "!#$~");
    assert.equal(cleanSymbols(DEFAULT_SYMBOLS), DEFAULT_SYMBOLS);
    assert.equal(cleanSymbols("!\"#$%&'()*+,-./:;<=>?@[\\]^_`{|}~").length, 32);
  });

  it("builds the character sets", () => {
    assert.deepEqual(charsets(options({ symbols: false })), [UPPER, LOWER, DIGITS]);
    assert.deepEqual(charsets(options({ symbols: true })), [UPPER, LOWER, DIGITS, DEFAULT_SYMBOLS]);
    const avoid = charsets(options({ avoidLookAlikes: true, symbols: true, symbolSet: "!|" })).join("");
    for (const c of LOOK_ALIKES) assert.ok(!avoid.includes(c), c);
    assert.equal(alphabetSize(options({ symbols: false, avoidLookAlikes: true })), 62 - 6);
  });

  it("clamps numbers", () => {
    assert.equal(clamp("3", MIN_LENGTH, MAX_LENGTH, 16), 8);
    assert.equal(clamp("9999", MIN_LENGTH, MAX_LENGTH, 16), 512);
    assert.equal(clamp("abc", MIN_LENGTH, MAX_LENGTH, 16), 16);
    assert.equal(clamp("20.9", MIN_LENGTH, MAX_LENGTH, 16), 20);
  });
});

describe("token generator: tokens", () => {
  it("makes tokens of the asked length from the chosen characters", () => {
    for (const length of [8, 16, 100, 512]) {
      const token = generate(options({ length, symbols: true }));
      assert.equal(token.length, length);
      assert.match(token, /^[A-Za-z0-9!#$%&*+\-=?@^_~]+$/);
    }
    assert.match(generate(options({ upper: false, lower: false })), /^[0-9]{16}$/);
  });

  it("has every chosen type when asked", () => {
    const o = options({ length: 8, symbols: true, symbolSet: "!" });
    for (let i = 0; i < 500; i++) {
      const token = generate(o);
      assert.match(token, /[A-Z]/);
      assert.match(token, /[a-z]/);
      assert.match(token, /[0-9]/);
      assert.ok(token.includes("!"), token);
    }
  });

  it("leaves out the look-alikes when asked", () => {
    const o = options({ length: 512, avoidLookAlikes: true, symbols: true, symbolSet: "|!" });
    for (let i = 0; i < 20; i++) assert.doesNotMatch(generate(o), /[0Oo1lI|]/);
  });

  it("refuses options that give no token", () => {
    assert.throws(
      () => generate(options({ upper: false, lower: false, digits: false })),
      (e: unknown) => {
        return e instanceof TokenError && e.key === "token_error_none";
      },
    );
    assert.throws(
      () => generate(options({ symbols: true, symbolSet: "abc " })),
      (e: unknown) => {
        return e instanceof TokenError && e.key === "token_error_symbols";
      },
    );
  });

  it("makes the asked number of different tokens, within the bounds", () => {
    const tokens = generateMany(options(), 50);
    assert.equal(tokens.length, 50);
    assert.equal(new Set(tokens).size, 50);
    assert.equal(generateMany(options({ length: 8 }), 100_000).length, MAX_QUANTITY);
    assert.equal(generateMany(options(), 0).length, 1);
  });

  it("uses every character of the set about equally often", () => {
    // 62 characters, 200 tokens of 512: about 1,650 of each. A biased choice
    // (such as a plain modulo) would not show at this size, but a broken
    // alphabet or a stuck character would.
    const counts = new Map<string, number>();
    for (const token of generateMany(options({ length: 512, everyType: false }), 200)) {
      for (const c of token) counts.set(c, (counts.get(c) ?? 0) + 1);
    }
    assert.equal(counts.size, 62);
    for (const [c, n] of counts) assert.ok(n > 1300 && n < 2000, `${c}: ${n}`);
  });
});

describe("token generator: entropy", () => {
  it("counts the bits of a token", () => {
    const plain = options({ everyType: false });
    assert.ok(Math.abs(entropy(plain) - 16 * Math.log2(62)) < 1e-9);
    assert.ok(Math.abs(entropy(options({ upper: false, lower: false, everyType: false })) - 16 * Math.log2(10)) < 1e-9);
    assert.equal(entropy(options({ upper: false, lower: false, digits: false, symbols: true, symbolSet: "!" })), 0);
  });

  it("lowers the entropy a little for every type at least once", () => {
    // Exact count for 8 characters of digits and "!": all 11^8 strings, minus
    // the 10^8 without "!" and the one without a digit.
    const o = options({ upper: false, lower: false, symbols: true, symbolSet: "!", length: 8 });
    assert.ok(Math.abs(entropy(o) - Math.log2(11 ** 8 - 10 ** 8 - 1)) < 1e-9);
    assert.ok(entropy(options()) < entropy(options({ everyType: false })));
    assert.ok(Math.abs(entropy(options()) - 95.18) < 0.01);
  });

  it("finds the length for 256 bits", () => {
    assert.equal(alphabetSize(DEFAULT_OPTIONS), 70);
    assert.equal(quantumLength(DEFAULT_OPTIONS), 42);
    assert.ok(Math.abs(entropy(DEFAULT_OPTIONS) - 97.8) < 0.01);
    assert.equal(quantumLength(options()), 43);
    assert.equal(quantumLength(options({ symbols: true })), 41);
    assert.equal(quantumLength(options({ upper: false, lower: false })), 78);
    assert.equal(quantumLength(options({ upper: false, digits: false })), 55);
    assert.ok(entropy(options({ length: 43 })) >= 256);
    assert.ok(entropy(options({ length: 42 })) < 256);
    assert.equal(
      quantumLength(options({ upper: false, lower: false, digits: false, symbols: true, symbolSet: "!" })),
      null,
    );
  });
});
