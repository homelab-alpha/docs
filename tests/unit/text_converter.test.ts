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
} from "../../assets/docs/ts/tools/text-converter/convert.ts";

describe("text converter: conversions", () => {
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
