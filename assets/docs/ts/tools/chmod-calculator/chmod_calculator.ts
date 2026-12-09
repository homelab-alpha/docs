// chmod calculator (layouts/_shortcodes/chmod_calculator.html). The permission
// grid, the numeric mode, and the symbolic mode stay in sync; the calculator
// shows the chmod commands and what the mode means. The texts come from the
// data-i18n attribute (i18n keys chmod_*). The logic is in mode.ts.
import { copyButton, required, setChildren, texts } from "../../lib/dom.ts";
import { fill, listFormat } from "../../lib/text.ts";
import {
  CLASSES,
  PERMS,
  SPECIALS,
  parseNumeric,
  parseSymbolic,
  quote,
  toCommandSymbolic,
  toNumeric,
  toSymbolic,
} from "./mode.ts";

const roots = document.querySelectorAll<HTMLElement>(".chmod-calc");
const list = listFormat(document.documentElement.lang || "en");

roots.forEach((root) => {
  const t = texts(root);
  const text = (key: string) => t[key] ?? key;
  const checks = root.querySelectorAll<HTMLInputElement>(".tool-calc-check");
  const numeric = required<HTMLInputElement>(root, '[data-input="numeric"]');
  const symbolic = required<HTMLInputElement>(root, '[data-input="symbolic"]');
  const file = required<HTMLInputElement>(root, '[data-input="file"]');
  const error = required(root, ".tool-calc-error");
  const meaning = required(root, ".chmod-calc-meaning");
  const commands = {
    numeric: required(root, '[data-command="numeric"]'),
    symbolic: required(root, '[data-command="symbolic"]'),
  };
  // Start from the default of the page, not from what a browser restores
  // after a reload; only a link in the address bar wins over it.
  let mode = parseNumeric(numeric.defaultValue) ?? 0o755;
  file.value = file.defaultValue;

  // Show the mode everywhere, except in the input the user is typing in.
  function render(source?: Element): void {
    checks.forEach((check) => (check.checked = (mode & Number(check.dataset["bit"])) !== 0));
    if (source !== numeric) numeric.value = toNumeric(mode);
    if (source !== symbolic) symbolic.value = toSymbolic(mode);
    const target = quote(file.value.trim() || text("chmod_file_placeholder"));
    commands.numeric.textContent = `chmod ${toNumeric(mode)} ${target}`;
    commands.symbolic.textContent = `chmod ${toCommandSymbolic(mode)} ${target}`;

    const lines = CLASSES.map(({ key, bits }) => {
      const who = text(`chmod_${key}`);
      const verbs = PERMS.filter((_, i) => mode & (bits[i] ?? 0)).map((perm) => text(`chmod_verb_${perm}`));
      return verbs.length
        ? fill(text("chmod_can"), { 0: who, 1: list.format(verbs) })
        : fill(text("chmod_none"), { 0: who });
    });
    SPECIALS.forEach(([bit, name]) => {
      if (mode & bit) lines.push(text(`chmod_desc_${name}`));
    });
    setChildren(
      meaning,
      ...lines.map((line) => {
        const item = document.createElement("li");
        item.textContent = line;
        return item;
      }),
    );
    if (roots.length === 1 && source) history.replaceState(null, "", `#${toNumeric(mode)}`);
  }

  function setError(input: HTMLInputElement | null, message?: string): void {
    [numeric, symbolic].forEach((field) => field.toggleAttribute("aria-invalid", field === input && Boolean(message)));
    error.textContent = message ?? "";
    error.hidden = !message;
  }

  checks.forEach((check) =>
    check.addEventListener("change", () => {
      mode ^= Number(check.dataset["bit"]);
      setError(null);
      render(check);
    }),
  );
  numeric.addEventListener("input", () => {
    const value = parseNumeric(numeric.value.trim());
    if (value === null) return setError(numeric, text("chmod_error_numeric"));
    setError(null);
    mode = value;
    render(numeric);
  });
  symbolic.addEventListener("input", () => {
    const value = parseSymbolic(symbolic.value);
    if (value === null) return setError(symbolic, text("chmod_error_symbolic"));
    setError(null);
    mode = value;
    render(symbolic);
  });
  // Show the canonical form again when the user leaves an input.
  [numeric, symbolic].forEach((input) =>
    input.addEventListener("blur", () => {
      if (input.getAttribute("aria-invalid") !== "true") render();
    }),
  );
  file.addEventListener("input", () => render(file));
  // Clear: every permission off (000) and no file name.
  required(root, ".tool-calc-clear-all").addEventListener("click", () => {
    mode = 0;
    file.value = "";
    setError(null);
    render();
    // No #000 in the address bar, so a reload shows the default again.
    if (roots.length === 1) history.replaceState(null, "", location.pathname);
  });
  root.querySelectorAll<HTMLElement>(".tool-calc-chip[data-value]").forEach((chip) =>
    chip.addEventListener("click", () => {
      mode = parseNumeric(chip.dataset["value"] ?? "") ?? mode;
      setError(null);
      render(chip);
    }),
  );

  // Copy buttons of the commands; they say "Copied" for two seconds.
  root.querySelectorAll<HTMLElement>(".tool-calc-copy").forEach((button) =>
    copyButton(button, () => button.previousElementSibling?.textContent ?? "", {
      copied: text("copied"),
      failed: text("copy_failed"),
    }),
  );

  // A shared link: #755.
  if (roots.length === 1) {
    const shared = parseNumeric(location.hash.slice(1));
    if (shared !== null) mode = shared;
  }
  render();
  root.hidden = false;
});
