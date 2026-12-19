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

// Every module that the scripts of a tool reach through relative imports, the
// scripts included, so a rule also holds for a shared helper that a tool
// imports from elsewhere (such as lib/), not only for its own folder
// (security audit).
function reachable(entries: string[]): string[] {
  const seen = new Set<string>();
  const queue = [...entries];
  while (queue.length > 0) {
    const file = queue.pop() ?? "";
    if (seen.has(file)) continue;
    seen.add(file);
    const source = readFileSync(file, "utf8");
    for (const m of source.matchAll(/(?:from|import)\s*["'](\.{1,2}\/[^"']+)["']/g)) {
      const target = path.normalize(path.join(path.dirname(file), m[1] ?? ""));
      assert.ok(existsSync(target), `${file}: import ${m[1]} not found`);
      queue.push(target);
    }
  }
  return [...seen].sort();
}

// The code without its comments, so a comment may name what the code must
// not use.
function code(file: string): string {
  return readFileSync(file, "utf8")
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/(^|[^:])\/\/.*$/gm, "$1");
}

// The opt-outs of 1Password, LastPass, Bitwarden, Proton Pass, and Dashlane.
const PASSWORD_MANAGER_IGNORE = [
  "data-1p-ignore",
  'data-lpignore="true"',
  'data-bwignore="true"',
  'data-protonpass-ignore="true"',
  'data-form-type="other"',
];

// The two exceptions, each for one rule in one file: trusted_worker.ts is the one
// place that may start a worker (through its Trusted Types policy), and
// worker_lockdown.ts names the network APIs only to remove them.
const ALLOWED = new Map([
  ["trusted_worker.ts", "a worker without lib/trusted_worker.ts"],
  ["worker_lockdown.ts", "a network request"],
]);

const FORBIDDEN: [RegExp, string][] = [
  [/Math\.random/, "Math.random (use security-shared/random.ts)"],
  [/localStorage|sessionStorage|indexedDB|document\.cookie/, "storage"],
  [/\bfetch\s*\(|XMLHttpRequest|WebSocket|EventSource|sendBeacon/, "a network request"],
  [/\bconsole\./, "console logging"],
  [/innerHTML|outerHTML|insertAdjacentHTML|document\.write/, "HTML from a string"],
  [/location\.(hash|search|href\s*=)|history\.(pushState|replaceState)/, "the address bar"],
  [/\beval\s*\(|new\s+Function\b|\bimport\s*\(/, "code from a string"],
  [/window\.open\b/, "a new window"],
  [/new\s+Worker\s*\(/, "a worker without lib/trusted_worker.ts"],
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
      const files = reachable([...scripts(dir), ...scripts(SHARED_DIR)]);
      assert.ok(
        files.some((file) => file.includes(`${path.sep}lib${path.sep}`)),
        "follows imports into lib/",
      );
      for (const file of files) {
        const source = code(file);
        for (const [pattern, what] of FORBIDDEN) {
          if (ALLOWED.get(path.basename(file)) === what) continue;
          assert.doesNotMatch(source, pattern, `${file}: ${what}`);
        }
      }
    });

    it(`${tool}: has Trusted Types on its pages, in English and Dutch`, () => {
      for (const lang of ["en", "nl"]) {
        const page = path.join("content", lang, `${tool.replace(/-/g, "_")}.md`);
        assert.match(readFileSync(page, "utf8"), /\ntrustedTypes: true\n/, page);
      }
    });

    it(`${tool}: a worker removes the network first (worker_lockdown.ts)`, () => {
      for (const file of scripts(dir).filter((f) => f.endsWith("_worker.ts"))) {
        const first = /^import\s+[^;]*;/m.exec(readFileSync(file, "utf8"))?.[0] ?? "";
        assert.match(first, /security-shared\/worker_lockdown\.ts/, `${file}: first import`);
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
        // Browsers ignore autocomplete="off" on a password field, so password
        // managers get their own opt-out: they must not offer to save a test
        // password or fill in a real one (security audit).
        if (field.includes('type="password"')) {
          for (const attribute of PASSWORD_MANAGER_IGNORE) {
            assert.ok(field.includes(attribute), `${shortcode}: ${field} needs ${attribute}`);
          }
        }
      }
    });
  }
});
