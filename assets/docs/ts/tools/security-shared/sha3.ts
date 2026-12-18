// SHA-3 (FIPS 202): SHA3-224, SHA3-256, SHA3-384, and SHA3-512, without the
// DOM. WebCrypto has no SHA-3, so this is the site's own code, tested against
// the NIST examples and Node.js in tests/unit/security_hashes.test.ts.
//
// The 25 lanes of 64 bits are pairs of 32-bit numbers (low, high), so the code
// needs no BigInt.

// The round constants of the iota step, as 64-bit hex.
const RC = [
  "0000000000000001",
  "0000000000008082",
  "800000000000808a",
  "8000000080008000",
  "000000000000808b",
  "0000000080000001",
  "8000000080008081",
  "8000000000008009",
  "000000000000008a",
  "0000000000000088",
  "0000000080008009",
  "000000008000000a",
  "000000008000808b",
  "800000000000008b",
  "8000000000008089",
  "8000000000008003",
  "8000000000008002",
  "8000000000000080",
  "000000000000800a",
  "800000008000000a",
  "8000000080008081",
  "8000000000008080",
  "0000000080000001",
  "8000000080008008",
].map((hex) => [Number.parseInt(hex.slice(8), 16), Number.parseInt(hex.slice(0, 8), 16)] as const);

// The rotation of each lane (index x + 5y) in the rho step.
const RHO = [0, 1, 62, 28, 27, 36, 44, 6, 55, 20, 3, 10, 43, 25, 39, 41, 45, 15, 21, 8, 18, 2, 61, 56, 14];

// The permutation Keccak-f[1600] on 50 32-bit words (lane i: low 2i, high
// 2i + 1).
function keccak(s: Uint32Array): void {
  const c = new Uint32Array(10);
  const b = new Uint32Array(50);
  const get = (a: Uint32Array, i: number) => a[i] ?? 0;
  for (let round = 0; round < 24; round++) {
    // Theta.
    for (let x = 0; x < 5; x++) {
      let lo = 0;
      let hi = 0;
      for (let y = 0; y < 5; y++) {
        lo ^= get(s, 2 * (x + 5 * y));
        hi ^= get(s, 2 * (x + 5 * y) + 1);
      }
      c[2 * x] = lo;
      c[2 * x + 1] = hi;
    }
    for (let x = 0; x < 5; x++) {
      const prev = (x + 4) % 5;
      const next = (x + 1) % 5;
      const nlo = get(c, 2 * next);
      const nhi = get(c, 2 * next + 1);
      const dlo = get(c, 2 * prev) ^ ((nlo << 1) | (nhi >>> 31));
      const dhi = get(c, 2 * prev + 1) ^ ((nhi << 1) | (nlo >>> 31));
      for (let y = 0; y < 5; y++) {
        const i = 2 * (x + 5 * y);
        s[i] = get(s, i) ^ dlo;
        s[i + 1] = get(s, i + 1) ^ dhi;
      }
    }
    // Rho and pi: the lane at (x, y) goes to (y, 2x + 3y), rotated.
    for (let x = 0; x < 5; x++) {
      for (let y = 0; y < 5; y++) {
        const from = x + 5 * y;
        let lo = get(s, 2 * from);
        let hi = get(s, 2 * from + 1);
        let n = RHO[from] ?? 0;
        if (n >= 32) {
          [lo, hi] = [hi, lo];
          n -= 32;
        }
        if (n > 0) [lo, hi] = [(lo << n) | (hi >>> (32 - n)), (hi << n) | (lo >>> (32 - n))];
        const to = y + 5 * ((2 * x + 3 * y) % 5);
        b[2 * to] = lo;
        b[2 * to + 1] = hi;
      }
    }
    // Chi.
    for (let y = 0; y < 5; y++) {
      for (let x = 0; x < 5; x++) {
        const i = 2 * (x + 5 * y);
        const i1 = 2 * (((x + 1) % 5) + 5 * y);
        const i2 = 2 * (((x + 2) % 5) + 5 * y);
        s[i] = get(b, i) ^ (~get(b, i1) & get(b, i2));
        s[i + 1] = get(b, i + 1) ^ (~get(b, i1 + 1) & get(b, i2 + 1));
      }
    }
    // Iota.
    const [rlo, rhi] = RC[round] ?? [0, 0];
    s[0] = get(s, 0) ^ rlo;
    s[1] = get(s, 1) ^ rhi;
  }
}

// SHA-3 with an output of the given number of bytes (28, 32, 48, or 64).
function sha3(message: Uint8Array, outBytes: number): Uint8Array {
  const rate = 200 - 2 * outBytes;
  const blocks = Math.floor(message.length / rate) + 1;
  const padded = new Uint8Array(blocks * rate);
  padded.set(message);
  padded[message.length] = (padded[message.length] ?? 0) ^ 0x06;
  padded[padded.length - 1] = (padded[padded.length - 1] ?? 0) ^ 0x80;
  const state = new Uint32Array(50);
  const view = new DataView(padded.buffer);
  for (let offset = 0; offset < padded.length; offset += rate) {
    for (let i = 0; i < rate / 4; i++) state[i] = (state[i] ?? 0) ^ view.getUint32(offset + i * 4, true);
    keccak(state);
  }
  const out = new Uint8Array(outBytes);
  const stateBytes = new Uint8Array(200);
  const stateView = new DataView(stateBytes.buffer);
  state.forEach((word, i) => stateView.setUint32(i * 4, word, true));
  out.set(stateBytes.subarray(0, outBytes));
  return out;
}

export const sha3_224 = (message: Uint8Array) => sha3(message, 28);
export const sha3_256 = (message: Uint8Array) => sha3(message, 32);
export const sha3_384 = (message: Uint8Array) => sha3(message, 48);
export const sha3_512 = (message: Uint8Array) => sha3(message, 64);
