// Unit tests of the Password Strength logic
// (assets/docs/ts/tools/password-strength/strength.ts), with the SecLists list
// that the site ships (assets/docs/data/seclists/10k-most-common.txt).
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";
import {
  analyse,
  dictionary,
  duration,
  pool,
  score,
  seconds,
  tips,
  type Kind,
} from "../../assets/docs/ts/tools/password-strength/strength.ts";

const words = dictionary(readFileSync("assets/docs/data/seclists/10k-most-common.txt", "utf8"));
const kinds = (password: string) => analyse(password, words).cover.map((m) => m.kind);
const has = (password: string, kind: Kind) => kinds(password).includes(kind);

describe("password strength: the list", () => {
  it("loads the 10,000 most common passwords with their rank", () => {
    assert.ok(words.size >= 9990, String(words.size));
    assert.equal(words.get("password"), 1);
    assert.equal(words.get("123456"), 2);
  });
});

describe("password strength: patterns", () => {
  it("finds common passwords, with capitals and l33t", () => {
    assert.deepEqual(kinds("password"), ["common"]);
    assert.ok(analyse("password", words).bits < 1);
    assert.ok(has("Password", "common"));
    const l33t = analyse("p@ssw0rd", words).cover[0];
    assert.equal(l33t?.kind, "common");
    assert.equal(l33t?.l33t, true);
  });

  it("finds years, repeats, sequences, and keyboard rows", () => {
    assert.ok(has("xQz1987kPw", "year"));
    assert.ok(has("aaaaaa", "repeat") || has("aaaaaa", "common"));
    assert.ok(has("Kq#abcabcabc", "repeat"));
    assert.ok(has("Kq#vwxyz", "sequence"));
    assert.ok(has("Kq#7654", "sequence"));
    assert.ok(has("Kq#asdfgh", "keyboard") || has("Kq#asdfgh", "common"));
    assert.ok(has("Kq#poiuy", "keyboard"));
  });

  it("finds repeats of long parts, not only up to 8 characters (security audit)", () => {
    for (const [password, most] of [
      ["qwerty1234".repeat(25), 20],
      ["abcdefghi".repeat(28), 20],
      ["Summer2024!Summer2024!", 30],
      ["Password1Password1", 20],
    ] as const) {
      const a = analyse(password, words);
      assert.ok(a.bits < most, `${password}: ${a.bits}`);
      assert.ok(
        a.cover.some((m) => m.kind === "repeat"),
        password,
      );
    }
  });

  it("keeps positions in UTF-16 units for every pattern", () => {
    const a = analyse("🙂🙂🙂x1987", words);
    assert.equal(a.cover.map((m) => m.token).join(""), "🙂🙂🙂x1987");
  });

  it("covers the whole password, patterns and random parts", () => {
    const a = analyse("Summer2024!x", words);
    assert.equal(a.cover.map((m) => m.token).join(""), "Summer2024!x");
    assert.ok(a.cover.some((m) => m.kind === "year"));
    assert.ok(a.bits < a.bruteBits);
  });
});

describe("password strength: estimates", () => {
  it("never gives more bits than random characters would", () => {
    for (const password of ["", "a", "Tr0ub4dor&3", "correct horse battery staple", "x7#Kq9!mZ2@vL5$w"]) {
      const a = analyse(password, words);
      assert.ok(a.bits <= a.bruteBits + 1e-9, password);
      assert.ok(a.bits >= 0, password);
    }
    assert.equal(analyse("", words).bits, 0);
  });

  it("ranks weak, fair, and strong passwords in order", () => {
    const bits = ["123456", "Summer2024!", "Tr0ub4dor&3", "x7#Kq9!mZ2@vL5$w", "Yq7!dK2#pL9$mZ4@wR8&"].map(
      (p) => analyse(p, words).bits,
    );
    for (let i = 1; i < bits.length; i++) assert.ok((bits[i] ?? 0) > (bits[i - 1] ?? 0), bits.join(", "));
    assert.equal(score(analyse("123456", words).bits), 0);
    assert.equal(score(analyse("Yq7!dK2#pL9$mZ4@wR8&", words).bits), 4);
  });

  it("knows the character sets and the pool", () => {
    assert.equal(pool("abc"), 26);
    assert.equal(pool("aB3!"), 95);
    assert.equal(pool("é"), 100);
    assert.deepEqual(analyse("aB3!", words).sets, {
      lower: true,
      upper: true,
      digits: true,
      symbols: true,
      other: false,
    });
  });

  it("gives the crack times and durations", () => {
    assert.equal(seconds(10, "online"), 1024 / 10);
    assert.deepEqual(duration(0.5), { key: "time_instant", count: 0 });
    assert.deepEqual(duration(90), { key: "time_minute", count: 1 });
    assert.deepEqual(duration(3 * 86400), { key: "time_day", count: 3 });
    assert.deepEqual(duration(1e30), { key: "time_forever", count: 0 });
  });

  it("gives tips for the patterns it found", () => {
    assert.deepEqual(tips(analyse("password", words)), [
      "strength_tip_common",
      "strength_tip_length",
      "strength_tip_generator",
    ]);
    assert.ok(tips(analyse("xQz1987kPw", words)).includes("strength_tip_year"));
    assert.deepEqual(tips(analyse("Yq7!dK2#pL9$mZ4@wR8&", words)), []);
  });

  it("stays fast for a long password", () => {
    const start = performance.now();
    analyse("Ab1!".repeat(64), words);
    assert.ok(performance.now() - start < 2000);
  });
});
