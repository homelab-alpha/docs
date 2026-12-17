// Static checks of the rules for the security tools (see "Security tools" in
// README.md). The tools are the links of the "security" category in
// content/en/links.yml; a tool at /token-generator/ has its shortcode in
// layouts/_shortcodes/token_generator.html and its script in
// assets/docs/ts/tools/token-generator/. New security tools are checked
// without a change here.
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";

const TOOLS_DIR = "assets/docs/ts/tools";
const SHARED_DIR = path.join(TOOLS_DIR, "security-shared");

// The URLs of the tools in the security category, such as "token-generator".
function securityTools(): string[] {
  const yaml = readFileSync("content/en/links.yml", "utf8");
  return yaml
    .split(/\n\s+- title: /)
    .filter((block) => /\n\s+category: "security"/.test(block))
    .map((block) => /\n\s+url: "\/([a-z0-9-]+)\/"/.exec(block)?.[1])
    .filter((name): name is string => name !== undefined);
}

function scripts(dir: string): string[] {
  return readdirSync(dir)
    .filter((name) => name.endsWith(".ts"))
    .map((name) => path.join(dir, name));
}

// The code without its comments, so a comment may name what the code must
// not use.
function code(file: string): string {
  return readFileSync(file, "utf8")
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/(^|[^:])\/\/.*$/gm, "$1");
}

const FORBIDDEN: [RegExp, string][] = [
  [/Math\.random/, "Math.random (use security-shared/random.ts)"],
  [/localStorage|sessionStorage|indexedDB|document\.cookie/, "storage"],
  [/\bfetch\s*\(|XMLHttpRequest|WebSocket|EventSource|sendBeacon/, "a network request"],
  [/\bconsole\./, "console logging"],
  [/innerHTML|outerHTML|insertAdjacentHTML|document\.write/, "HTML from a string"],
  [/location\.(hash|search|href\s*=)|history\.(pushState|replaceState)/, "the address bar"],
  [/\beval\s*\(|new\s+Function\b|\bimport\s*\(/, "code from a string"],
  [/window\.open\b/, "a new window"],
];

describe("security tools", () => {
  const tools = securityTools();

  it("are listed in links.yml", () => {
    assert.ok(tools.includes("token-generator"), tools.join(", "));
  });

  for (const tool of tools) {
    const shortcode = path.join("layouts/_shortcodes", `${tool.replace(/-/g, "_")}.html`);
    const dir = path.join(TOOLS_DIR, tool);

    it(`${tool}: has its shortcode and script`, () => {
      assert.ok(existsSync(shortcode), shortcode);
      assert.ok(existsSync(dir), dir);
    });

    it(`${tool}: uses none of the forbidden APIs`, () => {
      for (const file of [...scripts(dir), ...scripts(SHARED_DIR)]) {
        const source = code(file);
        for (const [pattern, what] of FORBIDDEN) assert.doesNotMatch(source, pattern, `${file}: ${what}`);
      }
    });

    it(`${tool}: starts through startSecurityTool`, () => {
      const page = scripts(dir).map(code).join("\n");
      assert.match(page, /startSecurityTool\(/);
    });

    it(`${tool}: hardens every field and has no file upload`, () => {
      const html = readFileSync(shortcode, "utf8");
      assert.doesNotMatch(html, /type="file"|<form\b/, "no file upload or form");
      assert.match(html, /class="[^"]*security-framed/, "the frame notice");
      const fields = html.match(/<(input|textarea)\b[^>]*>/g) ?? [];
      assert.ok(fields.length > 0);
      for (const field of fields) {
        if (/type="(range|checkbox|radio|button)"/.test(field)) continue;
        for (const attribute of [
          'spellcheck="false"',
          'autocomplete="off"',
          'autocapitalize="off"',
          'autocorrect="off"',
        ]) {
          assert.ok(field.includes(attribute), `${shortcode}: ${field} needs ${attribute}`);
        }
      }
    });
  }
});
