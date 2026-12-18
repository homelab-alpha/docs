// Unit tests of the Hash Text logic (assets/docs/ts/tools/hash-text/hash.ts):
// every hash and HMAC against Node.js, the encodings, the quantum strength,
// and the limits.
import assert from "node:assert/strict";
import { createHash, createHmac } from "node:crypto";
import { describe, it } from "node:test";
import { crc32 } from "node:zlib";
import {
  ALGORITHMS,
  HashError,
  MAX_BYTES,
  encode,
  hashAll,
  strength,
} from "../../assets/docs/ts/tools/hash-text/hash.ts";

const NODE: Record<string, string> = {
  md5: "md5",
  sha1: "sha1",
  sha224: "sha224",
  sha256: "sha256",
  sha384: "sha384",
  sha512: "sha512",
  "sha3-224": "sha3-224",
  "sha3-256": "sha3-256",
  "sha3-384": "sha3-384",
  "sha3-512": "sha3-512",
  ripemd160: "ripemd160",
  blake2b512: "blake2b512",
  blake2s256: "blake2s256",
};
const hex = (bytes: Uint8Array) => Buffer.from(bytes).toString("hex");

describe("hash text: hashes", () => {
  it("hashes the UTF-8 bytes with every algorithm", async () => {
    const text = "homelab-alpha ✓ één";
    const rows = await hashAll(text, "");
    assert.equal(rows.length, ALGORITHMS.length);
    for (const row of rows) {
      const name = NODE[row.algorithm.id];
      const expected = name
        ? createHash(name).update(text, "utf8").digest("hex")
        : crc32(Buffer.from(text, "utf8")).toString(16).padStart(8, "0");
      assert.equal(hex(row.bytes), expected, row.algorithm.id);
    }
  });

  it("makes HMACs with a key and leaves CRC-32 out", async () => {
    const rows = await hashAll("message", "secret key");
    assert.equal(rows.length, ALGORITHMS.length - 1);
    assert.ok(!rows.some((row) => row.algorithm.id === "crc32"));
    for (const row of rows) {
      const name = NODE[row.algorithm.id] ?? "";
      assert.equal(hex(row.bytes), createHmac(name, "secret key").update("message").digest("hex"), row.algorithm.id);
    }
  });

  it("refuses a text or key over 1 MiB", async () => {
    await assert.rejects(
      hashAll("x".repeat(MAX_BYTES + 1), ""),
      (e: unknown) => e instanceof HashError && e.key === "hash_error_too_long",
    );
    await assert.rejects(
      hashAll("", "k".repeat(MAX_BYTES + 1)),
      (e: unknown) => e instanceof HashError && e.key === "hash_error_key_too_long",
    );
    assert.equal((await hashAll("x".repeat(MAX_BYTES), "")).length, ALGORITHMS.length);
  });
});

describe("hash text: encodings and strength", () => {
  it("encodes a digest", () => {
    const bytes = Uint8Array.from([0xfb, 0xff, 0x00, 0x3e]);
    assert.equal(encode(bytes, "hex"), "fbff003e");
    assert.equal(encode(bytes, "HEX"), "FBFF003E");
    assert.equal(encode(bytes, "base64"), "+/8APg==");
    assert.equal(encode(bytes, "base64url"), "-_8APg");
    assert.equal(encode(bytes, "binary"), "11111011 11111111 00000000 00111110");
  });

  it("gives the quantum strength", () => {
    const by = (id: string) => ALGORITHMS.find((a) => a.id === id)!;
    assert.deepEqual(strength(by("md5"), false), { kind: "broken" });
    assert.deepEqual(strength(by("sha1"), false), { kind: "broken" });
    assert.deepEqual(strength(by("sha1"), true), { kind: "bits", bits: 80 });
    assert.deepEqual(strength(by("crc32"), false), { kind: "checksum" });
    assert.deepEqual(strength(by("sha256"), false), { kind: "bits", bits: 128 });
    assert.deepEqual(strength(by("sha3-224"), false), { kind: "bits", bits: 112 });
    assert.deepEqual(strength(by("blake2b512"), false), { kind: "bits", bits: 256 });
    assert.deepEqual(strength(by("ripemd160"), false), { kind: "bits", bits: 80 });
  });
});
