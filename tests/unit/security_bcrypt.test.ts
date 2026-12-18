// Unit tests of bcrypt (assets/docs/ts/tools/security-shared/bcrypt.ts): the
// Blowfish constants, the OpenBSD and OpenWall test vectors, and hashes made
// with the Python bcrypt package 5.1 (pyca/bcrypt), which this site does not
// ship; the hashes are fixed strings here.
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { PI_HEX } from "../../assets/docs/ts/tools/security-shared/blowfish_pi.ts";
import {
  decode64,
  encode64,
  hash,
  parse,
  passwordBytes,
  tooLong,
  verify,
} from "../../assets/docs/ts/tools/security-shared/bcrypt.ts";

// From jBCrypt and the OpenWall crypt_blowfish test suite.
const VECTORS: [string, string][] = [
  ["", "$2a$06$DCq7YPn5Rq63x1Lad4cll.TV4S6ytwfsfvkgY8jIucDrjc8deX1s."],
  ["a", "$2a$06$m0CrhHm10qJ3lXRY.5zDGO3rS2KdeeWLuGmsfGlMfOxih58VYVfxe"],
  ["abc", "$2a$06$If6bvum7DFjUnE9p2uDeDu0YHzrHM6tf.iqN8.yx.jNN1ILEf7h0i"],
  ["abcdefghijklmnopqrstuvwxyz", "$2a$06$.rCVZVOThsIa97pEDOxvGuRRgzG64bvtJ0938xuqzv18d3ZpQhstC"],
  ["~!@#$%^&*()      ~!@#$%^&*()PNBFRD", "$2a$06$fPIsBO8qRqkjj273rfaOI.HtSV9jLDpTbZn782DC6/t7qT67P6FfO"],
  ["U*U", "$2a$05$CCCCCCCCCCCCCCCCCCCCC.E5YPO9kmyuRGyh0XouQYb4YMJKvyOeW"],
  ["U*U*", "$2a$05$CCCCCCCCCCCCCCCCCCCCC.VGOzA784oUp/Z0DY336zx7pLYAy0lwK"],
];

// Made with Python bcrypt 5.1: bcrypt.hashpw(password.encode()[:72], gensalt).
const PYTHON: [string, string][] = [
  ["", "$2b$04$mF385pZFDLcsMiaRSsJdLuijVaYmD9nCi6L4.s7jkQvwyHiV.ad/S"],
  ["", "$2b$05$h7ysQ/bNeJhDEURM9r8uBuStKqPWypAurw3t68NSY9hGkA9ZoHPBi"],
  ["a", "$2b$04$DFou9Kb.GePylS9W/Q1.j.Y6sw.NIKBAT5dCJwbgMHYnd2zrnJDj."],
  ["a", "$2b$05$B7ZQ0K92aopGjNZCZE6IqOAHKySdIgUPN2i93K1zz97w223XAhipS"],
  ["abc", "$2b$04$qFx.b4sPJMeJKLLKaZv0MOZOMjnoSDAXsOOydE7GVyyHn1RQ3NxCi"],
  ["abc", "$2b$05$AD8bTtqbLGKn/5V5v7GAQ.jUr9EJyNU6LirBWYro4aoz3/eCghV8u"],
  ["password", "$2b$04$ZvrX8MzNphoIZ33gEbh0HuE5s5mIE5gxrtWqbPJrrlbVLF/.nTv7S"],
  ["password", "$2b$05$pE7Nwrb3RgzjaTpMbH5QtOYuns/jY6XZ.Bag1ZUpjSk0TMG3xQkPG"],
  ["correct horse battery staple", "$2b$04$iddgT1Od5wj52T8YMYYvH.cvDFWVcvM77xi0McUf8JdZrEDFWe1xC"],
  ["correct horse battery staple", "$2b$05$UtS0NACoYsbA5IB.B9FymuryhULkX6ShV1sCcvHbQ5qk4PUznPYUW"],
  ["ünïcödé ✓ 🔐", "$2b$04$hsgH8WFsHQwWj6vZHHfvJeIz8mYeI1UxUuTxnE5WDFJhUyL5dTwZm"],
  ["ünïcödé ✓ 🔐", "$2b$05$K3nyOj9GGfPX/3oFYcD3keUVZMGuWN7Vd1smEK1QkJLjHQOlGyNee"],
  [
    "xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx",
    "$2b$04$et3V8DJLczBnpHI0J0cbYe8BNFuG96gcoxRlS2e0aWMOupKn.tthu",
  ],
  [
    "xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx",
    "$2b$05$d.xfkQE335EtYt5vAcyt9eD.l5m.pXaKN2MAmJlwuAuhJENrdaHuy",
  ],
  [
    "yyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyy",
    "$2b$04$cOT24UMe81Qxia/0eIAnNuFLY8aU2AhTZVWHMtotuaiAGz.qU5UQS",
  ],
  [
    "yyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyy",
    "$2b$05$B8ZS4c.Jli2zGSxg/kLCFOOBHK.dFBLVygCUqcJx5yhjlzquKdbDy",
  ],
  ["!@#$%^&*()_+-=[]{};':\",./<>?", "$2b$04$f2gkojxIioMdzP/Gy0zHZ.GxISp3iepofjKEpDtIiKp9ySljeqwr6"],
  ["!@#$%^&*()_+-=[]{};':\",./<>?", "$2b$05$WcUHxHSA6GrKD0P9HCKWZ.Im1BCzL705id.DgosxaOL9zj7zsGR5q"],
  ["prefix test", "$2a$04$SAnfq31d3C14BDYTCWhlb.g4Dqb35AMY7UjZxAK6yIXKds.fNqttK"],
];

