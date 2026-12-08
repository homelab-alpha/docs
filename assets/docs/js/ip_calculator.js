// IP calculator (layouts/_shortcodes/ip_calculator.html). It parses an IPv4 or
// IPv6 address with a prefix length or a netmask, and shows the network, the
// range, the number of addresses, the type of the address, the reverse DNS
// zone, and the subnets. IPv4 uses numbers; IPv6 uses BigInt (without BigInt,
// IPv6 shows a short message). The texts come from the data-i18n attribute
// (i18n keys ip_*). Every value goes into the page as text, never as HTML.
(() => {
  const roots = document.querySelectorAll(".ip-calc");
  if (roots.length === 0) return;

  const lang = document.documentElement.lang || "en";
  const MAX_LENGTH = 100;
  const MAX_SUBNETS = 64;
  const MAX_SPLIT = 16;
  const hasBigInt = typeof BigInt === "function";

  const fill = (template, values) =>
    template.replace(/\{(\w+)\}/g, (match, name) => (name in values ? values[name] : match));
  const setChildren = (element, ...children) => {
    element.textContent = "";
    element.append(...children);
  };
  const numberFormat = new Intl.NumberFormat(lang);
  const formatCount = (n) => {
    try {
      return numberFormat.format(n);
    } catch (e) {
      return String(n);
    }
  };

  // Number arithmetic for IPv4, BigInt arithmetic for IPv6. The operators
  // (+, -, %) are the same for both; only the constants differ.
  const NUM = { zero: 0, one: 1, of: (n) => n, pow: (k) => 2 ** k };
  const BIG = hasBigInt
    ? { zero: BigInt(0), one: BigInt(1), of: (n) => BigInt(n), pow: (k) => BigInt(2) ** BigInt(k) }
    : null;

  class IpError extends Error {
    constructor(key, values) {
      super(key);
      this.key = key;
      this.values = values;
    }
  }

  // IPv4: four decimal numbers from 0 to 255, without leading zeros.
  function parseV4(text) {
    const parts = text.split(".");
    if (parts.length !== 4) return null;
    let value = 0;
    for (const part of parts) {
      if (!/^\d{1,3}$/.test(part)) return null;
      if (part.length > 1 && part[0] === "0") throw new IpError("ip_error_leading_zero", { 0: text });
      const n = Number(part);
      if (n > 255) return null;
      value = value * 256 + n;
    }
    return value;
  }

  const v4Octets = (n) => [24, 16, 8, 0].map((shift) => Math.floor(n / 2 ** shift) % 256);
  const v4ToString = (n) => v4Octets(n).join(".");

  // IPv6: eight groups of up to four hex digits, with at most one "::" and an
  // optional IPv4 address at the end.
  function parseV6(text) {
    let address = text;
    const tail = /(\d+\.\d+\.\d+\.\d+)$/.exec(address);
    if (tail) {
      const v4 = parseV4(tail[1]);
      if (v4 === null) return null;
      const high = Math.floor(v4 / 65536);
      address = `${address.slice(0, tail.index)}${high.toString(16)}:${(v4 % 65536).toString(16)}`;
    }
    const halves = address.split("::");
    if (halves.length > 2) return null;
    const groups = (half) => (half === "" ? [] : half.split(":"));
    const left = groups(halves[0]);
    const right = halves.length === 2 ? groups(halves[1]) : [];
    if (![...left, ...right].every((group) => /^[0-9a-f]{1,4}$/i.test(group))) return null;
    const count = left.length + right.length;
    if (halves.length === 2 ? count > 7 : count !== 8) return null;
    const all = [...left, ...Array(8 - count).fill("0"), ...right];
    return all.reduce((value, group) => value * BIG.of(65536) + BIG.of(parseInt(group, 16)), BIG.zero);
  }

  const v6Groups = (n) => {
    const groups = [];
    let value = n;
    for (let i = 0; i < 8; i++) {
      groups.unshift(Number(value % BIG.of(65536)));
      value /= BIG.of(65536);
    }
    return groups;
  };
  const v6Expanded = (n) =>
    v6Groups(n)
      .map((g) => g.toString(16).padStart(4, "0"))
      .join(":");

  // The short form of RFC 5952: lowercase, no leading zeros, and "::" for the
  // longest run of two or more zero groups (the first one on a tie).
  function v6ToString(n) {
    const groups = v6Groups(n);
    if (groups.slice(0, 5).every((g) => g === 0) && groups[5] === 0xffff) {
      return `::ffff:${v4ToString(groups[6] * 65536 + groups[7])}`;
    }
    let best = { start: -1, length: 0 };
    for (let i = 0; i < 8;) {
      if (groups[i] !== 0) {
        i += 1;
        continue;
      }
      let j = i;
      while (j < 8 && groups[j] === 0) j += 1;
      if (j - i > best.length) best = { start: i, length: j - i };
      i = j;
    }
    const hex = groups.map((g) => g.toString(16));
    if (best.length < 2) return hex.join(":");
    const head = hex.slice(0, best.start).join(":");
    const rest = hex.slice(best.start + best.length).join(":");
    return `${head}::${rest}`;
  }

  // Special ranges (RFC 6890 and the IANA registries), the most specific first.
  const V4_TYPES = [
    ["255.255.255.255", 32, "broadcast", "919"],
    ["0.0.0.0", 8, "this_network", "1122"],
    ["10.0.0.0", 8, "private", "1918"],
    ["100.64.0.0", 10, "shared", "6598"],
    ["127.0.0.0", 8, "loopback", "1122"],
    ["169.254.0.0", 16, "link_local", "3927"],
    ["172.16.0.0", 12, "private", "1918"],
    ["192.0.0.0", 24, "ietf", "6890"],
    ["192.0.2.0", 24, "documentation", "5737"],
    ["192.88.99.0", 24, "relay6to4", "7526"],
    ["192.168.0.0", 16, "private", "1918"],
    ["198.18.0.0", 15, "benchmark", "2544"],
    ["198.51.100.0", 24, "documentation", "5737"],
    ["203.0.113.0", 24, "documentation", "5737"],
    ["224.0.0.0", 4, "multicast", "5771"],
    ["240.0.0.0", 4, "reserved", "1112"],
  ];
  const V6_TYPES = [
    ["::", 128, "unspecified", "4291"],
    ["::1", 128, "loopback", "4291"],
    ["::ffff:0:0", 96, "mapped", "4291"],
    ["64:ff9b::", 96, "nat64", "6052"],
    ["100::", 64, "discard", "6666"],
    ["2001:db8::", 32, "documentation", "3849"],
    ["2001::", 32, "teredo", "4380"],
    ["2002::", 16, "sixtofour", "3056"],
    ["fc00::", 7, "ula", "4193"],
    ["fe80::", 10, "link_local", "4291"],
    ["ff00::", 8, "multicast", "4291"],
    ["2000::", 3, "global", "4291"],
  ];

  const FAMILIES = {
    4: { name: "IPv4", bits: 32, math: NUM, parse: parseV4, format: v4ToString, types: V4_TYPES, fallback: "public" },
    6: {
      name: "IPv6",
      bits: 128,
      math: BIG,
      parse: parseV6,
      format: v6ToString,
      types: V6_TYPES,
      fallback: "reserved",
    },
  };

  function typeOf(family, address) {
    const { math } = family;
    for (const [base, prefix, key, rfc] of family.types) {
      const size = math.pow(family.bits - prefix);
      if (address - (address % size) === family.parse(base)) return { key, rfc };
    }
    return { key: family.fallback, rfc: "" };
  }

  // The input: an address, then "/prefix", "/netmask", or " netmask". A zone
  // (fe80::1%eth0) is kept for the display only.
  function parse(text) {
    const value = text.trim();
    if (value === "") throw new IpError("ip_empty", {});
    const match = /^([^\s/]+)(?:\s*\/\s*|\s+)?(\S*)$/.exec(value);
    if (!match) throw new IpError("ip_error_address", { 0: value });
    let [, address, prefixText] = match;
    let zone = "";
    const zoneMatch = /%[\w.-]+$/.exec(address);
    if (zoneMatch) {
      zone = zoneMatch[0];
      address = address.slice(0, zoneMatch.index);
    }
    const version = address.includes(":") ? 6 : 4;
    if (version === 6 && !hasBigInt) throw new IpError("ip_no_bigint", {});
    if (version === 4 && zone) throw new IpError("ip_error_address", { 0: match[1] });
    const family = FAMILIES[version];
    const number = family.parse(address);
    if (number === null) throw new IpError("ip_error_address", { 0: match[1] });

    let prefix = family.bits;
    if (prefixText) {
      if (/^\d{1,3}$/.test(prefixText)) {
        prefix = Number(prefixText);
        if (prefix > family.bits) throw new IpError("ip_error_prefix", { 0: family.bits, 1: prefixText });
      } else if (version === 4 && prefixText.includes(".")) {
        const mask = parseV4(prefixText);
        prefix = -1;
        for (let p = 0; p <= 32 && mask !== null; p++) {
          if (2 ** 32 - 2 ** (32 - p) === mask) prefix = p;
        }
        if (prefix < 0) throw new IpError("ip_error_mask", { 0: prefixText });
      } else {
        throw new IpError("ip_error_prefix", { 0: family.bits, 1: prefixText });
      }
    }
    return { family, number, prefix, zone };
  }

  // The network that holds an address, and its first and last address.
  function block(family, number, prefix) {
    const { math } = family;
    const size = math.pow(family.bits - prefix);
    const network = number - (number % size);
    return { size, network, last: network + size - math.one };
  }

  // IPv4 hosts: without the network and broadcast address, except for /31
  // (RFC 3021) and /32.
  function hostRange(family, prefix, range) {
    if (family.bits === 32 && prefix <= 30) return [range.network + 1, range.last - 1];
    return [range.network, range.last];
  }

  // Reverse DNS: one zone at an octet (IPv4) or nibble (IPv6) boundary, or a
  // list of zones when the prefix is between two boundaries.
  function reverseZone(family, network, last, prefix, t) {
    const v4 = family.bits === 32;
    const step = v4 ? 8 : 4;
    const labels = (n) => (v4 ? v4Octets(n).map(String) : v6Expanded(n).replace(/:/g, "").split(""));
    const suffix = v4 ? "in-addr.arpa" : "ip6.arpa";
    const zone = (n, count) => [...labels(n).slice(0, count).reverse(), suffix].join(".");
    const count = Math.ceil(prefix / step);
    if (prefix % step === 0) return zone(network, count);
    return fill(t.ip_reverse_zones, {
      0: 2 ** (step - (prefix % step)),
      1: zone(network, count),
      2: zone(last, count),
    });
  }

  function binary(n, prefix) {
    const bits = n.toString(2).padStart(32, "0");
    const nodes = [];
    for (let i = 0; i < 32; i += 8) {
      // A line can break after a dot, not inside an octet.
      if (i > 0) nodes.push(document.createTextNode("."), document.createElement("wbr"));
      const octet = bits.slice(i, i + 8);
      const cut = Math.max(0, Math.min(8, prefix - i));
      if (cut > 0) {
        const net = document.createElement("span");
        net.className = "ip-calc-net";
        net.textContent = octet.slice(0, cut);
        nodes.push(net);
      }
      if (cut < 8) {
        const host = document.createElement("span");
        host.className = "ip-calc-host";
        host.textContent = octet.slice(cut);
        nodes.push(host);
      }
    }
    return nodes;
  }

  const row = (label, value) => {
    const tr = document.createElement("tr");
    const th = document.createElement("th");
    th.scope = "row";
    th.textContent = label;
    const td = document.createElement("td");
    const code = document.createElement("code");
    code.textContent = value;
    td.append(code);
    tr.append(th, td);
    return tr;
  };

  roots.forEach((root) => {
    const t = JSON.parse(root.dataset.i18n);
    const input = root.querySelector(".tool-calc-input");
    const result = root.querySelector(".tool-calc-result");
    const error = root.querySelector(".tool-calc-error");
    const output = root.querySelector(".ip-calc-output");
    const details = root.querySelector(".ip-calc-details tbody");
    const binaryGroup = root.querySelector(".ip-calc-binary");
    const split = root.querySelector(".tool-calc-select");
    const splitCount = root.querySelector(".ip-calc-split-count");
    const splitScroll = root.querySelector(".ip-calc-split-scroll");
    const subnets = root.querySelector(".ip-calc-subnets tbody");
    let current = null;

    function showError(e) {
      error.textContent = fill(t[e.key], e.values);
      error.hidden = false;
      input.setAttribute("aria-invalid", "true");
      result.textContent = "";
      output.hidden = true;
      current = null;
    }

    function renderSubnets() {
      if (!current) return;
      const { family, prefix, range } = current;
      const { math } = family;
      if (prefix === family.bits) {
        splitCount.textContent = t.ip_split_none;
        split.disabled = true;
        splitScroll.hidden = true;
        return;
      }
      split.disabled = false;
      splitScroll.hidden = false;
      const newPrefix = Number(split.value);
      const count = math.pow(newPrefix - prefix);
      const size = math.pow(family.bits - newPrefix);
      let text = fill(t.ip_split_count, { 0: formatCount(count), 1: formatCount(size) });
      if (count > math.of(MAX_SUBNETS)) text += ` ${fill(t.ip_split_more, { 0: MAX_SUBNETS })}`;
      splitCount.textContent = text;
      const rows = [];
      let network = range.network;
      for (let i = 0; i < MAX_SUBNETS && math.of(i) < count; i++) {
        const sub = block(family, network, newPrefix);
        const [first, last] = hostRange(family, newPrefix, sub);
        const tr = document.createElement("tr");
        [
          String(i + 1),
          `${family.format(sub.network)}/${newPrefix}`,
          `${family.format(first)} – ${family.format(last)}`,
        ].forEach((value, index) => {
          const cell = document.createElement(index === 0 ? "th" : "td");
          if (index === 0) cell.scope = "row";
          cell.textContent = value;
          tr.append(cell);
        });
        rows.push(tr);
        network = network + size;
      }
      setChildren(subnets, ...rows);
    }

    // An empty input is not an error: a muted hint, no red text.
    function showEmpty() {
      result.textContent = t.ip_empty;
      result.classList.add("is-empty");
      output.hidden = true;
      current = null;
    }

    function update() {
      error.hidden = true;
      result.classList.remove("is-empty");
      input.removeAttribute("aria-invalid");
      let parsed;
      try {
        parsed = parse(input.value);
      } catch (e) {
        if (!(e instanceof IpError)) throw e;
        if (e.key === "ip_empty") showEmpty();
        else showError(e);
        return;
      }
      const { family, number, prefix, zone } = parsed;
      const { math } = family;
      const v4 = family.bits === 32;
      const range = block(family, number, prefix);
      const type = typeOf(family, number);
      const typeName = type.rfc
        ? fill(t.ip_type_rfc, { 0: t[`ip_type_${type.key}`], 1: type.rfc })
        : t[`ip_type_${type.key}`];
      result.textContent = fill(t.ip_summary, { 0: family.name, 1: typeName });

      const rows = [row(t.ip_row_address, `${family.format(number)}${zone}`)];
      if (!v4) rows.push(row(t.ip_row_expanded, v6Expanded(number)));
      rows.push(row(t.ip_row_network, `${family.format(range.network)}/${prefix}`));
      if (v4) {
        const mask = 2 ** 32 - range.size;
        rows.push(row(t.ip_row_netmask, v4ToString(mask)), row(t.ip_row_wildcard, v4ToString(range.size - 1)));
        if (prefix <= 30) rows.push(row(t.ip_row_broadcast, v4ToString(range.last)));
        const [first, last] = hostRange(family, prefix, range);
        rows.push(row(t.ip_row_first, v4ToString(first)), row(t.ip_row_last, v4ToString(last)));
        let hosts = formatCount(prefix <= 30 ? range.size - 2 : range.size);
        if (prefix === 31) hosts = fill(t.ip_hosts_31, { 0: hosts });
        if (prefix === 32) hosts = fill(t.ip_hosts_32, { 0: hosts });
        rows.push(row(t.ip_row_hosts, hosts), row(t.ip_row_total, formatCount(range.size)));
      } else {
        rows.push(row(t.ip_row_first6, v6ToString(range.network)), row(t.ip_row_last6, v6ToString(range.last)));
        rows.push(row(t.ip_row_total, fill(t.ip_power, { 0: formatCount(range.size), 1: 128 - prefix })));
        if (prefix <= 64) {
          rows.push(
            row(t.ip_row_subnets64, fill(t.ip_power, { 0: formatCount(math.pow(64 - prefix)), 1: 64 - prefix })),
          );
        }
      }
      rows.push(row(t.ip_row_type, typeName));
      if (v4) {
        const first = v4Octets(number)[0];
        rows.push(
          row(t.ip_row_class, first < 128 ? "A" : first < 192 ? "B" : first < 224 ? "C" : first < 240 ? "D" : "E"),
        );
      }
      rows.push(row(t.ip_row_reverse, reverseZone(family, range.network, range.last, prefix, t)));
      if (v4) {
        rows.push(
          row(t.ip_row_hex, `0x${number.toString(16).padStart(8, "0")}`),
          row(t.ip_row_integer, String(number)),
        );
      }
      setChildren(details, ...rows);

      binaryGroup.hidden = !v4;
      if (v4) {
        setChildren(root.querySelector('[data-binary="address"]'), ...binary(number, prefix));
        setChildren(root.querySelector('[data-binary="netmask"]'), ...binary(2 ** 32 - range.size, prefix));
      }

      // The split options: up to 16 bits longer than the prefix. Keep the
      // chosen prefix when it still fits.
      const previous = Number(split.value);
      const options = [];
      for (let p = prefix + 1; p <= Math.min(family.bits, prefix + MAX_SPLIT); p++) {
        const option = document.createElement("option");
        option.value = String(p);
        option.textContent = `/${p}`;
        options.push(option);
      }
      setChildren(split, ...options);
      if (previous > prefix && previous <= Math.min(family.bits, prefix + MAX_SPLIT)) split.value = String(previous);
      else if (!v4 && prefix < 64 && 64 - prefix <= MAX_SPLIT) split.value = "64";

      current = { family, prefix, range };
      output.hidden = false;
      renderSubnets();
    }

    // A shared link: #192.168.1.10/24 or #2001:db8::/32 (a space as "_").
    function readHash() {
      const raw = location.hash.slice(1);
      if (!raw || raw.length > MAX_LENGTH * 3) return;
      let hash;
      try {
        hash = decodeURIComponent(raw).replace(/_/g, " ");
      } catch (e) {
        return;
      }
      if (hash.length > MAX_LENGTH || !/^[0-9a-fA-F.:/ ]+$/.test(hash)) return;
      try {
        parse(hash);
        input.value = hash;
      } catch (e) {
        // Not an address, for example a heading anchor.
      }
    }

    function writeHash() {
      const value = input.value.trim().replace(/\s+/g, "_");
      if (/^[0-9a-fA-F.:/_]*$/.test(value)) history.replaceState(null, "", value ? `#${value}` : location.pathname);
    }

    // The clear button (and Escape) empties the input.
    const clear = root.querySelector(".tool-calc-clear");
    const syncClear = () => (clear.hidden = input.value === "");
    clear.addEventListener("click", () => {
      input.value = "";
      update();
      syncClear();
      if (roots.length === 1) writeHash();
      input.focus();
    });
    input.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && input.value !== "") {
        event.preventDefault();
        clear.click();
      }
    });

    input.addEventListener("input", () => {
      update();
      syncClear();
      if (roots.length === 1) writeHash();
    });
    split.addEventListener("change", renderSubnets);
    root.querySelectorAll(".tool-calc-chip[data-value]").forEach((chip) =>
      chip.addEventListener("click", () => {
        input.value = chip.dataset.value;
        update();
        syncClear();
        if (roots.length === 1) writeHash();
      }),
    );

    // Start from the default of the page: a browser can restore what was in
    // the input before a reload, such as an empty input after "clear". Only a
    // link in the address bar wins over the default.
    input.value = input.defaultValue;
    if (roots.length === 1) readHash();
    update();
    syncClear();
    root.hidden = false;
  });
})();
