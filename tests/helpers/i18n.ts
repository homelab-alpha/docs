// The interface texts of a language (i18n/<language>.toml), for the unit tests
// of the tools. Only the simple form the site uses: [key] then other = "...".
import { readFileSync } from "node:fs";

export function loadTexts(language: string): Record<string, string> {
  const source = readFileSync(new URL(`../../i18n/${language}.toml`, import.meta.url), "utf8");
  const texts: Record<string, string> = {};
  const pattern = /^\[([\w.-]+)\]\s*\n\s*other\s*=\s*("(?:[^"\\]|\\.)*")/gm;
  for (const match of source.matchAll(pattern)) {
    const [, key, value] = match;
    if (key && value) texts[key] = JSON.parse(value) as string;
  }
  return texts;
}
