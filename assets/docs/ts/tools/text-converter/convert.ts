// The conversions of the Text Converter, without the DOM: Markdown, HTML, and
// plain text; JSON and YAML; Base64 and URL encoding. The Markdown and YAML
// parsers cover the common syntax, not all of it (see the documentation page
// docs/linux/tools/text_converter.md). Tested by
// tests/unit/text_converter.test.ts.

import type { Language } from "../text-shared/highlight.ts";

export type Conversion =
  | "md-html"
  | "md-text"
  | "html-md"
  | "html-text"
  | "json-yaml"
  | "yaml-json"
  | "json-format"
  | "json-minify"
  | "base64-encode"
  | "base64-decode"
  | "url-encode"
  | "url-decode";

export const CONVERSIONS: readonly Conversion[] = [
  "md-html",
  "md-text",
  "html-md",
  "html-text",
  "json-yaml",
  "yaml-json",
  "json-format",
  "json-minify",
  "base64-encode",
  "base64-decode",
  "url-encode",
  "url-decode",
];

// The language of the result, for its colors.
export const OUTPUT: Record<Conversion, Language> = {
  "md-html": "html",
  "md-text": "plain",
  "html-md": "markdown",
  "html-text": "plain",
  "json-yaml": "yaml",
  "yaml-json": "json",
  "json-format": "json",
  "json-minify": "json",
  "base64-encode": "plain",
  "base64-decode": "plain",
  "url-encode": "plain",
  "url-decode": "plain",
};

// An input that the conversion cannot read. The key names the i18n text
// (diff_error_<key>); detail is the message of the parser, if any.
export class ConvertError extends Error {
  key: "json" | "yaml" | "base64" | "url";
  constructor(key: "json" | "yaml" | "base64" | "url", detail = "") {
    super(detail);
    this.key = key;
  }
}

export function convert(text: string, conversion: Conversion): string {
  switch (conversion) {
    case "md-html":
      return markdownToHtml(text);
    case "md-text":
      return markdownToText(text);
    case "html-md":
      return htmlToMarkdown(text);
    case "html-text":
      return htmlToText(text);
    case "json-yaml":
      return toYaml(parseJson(text));
    case "yaml-json":
      return JSON.stringify(parseYaml(text), null, 2);
    case "json-format":
      return JSON.stringify(parseJson(text), null, 2);
    case "json-minify":
      return JSON.stringify(parseJson(text));
    case "base64-encode":
      return base64Encode(text);
    case "base64-decode":
      return base64Decode(text);
    case "url-encode":
      return encodeURIComponent(text);
    case "url-decode":
      try {
        return decodeURIComponent(text.replace(/\+/g, " "));
      } catch {
        throw new ConvertError("url");
      }
  }
}

function parseJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch (error) {
    throw new ConvertError("json", error instanceof Error ? error.message : "");
  }
}

// ---------------------------------------------------------------- Markdown --

const ESCAPES: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };

