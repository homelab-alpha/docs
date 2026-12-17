// Text Converter (layouts/_shortcodes/text_converter.html). It converts the
// input live to the result: Markdown, HTML, and plain text; JSON and YAML;
// Base64 and URL encoding. It suggests a conversion for the detected language
// until the visitor picks one, can use the result as the new input with the
// opposite conversion, and shows the statistics of both texts. The texts come
// from the data-i18n attribute (i18n keys conv_* and text_*). The logic is in
// convert.ts; the language, colors, and statistics are shared with the Text
// Diff (../text-shared/).
import { copyButton, required, setChildren, texts } from "../../lib/dom.ts";
import { detect, type Language } from "../text-shared/highlight.ts";
import { badge, lines, renderStats } from "../text-shared/render.ts";
import { CONVERSIONS, ConvertError, OUTPUT, convert, type Conversion } from "./convert.ts";

// The conversion that fits a detected language best.
const SUGGESTED: Partial<Record<Language, Conversion>> = {
  markdown: "md-html",
  html: "html-md",
  json: "json-yaml",
  yaml: "yaml-json",
};

// The opposite conversion, for "Use result as input". A conversion to plain
// text has none; it stays as it is.
const OPPOSITE: Partial<Record<Conversion, Conversion>> = {
  "md-html": "html-md",
  "html-md": "md-html",
  "json-yaml": "yaml-json",
  "yaml-json": "json-yaml",
  "json-format": "json-minify",
  "json-minify": "json-format",
  "base64-encode": "base64-decode",
  "base64-decode": "base64-encode",
  "url-encode": "url-decode",
  "url-decode": "url-encode",
};

// An example input and the conversion it starts with.
const EXAMPLES: Record<string, [string, Conversion]> = {
  markdown: [
    "# Homelab setup\n\nRun **Docker Compose** on the server.\n\n- Install Docker\n- Add the user to the `docker` group\n- Reboot\n\nSee [the docs](https://homelab-alpha.nl/).",
    "md-html",
  ],
  html: [
    '<h2>Backups</h2>\n<p>Run the backup <b>every night</b> at 03:00.</p>\n<ul>\n  <li>Database</li>\n  <li>Volumes</li>\n  <li><a href="/docs/">Configuration</a></li>\n</ul>',
    "html-md",
  ],
  json: [
    '{"name":"docs","version":"1.14.0","private":true,"tags":["hugo","homelab"],"build":{"node":26}}',
    "json-yaml",
  ],
  yaml: [
    'services:\n  web:\n    image: nginx:1.29\n    ports:\n      - "8080:80"\n    restart: unless-stopped',
    "yaml-json",
  ],
  base64: ["SGVsbG8gZnJvbSBIb21lbGFiLUFscGhhIQ==", "base64-decode"],
  url: ["https://homelab-alpha.nl/search/?q=docker compose&lang=nl", "url-encode"],
};

const roots = document.querySelectorAll<HTMLElement>(".text-conv");
const lang = document.documentElement.lang || "en";

roots.forEach((root) => {
  const t = texts(root);
  const text = (key: string) => t[key] ?? key;
  const input = required<HTMLTextAreaElement>(root, ".text-diff-text");
  const conversion = required<HTMLSelectElement>(root, '[data-convert="conversion"]');
  const result = required(root, "[data-result]");
  const error = required(root, ".tool-calc-error");
  const badges = {
    input: required(root, '.text-diff-lang[data-lang="input"]'),
    result: required(root, '.text-diff-lang[data-lang="result"]'),
  };
  const statsTable = required(root, ".text-diff-stats");
  // The visitor picked a conversion; stop suggesting one.
  let picked = false;
  let output = "";

  const current = (): Conversion =>
    (CONVERSIONS as readonly string[]).includes(conversion.value) ? (conversion.value as Conversion) : "md-html";

  function render(): void {
    const value = input.value;
    const language = detect(value);
    if (!picked) {
      const suggested = SUGGESTED[language];
      if (suggested) conversion.value = suggested;
    }
    const kind = current();
    error.hidden = true;
    error.textContent = "";
    output = "";
    if (value !== "") {
      try {
        output = convert(value, kind);
      } catch (problem) {
        if (!(problem instanceof ConvertError)) throw problem;
        error.textContent = text(`conv_error_${problem.key}`) + (problem.message ? ` (${problem.message})` : "");
        error.hidden = false;
      }
    }
    badge(badges.input, text(`text_lang_${language}`), text("text_detected"));
    badge(badges.result, text(`text_lang_${OUTPUT[kind]}`), text("text_detected"));
    if (value === "") setChildren(result, text("conv_empty"));
    else setChildren(result, lines(output, OUTPUT[kind]));
    result.classList.toggle("is-empty", value === "");
    renderStats(statsTable, value, output, lang);
  }

  // Wait for a pause in typing, so a long text stays smooth to edit.
  let timer: ReturnType<typeof setTimeout> | undefined;
  input.addEventListener("input", () => {
    clearTimeout(timer);
    timer = setTimeout(render, 150);
  });
  conversion.addEventListener("change", () => {
    picked = true;
    render();
  });

  // Use the result as the new input, with the opposite conversion.
  required(root, ".text-conv-swap").addEventListener("click", () => {
    if (output === "") return;
    const opposite = OPPOSITE[current()];
    input.value = output;
    if (opposite) conversion.value = opposite;
    picked = true;
    render();
    input.focus();
  });
  required(root, ".text-conv-clear").addEventListener("click", () => {
    input.value = "";
    picked = false;
    render();
    input.focus();
  });
  root.querySelectorAll<HTMLElement>(".tool-calc-chip[data-example]").forEach((chip) =>
    chip.addEventListener("click", () => {
      const example = EXAMPLES[chip.dataset["example"] ?? ""];
      if (!example) return;
      [input.value, conversion.value] = example;
      picked = true;
      render();
    }),
  );

  // Copy the result; it says "Copied" for two seconds.
  root
    .querySelectorAll<HTMLElement>(".tool-calc-copy")
    .forEach((button) => copyButton(button, () => output, { copied: text("copied"), failed: text("copy_failed") }));

  // Start with an example, not with what a browser restores after a reload.
  const [start, kind] = EXAMPLES["markdown"] ?? ["", "md-html"];
  input.value = start;
  conversion.value = kind;
  render();
  root.hidden = false;
});
