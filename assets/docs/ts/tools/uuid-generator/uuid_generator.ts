// UUID generator (layouts/_shortcodes/uuid_generator.html). Every change makes
// new UUIDs at once; version 5 is computed with WebCrypto, so rendering is
// asynchronous and only the newest result is shown. The texts come from the
// data-i18n attribute (i18n keys uuid_*). Every value goes into the page as
// text, never as HTML. The logic is in uuid.ts; the shared safety rules are in
// security-shared/guard.ts.
import { copyButton, required, texts } from "../../lib/dom.ts";
import { fill } from "../../lib/text.ts";
import { startSecurityTool } from "../security-shared/guard.ts";
import {
  DEFAULT_QUANTITY,
  MAX_QUANTITY,
  MIN_QUANTITY,
  NAMESPACES,
  UuidError,
  clampQuantity,
  createState,
  decode,
  format,
  generate,
  isFixed,
  output,
  randomBits,
  type Output,
  type Version,
} from "./uuid.ts";

const lang = document.documentElement.lang || "en";
const numberFormat = new Intl.NumberFormat(lang);
const timeFormat = (ms: number) => `${new Date(ms).toISOString().replace("T", " ").replace("Z", "")} UTC`;

document.querySelectorAll<HTMLElement>(".uuid-gen").forEach((root) => {
  const t = texts(root);
  const text = (key: string) => t[key] ?? key;
  const labels = { copied: text("copied"), failed: text("copy_failed") };
  const state = createState();
  const toggles = new Map<string, HTMLElement>();
  root.querySelectorAll<HTMLElement>(".tool-calc-toggle[data-option]").forEach((button) => {
    toggles.set(button.dataset["option"] ?? "", button);
  });
  const radios = (name: string) => [
    ...root.querySelectorAll<HTMLInputElement>(`input[type="radio"][name$="-${name}"]`),
  ];
  const checked = (name: string) => radios(name).find((input) => input.checked)?.value ?? "";
  const about = required(root, ".id-gen-about");
  const names = required(root, ".id-gen-names");
  const namespace = required<HTMLSelectElement>(root, ".id-gen-names select");
  const customBox = required(root, ".id-gen-custom");
  const custom = required<HTMLInputElement>(root, ".id-gen-custom input");
  const name = required<HTMLInputElement>(root, ".id-gen-name input");
  const quantityBox = required(root, ".id-gen-quantity");
  const quantity = required<HTMLInputElement>(root, ".id-gen-number");
  // The heading of the quantity field, hidden with the field for the versions
  // that always give one UUID.
  const quantityLabel = required(root, `label[for="${quantity.id}"]`);
  const error = required(root, ".id-gen-error");
  const code = required(root, ".id-gen-output code");
  const stat = (key: string) => required(root, `[data-stat="${key}"]`);
  const decodeInput = required<HTMLInputElement>(root, ".id-gen-decode");
  const decodeError = required(root, ".id-gen-decode-error");
  const decoded = required(root, ".id-gen-decoded");
  const decodedCell = (key: string) => required(root, `.id-gen-decoded [data-row="${key}"] td`);

  // The shown text, which the copy button copies; only kept here and on the
  // page.
  let shown = "";
  // The number of the newest render, so an older (slower) result is dropped.
  let run = 0;

  const pressed = (key: string) => toggles.get(key)?.getAttribute("aria-pressed") === "true";

  async function render(): Promise<void> {
    const version = checked("version") as Version;
    const kind = checked("output") as Output;
    const nameBased = version === "v3" || version === "v5";
    names.hidden = !nameBased;
    customBox.hidden = namespace.value !== "custom";
    quantityBox.hidden = isFixed(version);
    quantityLabel.hidden = isFixed(version);
    about.textContent = text(`uuid_about_${version}`);
    const space = namespace.value === "custom" ? custom.value : NAMESPACES[namespace.value as keyof typeof NAMESPACES];
    const current = ++run;
    let list: string[] = [];
    let message = "";
    try {
      list = await generate(
        { version, quantity: clampQuantity(quantity.value), namespace: space ?? "", name: name.value },
        state,
      );
    } catch (e) {
      if (!(e instanceof UuidError)) throw e;
      message = text(e.key);
    }
    if (current !== run) return;
    const formatted = list.map((uuid) =>
      format(uuid, { uppercase: pressed("uppercase"), noHyphens: pressed("nohyphens"), braces: pressed("braces") }),
    );
    shown = formatted.length > 0 ? output(formatted, kind) : "";
    code.textContent = shown;
    error.textContent = message;
    error.hidden = message === "";
    stat("count").textContent = fill(text("uuid_count"), { 0: numberFormat.format(list.length) });
    stat("version").textContent = text(`uuid_version_${version}`);
    stat("random").textContent = fill(text("uuid_bits"), { 0: randomBits(version) });
    stat("time").textContent = text(["v1", "v6", "v7"].includes(version) ? "uuid_yes" : "uuid_no");
  }

  function showDecoded(): void {
    const value = decodeInput.value.trim();
    if (value === "") {
      decoded.hidden = true;
      decodeError.hidden = true;
      return;
    }
    const result = decode(value);
    decodeError.hidden = result !== null;
    decodeError.textContent = result ? "" : text("uuid_error_decode");
    decoded.hidden = result === null;
    if (!result) return;
    decodedCell("uuid").textContent = result.uuid;
    decodedCell("version").textContent = result.special
      ? text(`uuid_special_${result.special}`)
      : String(result.version);
    decodedCell("variant").textContent = text(`uuid_variant_${result.variant}`);
    decodedCell("time").textContent = result.time === null ? "—" : timeFormat(result.time);
  }

  function clear(): void {
    run++;
    shown = "";
    code.textContent = "";
    decodeInput.value = "";
    showDecoded();
  }

  const update = () => void render();
  toggles.forEach((button) =>
    button.addEventListener("click", () => {
      button.setAttribute("aria-pressed", String(button.getAttribute("aria-pressed") !== "true"));
      update();
    }),
  );
  root.querySelectorAll<HTMLInputElement>('input[type="radio"]').forEach((input) => {
    input.addEventListener("change", update);
  });
  namespace.addEventListener("change", update);
  custom.addEventListener("input", update);
  name.addEventListener("input", update);
  quantity.addEventListener("input", () => {
    const n = Number(quantity.value);
    if (Number.isInteger(n) && n >= MIN_QUANTITY && n <= MAX_QUANTITY) update();
  });
  quantity.addEventListener("change", () => {
    quantity.value = String(clampQuantity(quantity.value || String(DEFAULT_QUANTITY)));
    update();
  });
  required(root, ".id-gen-generate").addEventListener("click", update);
  copyButton(required(root, ".id-gen-copy"), () => shown, labels);
  decodeInput.addEventListener("input", showDecoded);

  // Start from the defaults of the page, not from what a browser restores.
  root.querySelectorAll<HTMLInputElement>("input").forEach((input) => {
    if (input.type === "radio") input.checked = input.defaultChecked;
    else input.value = input.defaultValue;
  });
  namespace.selectedIndex = 0;
  startSecurityTool(root, { start: update, clear });
});
