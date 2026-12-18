// CRC-32 (IEEE 802.3, as in zip and PNG), without the DOM. A checksum against
// accidental changes, not a security hash: anyone can make two texts with the
// same CRC-32. Tested in tests/unit/security_hashes.test.ts.

const TABLE = Uint32Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});

// The CRC-32 as 4 bytes, big-endian (so its hex is the usual 8 digits).
export function crc32(message: Uint8Array): Uint8Array {
  let crc = 0xffffffff;
  for (const byte of message) crc = (TABLE[(crc ^ byte) & 0xff] ?? 0) ^ (crc >>> 8);
  crc = (crc ^ 0xffffffff) >>> 0;
  return Uint8Array.from([crc >>> 24, (crc >>> 16) & 0xff, (crc >>> 8) & 0xff, crc & 0xff]);
}
