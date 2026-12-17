// Text diff tool (layouts/_shortcodes/text_diff.html). It compares two texts
// line by line and word by word in a split or unified view, colors them after
// their detected language, counts their characters, words, lines, and bytes,
// and converts a text. The texts come from the data-i18n attribute (i18n keys
// diff_*). The logic is in diff.ts, highlight.ts, convert.ts, and stats.ts.
import { copyButton, required, setChildren, texts } from "../../lib/dom.ts";
import { fill } from "../../lib/text.ts";
import { CONVERSIONS, ConvertError, OUTPUT, convert, type Conversion } from "./convert.ts";
import {
  MAX_EDITS,
  MAX_LINES,
  diffLines,
  diffWords,
  splitLines,
  splitRows,
  summary,
  unifiedRows,
  type Part,
} from "./diff.ts";
import { detect, tokenize, type Language, type TokenType } from "./highlight.ts";
import { stats, type Stats } from "./stats.ts";

// The classes of the syntax colors (_calculators.scss, "Text diff"), in the
// GitHub colors of the site theme, light or dark.
const CLASSES: Record<TokenType, string> = {
  keyword: "hl-keyword",
  string: "hl-string",
  number: "hl-number",
  comment: "hl-comment",
  name: "hl-name",
  heading: "hl-heading",
  plain: "",
};

// Unchanged lines around a change; longer runs of unchanged lines fold.
const CONTEXT = 3;

const EXAMPLES: Record<string, [string, string]> = {
  markdown: [
    "# Homelab setup\n\nRun **Docker** on the server.\n\n- Install Docker\n- Add a user\n\nSee [the docs](https://example.com).",
    "# Homelab setup\n\nRun **Docker Compose** on the server.\n\n- Install Docker\n- Add the user to the `docker` group\n- Reboot\n\nSee [the docs](https://homelab-alpha.nl/).",
  ],
  yaml: [
    'services:\n  web:\n    image: nginx:1.27\n    ports:\n      - "80:80"\n    restart: always',
    'services:\n  web:\n    image: nginx:1.29\n    ports:\n      - "8080:80"\n    restart: unless-stopped\n    # Check that the server answers\n    healthcheck:\n      test: ["CMD", "curl", "-f", "http://localhost"]',
  ],
  json: [
    '{\n  "name": "docs",\n  "version": "1.13.0",\n  "private": true\n}',
    '{\n  "name": "docs",\n  "version": "1.14.0",\n  "private": true,\n  "license": "CC-BY-NC-SA-4.0"\n}',
  ],
  html: [
    "<h2>Backups</h2>\n<p>Run the backup <b>every night</b>.</p>\n<ul>\n  <li>Database</li>\n  <li>Volumes</li>\n</ul>",
    '<h2>Backups</h2>\n<p>Run the backup <b>every night</b> at 03:00.</p>\n<ul>\n  <li>Database</li>\n  <li>Volumes</li>\n  <li><a href="/docs/">Configuration</a></li>\n</ul>',
  ],
  bash: [
    '#!/usr/bin/env bash\nset -e\necho "Backup started"\ntar -czf backup.tar.gz /data',
    '#!/usr/bin/env bash\nset -euo pipefail\necho "Backup started at $(date)"\ntar -czf "backup-$(date +%F).tar.gz" /data\necho "Done"',
  ],
  python: [
    'def greet(name):\n    print("Hello " + name)\n\n\ngreet("world")',
    'def greet(name: str) -> None:\n    # Use an f-string\n    print(f"Hello {name}")\n\n\ngreet("homelab")',
  ],
};

// The conversion that fits a detected language best.
const SUGGESTED: Partial<Record<Language, Conversion>> = {
  markdown: "md-html",
  html: "html-md",
  json: "json-yaml",
  yaml: "yaml-json",
};

const roots = document.querySelectorAll<HTMLElement>(".text-diff");
const lang = document.documentElement.lang || "en";
const number = new Intl.NumberFormat(lang);
const decimal = new Intl.NumberFormat(lang, { maximumFractionDigits: 1 });

function element<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className = "",
  text?: string,
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

