// ULID generator (layouts/_shortcodes/ulid_generator.html). Every change makes
// new ULIDs at once. The texts come from the data-i18n attribute (i18n keys
// ulid_*). Every value goes into the page as text, never as HTML. The logic is
// in ulid.ts; the shared safety rules are in security-shared/guard.ts.
import { copyButton, required, texts } from "../../lib/dom.ts";
import { fill } from "../../lib/text.ts";
import { startSecurityTool } from "../security-shared/guard.ts";
import {
  DEFAULT_QUANTITY,
  MAX_QUANTITY,
  MIN_QUANTITY,
  clampQuantity,
  createState,
  decode,
  generate,
  output,
  type Output,
} from "./ulid.ts";

const numberFormat = new Intl.NumberFormat(document.documentElement.lang || "en");
const timeFormat = (ms: number) => `${new Date(ms).toISOString().replace("T", " ").replace("Z", "")} UTC`;

document.querySelectorAll<HTMLElement>(".ulid-gen").forEach((root) => {
  const t = texts(root);
  const text = (key: string) => t[key] ?? key;
  const labels = { copied: text("copied"), failed: text("copy_failed") };
  const state = createState();
  const toggles = new Map<string, HTMLElement>();
  root.querySelectorAll<HTMLElement>(".tool-calc-toggle[data-option]").forEach((button) => {
    toggles.set(button.dataset["option"] ?? "", button);
  });
  const radios = [...root.querySelectorAll<HTMLInputElement>('input[type="radio"]')];
  const quantity = required<HTMLInputElement>(root, ".id-gen-number");
  const code = required(root, ".id-gen-output code");
  const stat = (key: string) => required(root, `[data-stat="${key}"]`);
  const decodeInput = required<HTMLInputElement>(root, ".id-gen-decode");
  const decodeError = required(root, ".id-gen-decode-error");
  const decoded = required(root, ".id-gen-decoded");
  const decodedCell = (key: string) => required(root, `.id-gen-decoded [data-row="${key}"] td`);

  // The shown text, which the copy button copies; only kept here and on the
  // page.
  let shown = "";

  const pressed = (key: string) => toggles.get(key)?.getAttribute("aria-pressed") === "true";

  function render(): void {
    const monotonic = pressed("monotonic");
    const kind = (radios.find((input) => input.checked)?.value ?? "raw") as Output;
    let list = generate(state, clampQuantity(quantity.value), monotonic);
    if (pressed("lowercase")) list = list.map((ulid) => ulid.toLowerCase());
    shown = output(list, kind);
    code.textContent = shown;
    stat("count").textContent = fill(text("ulid_count"), { 0: numberFormat.format(list.length) });
    stat("random").textContent = fill(text("ulid_bits"), { 0: 80 });
    stat("monotonic").textContent = text(monotonic ? "ulid_yes" : "ulid_no");
    stat("time").textContent = text("ulid_yes");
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
    decodeError.textContent = result ? "" : text("ulid_error_decode");
    decoded.hidden = result === null;
    if (!result) return;
    decodedCell("ulid").textContent = result.ulid;
    decodedCell("time").textContent = timeFormat(result.time);
    decodedCell("random").textContent = result.random;
    decodedCell("uuid").textContent = result.uuid;
  }

  function clear(): void {
    shown = "";
    code.textContent = "";
    decodeInput.value = "";
    showDecoded();
  }

  toggles.forEach((button) =>
    button.addEventListener("click", () => {
      button.setAttribute("aria-pressed", String(button.getAttribute("aria-pressed") !== "true"));
      render();
    }),
  );
  radios.forEach((input) => input.addEventListener("change", render));
  quantity.addEventListener("input", () => {
    const n = Number(quantity.value);
    if (Number.isInteger(n) && n >= MIN_QUANTITY && n <= MAX_QUANTITY) render();
  });
  quantity.addEventListener("change", () => {
    quantity.value = String(clampQuantity(quantity.value || String(DEFAULT_QUANTITY)));
    render();
  });
  required(root, ".id-gen-generate").addEventListener("click", render);
  copyButton(required(root, ".id-gen-copy"), () => shown, labels);
  decodeInput.addEventListener("input", showDecoded);

  // Start from the defaults of the page, not from what a browser restores.
  root.querySelectorAll<HTMLInputElement>("input").forEach((input) => {
    if (input.type === "radio") input.checked = input.defaultChecked;
    else input.value = input.defaultValue;
  });
  startSecurityTool(root, { start: render, clear });
});
