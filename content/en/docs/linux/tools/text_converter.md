---
title: "Text Converter"
description:
  "How the Text Converter works: which conversions it has, what each one
  supports, how it picks a conversion, and how to convert back."
url: "linux/tools/text-converter"
lastmod: "2026-12-17T12:20:00+00:00"
aliases: ""
icon: "transform"

params:
  author:
    name: "Homelab-Alpha"
    email: ""

categories:
  - Linux
series:
  - Linux
tags:
  - Text
  - Markdown
  - JSON
  - YAML
keywords:
  - markdown to html
  - html to markdown
  - json to yaml
  - yaml to json
  - base64 decode

weight: 8206

toc: true
---

{{% alert context="primary" %}}
Claude has contributed to this document. Therefore, it's advisable to treat the
information here with caution and verify it if necessary. {{% /alert %}}

## Tool

The [Text Converter](../../../text_converter.md) converts the text on the left
to the result on the right while you type. Everything runs in your browser: the
text is not sent anywhere and not put in the address bar. To compare two texts,
use the [Text Diff](text_diff.md).

## How It Works

- **Conversion**: pick a conversion in the list. Until you pick one, the tool
  suggests one for the detected language: Markdown → HTML, HTML → Markdown, JSON
  → YAML, or YAML → JSON.
- **Use result as input**: puts the result in the input and picks the opposite
  conversion, such as HTML → Markdown after Markdown → HTML. A conversion to
  plain text has no opposite; it stays as it is.
- **Copy**: the button beside the result copies it.
- **Statistics**: the characters, words, lines, and size of the input and the
  result, with the difference. See [Statistics](text_diff.md#statistics) in the
  Text Diff for what they count.

The input and the result are colored after their language, as in the Text Diff.

## Conversions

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

- Turn a Docker Compose file into JSON to check its structure, or JSON from an
  API into YAML to read it more easily.
- Format a JSON file on one line with **JSON → Formatted JSON** before you
  compare it in the [Text Diff](text_diff.md).
- Decode a Base64 value from a Kubernetes secret or a configuration file with
  **Base64 → Text**.