// One line with its colors; the changed words, if given, in a mark. Every
// value goes into the page as text, never as HTML.
function line(text: string, language: Language, parts?: Part[]): DocumentFragment {
  const fragment = document.createDocumentFragment();
  const changed: [number, number][] = [];
  if (parts) {
    let at = 0;
    for (const part of parts) {
      if (part.changed) changed.push([at, at + part.text.length]);
      at += part.text.length;
    }
  }
  let at = 0;
  for (const token of tokenize(text, language)) {
    // Split the token where a changed range starts or ends.
    const cuts = new Set([0, token.text.length]);
    for (const [start, end] of changed) {
      if (start > at && start < at + token.text.length) cuts.add(start - at);
      if (end > at && end < at + token.text.length) cuts.add(end - at);
    }
    const points = [...cuts].sort((x, y) => x - y);
    for (let i = 0; i < points.length - 1; i++) {
      const from = points[i] ?? 0;
      const to = points[i + 1] ?? 0;
      const piece = token.text.slice(from, to);
      const node: Node = CLASSES[token.type]
        ? element("span", CLASSES[token.type], piece)
        : document.createTextNode(piece);
      const inChange = changed.some(([start, end]) => at + from >= start && at + from < end);
      if (inChange) {
        const mark = element("mark", "text-diff-word");
        mark.append(node);
        fragment.append(mark);
      } else {
        fragment.append(node);
      }
    }
    at += token.text.length;
  }
  return fragment;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${number.format(bytes)} B`;
  const units = ["KB", "MB", "GB"];
  let value = bytes / 1024;
  let unit = 0;
  while (value >= 1024 && unit < units.length - 1) {
    value /= 1024;
    unit++;
  }
  return `${decimal.format(value)} ${units[unit]} (${number.format(bytes)} B)`;
}

roots.forEach((root) => {
  const t = texts(root);
  const text = (key: string) => t[key] ?? key;
  const inputs = {
    a: required<HTMLTextAreaElement>(root, '.text-diff-text[data-side="a"]'),
    b: required<HTMLTextAreaElement>(root, '.text-diff-text[data-side="b"]'),
  };
  const badges = {
    a: required(root, '.text-diff-lang[data-lang="a"]'),
    b: required(root, '.text-diff-lang[data-lang="b"]'),
  };
  const output = required(root, ".text-diff-output");
  const summaryText = required(root, ".text-diff-summary");
  const notice = required(root, ".text-diff-notice");
  const whitespace = required<HTMLInputElement>(root, '[data-option="whitespace"]');
  const views = root.querySelectorAll<HTMLInputElement>(".text-diff-view input");
  const source = required<HTMLSelectElement>(root, '[data-convert="source"]');
  const conversion = required<HTMLSelectElement>(root, '[data-convert="conversion"]');
  const result = required(root, "[data-result]");
  const error = required(root, ".tool-calc-error");
  let languages: Record<"a" | "b", Language> = { a: "plain", b: "plain" };
  // The visitor picked a conversion; stop suggesting one.
  let picked = false;

  const view = () => [...views].find((input) => input.checked)?.value ?? "split";

  function renderStats(): void {
    const values = { a: stats(inputs.a.value), b: stats(inputs.b.value) };
    root.querySelectorAll<HTMLElement>(".text-diff-stats tr[data-stat]").forEach((row) => {
      const key = row.dataset["stat"] as keyof Stats;
      const a = values.a[key];
      const b = values.b[key];
      const format = (value: number) => (key === "bytes" ? formatBytes(value) : number.format(value));
      required(row, '[data-side="a"]').textContent = format(a);
      required(row, '[data-side="b"]').textContent = format(b);
      const delta = required(row, '[data-side="delta"]');
      const change = b - a;
      delta.textContent = change === 0 ? "0" : `${change > 0 ? "+" : "−"}${number.format(Math.abs(change))}`;
      delta.className = change > 0 ? "text-diff-plus" : change < 0 ? "text-diff-minus" : "";
    });
  }

  // A row with a button for a folded run of unchanged lines.
  function foldRow(count: number, columns: number, unfold: () => HTMLTableRowElement[]): HTMLTableRowElement {
    const row = element("tr", "text-diff-fold");
    const cell = element("td");
    cell.colSpan = columns;
    const button = element(
      "button",
      "text-diff-fold-button",
      fill(text("diff_show_unchanged"), { 0: number.format(count) }),
    );
    button.type = "button";
    button.addEventListener("click", () => {
      const rows = unfold();
      row.replaceWith(...rows);
      rows[0]?.querySelector<HTMLElement>("td")?.focus();
    });
    cell.append(button);
    row.append(cell);
    return row;
  }

  // Fold the runs of unchanged rows, keeping CONTEXT rows around each change.
  function fold<T>(rows: T[], isEqual: (row: T) => boolean, build: (row: T) => HTMLTableRowElement, columns: number) {
    const out: HTMLTableRowElement[] = [];
    let i = 0;
    while (i < rows.length) {
      if (!isEqual(rows[i] as T)) {
        out.push(build(rows[i++] as T));
        continue;
      }
      let end = i;
      while (end < rows.length && isEqual(rows[end] as T)) end++;
      const keepStart = i === 0 ? 0 : CONTEXT;
      const keepEnd = end === rows.length ? 0 : CONTEXT;
      if (end - i > keepStart + keepEnd + 1) {
        rows.slice(i, i + keepStart).forEach((row) => out.push(build(row)));
        const hidden = rows.slice(i + keepStart, end - keepEnd);
        out.push(foldRow(hidden.length, columns, () => hidden.map(build)));
        rows.slice(end - keepEnd, end).forEach((row) => out.push(build(row)));
      } else {
        rows.slice(i, end).forEach((row) => out.push(build(row)));
      }
      i = end;
    }
    return out;
  }

  function numberCell(value: number | undefined, kind = ""): HTMLTableCellElement {
    const cell = element(
      "td",
      `text-diff-number${kind ? ` text-diff-${kind}` : ""}`,
      value === undefined ? "" : String(value),
    );
    cell.setAttribute("aria-hidden", "true");
    return cell;
  }

  // A cell with a line; a hidden word for screen readers says what changed.
  function textCell(kind: string, content: DocumentFragment | null): HTMLTableCellElement {
    const cell = element("td", `text-diff-line${kind && kind !== "equal" ? ` text-diff-${kind}` : ""}`);
    if (kind === "delete") cell.append(element("span", "visually-hidden", `${text("diff_removed")}: `));
    if (kind === "insert") cell.append(element("span", "visually-hidden", `${text("diff_added")}: `));
    if (content) cell.append(content);
    return cell;
  }

  function showNotice(message: string): void {
    notice.textContent = message;
    notice.hidden = message === "";
  }

  function renderDiff(): void {
    const a = inputs.a.value;
    const b = inputs.b.value;
    // A text longer than MAX_LINES is not compared; the statistics and the
    // conversions still work.
    const longest = Math.max(splitLines(a).length, splitLines(b).length);
    if (longest > MAX_LINES) {
      summaryText.textContent = "";
      showNotice(fill(text("diff_too_long"), { max: number.format(MAX_LINES), lines: number.format(longest) }));
      setChildren(output);
      return;
    }
    const edits = diffLines(a, b, whitespace.checked);
    showNotice(edits.limited ? fill(text("diff_limited"), { max: number.format(MAX_EDITS) }) : "");
    const { inserted, deleted } = summary(edits);
    if (a === "" && b === "") summaryText.textContent = text("diff_empty");
    else if (inserted === 0 && deleted === 0) summaryText.textContent = text("diff_same");
    else
      summaryText.textContent = fill(text("diff_summary"), {
        added: number.format(inserted),
        removed: number.format(deleted),
      });

    const table = element("table", `text-diff-table text-diff-${view()}`);
    const body = element("tbody");
    if (view() === "split") {
      const rows = splitRows(edits);
      body.append(
        ...fold(
          rows,
          (row) => row.left?.kind === "equal",
          (row) => {
            const tr = element("tr");
            let parts: { before: Part[]; after: Part[] } | undefined;
            if (row.left?.kind === "delete" && row.right?.kind === "insert")
              parts = diffWords(row.left.text, row.right.text);
            tr.append(
              numberCell(row.left?.number, row.left && row.left.kind !== "equal" ? row.left.kind : ""),
              textCell(row.left?.kind ?? "empty", row.left ? line(row.left.text, languages.a, parts?.before) : null),
              numberCell(row.right?.number, row.right && row.right.kind !== "equal" ? row.right.kind : ""),
              textCell(row.right?.kind ?? "empty", row.right ? line(row.right.text, languages.b, parts?.after) : null),
            );
            return tr;
          },
          4,
        ),
      );
    } else {
      const rows = unifiedRows(edits);
      body.append(
        ...fold(
          rows,
          (row) => row.kind === "equal",
          (row) => {
            const tr = element("tr");
            const kind = row.kind === "equal" ? "" : row.kind;
            const sign = element(
              "td",
              `text-diff-sign${kind ? ` text-diff-${kind}` : ""}`,
              kind === "delete" ? "−" : kind === "insert" ? "+" : "",
            );
            sign.setAttribute("aria-hidden", "true");
            tr.append(
              numberCell(row.before, kind),
              numberCell(row.after, kind),
              sign,
              textCell(row.kind, line(row.text, row.kind === "delete" ? languages.a : languages.b)),
            );
            return tr;
          },
          4,
        ),
      );
    }
    table.append(body);
    setChildren(output, table);
  }

  function renderConvert(): void {
    const side = source.value === "a" ? "a" : "b";
    if (!picked) {
      const suggested = SUGGESTED[languages[side]];
      if (suggested) conversion.value = suggested;
    }
    const kind = (CONVERSIONS as readonly string[]).includes(conversion.value)
      ? (conversion.value as Conversion)
      : "md-html";
    error.hidden = true;
    error.textContent = "";
    let value = "";
    try {
      value = convert(inputs[side].value, kind);
    } catch (problem) {
      if (!(problem instanceof ConvertError)) throw problem;
      error.textContent = text(`diff_error_${problem.key}`) + (problem.message ? ` (${problem.message})` : "");
      error.hidden = false;
    }
    const fragment = document.createDocumentFragment();
    value.split("\n").forEach((row, i) => {
      if (i) fragment.append("\n");
      fragment.append(line(row, OUTPUT[kind]));
    });
    setChildren(result, fragment);
  }

  function render(): void {
    languages = { a: detect(inputs.a.value), b: detect(inputs.b.value) };
    (["a", "b"] as const).forEach((side) => {
      const name = text(`diff_lang_${languages[side]}`);
      badges[side].textContent = name;
      badges[side].title = fill(text("diff_detected"), { 0: name });
    });
    renderStats();
    renderDiff();
    renderConvert();
  }

  // Wait for a pause in typing, so a long text stays smooth to edit.
  let timer: ReturnType<typeof setTimeout> | undefined;
  const later = () => {
    clearTimeout(timer);
    timer = setTimeout(render, 150);
  };
  inputs.a.addEventListener("input", later);
  inputs.b.addEventListener("input", later);
  whitespace.addEventListener("change", renderDiff);
  views.forEach((input) => input.addEventListener("change", renderDiff));
  source.addEventListener("change", renderConvert);
  conversion.addEventListener("change", () => {
    picked = true;
    renderConvert();
  });

  root.querySelectorAll<HTMLElement>(".tool-calc-chip[data-example]").forEach((chip) =>
    chip.addEventListener("click", () => {
      const example = EXAMPLES[chip.dataset["example"] ?? ""];
      if (!example) return;
      [inputs.a.value, inputs.b.value] = example;
      picked = false;
      render();
    }),
  );
  required(root, ".text-diff-swap").addEventListener("click", () => {
    [inputs.a.value, inputs.b.value] = [inputs.b.value, inputs.a.value];
    render();
  });
  required(root, ".text-diff-clear").addEventListener("click", () => {
    inputs.a.value = "";
    inputs.b.value = "";
    picked = false;
    render();
    inputs.a.focus();
  });

  // Copy the result of the conversion; it says "Copied" for two seconds.
  root
    .querySelectorAll<HTMLElement>(".tool-calc-copy")
    .forEach((button) =>
      copyButton(button, () => result.textContent ?? "", { copied: text("copied"), failed: text("copy_failed") }),
    );

  // On a narrow screen, start with the unified view: two columns of code are
  // too narrow there. The visitor can still pick the split view.
  if (window.matchMedia("(max-width: 575.98px)").matches) {
    views.forEach((input) => (input.checked = input.value === "unified"));
  }

  // Start with an example, not with what a browser restores after a reload.
  [inputs.a.value, inputs.b.value] = EXAMPLES["markdown"] ?? ["", ""];
  render();
  root.hidden = false;
});
