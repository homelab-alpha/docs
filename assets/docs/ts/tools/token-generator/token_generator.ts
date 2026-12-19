// Token generator (layouts/_shortcodes/token_generator.html). It makes random
// tokens from the chosen characters and shows their entropy. Every change
// makes new tokens at once. The texts come from the data-i18n attribute (i18n
// keys token_*). Every value goes into the page as text, never as HTML. The
// logic is in token.ts; the shared safety rules are in security-shared/guard.ts.
import { copyButton, required, texts } from "../../lib/dom.ts";
import { fill } from "../../lib/text.ts";
import { startSecurityTool } from "../security-shared/guard.ts";
import {
  DEFAULT_LENGTH,
  DEFAULT_QUANTITY,
  MAX_LENGTH,
  MAX_QUANTITY,
  MIN_LENGTH,
  MIN_QUANTITY,
  QUANTUM_BITS,
  TokenError,
  alphabetSize,
  clamp,
  entropy,
  generateMany,
  quantumLength,
  type TokenOptions,
} from "./token.ts";

const numberFormat = new Intl.NumberFormat(document.documentElement.lang || "en");

document.querySelectorAll<HTMLElement>(".token-gen").forEach((root) => {
  const t = texts(root);
  const text = (key: string) => t[key] ?? key;
  const labels = { copied: text("copied"), failed: text("copy_failed") };
  const toggles = new Map<string, HTMLElement>();
  root.querySelectorAll<HTMLElement>(".tool-calc-toggle[data-option]").forEach((button) => {
    toggles.set(button.dataset["option"] ?? "", button);
  });
  const symbolsBox = required(root, ".token-gen-symbols");
  const symbolsInput = required<HTMLInputElement>(root, ".token-gen-symbols input");
  const range = required<HTMLInputElement>(root, ".token-gen-range");
  const lengthInput = required<HTMLInputElement>(root, ".token-gen-length .token-gen-number");
  const quantityInput = required<HTMLInputElement>(root, ".token-gen-toolbar .token-gen-number");
  const hide = required(root, ".token-gen-hide");
  const error = required(root, ".tool-calc-error");
  const list = required(root, ".token-gen-list");
  const rowTemplate = required<HTMLTemplateElement>(root, "template.token-gen-row");
  const status = required(root, ".token-gen-status");
  const stat = (name: string) => required(root, `[data-stat="${name}"]`);

  // The tokens of the page; only kept here and in the list.
  let tokens: string[] = [];

  const pressed = (key: string) => toggles.get(key)?.getAttribute("aria-pressed") === "true";

  function options(): TokenOptions {
    return {
      upper: pressed("upper"),
      lower: pressed("lower"),
      digits: pressed("digits"),
      symbols: pressed("symbols"),
      symbolSet: symbolsInput.value,
      avoidLookAlikes: pressed("avoid"),
      everyType: pressed("every"),
      length: clamp(lengthInput.value, MIN_LENGTH, MAX_LENGTH, DEFAULT_LENGTH),
    };
  }

  function showTokens(): void {
    const hidden = hide.getAttribute("aria-pressed") === "true";
    const rows = tokens.map((token) => {
      const row = rowTemplate.content.firstElementChild?.cloneNode(true) as HTMLElement;
      required(row, "code").textContent = hidden ? "•".repeat(Math.min(token.length, 24)) : token;
      copyButton(required(row, ".tool-calc-copy"), () => token, labels);
      return row;
    });
    list.replaceChildren(...rows);
  }

  function showStats(current: TokenOptions): void {
    const bits = Math.floor(entropy(current));
    const size = alphabetSize(current);
    const needed = quantumLength(current);
    stat("set").textContent = fill(text("token_chars"), { 0: numberFormat.format(size) });
    stat("entropy").textContent = fill(text("token_bits"), { 0: numberFormat.format(bits) });
    stat("grover").textContent = fill(text("token_bits"), { 0: numberFormat.format(Math.floor(bits / 2)) });
    stat("quantum").textContent =
      needed === null ? text("token_not_reachable") : fill(text("token_chars"), { 0: numberFormat.format(needed) });
    const strong = bits >= QUANTUM_BITS;
    status.textContent = fill(text(strong ? "token_quantum_yes" : "token_quantum_no"), { 0: QUANTUM_BITS });
    status.classList.toggle("is-strong", strong);
  }

  function render(): void {
    const current = options();
    symbolsBox.hidden = !current.symbols;
    try {
      tokens = generateMany(current, clamp(quantityInput.value, MIN_QUANTITY, MAX_QUANTITY, DEFAULT_QUANTITY));
      error.hidden = true;
      error.textContent = "";
    } catch (e) {
      if (!(e instanceof TokenError)) throw e;
      tokens = [];
      error.textContent = text(e.key);
      error.hidden = false;
    }
    showTokens();
    showStats(current);
  }

  // The options as the page has them, before any change: restored on every
  // start and when the page is left, so no choice stays behind (security audit).
  const defaults = new Map<HTMLElement, string>();
  [...toggles.values(), hide].forEach((button) => defaults.set(button, button.getAttribute("aria-pressed") ?? "false"));

  function reset(): void {
    root.querySelectorAll<HTMLInputElement>("input").forEach((input) => {
      input.value = input.defaultValue;
    });
    defaults.forEach((value, button) => button.setAttribute("aria-pressed", value));
  }

  function clear(): void {
    tokens = [];
    list.replaceChildren();
    reset();
  }

  toggles.forEach((button) =>
    button.addEventListener("click", () => {
      button.setAttribute("aria-pressed", String(button.getAttribute("aria-pressed") !== "true"));
      render();
    }),
  );
  hide.addEventListener("click", () => {
    hide.setAttribute("aria-pressed", String(hide.getAttribute("aria-pressed") !== "true"));
    showTokens();
  });

  // The slider and the number field show the same length. While typing, only
  // a whole number within the bounds counts; leaving the field corrects it.
  range.addEventListener("input", () => {
    lengthInput.value = range.value;
    render();
  });
  lengthInput.addEventListener("input", () => {
    const n = Number(lengthInput.value);
    if (!Number.isInteger(n) || n < MIN_LENGTH || n > MAX_LENGTH) return;
    range.value = String(n);
    render();
  });
  lengthInput.addEventListener("change", () => {
    lengthInput.value = String(clamp(lengthInput.value, MIN_LENGTH, MAX_LENGTH, DEFAULT_LENGTH));
    range.value = lengthInput.value;
    render();
  });
  quantityInput.addEventListener("input", () => {
    const n = Number(quantityInput.value);
    if (Number.isInteger(n) && n >= MIN_QUANTITY && n <= MAX_QUANTITY) render();
  });
  quantityInput.addEventListener("change", () => {
    quantityInput.value = String(clamp(quantityInput.value, MIN_QUANTITY, MAX_QUANTITY, DEFAULT_QUANTITY));
    render();
  });
  symbolsInput.addEventListener("input", render);
  required(root, ".token-gen-generate").addEventListener("click", render);
  copyButton(required(root, ".token-gen-copy-all"), () => tokens.join("\n"), labels);

  // Start from the defaults of the page, not from what a browser restores.
  startSecurityTool(root, {
    start: () => {
      reset();
      render();
    },
    clear,
  });
});
