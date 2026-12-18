// BLAKE2b-512 and BLAKE2s-256 (RFC 7693), unkeyed, without the DOM. Not in
// WebCrypto, so this is the site's own code, tested against the examples of
// RFC 7693 and Node.js in tests/unit/security_hashes.test.ts. The 64-bit words
// of BLAKE2b are pairs of 32-bit numbers (low, high), so the code needs no
// BigInt.

const SIGMA = [
  [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15],
  [14, 10, 4, 8, 9, 15, 13, 6, 1, 12, 0, 2, 11, 7, 5, 3],
  [11, 8, 12, 0, 5, 2, 15, 13, 10, 14, 3, 6, 7, 1, 9, 4],
  [7, 9, 3, 1, 13, 12, 11, 14, 2, 6, 5, 10, 4, 0, 15, 8],
  [9, 0, 5, 7, 2, 4, 10, 15, 14, 1, 11, 12, 6, 8, 3, 13],
  [2, 12, 6, 10, 0, 11, 8, 3, 4, 13, 7, 5, 15, 14, 1, 9],
  [12, 5, 1, 15, 14, 13, 4, 10, 0, 7, 6, 3, 9, 2, 8, 11],
  [13, 11, 7, 14, 12, 1, 3, 9, 5, 0, 15, 4, 8, 6, 2, 10],
  [6, 15, 14, 9, 11, 3, 0, 8, 12, 2, 13, 7, 1, 4, 10, 5],
  [10, 2, 8, 4, 7, 6, 1, 5, 15, 11, 9, 14, 3, 12, 13, 0],
];

// The order in which G mixes the 16 words: four columns, then four diagonals.
const MIX = [
  [0, 4, 8, 12],
  [1, 5, 9, 13],
  [2, 6, 10, 14],
  [3, 7, 11, 15],
  [0, 5, 10, 15],
  [1, 6, 11, 12],
  [2, 7, 8, 13],
  [3, 4, 9, 14],
];

// --- BLAKE2s: 32-bit words, 10 rounds ---------------------------------------

const IV_S = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19];

const rotr32 = (x: number, n: number) => (x >>> n) | (x << (32 - n));

export function blake2s256(message: Uint8Array): Uint8Array {
  const h = Uint32Array.from(IV_S);
  h[0] = (h[0] ?? 0) ^ 0x01010020; // digest length 32, no key, fanout 1, depth 1
  const blocks = Math.max(1, Math.ceil(message.length / 64));
  const v = new Uint32Array(16);
  const m = new Uint32Array(16);
  for (let block = 0; block < blocks; block++) {
    const chunk = new Uint8Array(64);
    chunk.set(message.subarray(block * 64, block * 64 + 64));
    const view = new DataView(chunk.buffer);
    for (let i = 0; i < 16; i++) m[i] = view.getUint32(i * 4, true);
    const last = block === blocks - 1;
    const counter = last ? message.length : (block + 1) * 64;
    for (let i = 0; i < 8; i++) {
      v[i] = h[i] ?? 0;
      v[i + 8] = IV_S[i] ?? 0;
    }
    v[12] = (v[12] ?? 0) ^ (counter >>> 0);
    v[13] = (v[13] ?? 0) ^ Math.floor(counter / 2 ** 32);
    if (last) v[14] = ~(v[14] ?? 0);
    for (let round = 0; round < 10; round++) {
      const s = SIGMA[round] ?? [];
      MIX.forEach(([a = 0, b = 0, c = 0, d = 0], i) => {
        const x = m[s[2 * i] ?? 0] ?? 0;
        const y = m[s[2 * i + 1] ?? 0] ?? 0;
        let va = v[a] ?? 0;
        let vb = v[b] ?? 0;
        let vc = v[c] ?? 0;
        let vd = v[d] ?? 0;
        va = (va + vb + x) >>> 0;
        vd = rotr32(vd ^ va, 16);
        vc = (vc + vd) >>> 0;
        vb = rotr32(vb ^ vc, 12);
        va = (va + vb + y) >>> 0;
        vd = rotr32(vd ^ va, 8);
        vc = (vc + vd) >>> 0;
        vb = rotr32(vb ^ vc, 7);
        v[a] = va;
        v[b] = vb;
        v[c] = vc;
        v[d] = vd;
      });
    }
    for (let i = 0; i < 8; i++) h[i] = (h[i] ?? 0) ^ (v[i] ?? 0) ^ (v[i + 8] ?? 0);
  }
  const out = new Uint8Array(32);
  const outView = new DataView(out.buffer);
  h.forEach((word, i) => outView.setUint32(i * 4, word, true));
  return out;
}

