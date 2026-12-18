// HMAC (RFC 2104) over any hash, without the DOM: the hash of the key XOR
// 0x5c, followed by the hash of the key XOR 0x36 and the message. A key longer
// than the block size is hashed first. Tested against RFC 2202, RFC 4231, and
// Node.js in tests/unit/security_hashes.test.ts.

// A hash that may be asynchronous (WebCrypto) or synchronous (the site's own).
export type Hash = (message: Uint8Array<ArrayBuffer>) => Uint8Array | Promise<Uint8Array>;

export async function hmac(hash: Hash, blockSize: number, key: Uint8Array, message: Uint8Array): Promise<Uint8Array> {
  let k: Uint8Array = key.length > blockSize ? await hash(Uint8Array.from(key)) : key;
  const padded = new Uint8Array(blockSize);
  padded.set(k);
  k = padded;
  const inner = new Uint8Array(blockSize + message.length);
  const outer = new Uint8Array(blockSize);
  for (let i = 0; i < blockSize; i++) {
    inner[i] = (k[i] ?? 0) ^ 0x36;
    outer[i] = (k[i] ?? 0) ^ 0x5c;
  }
  inner.set(message, blockSize);
  const innerHash = await hash(inner);
  const both = new Uint8Array(blockSize + innerHash.length);
  both.set(outer);
  both.set(innerHash, blockSize);
  return hash(both);
}
