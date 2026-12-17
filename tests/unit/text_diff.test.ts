import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  diff,
  diffLines,
  diffWords,
  splitRows,
  summary,
  unifiedRows,
} from "../../assets/docs/ts/tools/text-diff/diff.ts";
import { detect, tokenize } from "../../assets/docs/ts/tools/text-shared/highlight.ts";
import { stats } from "../../assets/docs/ts/tools/text-shared/stats.ts";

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
