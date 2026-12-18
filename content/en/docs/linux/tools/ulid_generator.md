---
title: "ULID Generator"
description:
  "How the ULID Generator works: what a ULID holds, how monotonic ULIDs keep
  their order, how to decode one, and when to choose a ULID over a UUID."
url: "linux/tools/ulid-generator"
lastmod: "2026-12-18T06:30:00+00:00"
aliases: ""
icon: "schedule"

params:
  author:
    name: "Homelab-Alpha"
    email: ""

categories:
  - Linux
series:
  - Linux
tags:
  - Security
  - ULID
  - Identifiers
keywords:
  - ulid generator
  - monotonic ulid
  - decode ulid
  - ulid to uuid
  - sortable id

weight: 8209

toc: true
---

{{% alert context="primary" %}}
Claude has contributed to this document. Therefore, it's advisable to treat the
information here with caution and verify it if necessary. {{% /alert %}}

## Tool

The [ULID Generator](../../../ulid_generator.md) makes ULIDs, up to 500 at once,
as raw text, JSON, or YAML. It also decodes a ULID: the time it was made, its
random part, and the same 128 bits as a UUID. Every change makes new ULIDs at
once.

## What a ULID Holds

A ULID (Universally Unique Lexicographically Sortable Identifier) is 128 bits:
48 bits of Unix time in milliseconds and 80 random bits, written as 26
characters of Crockford's Base32.

```text
 01ARZ3NDEK      TSV4RRFFQ69G5FAV
|----------|    |----------------|
 time (48 bits)  random (80 bits)
```

Crockford's Base32 uses `0` to `9` and the letters without `I`, `L`, `O`, and
`U`, so a ULID has no characters that look alike and no accidental words. The
first character is `0` to `7`: the largest ULID is `7ZZZZZZZZZZZZZZZZZZZZZZZZZ`,
in the year 10889.

## Monotonic ULIDs

ULIDs sort by time as plain text. Within one millisecond, the random parts
decide the order. With **Monotonic** on (the default), a ULID made in the same
millisecond as the previous one gets the random part of that one plus 1, so the
ULIDs sort in the order they were made. If the random part would overflow (after
2^80 ULIDs in one millisecond), the next ULID moves to the next millisecond.

With Monotonic off, every ULID gets new random bits; ULIDs of the same
millisecond then sort in a random order.

## Options

- **Lowercase**: the specification writes ULIDs in uppercase; the decoder reads
  both.
- **Output**: one ULID per line (RAW), a JSON array, or a YAML list.
- **Quantity**: 1 to 500, 5 by default.

## ULID or UUID

| Need                                      | Choose         |
| ----------------------------------------- | -------------- |
| IDs that sort by time, short and readable | ULID           |
| IDs that sort by time, in a UUID column   | UUID version 7 |
| IDs that show nothing about time          | UUID version 4 |

A ULID and a UUID version 7 hold the same kind of data. The decoder shows the
ULID as a UUID, so you can store it in a database column of type UUID; that UUID
is not a valid version 7 UUID, because its version and variant bits are random.
See the [UUID Generator](uuid_generator.md).

## What a ULID Reveals

A ULID is an identifier, not a secret. Anyone with a ULID can read the time it
was made, to the millisecond. Do not use a ULID as a password, an API key, or a
session token: use the [Token Generator](token_generator.md) for those.

## Privacy and Safety

The tool follows the rules of the security tools: random bits come from
`crypto.getRandomValues`, and it runs in your browser, sends nothing, saves
nothing, puts nothing in the address bar, clears its values when you leave the
page, and does not start inside a frame of another website.
