// Page helpers shared by the Text Diff and the Text Converter: a line of text
// with its syntax colors (and changed words, if given), and the table of text
// statistics. Every value goes into the page as text, never as HTML.
import { fill } from "../../lib/text.ts";
import { tokenize, type Language, type TokenType } from "./highlight.ts";
import { stats, type Stats } from "./stats.ts";

// The classes of the syntax colors (_calculators.scss, "Text tools"), in the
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

export interface Part {
  text: string;
  changed: boolean;
}

export function element<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className = "",
  text?: string,
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

// One line with its colors; the changed words, if given, in a mark.
export function line(text: string, language: Language, parts?: readonly Part[]): DocumentFragment {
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

// A whole text, line by line, with its colors.
export function lines(text: string, language: Language): DocumentFragment {
  const fragment = document.createDocumentFragment();
  text.split("\n").forEach((row, i) => {
    if (i) fragment.append("\n");
    fragment.append(line(row, language));
  });
  return fragment;
}

// The statistics table of the shortcodes (rows with data-stat, cells with
// data-side "a", "b", and "delta"): the two texts and the difference.
export function renderStats(table: Element, a: string, b: string, lang: string): void {
  const number = new Intl.NumberFormat(lang);
  const decimal = new Intl.NumberFormat(lang, { maximumFractionDigits: 1 });
  const bytes = (value: number) => {
    if (value < 1024) return `${number.format(value)} B`;
    const units = ["KB", "MB", "GB"];
    let size = value / 1024;
    let unit = 0;
    while (size >= 1024 && unit < units.length - 1) {
      size /= 1024;
      unit++;
    }
    return `${decimal.format(size)} ${units[unit]} (${number.format(value)} B)`;
  };
  const values = { a: stats(a), b: stats(b) };
  table.querySelectorAll<HTMLElement>("tr[data-stat]").forEach((row) => {
    const key = row.dataset["stat"] as keyof Stats;
    const format = (value: number) => (key === "bytes" ? bytes(value) : number.format(value));
    const cell = (side: string) => row.querySelector<HTMLElement>(`[data-side="${side}"]`);
    const before = values.a[key];
    const after = values.b[key];
    const a = cell("a");
    const b = cell("b");
    const delta = cell("delta");
    if (a) a.textContent = format(before);
    if (b) b.textContent = format(after);
    if (delta) {
      const change = after - before;
      delta.textContent = change === 0 ? "0" : `${change > 0 ? "+" : "−"}${number.format(Math.abs(change))}`;
      delta.className = change > 0 ? "text-diff-plus" : change < 0 ? "text-diff-minus" : "";
    }
  });
}

// The language badge of a text field, with its full name as a tooltip.
export function badge(target: HTMLElement, name: string, template: string): void {
  target.textContent = name;
  target.title = fill(template, { 0: name });
}
