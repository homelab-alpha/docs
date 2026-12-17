import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  ConvertError,
  convert,
  htmlToMarkdown,
  htmlToText,
  markdownToHtml,
  markdownToText,
  parseYaml,
  toYaml,
} from "../../assets/docs/ts/tools/text-diff/convert.ts";
import {
  diff,
  diffLines,
  diffWords,
  splitRows,
  summary,
  unifiedRows,
} from "../../assets/docs/ts/tools/text-diff/diff.ts";
import { detect, tokenize } from "../../assets/docs/ts/tools/text-diff/highlight.ts";
import { stats } from "../../assets/docs/ts/tools/text-diff/stats.ts";

// Apply the edits to the original and check that the changed text comes out.
function replay(a: string[], b: string[]): void {
  const edits = diff(a, b);
  const before = edits.filter((edit) => edit.kind !== "insert").map((edit) => edit.value);
  const after = edits.filter((edit) => edit.kind !== "delete").map((edit) => edit.other ?? edit.value);
  assert.deepEqual(before, a);
  assert.deepEqual(after, b);
}

describe("text diff: diff", () => {
  it("finds the shortest edit", () => {
    const edits = diff([..."ABCABBA"], [..."CBABAC"]);
    assert.equal(edits.filter((edit) => edit.kind !== "equal").length, 5);
    replay([..."ABCABBA"], [..."CBABAC"]);
  });

  it("handles empty and equal inputs", () => {
    assert.deepEqual(diff([], []), []);
    assert.deepEqual(
      diff(["a"], []).map((edit) => edit.kind),
      ["delete"],
    );
    assert.deepEqual(
      diff([], ["a"]).map((edit) => edit.kind),
      ["insert"],
    );
    assert.ok(diff(["a", "b"], ["a", "b"]).every((edit) => edit.kind === "equal"));
  });

  it("turns any text into any other", () => {
    let seed = 7;
    const random = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
    for (let round = 0; round < 200; round++) {
      const make = () =>
        Array.from({ length: Math.floor(random() * 12) }, () => "abcd"[Math.floor(random() * 4)] ?? "a");
      replay(make(), make());
    }
  });

  it("compares lines, optionally ignoring whitespace", () => {
    assert.deepEqual(summary(diffLines("a\nb\nc", "a\nB\nc\nd")), { inserted: 2, deleted: 1 });
    assert.deepEqual(summary(diffLines("a  b\n  c", "a b\nc", true)), { inserted: 0, deleted: 0 });
    assert.deepEqual(summary(diffLines("a\r\nb", "a\nb")), { inserted: 0, deleted: 0 });
    assert.deepEqual(diffLines("", ""), []);
  });

  it("marks the changed words of a line", () => {
    const { before, after } = diffWords("image: nginx:1.27", "image: nginx:1.29");
    assert.deepEqual(
      before.filter((part) => part.changed).map((part) => part.text),
      ["27"],
    );
    assert.deepEqual(
      after.filter((part) => part.changed).map((part) => part.text),
      ["29"],
    );
    assert.equal(before.map((part) => part.text).join(""), "image: nginx:1.27");
  });

  it("pairs deleted and inserted lines in the split view", () => {
    const rows = splitRows(diffLines("a\nb\nc", "a\nB\nc\nd"));
    assert.equal(rows.length, 4);
    assert.deepEqual(rows[1], {
      left: { number: 2, text: "b", kind: "delete" },
      right: { number: 2, text: "B", kind: "insert" },
    });
    assert.deepEqual(rows[3], { right: { number: 4, text: "d", kind: "insert" } });
  });

  it("numbers the lines of the unified view", () => {
    const rows = unifiedRows(diffLines("a\nb", "a\nc"));
    assert.deepEqual(rows, [
      { kind: "equal", before: 1, after: 1, text: "a" },
      { kind: "delete", before: 2, text: "b" },
      { kind: "insert", after: 2, text: "c" },
    ]);
  });
});

