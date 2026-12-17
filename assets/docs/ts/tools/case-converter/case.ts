// The logic of the case converter, without the DOM: it splits a text into
// words (also camelCase, PascalCase, and ACRONYMWords) and writes them in each
// case format. Tested by tests/unit/case.test.ts.

export type CaseKey =
  | "lower"
  | "upper"
  | "sentence"
  | "capital"
  | "title"
  | "no"
  | "camel"
  | "pascal"
  | "flat"
  | "snake"
  | "constant"
  | "param"
  | "header"
  | "cobol"
  | "dot"
  | "path"
  | "inverse"
  | "mocking"
  | "reverse";

export interface CaseGroup {
  key: "text" | "code" | "separated" | "playful";
  cases: readonly CaseKey[];
}

// The order of the converter: plain text, joined words for code, words with a
// separator, and the playful ones. The shortcode uses the same order.
export const GROUPS: readonly CaseGroup[] = [
  { key: "text", cases: ["lower", "upper", "sentence", "capital", "title", "no"] },
  { key: "code", cases: ["camel", "pascal", "flat"] },
  { key: "separated", cases: ["snake", "constant", "param", "header", "cobol", "dot", "path"] },
  { key: "playful", cases: ["inverse", "mocking", "reverse"] },
];

// A word is a run of letters and digits in any script. Unicode property
// escapes are ES2018; RegExp keeps them out of the ES2017 build of esbuild.
const SEPARATOR = new RegExp("[^\\p{L}\\p{N}]+", "u");
// "userAccount" -> "user Account", "v2Api" -> "v2 Api".
const LOWER_UPPER = new RegExp("([\\p{Ll}\\p{N}])(\\p{Lu})", "gu");
// "HTTPServer" -> "HTTP Server".
const ACRONYM = new RegExp("(\\p{Lu}+)(\\p{Lu}\\p{Ll})", "gu");

export function words(text: string): string[] {
  return text
    .replace(LOWER_UPPER, "$1 $2")
    .replace(ACRONYM, "$1 $2")
    .split(SEPARATOR)
    .filter(Boolean)
    .map((word) => word.toLowerCase());
}

function capitalize(word: string): string {
  const [first = "", ...rest] = Array.from(word);
  return first.toUpperCase() + rest.join("");
}

// Words that stay lowercase in a title, unless they come first or last
// (English title case, as in the Chicago Manual of Style).
const SMALL_WORDS = new Set([
  "a",
  "an",
  "and",
  "as",
  "at",
  "but",
  "by",
  "for",
  "if",
  "in",
  "nor",
  "of",
  "off",
  "on",
  "or",
  "per",
  "so",
  "the",
  "to",
  "up",
  "via",
  "vs",
  "yet",
]);

function titleCase(list: string[]): string {
  const last = list.length - 1;
  return list.map((word, i) => (i === 0 || i === last || !SMALL_WORDS.has(word) ? capitalize(word) : word)).join(" ");
}

// Swap upper and lower case per character.
function inverse(text: string): string {
  return Array.from(text, (char) => {
    const upper = char.toUpperCase();
    return char === upper ? char.toLowerCase() : upper;
  }).join("");
}

// Upper and lower case in turn, counted over every character.
function mocking(text: string): string {
  return Array.from(text.toLowerCase(), (char, i) => (i % 2 ? char : char.toUpperCase())).join("");
}

export function convert(text: string, key: CaseKey): string {
  const list = words(text);
  switch (key) {
    case "lower":
      return text.toLowerCase();
    case "upper":
      return text.toUpperCase();
    case "sentence":
      return capitalize(list.join(" "));
    case "capital":
      return list.map(capitalize).join(" ");
    case "title":
      return titleCase(list);
    case "no":
      return list.join(" ");
    case "camel":
      return list.map((word, i) => (i ? capitalize(word) : word)).join("");
    case "pascal":
      return list.map(capitalize).join("");
    case "flat":
      return list.join("");
    case "snake":
      return list.join("_");
    case "constant":
      return list.join("_").toUpperCase();
    case "param":
      return list.join("-");
    case "header":
      return list.map(capitalize).join("-");
    case "cobol":
      return list.join("-").toUpperCase();
    case "dot":
      return list.join(".");
    case "path":
      return list.join("/");
    case "inverse":
      return inverse(text);
    case "mocking":
      return mocking(text);
    case "reverse":
      return Array.from(text).reverse().join("");
  }
}
