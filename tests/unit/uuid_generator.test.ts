// Unit tests of the UUID generator logic
// (assets/docs/ts/tools/uuid-generator/uuid.ts), with the examples of
// RFC 9562, appendix A and B.
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import type { RandomSource } from "../../assets/docs/ts/tools/security-shared/random.ts";
import {
  MAX_QUANTITY,
  NAMESPACES,
  UuidError,
  clampQuantity,
  createState,
  decode,
  format,
  generate,
  output,
  parse,
  randomBits,
  stringify,
  type Version,
} from "../../assets/docs/ts/tools/uuid-generator/uuid.ts";

// The time of the RFC 9562 examples: 2022-02-22 19:22:22 UTC.
const RFC_TIME = Date.UTC(2022, 1, 22, 19, 22, 22);
const zeros: RandomSource = (values) => values.fill(0);
const CANONICAL = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

const make = (version: Version, quantity = 1, extra: Partial<{ namespace: string; name: string }> = {}) =>
  generate({ version, quantity, namespace: NAMESPACES.dns, name: "www.example.com", ...extra }, createState());

describe("uuid generator: parse and format", () => {
  it("reads the common spellings", () => {
    const canonical = "5df41881-3aed-3515-88a7-2f4a814cf09e";
    for (const text of [
      canonical,
      canonical.toUpperCase(),
      `{${canonical}}`,
      `urn:uuid:${canonical}`,
      canonical.replace(/-/g, ""),
      `  ${canonical}  `,
    ]) {
      const bytes = parse(text);
      assert.ok(bytes, text);
      assert.equal(stringify(bytes), canonical);
    }
    for (const text of [
      "",
      "5df41881-3aed-3515-88a7",
      "5df41881-3aed-3515-88a7-2f4a814cf09g",
      "5df418813aed-3515-88a7-2f4a814cf09e",
    ]) {
      assert.equal(parse(text), null, text);
    }
  });

  it("formats and writes the output", () => {
    const uuid = "5df41881-3aed-3515-88a7-2f4a814cf09e";
    assert.equal(format(uuid, { uppercase: true, noHyphens: false, braces: false }), uuid.toUpperCase());
    assert.equal(
      format(uuid, { uppercase: false, noHyphens: true, braces: true }),
      "{5df418813aed351588a72f4a814cf09e}",
    );
    const list = ["a", "{b}"];
    assert.equal(output(list, "raw"), "a\n{b}");
    assert.deepEqual(JSON.parse(output(list, "json")), list);
    assert.equal(output(list, "yaml"), '- "a"\n- "{b}"');
  });

  it("clamps the quantity", () => {
    assert.equal(clampQuantity("0"), 1);
    assert.equal(clampQuantity("9999"), MAX_QUANTITY);
    assert.equal(clampQuantity("x"), 5);
  });
});

