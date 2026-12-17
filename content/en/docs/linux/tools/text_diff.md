---
title: "Text Diff"
description:
  "How the Text Diff works: how it compares texts, which languages it colors,
  what the statistics count, and what each conversion supports."
url: "linux/tools/text-diff"
lastmod: "2026-12-17T09:30:00+00:00"
aliases: ""
icon: "difference"

params:
  author:
    name: "Homelab-Alpha"
    email: ""

categories:
  - Linux
series:
  - Linux
tags:
  - Diff
  - Text
  - Markdown
  - JSON
  - YAML
keywords:
  - text diff
  - compare two texts
  - markdown to html
  - json to yaml
  - base64 decode

weight: 8205

toc: true
---

{{% alert context="primary" %}}
Claude has contributed to this document. Therefore, it's advisable to treat the
information here with caution and verify it if necessary. {{% /alert %}}

## Tool

The [Text Diff](../../../text_diff.md) compares two texts, colors them after
their language, counts what is in them, and converts a text to another format.
Everything runs in your browser: the texts are not sent anywhere and not put in
the address bar.

## Comparing Texts

The tool compares the texts line by line with the Myers algorithm, the method of
`git diff`, so it shows the smallest set of added and removed lines.

- **Split** shows the original on the left and the changed text on the right. A
  removed line and the added line that replaces it are on one row, and the words
  that changed in it are marked.
- **Unified** shows one column with `−` for a removed line and `+` for an added
  line, as in a patch.
- **Ignore whitespace** treats lines as equal when only their spaces differ:
  indentation, spaces at the end, or more spaces in a row.

Long runs of unchanged lines fold, with three lines of context around each
change. Select the folded row to show the lines.

The comparison has limits, so the page stays fast:

- It compares texts of up to 5,000 lines. A longer text gets a notice; its
  statistics and conversions still work.
- It looks for up to 2,000 changed lines. With more changes, the changed part
  shows as one removed and one added block.
- It marks up to 400 changed words in a line; with more, it marks the whole
  line, such as a JSON file on one line.

## Languages

The tool detects the language of each text and colors it in the colors of the
code blocks on this site:

| Language   | Detected by                                                |
| ---------- | ---------------------------------------------------------- |
| JSON       | The whole text is valid JSON                               |
| HTML       | Starts with a tag or doctype and has a closing tag         |
| Dockerfile | A `FROM` line and instructions such as `RUN` or `COPY`     |
| YAML       | Most lines are `key: value` or `- item`                    |
| TOML / INI | `[sections]` and `key = value` lines                       |
| Markdown   | Headings (`#`), code fences, or lists with links or bold   |
| Python     | `def`, `class`, or `import` lines, or a Python shebang     |
| SQL        | Statements such as `SELECT`, `INSERT INTO`, or `CREATE`    |
| JavaScript | `const`, `let`, `function`, arrows, or `import ... from`   |
| CSS        | Rules with a selector and `property: value;` lines         |
| Bash       | A shell shebang or lines with common commands such as `cd` |
| Plain text | Anything else                                              |

The colors work per line: a comment or string over more lines is colored on its
first line only.

## Statistics

| Count      | What it counts                                                |
| ---------- | ------------------------------------------------------------- |
| Characters | Unicode characters; an emoji or `é` counts as one             |
| Words      | Runs of characters between spaces or line breaks              |
| Lines      | Lines of the text; an empty text has none                     |
| Size       | Bytes in UTF-8, the encoding of most files; `é` takes 2 bytes |

The last column shows the difference from the original to the changed text.

## Conversions

Pick the text (original or changed) and a conversion; the result has a copy
button. The tool suggests a conversion that fits the language of the text.

| Conversion                  | Supports                                                     |
| --------------------------- | ------------------------------------------------------------ |
| Markdown → HTML             | Headings, paragraphs, lists, quotes, code, links, bold, more |
| Markdown → Plain text       | The text without Markdown marks; links keep their URL        |
| HTML → Markdown             | Headings, paragraphs, lists, links, images, code, emphasis   |
| HTML → Plain text           | The text, with line breaks for blocks; no scripts or styles  |
| JSON → YAML                 | Every JSON value; strings get quotes where YAML needs them   |
| YAML → JSON                 | Mappings, lists, values, quoted strings, `[a, b]`, comments  |
| JSON → Formatted / Minified | JSON with two spaces of indentation, or on one line          |
| Text ↔ Base64               | UTF-8 text; decoding also reads Base64URL and no padding     |
| Text ↔ URL encoded          | Percent-encoding, as in a query string; `+` decodes to space |

The converters cover the common syntax, not all of it:

- Markdown → HTML does not convert tables, nested lists, or HTML inside the
  Markdown; HTML in the text is escaped. A `javascript:` or `data:` link becomes
  `#`.
- YAML → JSON does not read anchors (`&`, `*`), tags (`!`), block text (`|` and
  `>`), or more documents in one text. The tool then says on which line it
  stopped.

## Tips

- Compare two versions of a Docker Compose file to see what an update changes,
  such as an image tag or a port.
- Turn on **Ignore whitespace** when a file was only reformatted.
- Use **JSON → Formatted JSON** on both texts first when a JSON file is on one
  line; then the diff shows each changed value.
