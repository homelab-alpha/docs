// Text diff tool (layouts/_shortcodes/text_diff.html). It compares two texts
// line by line and word by word in a split or unified view, colors them after
// their detected language, and counts their characters, words, lines, and
// bytes. The comparison can fill the whole screen. The texts come from the
// data-i18n attribute (i18n keys diff_* and text_*). The logic is in diff.ts;
// the language, colors, and statistics are shared with the Text Converter
// (../text-shared/).
import { required, setChildren, texts } from "../../lib/dom.ts";
import { fill } from "../../lib/text.ts";
import { detect, type Language } from "../text-shared/highlight.ts";
import { badge, element, line, renderStats } from "../text-shared/render.ts";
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

const roots = document.querySelectorAll<HTMLElement>(".text-diff");
const lang = document.documentElement.lang || "en";
const number = new Intl.NumberFormat(lang);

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
  const statsTable = required(root, ".text-diff-stats");
  const compare = required(root, ".text-diff-compare");
  const fullscreen = required<HTMLButtonElement>(root, ".text-diff-fullscreen");
  const fullscreenLabel = required(fullscreen, ".text-diff-fullscreen-label");
  let languages: Record<"a" | "b", Language> = { a: "plain", b: "plain" };

  const view = () => [...views].find((input) => input.checked)?.value ?? "split";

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
    // A text longer than MAX_LINES is not compared; the statistics still work.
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

  function render(): void {
    languages = { a: detect(inputs.a.value), b: detect(inputs.b.value) };
    (["a", "b"] as const).forEach((side) =>
      badge(badges[side], text(`text_lang_${languages[side]}`), text("text_detected")),
    );
    renderStats(statsTable, inputs.a.value, inputs.b.value, lang);
    renderDiff();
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

  root.querySelectorAll<HTMLElement>(".tool-calc-chip[data-example]").forEach((chip) =>
    chip.addEventListener("click", () => {
      const example = EXAMPLES[chip.dataset["example"] ?? ""];
      if (!example) return;
      [inputs.a.value, inputs.b.value] = example;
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
    render();
    inputs.a.focus();
  });

  // Full screen: the comparison alone fills the screen; the button or Escape
  // (the browser's own) ends it. Safari before 16.4 has only the webkit
  // names; where the browser has no Fullscreen API (iPhone), the button stays
  // hidden.
  type FullscreenDocument = Document & { webkitFullscreenElement?: Element | null; webkitExitFullscreen?: () => void };
  type FullscreenElement = HTMLElement & { webkitRequestFullscreen?: () => void };
  const page = document as FullscreenDocument;
  const target = compare as FullscreenElement;
  const current = () => page.fullscreenElement ?? page.webkitFullscreenElement ?? null;
  if (target.requestFullscreen || target.webkitRequestFullscreen) {
    fullscreen.hidden = false;
    fullscreen.addEventListener("click", () => {
      if (current() === compare) {
        if (page.exitFullscreen) void page.exitFullscreen();
        else page.webkitExitFullscreen?.();
      } else if (target.requestFullscreen) {
        void target.requestFullscreen();
      } else {
        target.webkitRequestFullscreen?.();
      }
    });
    const sync = () => {
      const on = current() === compare;
      fullscreen.setAttribute("aria-pressed", String(on));
      fullscreenLabel.textContent = text(on ? "diff_fullscreen_exit" : "diff_fullscreen");
      compare.classList.toggle("is-fullscreen", on);
    };
    document.addEventListener("fullscreenchange", sync);
    document.addEventListener("webkitfullscreenchange", sync);
  }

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