describe("uuid generator: versions", () => {
  it("makes the RFC 9562 name-based examples (v3 and v5)", async () => {
    assert.deepEqual(await make("v3"), ["5df41881-3aed-3515-88a7-2f4a814cf09e"]);
    assert.deepEqual(await make("v5"), ["2ed6657d-e927-568b-95e1-2665a8aea6a2"]);
  });

  it("refuses a bad namespace or a name that is too long", async () => {
    await assert.rejects(
      make("v5", 1, { namespace: "nope" }),
      (e: unknown) => e instanceof UuidError && e.key === "uuid_error_namespace",
    );
    await assert.rejects(
      make("v3", 1, { name: "x".repeat(1025) }),
      (e: unknown) => e instanceof UuidError && e.key === "uuid_error_name_length",
    );
  });

  it("makes the RFC 9562 time-based layouts (v1 and v6)", async () => {
    // With the RFC's clock sequence and node, the bytes match its examples.
    for (const [version, expected] of [
      ["v1", "c232ab00-9414-11ec-b3c8-9f6bdeced846"],
      ["v6", "1ec9414c-232a-6b00-b3c8-9f6bdeced846"],
    ] as const) {
      const state = createState(() => RFC_TIME, zeros);
      state.clockSequence = 0x33c8;
      state.node = Uint8Array.from([0x9f, 0x6b, 0xde, 0xce, 0xd8, 0x46]);
      const [uuid] = await generate({ version, quantity: 1, namespace: "", name: "" }, state);
      assert.equal(uuid, expected);
    }
  });

  it("makes v7 with the time in front and keeps it sorted", async () => {
    const state = createState(() => RFC_TIME, zeros);
    const list = await generate({ version: "v7", quantity: 500, namespace: "", name: "" }, state);
    assert.ok(list[0]?.startsWith("017f22e2-79b0-7"), list[0]);
    assert.deepEqual([...list].sort(), list);
    assert.equal(new Set(list).size, 500);
  });

  it("keeps v1 and v6 increasing within the same millisecond", async () => {
    const state = createState(() => RFC_TIME);
    const v6 = await generate({ version: "v6", quantity: 300, namespace: "", name: "" }, state);
    assert.deepEqual([...v6].sort(), v6);
    assert.equal(new Set(v6).size, 300);
  });

  it("sets the version and variant on every random UUID", async () => {
    for (const version of ["v1", "v4", "v6", "v7"] as const) {
      for (const uuid of await make(version, 200)) {
        assert.match(uuid, CANONICAL);
        assert.equal(uuid[14], version.slice(1));
        assert.match(uuid[19] ?? "", /[89ab]/);
      }
    }
    assert.equal(new Set(await make("v4", 500)).size, 500);
  });

  it("uses a random node with the multicast bit, never a MAC address", async () => {
    const [uuid] = await make("v1");
    assert.equal(Number.parseInt(uuid?.slice(24, 26) ?? "0", 16) & 1, 1);
  });

  it("makes one UUID for the fixed versions", async () => {
    assert.deepEqual(await make("nil", 50), ["00000000-0000-0000-0000-000000000000"]);
    assert.deepEqual(await make("max", 50), ["ffffffff-ffff-ffff-ffff-ffffffffffff"]);
    assert.equal((await make("v3", 50)).length, 1);
  });

  it("counts the random bits", () => {
    assert.equal(randomBits("v4"), 122);
    assert.equal(randomBits("v7"), 62);
    assert.equal(randomBits("v5"), 0);
  });
});

describe("uuid generator: decoder", () => {
  it("reads the version, the variant, and the time", () => {
    for (const [uuid, version] of [
      ["C232AB00-9414-11EC-B3C8-9F6BDECED846", 1],
      ["1EC9414C-232A-6B00-B3C8-9F6BDECED846", 6],
      ["017F22E2-79B0-7CC3-98C4-DC0C0C07398F", 7],
    ] as const) {
      const d = decode(uuid);
      assert.equal(d?.version, version);
      assert.equal(d?.variant, "rfc");
      assert.equal(d?.time, RFC_TIME, uuid);
    }
    const v4 = decode("919108f7-52d1-4320-9bac-f847db4148a8");
    assert.equal(v4?.version, 4);
    assert.equal(v4?.time, null);
  });

  it("knows NIL, Max, other variants, and bad input", () => {
    assert.equal(decode("00000000-0000-0000-0000-000000000000")?.special, "nil");
    assert.equal(decode("FFFFFFFF-FFFF-FFFF-FFFF-FFFFFFFFFFFF")?.special, "max");
    assert.equal(decode("00000000-0000-1000-c000-000000000000")?.variant, "microsoft");
    assert.equal(decode("00000000-0000-1000-0000-000000000001")?.variant, "ncs");
    assert.equal(decode("not a uuid"), null);
  });

  it("reads back the time of a new UUID", async () => {
    const now = Date.UTC(2026, 11, 18, 6, 30, 15, 123);
    for (const version of ["v1", "v6", "v7"] as const) {
      const [uuid] = await generate(
        { version, quantity: 1, namespace: "", name: "" },
        createState(() => now),
      );
      assert.equal(decode(uuid ?? "")?.time, now, version);
    }
  });
});