export function escapeHtml(text: string): string {
  return text.replace(/[&<>"']/g, (char) => ESCAPES[char] ?? char);
}

// Only web, mail, and relative links; a javascript: or data: URL becomes "#".
function safeUrl(url: string): string {
  const value = url.trim();
  return /^(?:https?:|mailto:|#|\/|\.{0,2}\/|[\w.-]+(?:[/?#]|$))/i.test(value) &&
    !/^(?:javascript|data|vbscript):/i.test(value)
    ? value
    : "#";
}

function inline(text: string): string {
  // Code spans first, so their content is not read as Markdown.
  const codes: string[] = [];
  let html = text.replace(/`([^`]+)`/g, (_, code: string) => {
    codes.push(`<code>${escapeHtml(code)}</code>`);
    return `\u0000${codes.length - 1}\u0000`;
  });
  html = escapeHtml(html)
    .replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g, (_, alt: string, url: string) => `<img src="${safeUrl(url)}" alt="${alt}">`)
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, label: string, url: string) => `<a href="${safeUrl(url)}">${label}</a>`)
    .replace(/\*\*([^*]+)\*\*|__([^_]+)__/g, (_, a?: string, b?: string) => `<strong>${a ?? b}</strong>`)
    .replace(/\*([^*]+)\*|\b_([^_]+)_\b/g, (_, a?: string, b?: string) => `<em>${a ?? b}</em>`)
    .replace(/~~([^~]+)~~/g, "<del>$1</del>");
  return html.replace(/\u0000(\d+)\u0000/g, (_, i: string) => codes[Number(i)] ?? "");
}

export function markdownToHtml(markdown: string): string {
  const lines = markdown.replace(/\r\n?/g, "\n").split("\n");
  const out: string[] = [];
  let paragraph: string[] = [];
  let list: "ul" | "ol" | "" = "";
  let quote: string[] = [];
  const closeParagraph = () => {
    if (paragraph.length) out.push(`<p>${paragraph.map(inline).join("<br>\n")}</p>`);
    paragraph = [];
  };
  const closeList = () => {
    if (list) out.push(`</${list}>`);
    list = "";
  };
  const closeQuote = () => {
    if (quote.length) out.push(`<blockquote>\n${markdownToHtml(quote.join("\n"))}\n</blockquote>`);
    quote = [];
  };
  const closeAll = () => {
    closeParagraph();
    closeList();
    closeQuote();
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i] ?? "";
    let match: RegExpMatchArray | null;
    if ((match = line.match(/^\s*(```|~~~)\s*([\w+-]*)/))) {
      closeAll();
      const fence = match[1] ?? "```";
      const code: string[] = [];
      while (++i < lines.length && !(lines[i] ?? "").trim().startsWith(fence)) code.push(lines[i] ?? "");
      const language = match[2] ? ` class="language-${match[2]}"` : "";
      out.push(`<pre><code${language}>${escapeHtml(code.join("\n"))}</code></pre>`);
    } else if ((match = line.match(/^\s*>\s?(.*)/))) {
      closeParagraph();
      closeList();
      quote.push(match[1] ?? "");
    } else if ((match = line.match(/^(#{1,6})\s+(.*?)\s*#*\s*$/))) {
      closeAll();
      const level = (match[1] ?? "#").length;
      out.push(`<h${level}>${inline(match[2] ?? "")}</h${level}>`);
    } else if (/^\s*(?:[-*_]\s*){3,}$/.test(line)) {
      closeAll();
      out.push("<hr>");
    } else if ((match = line.match(/^\s*([-*+]|\d+[.)])\s+(.*)/))) {
      closeParagraph();
      closeQuote();
      const kind = /\d/.test(match[1] ?? "") ? "ol" : "ul";
      if (list !== kind) {
        closeList();
        out.push(`<${kind}>`);
        list = kind;
      }
      out.push(`  <li>${inline(match[2] ?? "")}</li>`);
    } else if (line.trim() === "") {
      closeAll();
    } else {
      closeList();
      closeQuote();
      paragraph.push(line.trim());
    }
  }
  closeAll();
  return out.join("\n");
}

