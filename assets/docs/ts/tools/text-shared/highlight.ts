// Language detection and syntax highlighting of the Text Diff and the Text
// Converter, without the DOM. The highlighting works per line: a comment or string over more lines is
// colored on its first line only. Tested by tests/unit/text_diff.test.ts.

export type Language =
  | "markdown"
  | "html"
  | "json"
  | "yaml"
  | "toml"
  | "bash"
  | "python"
  | "javascript"
  | "css"
  | "sql"
  | "dockerfile"
  | "plain";

export const LANGUAGES: readonly Language[] = [
  "markdown",
  "html",
  "json",
  "yaml",
  "toml",
  "bash",
  "python",
  "javascript",
  "css",
  "sql",
  "dockerfile",
  "plain",
];

export type TokenType = "keyword" | "string" | "number" | "comment" | "name" | "heading" | "plain";

export interface Token {
  type: TokenType;
  text: string;
}

// A text that is only a JSON value is JSON; otherwise the first language whose
// marks the text has. Plain text when nothing fits.
export function detect(text: string): Language {
  const source = text.trim();
  if (source === "") return "plain";
  const lines = source.split(/\r?\n/);
  const has = (pattern: RegExp) => pattern.test(source);
  const count = (pattern: RegExp) => lines.filter((line) => pattern.test(line)).length;
  const content = lines.filter((line) => line.trim() !== "" && !/^\s*#/.test(line)).length || 1;

  if (/^[[{]/.test(source)) {
    try {
      JSON.parse(source);
      return "json";
    } catch {
      // Not JSON; try the other languages.
    }
  }
  if (/^#!.*\bpython/.test(source)) return "python";
  if (/^#!.*\b(?:ba|z|da|k)?sh\b/.test(source)) return "bash";
  if (/^\s*<(?:!doctype|!--|\?xml|[a-z][\w-]*[\s>/])/i.test(source) && has(/<\/[a-z][\w-]*>|\/>/i)) return "html";
  if (/^\s*FROM\s+\S+/m.test(source) && has(/^\s*(?:RUN|COPY|ADD|CMD|ENTRYPOINT|WORKDIR)\s/m)) return "dockerfile";
  if (count(/^\s*(?:- )?[\w.-]+:(?:\s|$)/) >= Math.max(2, content / 2) && !has(/[;{]\s*$/m)) return "yaml";
  if (has(/^\s*\[[\w.\-" ]+\]\s*$/m) && has(/^\s*[\w.-]+\s*=/m)) return "toml";
  if (
    has(/^#{1,6}\s+\S/m) ||
    has(/^```/m) ||
    (has(/^\s*(?:[-*+]|\d+\.)\s+\S/m) && has(/\[[^\]]+\]\([^)]+\)|\*\*[^*]+\*\*/))
  ) {
    return "markdown";
  }
  if (has(/^\s*(?:def|class)\s+\w+.*:\s*$/m) || has(/^\s*(?:import\s+\w+|from\s+[\w.]+\s+import)\b/m)) return "python";
  if (has(/^\s*(?:SELECT|INSERT\s+INTO|UPDATE|DELETE\s+FROM|CREATE\s+(?:TABLE|INDEX|VIEW))\b/im)) return "sql";
  if (has(/\b(?:const|let|var)\s+\w+\s*=|\bfunction\s*\w*\s*\(|=>|\bconsole\.\w+\(|^\s*(?:import|export)\s.+from\s/m)) {
    return "javascript";
  }
  if (has(/^\s*[^{}\n]+\{\s*$/m) && has(/^\s*[\w-]+\s*:\s*[^;]+;\s*$/m)) return "css";
  if (has(/^\s*(?:sudo|echo|apt(?:-get)?|dnf|cd|ls|cp|mv|rm|mkdir|chmod|chown|export|systemctl|docker|curl)\s/m)) {
    return "bash";
  }
  if (has(/^\s*\[[\w.\-]+\]\s*$/m) || count(/^\s*[\w.-]+\s*=\s*\S/) >= Math.max(2, content / 2)) return "toml";
  return "plain";
}

interface Rule {
  pattern: RegExp; // with the sticky flag y
  type: TokenType;
  // Only when the match starts the line (after its indentation).
  start?: boolean;
  // Only after a space or at the start of the line, such as # in a shell.
  afterSpace?: boolean;
}

const words = (list: string, flags = "y") => new RegExp(`\\b(?:${list.split(" ").join("|")})\\b`, flags);
const DOUBLE: Rule = { pattern: /"(?:\\.|[^"\\])*"?/y, type: "string" };
const SINGLE: Rule = { pattern: /'(?:\\.|[^'\\])*'?/y, type: "string" };
const NUMBER: Rule = { pattern: /\b(?:0x[\da-fA-F]+|\d+(?:\.\d+)?(?:[eE][+-]?\d+)?)\b/y, type: "number" };
const HASH_COMMENT: Rule = { pattern: /#.*/y, type: "comment", afterSpace: true };

const RULES: Record<Language, readonly Rule[]> = {
  markdown: [
    { pattern: /#{1,6}\s.*/y, type: "heading", start: true },
    { pattern: /(?:```|~~~).*/y, type: "keyword", start: true },
    { pattern: />.*/y, type: "comment", start: true },
    { pattern: /(?:[-*+]|\d+\.)(?=\s)/y, type: "number", start: true },
    { pattern: /`[^`]+`/y, type: "string" },
    { pattern: /\*\*[^*]+\*\*|__[^_]+__/y, type: "keyword" },
    { pattern: /!?\[[^\]]*\]\([^)]*\)/y, type: "name" },
  ],
  html: [
    // [\s\S] also takes line breaks, although tokenize() gets one line.
    { pattern: /<!--[\s\S]*?(?:-->|$)/y, type: "comment" },
    { pattern: /<\/?[A-Za-z][\w:-]*|\/?>/y, type: "name" },
    { pattern: /[\w:-]+(?==)/y, type: "keyword" },
    DOUBLE,
    SINGLE,
    { pattern: /&[#\w]+;/y, type: "number" },
  ],
  json: [
    { pattern: /"(?:\\.|[^"\\])*"(?=\s*:)/y, type: "name" },
    DOUBLE,
    { pattern: /-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?/y, type: "number" },
    { pattern: words("true false null"), type: "keyword" },
  ],
  yaml: [
    HASH_COMMENT,
    { pattern: /(?:---|\.\.\.)\s*$/y, type: "keyword", start: true },
    { pattern: /[\w.-]+(?=\s*:(?:\s|$))/y, type: "name" },
    DOUBLE,
    SINGLE,
    { pattern: words("true false null yes no on off"), type: "keyword" },
    { pattern: /[&*][\w-]+/y, type: "keyword" },
    NUMBER,
  ],
  toml: [
    { pattern: /[#;].*/y, type: "comment", afterSpace: true },
    { pattern: /\[\[?[^\]]*\]\]?/y, type: "heading", start: true },
    { pattern: /[\w.-]+(?=\s*=)/y, type: "name" },
    DOUBLE,
    SINGLE,
    { pattern: words("true false"), type: "keyword" },
    NUMBER,
  ],
  bash: [
    HASH_COMMENT,
    DOUBLE,
    SINGLE,
    { pattern: /\$\{[^}]*\}|\$\(|\$[\w@#?$!*-]/y, type: "name" },
    {
      pattern: words(
        "if then else elif fi for while until do done case esac in function return local export readonly set unset " +
          "echo printf read exit source sudo cd",
      ),
      type: "keyword",
    },
    NUMBER,
  ],
  python: [
    HASH_COMMENT,
    { pattern: /[rRbBfFuU]{1,2}(?=["'])/y, type: "keyword" },
    DOUBLE,
    SINGLE,
    { pattern: /@[\w.]+/y, type: "name" },
    {
      pattern: words(
        "def class return if elif else for while try except finally raise with as import from pass break continue " +
          "lambda yield global nonlocal in is not and or True False None async await assert del",
      ),
      type: "keyword",
    },
    NUMBER,
  ],
  javascript: [
    { pattern: /\/\/.*/y, type: "comment" },
    { pattern: /\/\*.*?(?:\*\/|$)/y, type: "comment" },
    DOUBLE,
    SINGLE,
    { pattern: /`(?:\\.|[^`\\])*`?/y, type: "string" },
    {
      pattern: words(
        "const let var function return if else for while do switch case break continue new class extends " +
          "import export from default async await try catch finally throw typeof instanceof in of this " +
          "true false null undefined interface type enum implements public private readonly",
      ),
      type: "keyword",
    },
    NUMBER,
  ],
  css: [
    { pattern: /\/\*.*?(?:\*\/|$)/y, type: "comment" },
    { pattern: /@[\w-]+/y, type: "keyword" },
    { pattern: /--?[A-Za-z][\w-]*(?=\s*:)/y, type: "name" },
    { pattern: /[a-z-]+(?=\s*:[^:])/y, type: "name" },
    DOUBLE,
    SINGLE,
    { pattern: /#[\da-fA-F]{3,8}\b/y, type: "number" },
    { pattern: /-?(?:\d+\.?\d*|\.\d+)(?:px|r?em|%|vh|vw|s|ms|deg|fr|ch)?/y, type: "number" },
  ],
  sql: [
    { pattern: /--.*/y, type: "comment" },
    SINGLE,
    DOUBLE,
    {
      pattern: words(
        "select from where and or not null is in insert into values update set delete create table index view drop " +
          "alter add primary key foreign references join left right inner outer on group by order having limit " +
          "offset as distinct union all case when then else end default unique",
        "iy",
      ),
      type: "keyword",
    },
    NUMBER,
  ],
  dockerfile: [
    HASH_COMMENT,
    {
      pattern:
        /(?:FROM|RUN|COPY|ADD|CMD|ENTRYPOINT|ENV|EXPOSE|WORKDIR|ARG|USER|VOLUME|LABEL|HEALTHCHECK|SHELL|STOPSIGNAL|ONBUILD)\b/iy,
      type: "keyword",
      start: true,
    },
    { pattern: /\bAS\b/y, type: "keyword" },
    DOUBLE,
    SINGLE,
    { pattern: /\$\{[^}]*\}|\$\w+/y, type: "name" },
    NUMBER,
  ],
  plain: [],
};

// The tokens of one line, in order; together they are the whole line.
export function tokenize(line: string, language: Language): Token[] {
  const rules = RULES[language];
  const tokens: Token[] = [];
  const indent = line.length - line.trimStart().length;
  let plain = "";
  let i = 0;
  const flush = () => {
    if (plain) tokens.push({ type: "plain", text: plain });
    plain = "";
  };
  outer: while (i < line.length) {
    for (const rule of rules) {
      if (rule.start && i !== indent) continue;
      if (rule.afterSpace && i > 0 && !/\s/.test(line[i - 1] ?? "")) continue;
      rule.pattern.lastIndex = i;
      const match = rule.pattern.exec(line);
      if (match && match[0]) {
        flush();
        tokens.push({ type: rule.type, text: match[0] });
        i += match[0].length;
        continue outer;
      }
    }
    // A word that no rule matched stays whole, so a keyword rule cannot match
    // inside it.
    const word = /^[\w$-]+/.exec(line.slice(i));
    const text = word ? word[0] : (line[i] ?? "");
    plain += text;
    i += text.length;
  }
  flush();
  return tokens;
}
