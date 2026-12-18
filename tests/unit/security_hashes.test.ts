// Unit tests of the hashes of the security tools
// (assets/docs/ts/tools/security-shared/): SHA-224, SHA-3, RIPEMD-160,
// BLAKE2b, BLAKE2s, CRC-32, and HMAC. Each is checked against official
// examples and against Node.js (OpenSSL) for many lengths around the block
// edges.
import assert from "node:assert/strict";
import { createHash, createHmac } from "node:crypto";
import { describe, it } from "node:test";
import { crc32 as zlibCrc32 } from "node:zlib";
import { blake2b512, blake2s256 } from "../../assets/docs/ts/tools/security-shared/blake2.ts";
import { crc32 } from "../../assets/docs/ts/tools/security-shared/crc32.ts";
import { hmac } from "../../assets/docs/ts/tools/security-shared/hmac.ts";
import { md5 } from "../../assets/docs/ts/tools/security-shared/md5.ts";
import { ripemd160 } from "../../assets/docs/ts/tools/security-shared/ripemd160.ts";
import { sha224, sha256 } from "../../assets/docs/ts/tools/security-shared/sha256.ts";
import { sha3_224, sha3_256, sha3_384, sha3_512 } from "../../assets/docs/ts/tools/security-shared/sha3.ts";

const hex = (bytes: Uint8Array) => Buffer.from(bytes).toString("hex");
const text = (value: string) => new TextEncoder().encode(value);
const LENGTHS = [0, 1, 3, 55, 56, 63, 64, 65, 71, 72, 103, 104, 111, 112, 127, 128, 129, 135, 136, 143, 144, 1000];
const data = (length: number) => new Uint8Array(length).map((_, i) => (i * 131 + 17) & 0xff);

const OWN: [string, (m: Uint8Array) => Uint8Array][] = [
  ["md5", md5],
  ["sha224", sha224],
  ["sha256", sha256],
  ["sha3-224", sha3_224],
  ["sha3-256", sha3_256],
  ["sha3-384", sha3_384],
  ["sha3-512", sha3_512],
  ["ripemd160", ripemd160],
  ["blake2b512", blake2b512],
  ["blake2s256", blake2s256],
];

describe("security hashes: official examples", () => {
  it("SHA-224 (FIPS 180-4)", () => {
    assert.equal(hex(sha224(text("abc"))), "23097d223405d8228642a477bda255b32aadbce4bda0b3f7e36c9da7");
    assert.equal(hex(sha224(text(""))), "d14a028c2a3a2bc9476102bb288234c415a2b01f828ea62ac5b3e42f");
  });

  it("SHA-3 (FIPS 202)", () => {
    assert.equal(hex(sha3_224(text(""))), "6b4e03423667dbb73b6e15454f0eb1abd4597f9a1b078e3f5b5a6bc7");
    assert.equal(hex(sha3_256(text("abc"))), "3a985da74fe225b2045c172d6bd390bd855f086e3e9d525b46bfe24511431532");
    assert.equal(
      hex(sha3_512(text("abc"))),
      "b751850b1a57168a5693cd924b6b096e08f621827444f70d884f5d0240d2712e10e116e9192af3c91a7ec57647e3934057340b4cf408d5a56592f8274eec53f0",
    );
  });

  it("RIPEMD-160 (the paper)", () => {
    assert.equal(hex(ripemd160(text(""))), "9c1185a5c5e9fc54612808977ee8f548b2258d31");
    assert.equal(hex(ripemd160(text("a"))), "0bdc9d2d256b3ee9daae347be6f4dc835a467ffe");
    assert.equal(hex(ripemd160(text("abc"))), "8eb208f7e05d987a9b044a8e98c6b087f15a0bfc");
    assert.equal(hex(ripemd160(text("message digest"))), "5d0689ef49d2fae572b881b123a85ffa21595f36");
  });

  it("BLAKE2 (RFC 7693, appendices A and B)", () => {
    assert.equal(
      hex(blake2b512(text("abc"))),
      "ba80a53f981c4d0d6a2797b69f12f6e94c212f14685ac4b74b12bb6fdbffa2d17d87c5392aab792dc252d5de4533cc9518d38aa8dbf1925ab92386edd4009923",
    );
    assert.equal(hex(blake2s256(text("abc"))), "508c5e8c327c14e2e1a72ba34eeb452f37458b209ed63a294d999b4c86675982");
  });

  it("CRC-32 (the check value)", () => {
    assert.equal(hex(crc32(text("123456789"))), "cbf43926");
    assert.equal(hex(crc32(text(""))), "00000000");
  });
});

describe("security hashes: agree with Node.js", () => {
  for (const [name, hash] of OWN) {
    it(name, () => {
      for (const length of LENGTHS) {
        const message = data(length);
        assert.equal(hex(hash(message)), createHash(name).update(message).digest("hex"), `${name}, length ${length}`);
      }
    });
  }

  it("crc32", () => {
    for (const length of LENGTHS) {
      const message = data(length);
      assert.equal(hex(crc32(message)), zlibCrc32(message).toString(16).padStart(8, "0"), `length ${length}`);
    }
  });
});

describe("security hashes: HMAC", () => {
  it("matches RFC 2202 and RFC 4231", async () => {
    assert.equal(
      hex(await hmac(md5, 64, text("Jefe"), text("what do ya want for nothing?"))),
      "750c783e6ab0b503eaa86e310a5db738",
    );
    assert.equal(
      hex(await hmac(sha224, 64, text("Jefe"), text("what do ya want for nothing?"))),
      "a30e01098bc6dbbf45690f3a7e9e6d0f8bbea2a39e6148008fd05e44",
    );
    // RFC 4231 test case 6: a key longer than the block size.
    assert.equal(
      hex(
        await hmac(
          sha256,
          64,
          new Uint8Array(131).fill(0xaa),
          text("Test Using Larger Than Block-Size Key - Hash Key First"),
        ),
      ),
      "60e431591ee0b67f0d8a26aacbf5b77f8e0bc6213728c5140546040f0ee37f54",
    );
  });

  it("agrees with Node.js for every hash and key length", async () => {
    const blocks: Record<string, number> = {
      md5: 64,
      sha224: 64,
      sha256: 64,
      "sha3-224": 144,
      "sha3-256": 136,
      "sha3-384": 104,
      "sha3-512": 72,
      ripemd160: 64,
      blake2b512: 128,
      blake2s256: 64,
    };
    for (const [name, hash] of OWN) {
      for (const keyLength of [0, 1, 20, 64, 72, 128, 200]) {
        const key = data(keyLength).reverse();
        const message = data(77);
        const expected = createHmac(name, key).update(message).digest("hex");
        assert.equal(hex(await hmac(hash, blocks[name] ?? 64, key, message)), expected, `${name}, key ${keyLength}`);
      }
    }
  });
});