export function markdownToText(markdown: string): string {
  return markdown
    .replace(/\r\n?/g, "\n")
    .replace(/^\s*(?:```|~~~).*$/gm, "")
    .replace(/^#{1,6}[ \t]+(.*?)[ \t]*#*[ \t]*$/gm, "$1")
    .replace(/^\s*>\s?/gm, "")
    .replace(/^\s*(?:[-*_]\s*){3,}$/gm, "")
    .replace(/^(\s*)[-*+]\s+/gm, "$1• ")
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, "$1 ($2)")
    .replace(/\*\*([^*]+)\*\*|__([^_]+)__/g, (_, a?: string, b?: string) => a ?? b ?? "")
    .replace(/\*([^*]+)\*|\b_([^_]+)_\b/g, (_, a?: string, b?: string) => a ?? b ?? "")
    .replace(/~~([^~]+)~~/g, "$1")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

// -------------------------------------------------------------------- HTML --

interface Element {
  tag: string;
  attributes: Record<string, string>;
  children: Node[];
}
type Node = Element | string;

const VOID = new Set([
  "area",
  "base",
  "br",
  "col",
  "embed",
  "hr",
  "img",
  "input",
  "link",
  "meta",
  "source",
  "track",
  "wbr",
]);
const SKIP = new Set(["script", "style", "template", "noscript", "head"]);
const BLOCK = new Set([
  "address",
  "article",
  "aside",
  "blockquote",
  "div",
  "dl",
  "dt",
  "dd",
  "fieldset",
  "figure",
  "figcaption",
  "footer",
  "form",
  "h1",
  "h2",
  "h3",
  "h4",
  "h5",
  "h6",
  "header",
  "hr",
  "li",
  "main",
  "nav",
  "ol",
  "p",
  "pre",
  "section",
  "table",
  "tr",
  "ul",
  "body",
  "html",
]);

const ENTITIES: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: "\u00a0",
  copy: "©",
  reg: "®",
  trade: "™",
  hellip: "…",
  mdash: "—",
  ndash: "–",
  laquo: "«",
  raquo: "»",
  euro: "€",
};

export function decodeEntities(text: string): string {
  return text.replace(/&(#x[\da-f]+|#\d+|[a-z]+);/gi, (match, name: string) => {
    if (name[0] === "#") {
      const code = name[1] === "x" || name[1] === "X" ? parseInt(name.slice(2), 16) : parseInt(name.slice(1), 10);
      return code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : match;
    }
    return ENTITIES[name.toLowerCase()] ?? match;
  });
}

// A small, forgiving HTML parser: elements, attributes, and text. Comments,
// the doctype, and the content of script and style are left out.
export function parseHtml(html: string): Element {
  const root: Element = { tag: "#root", attributes: {}, children: [] };
  const stack: Element[] = [root];
  const pattern =
    /<!--[\s\S]*?(?:-->|$)|<![^>]*>|<\/\s*([A-Za-z][\w:-]*)\s*>|<([A-Za-z][\w:-]*)((?:"[^"]*"|'[^']*'|[^'">])*)>|[^<]+|</g;
  let match: RegExpExecArray | null;
  while ((match = pattern.exec(html))) {
    const current = stack[stack.length - 1] as Element;
    const [whole, closing, opening, rest = ""] = match;
    if (closing) {
      const tag = closing.toLowerCase();
      const index = stack.map((element) => element.tag).lastIndexOf(tag);
      if (index > 0) stack.length = index;
    } else if (opening) {
      const tag = opening.toLowerCase();
      const attributes: Record<string, string> = {};
      for (const attribute of rest.matchAll(/([^\s=/]+)(?:\s*=\s*("[^"]*"|'[^']*'|[^\s>]+))?/g)) {
        const value = attribute[2] ?? "";
        attributes[(attribute[1] ?? "").toLowerCase()] = decodeEntities(value.replace(/^["']|["']$/g, ""));
      }
      const element: Element = { tag, attributes, children: [] };
      if (SKIP.has(tag)) {
        const end = html.toLowerCase().indexOf(`</${tag}`, pattern.lastIndex);
        pattern.lastIndex = end === -1 ? html.length : end;
        continue;
      }
      current.children.push(element);
      if (!VOID.has(tag) && !rest.trim().endsWith("/")) stack.push(element);
    } else if (!whole.startsWith("<!") && !whole.startsWith("<!--")) {
      current.children.push(decodeEntities(whole));
    }
  }
  return root;
}

export function htmlToText(html: string): string {
  const walk = (node: Node, pre: boolean): string => {
    if (typeof node === "string") return pre ? node : node.replace(/\s+/g, " ");
    const inner = node.children.map((child) => walk(child, pre || node.tag === "pre")).join("");
    if (node.tag === "br") return "\n";
    if (node.tag === "li") return `\n• ${inner.trim()}\n`;
    if (node.tag === "td" || node.tag === "th") return `${inner.trim()}\t`;
    if (node.tag === "img") return node.attributes["alt"] ?? "";
    if (BLOCK.has(node.tag)) return `\n\n${inner.trim()}\n\n`;
    return inner;
  };
  return tidy(walk(parseHtml(html), false));
}

export function htmlToMarkdown(html: string): string {
  const walk = (node: Node, context: { pre: boolean; list: string; depth: number }): string => {
    if (typeof node === "string") return context.pre ? node : node.replace(/\s+/g, " ");
    const children = (next = context) => node.children.map((child) => walk(child, next)).join("");
    switch (node.tag) {
      case "h1":
      case "h2":
      case "h3":
      case "h4":
      case "h5":
      case "h6":
        return `\n\n${"#".repeat(Number(node.tag[1]))} ${children().trim()}\n\n`;
      case "p":
      case "div":
      case "section":
      case "article":
      case "header":
      case "footer":
      case "main":
        return `\n\n${children().trim()}\n\n`;
      case "br":
        return "  \n";
      case "hr":
        return "\n\n---\n\n";
      case "strong":
      case "b":
        return `**${children().trim()}**`;
      case "em":
      case "i":
        return `*${children().trim()}*`;
      case "del":
      case "s":
        return `~~${children().trim()}~~`;
      case "code":
        return context.pre ? children() : `\`${children()}\``;
      case "pre": {
        const code = node.children.map((child) => walk(child, { ...context, pre: true })).join("");
        const element = node.children.find((child): child is Element => typeof child !== "string");
        const language = (element?.attributes["class"] ?? "").match(/language-([\w+-]+)/)?.[1] ?? "";
        return `\n\n\`\`\`${language}\n${code.replace(/\n$/, "")}\n\`\`\`\n\n`;
      }
      case "a":
        return `[${children().trim()}](${node.attributes["href"] ?? ""})`;
      case "img":
        return `![${node.attributes["alt"] ?? ""}](${node.attributes["src"] ?? ""})`;
      case "ul":
      case "ol":
        return `\n\n${children({ ...context, list: node.tag, depth: context.depth + 1 }).replace(/^\n+|\n+$/g, "")}\n\n`;
      case "li": {
        const marker = context.list === "ol" ? "1." : "-";
        const indent = "  ".repeat(Math.max(0, context.depth - 1));
        return `\n${indent}${marker} ${children()
          .trim()
          .replace(/\n{2,}/g, "\n")}`;
      }
      case "blockquote":
        return `\n\n${children()
          .trim()
          .split("\n")
          .map((line) => `> ${line}`.trimEnd())
          .join("\n")}\n\n`;
      default:
        return children();
    }
  };
  return tidy(walk(parseHtml(html), { pre: false, list: "", depth: 0 }));
}