describe("text diff: languages", () => {
  const samples: [string, string][] = [
    ['{\n  "name": "docs"\n}', "json"],
    ["[1, 2, 3]", "json"],
    ["<!doctype html>\n<html><body><p>Hi</p></body></html>", "html"],
    ['<div class="a">\n  <span>Text</span>\n</div>', "html"],
    ["services:\n  web:\n    image: nginx\n    # comment\n    restart: always", "yaml"],
    ["# Title\n\nSome **bold** text.", "markdown"],
    ["- item\n- [link](https://example.com)", "markdown"],
    ['[server]\nport = 8080\nhost = "0.0.0.0"', "toml"],
    ["#!/usr/bin/env bash\nset -e\necho hi", "bash"],
    ["sudo apt update\nsudo apt install -y curl", "bash"],
    ["import os\n\ndef main():\n    print(os.name)", "python"],
    ["const a = 1;\nconsole.log(a);", "javascript"],
    ["body {\n  color: red;\n  margin: 0;\n}", "css"],
    ["SELECT id, name\nFROM users\nWHERE id = 1;", "sql"],
    ["FROM node:22\nWORKDIR /app\nRUN npm ci", "dockerfile"],
    ["Just some words.", "plain"],
    ["", "plain"],
  ];
  for (const [text, language] of samples) {
    it(`detects ${language}: ${JSON.stringify(text.slice(0, 24))}`, () => assert.equal(detect(text), language));
  }

  it("splits a line into tokens that make up the whole line", () => {
    const line = 'const name = "docs"; // the name';
    const tokens = tokenize(line, "javascript");
    assert.equal(tokens.map((token) => token.text).join(""), line);
    assert.deepEqual(
      tokens.filter((token) => token.type !== "plain").map((token) => [token.type, token.text]),
      [
        ["keyword", "const"],
        ["string", '"docs"'],
        ["comment", "// the name"],
      ],
    );
  });

  it("colors keys, comments, and values", () => {
    const yaml = tokenize("  image: nginx:1.27 # pinned", "yaml");
    assert.deepEqual(yaml.find((token) => token.type === "name")?.text, "image");
    assert.deepEqual(yaml.find((token) => token.type === "comment")?.text, "# pinned");
    assert.equal(tokenize("# Title", "markdown")[0]?.type, "heading");
    assert.equal(tokenize("selection = 1", "sql")[0]?.type, "plain");
    assert.equal(
      tokenize("echo a#b", "bash").some((token) => token.type === "comment"),
      false,
    );
  });
});

