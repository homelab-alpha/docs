// Hash Text logic, without the DOM, so the unit tests can run it in Node.js
// (tests/unit/hash_text.test.ts). The page is hash_text.ts; the documentation
// is content/<language>/docs/linux/tools/hash_text.md.
//
// SHA-1, SHA-256, SHA-384, and SHA-512 come from WebCrypto; the other hashes
// are the site's own code in security-shared/. Every hash runs over the UTF-8
// bytes of the text, optionally as HMAC with a key (not for CRC-32, which is
// a checksum, not a hash).
import { blake2b512, blake2s256 } from "../security-shared/blake2.ts";
import { crc32 } from "../security-shared/crc32.ts";
import { hmac, type Hash } from "../security-shared/hmac.ts";
import { md5 } from "../security-shared/md5.ts";
import { ripemd160 } from "../security-shared/ripemd160.ts";
import { sha224 } from "../security-shared/sha256.ts";
import { sha3_224, sha3_256, sha3_384, sha3_512 } from "../security-shared/sha3.ts";

// The largest text, in UTF-8 bytes, so a paste cannot freeze the page.
export const MAX_BYTES = 1024 * 1024;

const web =
  (name: "SHA-1" | "SHA-256" | "SHA-384" | "SHA-512"): Hash =>
  async (message) =>
    new Uint8Array(await crypto.subtle.digest(name, message));

// The strength of a hash, for the quantum column. "broken": collisions can be
// made today (MD5 and SHA-1, without a key); "checksum": no security at all
// (CRC-32); "bits": the preimage strength after Grover's algorithm, half the
// output bits.
export type Strength = { kind: "broken" } | { kind: "checksum" } | { kind: "bits"; bits: number };

export interface Algorithm {
  id: string;
  label: string;
  hash: Hash;
  blockSize: number;
  outputBits: number;
  // MD5 and SHA-1 are broken for collisions; as HMAC they are still sound.
  brokenPlain?: boolean;
  checksum?: boolean;
}

export const ALGORITHMS: Algorithm[] = [
  { id: "md5", label: "MD5", hash: md5, blockSize: 64, outputBits: 128, brokenPlain: true },
  { id: "sha1", label: "SHA-1", hash: web("SHA-1"), blockSize: 64, outputBits: 160, brokenPlain: true },
  { id: "sha224", label: "SHA-224", hash: sha224, blockSize: 64, outputBits: 224 },
  { id: "sha256", label: "SHA-256", hash: web("SHA-256"), blockSize: 64, outputBits: 256 },
  { id: "sha384", label: "SHA-384", hash: web("SHA-384"), blockSize: 128, outputBits: 384 },
  { id: "sha512", label: "SHA-512", hash: web("SHA-512"), blockSize: 128, outputBits: 512 },
  { id: "sha3-224", label: "SHA3-224", hash: sha3_224, blockSize: 144, outputBits: 224 },
  { id: "sha3-256", label: "SHA3-256", hash: sha3_256, blockSize: 136, outputBits: 256 },
  { id: "sha3-384", label: "SHA3-384", hash: sha3_384, blockSize: 104, outputBits: 384 },
  { id: "sha3-512", label: "SHA3-512", hash: sha3_512, blockSize: 72, outputBits: 512 },
  { id: "ripemd160", label: "RIPEMD-160", hash: ripemd160, blockSize: 64, outputBits: 160 },
  { id: "blake2b512", label: "BLAKE2b-512", hash: blake2b512, blockSize: 128, outputBits: 512 },
  { id: "blake2s256", label: "BLAKE2s-256", hash: blake2s256, blockSize: 64, outputBits: 256 },
  { id: "crc32", label: "CRC-32", hash: crc32, blockSize: 0, outputBits: 32, checksum: true },
];

// The level from which a hash counts as strong against a quantum computer.
export const QUANTUM_BITS = 128;

export function strength(algorithm: Algorithm, keyed: boolean): Strength {
  if (algorithm.checksum) return { kind: "checksum" };
  if (algorithm.brokenPlain && !keyed) return { kind: "broken" };
  return { kind: "bits", bits: algorithm.outputBits / 2 };
}

export const ENCODINGS = ["hex", "HEX", "base64", "base64url", "binary"] as const;
export type Encoding = (typeof ENCODINGS)[number];

export function encode(bytes: Uint8Array, encoding: Encoding): string {
  switch (encoding) {
    case "hex":
      return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
    case "HEX":
      return encode(bytes, "hex").toUpperCase();
    case "binary":
      return Array.from(bytes, (b) => b.toString(2).padStart(8, "0")).join(" ");
    default: {
      let binary = "";
      for (const b of bytes) binary += String.fromCharCode(b);
      const base64 = btoa(binary);
      return encoding === "base64" ? base64 : base64.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
    }
  }
}

// An i18n key (hash_error_*) for input that gives no hashes.
export class HashError extends Error {
  readonly key: string;
  constructor(key: string) {
    super(key);
    this.key = key;
  }
}

export interface Row {
  algorithm: Algorithm;
  bytes: Uint8Array;
  strength: Strength;
}

// Every hash of the text, as HMAC when a key is given. CRC-32 has no HMAC, so
// it is left out then.
export async function hashAll(text: string, key: string): Promise<Row[]> {
  const message = new TextEncoder().encode(text);
  if (message.length > MAX_BYTES) throw new HashError("hash_error_too_long");
  const keyed = key !== "";
  const keyBytes = new TextEncoder().encode(key);
  if (keyBytes.length > MAX_BYTES) throw new HashError("hash_error_key_too_long");
  const rows: Row[] = [];
  for (const algorithm of ALGORITHMS) {
    if (keyed && algorithm.checksum) continue;
    const bytes = keyed
      ? await hmac(algorithm.hash, algorithm.blockSize, keyBytes, message)
      : await algorithm.hash(message);
    rows.push({ algorithm, bytes, strength: strength(algorithm, keyed) });
  }
  return rows;
}