// --- BLAKE2b: 64-bit words as (low, high), 12 rounds ------------------------

// The SHA-512 IV, as (low, high) pairs.
const IV_B = Uint32Array.from([
  0xf3bcc908, 0x6a09e667, 0x84caa73b, 0xbb67ae85, 0xfe94f82b, 0x3c6ef372, 0x5f1d36f1, 0xa54ff53a, 0xade682d1,
  0x510e527f, 0x2b3e6c1f, 0x9b05688c, 0xfb41bd6b, 0x1f83d9ab, 0x137e2179, 0x5be0cd19,
]);

export function blake2b512(message: Uint8Array): Uint8Array {
  const h = Uint32Array.from(IV_B);
  h[0] = (h[0] ?? 0) ^ 0x01010040; // digest length 64, no key, fanout 1, depth 1
  const blocks = Math.max(1, Math.ceil(message.length / 128));
  const v = new Uint32Array(32);
  const m = new Uint32Array(32);
  const get = (a: Uint32Array, i: number) => a[i] ?? 0;
  // v[a] += v[b] + (lo, hi), as 64-bit numbers.
  const add = (a: number, b: number, lo: number, hi: number) => {
    const l = get(v, 2 * a) + get(v, 2 * b) + lo;
    v[2 * a + 1] = get(v, 2 * a + 1) + get(v, 2 * b + 1) + hi + Math.floor(l / 2 ** 32);
    v[2 * a] = l;
  };
  // v[d] = (v[d] ^ v[a]) rotated right by n bits.
  const xorRotr = (d: number, a: number, n: number) => {
    const lo = get(v, 2 * d) ^ get(v, 2 * a);
    const hi = get(v, 2 * d + 1) ^ get(v, 2 * a + 1);
    if (n === 32) {
      v[2 * d] = hi;
      v[2 * d + 1] = lo;
    } else if (n < 32) {
      v[2 * d] = (lo >>> n) | (hi << (32 - n));
      v[2 * d + 1] = (hi >>> n) | (lo << (32 - n));
    } else {
      const k = n - 32;
      v[2 * d] = (hi >>> k) | (lo << (32 - k));
      v[2 * d + 1] = (lo >>> k) | (hi << (32 - k));
    }
  };
  for (let block = 0; block < blocks; block++) {
    const chunk = new Uint8Array(128);
    chunk.set(message.subarray(block * 128, block * 128 + 128));
    const view = new DataView(chunk.buffer);
    for (let i = 0; i < 32; i++) m[i] = view.getUint32(i * 4, true);
    const last = block === blocks - 1;
    const counter = last ? message.length : (block + 1) * 128;
    for (let i = 0; i < 16; i++) {
      v[i] = get(h, i);
      v[i + 16] = get(IV_B, i);
    }
    v[24] = get(v, 24) ^ (counter >>> 0);
    v[25] = get(v, 25) ^ Math.floor(counter / 2 ** 32);
    if (last) {
      v[28] = ~get(v, 28);
      v[29] = ~get(v, 29);
    }
    for (let round = 0; round < 12; round++) {
      const s = SIGMA[round % 10] ?? [];
      MIX.forEach(([a = 0, b = 0, c = 0, d = 0], i) => {
        const x = s[2 * i] ?? 0;
        const y = s[2 * i + 1] ?? 0;
        add(a, b, get(m, 2 * x), get(m, 2 * x + 1));
        xorRotr(d, a, 32);
        add(c, d, 0, 0);
        xorRotr(b, c, 24);
        add(a, b, get(m, 2 * y), get(m, 2 * y + 1));
        xorRotr(d, a, 16);
        add(c, d, 0, 0);
        xorRotr(b, c, 63);
      });
    }
    for (let i = 0; i < 16; i++) h[i] = get(h, i) ^ get(v, i) ^ get(v, i + 16);
  }
  const out = new Uint8Array(64);
  const outView = new DataView(out.buffer);
  h.forEach((word, i) => outView.setUint32(i * 4, word, true));
  return out;
}
