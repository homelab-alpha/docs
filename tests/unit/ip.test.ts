import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { loadTexts } from "../helpers/i18n.ts";
import {
  IpError,
  binaryOctets,
  block,
  details,
  fromHash,
  mappedRows,
  parse,
  parseV4,
  parseV6,
  reverseZone,
  subnets,
  toHash,
  typeOf,
  v4Mapped,
  v6Expanded,
  v6ToString,
} from "../../assets/docs/ts/tools/ip-calculator/ip.ts";

const t = loadTexts("en");
const count = (n: number | bigint) => new Intl.NumberFormat("en").format(n);

function rows(input: string): Record<string, string> {
  return Object.fromEntries(details(parse(input), t, count).rows);
}

function code(input: string): string | undefined {
  try {
    parse(input);
    return undefined;
  } catch (error) {
    assert.ok(error instanceof IpError);
    return error.key;
  }
}

describe("IPv4", () => {
  it("parses addresses", () => {
    assert.equal(parseV4("192.168.1.10"), 0xc0a8010a);
    assert.equal(parseV4("256.1.1.1"), null);
    assert.equal(parseV4("1.2.3"), null);
    assert.throws(() => parseV4("010.1.1.1"), IpError);
  });

  it("works out a network", () => {
    const r = rows("192.168.1.10/24");
    assert.equal(r["Network"], "192.168.1.0/24");
    assert.equal(r["Netmask"], "255.255.255.0");
    assert.equal(r["Wildcard mask"], "0.0.0.255");
    assert.equal(r["Broadcast"], "192.168.1.255");
    assert.equal(r["First host"], "192.168.1.1");
    assert.equal(r["Last host"], "192.168.1.254");
    assert.equal(r["Usable hosts"], "254");
    assert.equal(r["Reverse DNS zone"], "1.168.192.in-addr.arpa");
  });

  it("shows the IPv4-mapped IPv6 address", () => {
    assert.deepEqual(v4Mapped(0xc0a80a0f), {
      short: "::ffff:c0a8:a0f",
      full: "0000:0000:0000:0000:0000:ffff:c0a8:0a0f",
    });
    assert.deepEqual(v4Mapped(0), { short: "::ffff:0:0", full: "0000:0000:0000:0000:0000:ffff:0000:0000" });
    const r = Object.fromEntries(mappedRows(0xc0a80a0f, 24, t));
    assert.equal(r["Address"], "::ffff:c0a8:a0f");
    assert.equal(r["Full form"], "0000:0000:0000:0000:0000:ffff:c0a8:0a0f");
    assert.equal(r["Network"], "::ffff:c0a8:a00/120");
    assert.equal(v6Expanded(parseV6(r["Address"] ?? "") ?? 0n), r["Full form"]);
    assert.equal(Object.fromEntries(mappedRows(0, 0, t))["Network"], "::ffff:0:0/96");
  });

  it("takes a netmask instead of a prefix", () => {
    const address = parse("10.1.2.3 255.255.0.0");
    assert.equal(address.prefix, 16);
    assert.equal(code("10.1.2.3/255.0.255.0"), "ip_error_mask");
  });

  it("counts /31 and /32 hosts (RFC 3021)", () => {
    const address = parse("10.0.0.0/31");
    assert.equal(address.version, 4);
    if (address.version !== 4) return;
    const range = block(address.family, address.number, 31);
    assert.deepEqual([range.network, range.last], [0x0a000000, 0x0a000001]);
  });

  it("knows the special ranges", () => {
    for (const [input, key] of [
      ["10.1.2.3", "private"],
      ["100.64.0.1", "shared"],
      ["8.8.8.8", "public"],
      ["224.0.0.1", "multicast"],
      ["255.255.255.255", "broadcast"],
    ] as const) {
      const address = parse(input);
      if (address.version !== 4) assert.fail(input);
      assert.equal(typeOf(address.family, address.number).key, key, input);
    }
  });

  it("splits the bits at the prefix", () => {
    assert.deepEqual(binaryOctets(0xfffff000, 20)[2], { net: "1111", host: "0000" });
  });

  it("lists the reverse zones between two octet boundaries", () => {
    const address = parse("192.168.4.0/22");
    if (address.version !== 4) assert.fail();
    const range = block(address.family, address.number, 22);
    assert.equal(
      reverseZone(address.family, range, 22, "{0} zones: {1} to {2}"),
      "4 zones: 4.168.192.in-addr.arpa to 7.168.192.in-addr.arpa",
    );
  });

  it("splits a network into subnets", () => {
    const address = parse("192.168.0.0/24");
    if (address.version !== 4) assert.fail();
    const result = subnets(address.family, block(address.family, address.number, 24), 24, 26);
    assert.equal(result.count, 4);
    assert.deepEqual(result.rows[1], ["2", "192.168.0.64/26", "192.168.0.65 – 192.168.0.126"]);
  });
});

describe("IPv6", () => {
  it("parses and formats addresses (RFC 5952)", () => {
    const n = parseV6("2001:0db8:0000:0000:0000:ff00:0042:8329");
    assert.ok(n !== null);
    assert.equal(v6ToString(n), "2001:db8::ff00:42:8329");
    assert.equal(v6Expanded(n), "2001:0db8:0000:0000:0000:ff00:0042:8329");
    assert.equal(v6ToString(parseV6("::ffff:192.0.2.1") ?? 0n), "::ffff:192.0.2.1");
    assert.equal(v6ToString(parseV6("1:0:0:2:0:0:0:3") ?? 0n), "1:0:0:2::3");
    assert.equal(parseV6("1::2::3"), null);
    assert.equal(parseV6("1:2:3:4:5:6:7"), null);
  });

  it("works out a network", () => {
    const r = rows("2001:db8::1/32");
    assert.equal(r["Network"], "2001:db8::/32");
    assert.equal(r["Reverse DNS zone"], "8.b.d.0.1.0.0.2.ip6.arpa");
  });

  it("keeps a zone for the display only", () => {
    const address = parse("fe80::1%eth0/64");
    assert.equal(address.zone, "%eth0");
    assert.equal(code("192.168.1.1%eth0"), "ip_error_address");
  });
});

describe("IP input", () => {
  it("names the error", () => {
    assert.equal(code(""), "ip_empty");
    assert.equal(code("192.168.1.1/33"), "ip_error_prefix");
    assert.equal(code("2001:db8::/129"), "ip_error_prefix");
    assert.equal(code("not an address"), "ip_error_address");
  });

  it("reads and writes shared links", () => {
    assert.equal(fromHash("192.168.1.10/24"), "192.168.1.10/24");
    assert.equal(fromHash("2001:db8::_ffff"), null);
    assert.equal(fromHash("introduction"), null);
    assert.equal(toHash(" 10.0.0.1 255.0.0.0 "), "10.0.0.1_255.0.0.0");
  });
});
