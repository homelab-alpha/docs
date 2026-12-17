---
title: "Case Converter"
description:
  "How the Case Converter works: how it finds the words in a text, what each
  case format looks like, and where the formats are used."
url: "linux/tools/case-converter"
lastmod: "2026-12-17T08:00:00+00:00"
aliases: ""
icon: "text_fields"

params:
  author:
    name: "Homelab-Alpha"
    email: ""

categories:
  - Linux
series:
  - Linux
tags:
  - Naming Conventions
  - Programming
  - Text
keywords:
  - case converter
  - camelCase snake_case kebab-case
  - naming conventions
  - title case
  - convert text case

weight: 8204

toc: true
---

{{% alert context="primary" %}}
Claude has contributed to this document. Therefore, it's advisable to treat the
information here with caution and verify it if necessary. {{% /alert %}}

## Converter

The [Case Converter](../../../case_converter.md) writes a text in 19 case
formats at once, each with a copy button. The text stays in your browser; it is
not put in the address bar or sent anywhere.

## How It Finds the Words

Most formats first split the text into words. A new word starts:

- After every character that is not a letter or a digit, such as a space, `_`,
  `-`, `.`, or `/`.
- Where a lowercase letter or digit is followed by an uppercase letter:
  `userAccount` becomes `user` and `account`.
- Before the last capital of a run of capitals that is followed by a lowercase
  letter: `HTTPServer` becomes `http` and `server`.

So you can convert from one format to another, for example `MAX_RETRY_COUNT` to
`maxRetryCount`. Letters outside ASCII, such as `é`, stay part of their word.

Lowercase, Uppercase, Inversecase, Mockingcase, and Reversecase do not split the
text: they keep every character, spaces and punctuation included.

## The Formats

### Text

| Format       | Example                            | Use                         |
| ------------ | ---------------------------------- | --------------------------- |
| Lowercase    | `lorem ipsum dolor sit amet`       | Plain text, tags            |
| Uppercase    | `LOREM IPSUM DOLOR SIT AMET`       | Headings, emphasis          |
| Sentencecase | `Lorem ipsum dolor sit amet`       | Sentences, interface labels |
| Capitalcase  | `Lorem Ipsum Dolor Sit Amet`       | Every word with a capital   |
| Titlecase    | `A Guide to the Linux File System` | English titles              |
| Nocase       | `lorem ipsum dolor sit amet`       | Words only, no punctuation  |

Titlecase follows English rules: short words such as `a`, `and`, `of`, and `the`
stay lowercase, except as the first or last word. For other languages,
Sentencecase or Capitalcase usually fits better.

### Code

| Format     | Example                  | Use                                   |
| ---------- | ------------------------ | ------------------------------------- |
| Camelcase  | `loremIpsumDolorSitAmet` | Variables in JavaScript, Java, and Go |
| Pascalcase | `LoremIpsumDolorSitAmet` | Classes and types                     |
| Flatcase   | `loremipsumdolorsitamet` | Package names, such as in Java        |

### With a Separator

| Format       | Example                      | Use                               |
| ------------ | ---------------------------- | --------------------------------- |
| Snakecase    | `lorem_ipsum_dolor_sit_amet` | Python, database columns          |
| Constantcase | `LOREM_IPSUM_DOLOR_SIT_AMET` | Constants, environment variables  |
| Paramcase    | `lorem-ipsum-dolor-sit-amet` | URLs, filenames, CSS (kebab-case) |
| Headercase   | `Lorem-Ipsum-Dolor-Sit-Amet` | HTTP headers (Train-Case)         |
| Cobolcase    | `LOREM-IPSUM-DOLOR-SIT-AMET` | COBOL                             |
| Dotcase      | `lorem.ipsum.dolor.sit.amet` | Configuration keys, package names |
| Pathcase     | `lorem/ipsum/dolor/sit/amet` | Paths in a file system or a URL   |

### Playful

| Format      | Example                       | What it does                       |
| ----------- | ----------------------------- | ---------------------------------- |
| Inversecase | `Hello World` → `hELLO wORLD` | Swaps uppercase and lowercase      |
| Mockingcase | `LoReM IpSuM DoLoR SiT AmEt`  | Upper and lowercase in turn        |
| Reversecase | `tema tis rolod muspi merol`  | Writes the text from back to front |

## Tips

- Environment variables in a Docker Compose file are usually Constantcase:
  `POSTGRES_PASSWORD`. Service and container names are usually Paramcase or
  Snakecase.
- Filenames in this repository are lowercase with underscores (Snakecase) and
  folder names lowercase with hyphens (Paramcase).
- Converting to a format with only lowercase letters loses the capitals of
  acronyms: `HTTPServer` becomes `httpServer` in Camelcase, not `HTTPServer`.
