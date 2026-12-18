// Unit tests of the ULID generator logic
// (assets/docs/ts/tools/ulid-generator/ulid.ts), with the examples of the ULID
// specification (github.com/ulid/spec).
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import type { RandomSource } from "../../assets/docs/ts/tools/security-shared/random.ts";
import {
  MAX_QUANTITY,
  MAX_TIME,
  clampQuantity,
  createState,
  decode,
  decodeBytes,
  encode,
  generate,
  next,
  output,
} from "../../assets/docs/ts/tools/ulid-generator/ulid.ts";

const ULID = /^[0-7][0-9A-HJKMNP-TV-Z]{25}$/;
const fixed =
  (byte: number): RandomSource =>
  (values) =>
    values.fill(byte * 0x01010101);

describe("ulid generator: encoding", () => {
  it("encodes the time as in the specification", () => {
    // The specification: encodeTime(1469918176385) is "01ARYZ6S41".
    const ulid = next(
      createState(() => 1469918176385, fixed(0)),
      false,
    );
    assert.equal(ulid.slice(0, 10), "01ARYZ6S41");
    assert.equal(decode(ulid)?.time, 1469918176385);
  });

  it("round-trips any 16 bytes", () => {
    for (const fill of [0x00, 0x01, 0x7f, 0x80, 0xff]) {
      const bytes = new Uint8Array(16).fill(fill);
      const text = encode(bytes);
      assert.equal(text.length, 26);
      assert.deepEqual(decodeBytes(text), bytes);
    }
    assert.equal(encode(new Uint8Array(16).fill(0xff)), "7ZZZZZZZZZZZZZZZZZZZZZZZZZ");
    assert.equal(encode(new Uint8Array(16)), "00000000000000000000000000");
  });

  it("reads lower case and refuses what is not a ULID", () => {
    assert.ok(decodeBytes("01arz3ndektsv4rrffq69g5fav"));
    for (const text of [
      "",
      "01ARZ3NDEKTSV4RRFFQ69G5FA",
      "81ARZ3NDEKTSV4RRFFQ69G5FAV",
      "01ARZ3NDEKTSV4RRFFQ69G5FAI",
      "01ARZ3NDEKTSV4RRFFQ69G5FAU",
    ]) {
      assert.equal(decodeBytes(text), null, text);
    }
  });

  it("decodes the time, the random part, and the UUID form", () => {
    const d = decode("01ARZ3NDEKTSV4RRFFQ69G5FAV");
    assert.ok(d);
    assert.equal(new Date(d.time).toISOString(), "2016-07-30T23:54:10.259Z");
    assert.equal(d.random, "TSV4RRFFQ69G5FAV");
    assert.match(d.uuid, /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/);
    assert.equal(decode("7ZZZZZZZZZZZZZZZZZZZZZZZZZ")?.time, MAX_TIME);
  });
});

describe("ulid generator: ULIDs", () => {
  it("makes valid ULIDs with the current time", () => {
    const now = Date.UTC(2026, 11, 18, 7, 0, 0, 123);
    const list = generate(
      createState(() => now),
      100,
      false,
    );
    assert.equal(list.length, 100);
    for (const ulid of list) {
      assert.match(ulid, ULID);
      assert.equal(decode(ulid)?.time, now);
    }
    assert.equal(new Set(list).size, 100);
  });

  it("increases monotonic ULIDs within one millisecond by 1", () => {
    const list = generate(
      createState(() => 1469918176385, fixed(0)),
      500,
      true,
    );
    assert.deepEqual([...list].sort(), list);
    assert.equal(new Set(list).size, 500);
    assert.equal(list[0]?.slice(10), "0000000000000000");
    assert.equal(list[1]?.slice(10), "0000000000000001");
  });

  it("stays monotonic when the clock goes back", () => {
    const times = [2000, 1000, 1000];
    const state = createState(() => times.shift() ?? 0);
    const list = generate(state, 3, true);
    assert.deepEqual([...list].sort(), list);
    for (const ulid of list) assert.equal(decode(ulid)?.time, 2000);
  });

  it("moves to the next millisecond when the random part overflows", () => {
    const state = createState(() => 5000, fixed(0xff));
    const first = next(state, true);
    assert.equal(first.slice(10), "ZZZZZZZZZZZZZZZZ");
    const second = next(state, true);
    assert.equal(decode(second)?.time, 5001);
    assert.ok(second > first);
  });

  it("clamps the quantity and writes the output", () => {
    assert.equal(clampQuantity("0"), 1);
    assert.equal(clampQuantity("9999"), MAX_QUANTITY);
    assert.equal(clampQuantity("x"), 5);
    assert.equal(output(["A", "B"], "raw"), "A\nB");
    assert.deepEqual(JSON.parse(output(["A", "B"], "json")), ["A", "B"]);
    assert.equal(output(["A", "B"], "yaml"), '- "A"\n- "B"');
  });
});