const rehash = (stored: string, password: string) => {
  const parts = parse(stored);
  assert.ok(parts, stored);
  const salt = decode64(parts.salt, 16);
  assert.ok(salt);
  return hash(password, salt, parts.cost, parts.version);
};

describe("security bcrypt: Blowfish constants", () => {
  it("are the hexadecimal digits of pi", () => {
    assert.equal(PI_HEX.length, (18 + 1024) * 8);
    assert.equal(PI_HEX.slice(0, 16), "243f6a8885a308d3");
    assert.equal(PI_HEX.slice(18 * 8, 18 * 8 + 8), "d1310ba6");
    assert.equal(PI_HEX.slice(-8), "3ac372e6");
  });
});

describe("security bcrypt: hashes", () => {
  it("matches the OpenBSD and OpenWall test vectors", () => {
    for (const [password, stored] of VECTORS) {
      assert.equal(rehash(stored, password), stored, JSON.stringify(password));
      assert.ok(verify(password, stored));
      assert.ok(!verify(`${password}x`, stored));
    }
  });

  it("matches hashes of the Python bcrypt package", () => {
    for (const [password, stored] of PYTHON) {
      assert.equal(rehash(stored, password), stored, JSON.stringify(password));
      assert.ok(verify(password, stored));
    }
  });

  it("uses at most 72 bytes of the password", () => {
    const salt = new Uint8Array(16).fill(7);
    const a = hash("z".repeat(72), salt, 4);
    assert.equal(hash("z".repeat(73), salt, 4), a);
    assert.equal(hash(`${"z".repeat(72)}anything`, salt, 4), a);
    assert.notEqual(hash("z".repeat(71), salt, 4), a);
    assert.equal(passwordBytes("z".repeat(100)).length, 72);
    assert.equal(passwordBytes("ab").length, 3);
    assert.ok(tooLong("é".repeat(37)));
    assert.ok(!tooLong("é".repeat(36)));
  });

  it("makes $2b$ hashes in the right shape and refuses a bad cost or salt", () => {
    const stored = hash("homelab", new Uint8Array(16), 4);
    assert.match(stored, /^\$2b\$04\$[./A-Za-z0-9]{53}$/);
    assert.throws(() => hash("x", new Uint8Array(16), 3), RangeError);
    assert.throws(() => hash("x", new Uint8Array(15), 4), RangeError);
  });

  it("reads $2a$, $2b$, and $2y$ and refuses what is not bcrypt", () => {
    const b = hash("same", new Uint8Array(16).fill(1), 4);
    assert.ok(verify("same", b.replace("$2b$", "$2y$")));
    assert.ok(verify("same", b.replace("$2b$", "$2a$")));
    for (const text of ["", "$2b$04$short", "$2x$04$" + "a".repeat(53), "$2b$03$" + "a".repeat(53), "$1$abc"]) {
      assert.equal(parse(text), null, text);
      assert.ok(!verify("same", text));
    }
  });

  it("checks costs up to 31 and refuses a salt that is not canonical (security audit)", () => {
    const b = hash("same", new Uint8Array(16).fill(1), 4);
    assert.equal(parse(b.replace("$04$", "$31$"))?.cost, 31);
    assert.equal(parse(b.replace("$04$", "$32$")), null);
    // The 22nd salt character ("O") with its low 4 bits set ("P") is the same
    // salt to a lenient reader, but not canonical.
    assert.equal(b.charAt(28), "O");
    const loose = b.slice(0, 28) + "P" + b.slice(29);
    assert.equal(parse(loose), null);
    assert.ok(!verify("same", loose));
  });
});

describe("security bcrypt: Base64", () => {
  it("round-trips the salt and the hash", () => {
    for (const length of [16, 23]) {
      const bytes = new Uint8Array(length).map((_, i) => (i * 97 + 13) & 0xff);
      const text = encode64(bytes, length);
      assert.equal(text.length, length === 16 ? 22 : 31);
      assert.deepEqual(decode64(text, length), bytes);
    }
    assert.equal(decode64("ab*d", 3), null);
  });
});