function tidy(text: string): string {
  return text
    .replace(/\u00a0/g, " ")
    .replace(/[ \t]+\n/g, (match) => (match.startsWith("  ") ? "  \n" : "\n"))
    .replace(/\n[ \t]+(?=\n)/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

// -------------------------------------------------------------------- YAML --

// A string needs quotes when YAML would read it as another type, or when it
// has characters with a meaning in YAML.
function scalar(value: unknown): string {
  if (value === null) return "null";
  if (typeof value !== "string") return String(value);
  const plain =
    value !== "" &&
    !/^[\s\-?:,[\]{}#&*!|>'"%@`]|^-?\d|[:#]\s|:$|\s$/.test(value) &&
    !/^(?:true|false|null|yes|no|on|off|~)$/i.test(value) &&
    !/\n/.test(value);
  return plain ? value : JSON.stringify(value);
}

export function toYaml(value: unknown, indent = 0): string {
  const pad = "  ".repeat(indent);
  if (Array.isArray(value)) {
    if (value.length === 0) return `${pad}[]`;
    return value
      .map((item) => {
        if (item !== null && typeof item === "object" && Object.keys(item).length > 0) {
          // The first line of a nested block goes after the dash.
          return `${pad}- ${toYaml(item, indent + 1).trimStart()}`;
        }
        return `${pad}- ${item !== null && typeof item === "object" ? (Array.isArray(item) ? "[]" : "{}") : scalar(item)}`;
      })
      .join("\n");
  }
  if (value !== null && typeof value === "object") {
    const entries = Object.entries(value);
    if (entries.length === 0) return `${pad}{}`;
    return entries
      .map(([key, item]) => {
        const name = scalar(key);
        if (item !== null && typeof item === "object" && Object.keys(item).length > 0) {
          return `${pad}${name}:\n${toYaml(item, indent + 1)}`;
        }
        const empty = Array.isArray(item) ? "[]" : "{}";
        return `${pad}${name}: ${item !== null && typeof item === "object" ? empty : scalar(item)}`;
      })
      .join("\n");
  }
  return pad + scalar(value);
}

interface Line {
  indent: number;
  text: string;
  number: number;
}

// Without the comment at its end; a # inside quotes stays.
function stripComment(text: string): string {
  let quote = "";
  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    if (quote) {
      if (char === quote && text[i - 1] !== "\\") quote = "";
    } else if (char === '"' || char === "'") {
      quote = char;
    } else if (char === "#" && (i === 0 || /\s/.test(text[i - 1] ?? ""))) {
      return text.slice(0, i).trimEnd();
    }
  }
  return text.trimEnd();
}

function parseScalar(raw: string, line: number): unknown {
  const text = raw.trim();
  if (text === "" || text === "~" || /^null$/i.test(text)) return null;
  if (/^(?:true|yes|on)$/i.test(text)) return true;
  if (/^(?:false|no|off)$/i.test(text)) return false;
  if (/^[-+]?(?:\d+|\d*\.\d+)(?:[eE][-+]?\d+)?$/.test(text)) return Number(text);
  if (/^0x[\da-f]+$/i.test(text)) return parseInt(text, 16);
  if (text.startsWith('"')) {
    try {
      return JSON.parse(text) as unknown;
    } catch {
      throw new ConvertError("yaml", `line ${line}`);
    }
  }
  if (text.startsWith("'")) {
    if (!text.endsWith("'") || text.length < 2) throw new ConvertError("yaml", `line ${line}`);
    return text.slice(1, -1).replace(/''/g, "'");
  }
  if (text.startsWith("[") || text.startsWith("{")) return parseFlow(text, line);
  if (/^[|>]/.test(text) || /^[&*!]/.test(text)) throw new ConvertError("yaml", `line ${line}`);
  return text;
}

// A flow list or mapping on one line, such as [a, "b", 3] or {a: 1}.
function parseFlow(text: string, line: number): unknown {
  let i = 0;
  const fail = () => new ConvertError("yaml", `line ${line}`);
  const space = () => {
    while (/\s/.test(text[i] ?? "")) i++;
  };
  const value = (): unknown => {
    space();
    const char = text[i];
    if (char === "[") {
      i++;
      const list: unknown[] = [];
      space();
      if (text[i] === "]") return (i++, list);
      for (;;) {
        list.push(value());
        space();
        if (text[i] === ",") i++;
        else if (text[i] === "]") return (i++, list);
        else throw fail();
      }
    }
    if (char === "{") {
      i++;
      const map: Record<string, unknown> = {};
      space();
      if (text[i] === "}") return (i++, map);
      for (;;) {
        const key = String(item(":"));
        if (text[i] !== ":") throw fail();
        i++;
        map[key] = value();
        space();
        if (text[i] === ",") i++;
        else if (text[i] === "}") return (i++, map);
        else throw fail();
      }
    }
    return item(",]}");
  };
  const item = (stops: string): unknown => {
    space();
    const char = text[i];
    if (char === '"' || char === "'") {
      const start = i++;
      while (i < text.length && !(text[i] === char && text[i - 1] !== "\\")) i++;
      i++;
      return parseScalar(text.slice(start, i), line);
    }
    const start = i;
    while (i < text.length && !stops.includes(text[i] ?? "")) i++;
    return parseScalar(text.slice(start, i), line);
  };
  const result = value();
  space();
  if (i !== text.length) throw fail();
  return result;
}

// The common YAML of configuration files: mappings, lists, scalars, quoted
// strings, flow lists, and comments. Not: anchors, tags, block scalars (| and
// >), or more documents in one text.
export function parseYaml(yaml: string): unknown {
  const lines: Line[] = [];
  yaml
    .replace(/\r\n?/g, "\n")
    .split("\n")
    .forEach((raw, index) => {
      if (/\t/.test(raw.match(/^\s*/)?.[0] ?? "")) throw new ConvertError("yaml", `line ${index + 1}`);
      const text = stripComment(raw);
      if (text.trim() === "" || /^(?:---|\.\.\.)\s*$/.test(text)) return;
      lines.push({ indent: text.length - text.trimStart().length, text: text.trim(), number: index + 1 });
    });
  if (lines.length === 0) return null;
  let i = 0;

  const block = (indent: number): unknown => {
    const first = lines[i] as Line;
    return first.text === "-" || first.text.startsWith("- ") ? sequence(indent) : mapping(indent);
  };

  const sequence = (indent: number): unknown[] => {
    const list: unknown[] = [];
    while (i < lines.length) {
      const line = lines[i] as Line;
      if (line.indent !== indent || !(line.text === "-" || line.text.startsWith("- "))) break;
      const rest = line.text.slice(1).trimStart();
      if (rest === "") {
        i++;
        const next = lines[i];
        list.push(next && next.indent > indent ? block(next.indent) : null);
      } else if (/^[^"'[{][^:]*:(?:\s|$)|^["'][^"']*["']\s*:(?:\s|$)/.test(rest)) {
        // A mapping that starts on the line of the dash.
        lines[i] = { indent: indent + (line.text.length - rest.length), text: rest, number: line.number };
        list.push(mapping((lines[i] as Line).indent));
      } else {
        list.push(parseScalar(rest, line.number));
        i++;
      }
    }
    return list;
  };

  const mapping = (indent: number): Record<string, unknown> => {
    const map: Record<string, unknown> = {};
    while (i < lines.length) {
      const line = lines[i] as Line;
      if (line.indent < indent) break;
      if (line.indent > indent || line.text.startsWith("- ")) throw new ConvertError("yaml", `line ${line.number}`);
      const match = line.text.match(/^("(?:\\.|[^"\\])*"|'(?:''|[^'])*'|[^:]+?)\s*:(?:\s+(.*))?$/);
      if (!match) throw new ConvertError("yaml", `line ${line.number}`);
      const key = String(parseScalar(match[1] ?? "", line.number));
      const value = match[2] ?? "";
      i++;
      if (value.trim() !== "") {
        map[key] = parseScalar(value, line.number);
        continue;
      }
      const next = lines[i];
      if (next && next.indent > indent) map[key] = block(next.indent);
      else if (next && next.indent === indent && (next.text === "-" || next.text.startsWith("- "))) {
        map[key] = sequence(indent);
      } else map[key] = null;
    }
    return map;
  };

  const first = lines[0] as Line;
  if (lines.length === 1 && !/^[^"'[{][^:]*:(?:\s|$)/.test(first.text) && !first.text.startsWith("- ")) {
    return parseScalar(first.text, first.number);
  }
  const result = block(first.indent);
  if (i < lines.length) throw new ConvertError("yaml", `line ${(lines[i] as Line).number}`);
  return result;
}

// ------------------------------------------------------------------ Base64 --

// Base64 of the UTF-8 bytes of the text, so every character works.
export function base64Encode(text: string): string {
  let binary = "";
  for (const byte of new TextEncoder().encode(text)) binary += String.fromCharCode(byte);
  return btoa(binary);
}

// Also Base64URL (- and _) and Base64 without padding or with line breaks.
export function base64Decode(text: string): string {
  const clean = text.replace(/\s+/g, "").replace(/-/g, "+").replace(/_/g, "/");
  if (!/^[A-Za-z0-9+/]*={0,2}$/.test(clean) || clean.length % 4 === 1) throw new ConvertError("base64");
  try {
    const binary = atob(clean.padEnd(Math.ceil(clean.length / 4) * 4, "="));
    const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
    return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    throw new ConvertError("base64");
  }
}