describe("text diff: conversions", () => {
  it("converts Markdown to HTML", () => {
    assert.equal(
      markdownToHtml("# Title\n\nSome **bold** and *em* `code`.\n\n- a\n- [b](https://x.y)\n\n1. one\n\n> quote"),
      [
        "<h1>Title</h1>",
        "<p>Some <strong>bold</strong> and <em>em</em> <code>code</code>.</p>",
        "<ul>",
        "  <li>a</li>",
        '  <li><a href="https://x.y">b</a></li>',
        "</ul>",
        "<ol>",
        "  <li>one</li>",
        "</ol>",
        "<blockquote>\n<p>quote</p>\n</blockquote>",
      ].join("\n"),
    );
  });

  it("escapes HTML and unsafe links in Markdown", () => {
    assert.equal(markdownToHtml("<b>x</b> & y"), "<p>&lt;b&gt;x&lt;/b&gt; &amp; y</p>");
    assert.equal(markdownToHtml("[x](javascript:alert(1))"), '<p><a href="#">x</a>)</p>');
    assert.equal(
      markdownToHtml("```bash\necho <hi>\n```"),
      '<pre><code class="language-bash">echo &lt;hi&gt;</code></pre>',
    );
  });

  it("converts Markdown to plain text", () => {
    assert.equal(
      markdownToText("# Title\n\n**Bold** [link](https://x.y)\n\n- a"),
      "Title\n\nBold link (https://x.y)\n\n• a",
    );
  });

  it("converts HTML to plain text and Markdown", () => {
    const html =
      '<h2>Title</h2><p>Some <b>bold</b> &amp; <a href="/x">link</a>.</p><ul><li>a</li><li>b</li></ul><script>x()</script>';
    assert.equal(htmlToText(html), "Title\n\nSome bold & link.\n\n• a\n\n• b");
    assert.equal(htmlToMarkdown(html), "## Title\n\nSome **bold** & [link](/x).\n\n- a\n- b");
    assert.equal(htmlToMarkdown('<pre><code class="language-js">a &lt; b</code></pre>'), "```js\na < b\n```");
  });

  it("converts JSON to YAML and back", () => {
    const value = {
      name: "docs",
      version: "1.14.0",
      private: true,
      port: 8080,
      tags: ["a", "b: c", "true"],
      empty: [],
      nested: { list: [{ a: 1, b: null }], text: "line\nbreak" },
    };
    const yaml = toYaml(value);
    assert.match(yaml, /^name: docs$/m);
    assert.match(yaml, /^ {2}- "b: c"$/m);
    assert.match(yaml, /^ {2}- "true"$/m);
    assert.deepEqual(parseYaml(yaml), value);
    assert.deepEqual(JSON.parse(convert(JSON.stringify(value), "json-yaml") && convert(yaml, "yaml-json")), value);
  });

  it("reads common YAML", () => {
    assert.deepEqual(
      parseYaml(
        [
          "# A Compose file",
          "services:",
          "  web:",
          "    image: 'nginx:1.29' # pinned",
          "    ports:",
          '      - "8080:80"',
          "    environment:",
          "    - TZ=Europe/Amsterdam",
          "    healthcheck: { test: [CMD, curl], retries: 3 }",
          "    enabled: yes",
        ].join("\n"),
      ),
      {
        services: {
          web: {
            image: "nginx:1.29",
            ports: ["8080:80"],
            environment: ["TZ=Europe/Amsterdam"],
            healthcheck: { test: ["CMD", "curl"], retries: 3 },
            enabled: true,
          },
        },
      },
    );
    assert.throws(() => parseYaml("a: |\n  text"), ConvertError);
    assert.throws(() => parseYaml("a: 1\n  b: 2"), ConvertError);
  });

  it("formats and minifies JSON, with a clear error", () => {
    assert.equal(convert('{"a":[1,2]}', "json-format"), '{\n  "a": [\n    1,\n    2\n  ]\n}');
    assert.equal(convert('{ "a": [1, 2] }', "json-minify"), '{"a":[1,2]}');
    assert.throws(
      () => convert("{a:1}", "json-format"),
      (error) => error instanceof ConvertError && error.key === "json",
    );
  });

  it("encodes and decodes Base64 and URLs as UTF-8", () => {
    assert.equal(convert("héllo 😀", "base64-encode"), "aMOpbGxvIPCfmIA=");
    assert.equal(convert("aMOpbGxvIPCfmIA=", "base64-decode"), "héllo 😀");
    assert.equal(convert("aMOpbGxvIPCfmIA", "base64-decode"), "héllo 😀");
    assert.throws(() => convert("not base64!", "base64-decode"), ConvertError);
    assert.equal(convert("a b&c=d/é", "url-encode"), "a%20b%26c%3Dd%2F%C3%A9");
    assert.equal(convert("a+b%20c", "url-decode"), "a b c");
    assert.throws(() => convert("%E0%A4%A", "url-decode"), ConvertError);
  });
});

describe("text diff: statistics", () => {
  it("counts characters, words, lines, and bytes", () => {
    assert.deepEqual(stats(""), { characters: 0, words: 0, lines: 0, bytes: 0 });
    assert.deepEqual(stats("héllo wörld\nsecond line 😀"), { characters: 25, words: 5, lines: 2, bytes: 30 });
    assert.deepEqual(stats("a\r\nb\n"), { characters: 5, words: 2, lines: 3, bytes: 5 });
  });
});

describe("text diff: limits", () => {
  it("shows the changed middle as one block past the edit limit", () => {
    const a = ["same", "a1", "a2", "a3", "end"];
    const b = ["same", "b1", "b2", "b3", "end"];
    const edits = diff(a, b, Object.is, 2);
    assert.equal(edits.limited, true);
    assert.deepEqual(
      edits.map((edit) => edit.kind),
      ["equal", "delete", "delete", "delete", "insert", "insert", "insert", "equal"],
    );
    assert.equal(diff(a, b, Object.is, 6).limited, undefined);
  });

  it("marks a whole line when too many words changed", () => {
    const a = Array.from({ length: 500 }, (_, i) => `a${i}`).join(" ");
    const b = Array.from({ length: 500 }, (_, i) => `b${i}`).join(" ");
    const { before, after } = diffWords(a, b);
    assert.deepEqual(before, [{ text: a, changed: true }]);
    assert.deepEqual(after, [{ text: b, changed: true }]);
  });
});
