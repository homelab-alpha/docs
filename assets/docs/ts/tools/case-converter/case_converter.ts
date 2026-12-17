// Case converter (layouts/_shortcodes/case_converter.html). It writes the text
// of the input in every case format, each with a copy button. The texts come
// from the data-i18n attribute; the format names are in the page. The logic is
// in case.ts.
import { copyButton, required, texts } from "../../lib/dom.ts";
import { convert, type CaseKey } from "./case.ts";

const roots = document.querySelectorAll<HTMLElement>(".case-conv");

roots.forEach((root) => {
  const t = texts(root);
  const text = (key: string) => t[key] ?? key;
  const input = required<HTMLInputElement>(root, ".tool-calc-input");
  const clear = required(root, ".tool-calc-clear");
  const outputs = root.querySelectorAll<HTMLElement>("[data-case]");

  // Every value goes into the page as text, never as HTML.
  function render(): void {
    const value = input.value;
    outputs.forEach((output) => {
      output.textContent = value ? convert(value, output.dataset["case"] as CaseKey) : "";
    });
    clear.hidden = value === "";
  }

  // The clear button (and Escape) empties the input.
  clear.addEventListener("click", () => {
    input.value = "";
    render();
    input.focus();
  });
  input.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && input.value !== "") {
      event.preventDefault();
      clear.click();
    }
  });
  input.addEventListener("input", render);
  root.querySelectorAll<HTMLElement>(".tool-calc-chip[data-value]").forEach((chip) =>
    chip.addEventListener("click", () => {
      input.value = chip.dataset["value"] ?? "";
      render();
    }),
  );

  // Copy buttons of the results; they say "Copied" for two seconds.
  root.querySelectorAll<HTMLElement>(".tool-calc-copy").forEach((button) =>
    copyButton(button, () => button.previousElementSibling?.textContent ?? "", {
      copied: text("copied"),
      failed: text("copy_failed"),
    }),
  );

  // Start from the default of the page, not from what a browser restores
  // after a reload. The text is not put in the address bar: it can be private.
  input.value = input.defaultValue;
  render();
  root.hidden = false;
});
