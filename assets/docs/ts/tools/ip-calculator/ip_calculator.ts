// IP calculator (layouts/_shortcodes/ip_calculator.html). It shows the network,
// the range, the number of addresses, the type of the address, the reverse DNS
// zone, and the subnets of an IPv4 or IPv6 address, and the IPv4-mapped IPv6
// form of an IPv4 address. The texts come from the
// data-i18n attribute (i18n keys ip_*). Every value goes into the page as text,
// never as HTML. The logic is in ip.ts.
import { required, setChildren, texts } from "../../lib/dom.ts";
import { fill } from "../../lib/text.ts";
import {
  IpError,
  MAX_SPLIT,
  MAX_SUBNETS,
  binaryOctets,
  block,
  details,
  fromHash,
  mappedRows,
  parse,
  subnets,
  toHash,
  type Address,
  type Family,
  type Range,
} from "./ip.ts";

const roots = document.querySelectorAll<HTMLElement>(".ip-calc");
const numberFormat = new Intl.NumberFormat(document.documentElement.lang || "en");
const formatCount = (n: number | bigint): string => {
  try {
    return numberFormat.format(n);
  } catch {
    return String(n);
  }
};

// The bits of an IPv4 address; a line can break after a dot, not inside an octet.
function binary(n: number, prefix: number): Node[] {
  const nodes: Node[] = [];
  binaryOctets(n, prefix).forEach(({ net, host }, i) => {
    if (i > 0) nodes.push(document.createTextNode("."), document.createElement("wbr"));
    for (const [bits, className] of [
      [net, "ip-calc-net"],
      [host, "ip-calc-host"],
    ] as const) {
      if (!bits) continue;
      const span = document.createElement("span");
      span.className = className;
      span.textContent = bits;
      nodes.push(span);
    }
  });
  return nodes;
}

function row(label: string, value: string): HTMLTableRowElement {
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
}

roots.forEach((root) => {
  const t = texts(root);
  const text = (key: string) => t[key] ?? key;
  const input = required<HTMLInputElement>(root, ".tool-calc-input");
  const result = required(root, ".tool-calc-result");
  const error = required(root, ".tool-calc-error");
  const output = required(root, ".ip-calc-output");
  const detailRows = required(root, ".ip-calc-details tbody");
  const binaryGroup = required(root, ".ip-calc-binary");
  const mappedGroup = required(root, ".ip-calc-mapped");
  const mappedBody = required(root, ".ip-calc-mapped tbody");
  const split = required<HTMLSelectElement>(root, ".tool-calc-select");
  const splitCount = required(root, ".ip-calc-split-count");
  const splitScroll = required(root, ".ip-calc-split-scroll");
  const subnetRows = required(root, ".ip-calc-subnets tbody");
  const clear = required(root, ".tool-calc-clear");
  let current: Address | null = null;

  function showError(e: IpError): void {
    error.textContent = fill(text(e.key), e.values);
    error.hidden = false;
    input.setAttribute("aria-invalid", "true");
    result.textContent = "";
    output.hidden = true;
    current = null;
  }

  function renderSubnetsOf<N extends number | bigint>(family: Family<N>, range: Range<N>, prefix: number): void {
    if (prefix === family.bits) {
      splitCount.textContent = text("ip_split_none");
      split.disabled = true;
      splitScroll.hidden = true;
      return;
    }
    split.disabled = false;
    splitScroll.hidden = false;
    const parts = subnets(family, range, prefix, Number(split.value));
    let count = fill(text("ip_split_count"), { 0: formatCount(parts.count), 1: formatCount(parts.size) });
    if (family.math.lt(family.math.of(MAX_SUBNETS), parts.count)) {
      count += ` ${fill(text("ip_split_more"), { 0: MAX_SUBNETS })}`;
    }
    splitCount.textContent = count;
    setChildren(
      subnetRows,
      ...parts.rows.map((values) => {
        const tr = document.createElement("tr");
        values.forEach((value, index) => {
          const cell = document.createElement(index === 0 ? "th" : "td");
          if (cell instanceof HTMLTableCellElement && index === 0) cell.scope = "row";
          cell.textContent = value;
          tr.append(cell);
        });
        return tr;
      }),
    );
  }

  function renderSubnets(): void {
    if (!current) return;
    if (current.version === 4) {
      renderSubnetsOf(current.family, block(current.family, current.number, current.prefix), current.prefix);
    } else {
      renderSubnetsOf(current.family, block(current.family, current.number, current.prefix), current.prefix);
    }
  }

  // An empty input is not an error: a muted hint, no red text.
  function showEmpty(): void {
    result.textContent = text("ip_empty");
    result.classList.add("is-empty");
    output.hidden = true;
    current = null;
  }

  function update(): void {
    error.hidden = true;
    result.classList.remove("is-empty");
    input.removeAttribute("aria-invalid");
    let address: Address;
    try {
      address = parse(input.value);
    } catch (e) {
      if (!(e instanceof IpError)) throw e;
      if (e.key === "ip_empty") showEmpty();
      else showError(e);
      return;
    }
    const { family, prefix } = address;
    const v4 = address.version === 4;
    const { typeName, rows } = details(address, t, formatCount);
    result.textContent = fill(text("ip_summary"), { 0: family.name, 1: typeName });
    setChildren(detailRows, ...rows.map(([label, value]) => row(label, value)));

    binaryGroup.hidden = !v4;
    mappedGroup.hidden = !v4;
    if (address.version === 4) {
      setChildren(mappedBody, ...mappedRows(address.number, prefix, t).map(([label, value]) => row(label, value)));
      const range = block(address.family, address.number, prefix);
      setChildren(required(root, '[data-binary="address"]'), ...binary(address.number, prefix));
      setChildren(required(root, '[data-binary="netmask"]'), ...binary(2 ** 32 - range.size, prefix));
    }

    // The split options: up to 16 bits longer than the prefix. Keep the chosen
    // prefix when it still fits.
    const previous = Number(split.value);
    const longest = Math.min(family.bits, prefix + MAX_SPLIT);
    const options: HTMLOptionElement[] = [];
    for (let p = prefix + 1; p <= longest; p++) {
      const option = document.createElement("option");
      option.value = String(p);
      option.textContent = `/${p}`;
      options.push(option);
    }
    setChildren(split, ...options);
    if (previous > prefix && previous <= longest) split.value = String(previous);
    else if (!v4 && prefix < 64 && 64 - prefix <= MAX_SPLIT) split.value = "64";

    current = address;
    output.hidden = false;
    renderSubnets();
  }

  function writeHash(): void {
    if (roots.length !== 1) return;
    const value = toHash(input.value);
    if (value !== null) history.replaceState(null, "", value ? `#${value}` : location.pathname);
  }

  // The clear button (and Escape) empties the input.
  const syncClear = () => (clear.hidden = input.value === "");
  clear.addEventListener("click", () => {
    input.value = "";
    update();
    syncClear();
    writeHash();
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
    writeHash();
  });
  split.addEventListener("change", renderSubnets);
  root.querySelectorAll<HTMLElement>(".tool-calc-chip[data-value]").forEach((chip) =>
    chip.addEventListener("click", () => {
      input.value = chip.dataset["value"] ?? "";
      update();
      syncClear();
      writeHash();
    }),
  );

  // Start from the default of the page: a browser can restore what was in the
  // input before a reload, such as an empty input after "clear". Only a link
  // in the address bar wins over the default.
  input.value = input.defaultValue;
  if (roots.length === 1) {
    const shared = fromHash(location.hash.slice(1));
    if (shared !== null) input.value = shared;
  }
  update();
  syncClear();
  root.hidden = false;
});
