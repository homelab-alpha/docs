---
title: "UUID Generator"
description:
  "How the UUID Generator works: the UUID versions of RFC 9562, which one to
  choose, how versions 3 and 5 use a namespace, and what a UUID reveals."
url: "linux/tools/uuid-generator"
lastmod: "2026-12-18T06:10:00+00:00"
aliases: ""
icon: "fingerprint"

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
  - UUID
  - Identifiers
keywords:
  - uuid generator
  - uuid v4
  - uuid v7
  - uuid v5 namespace
  - decode uuid

weight: 8208

toc: true
---

{{% alert context="primary" %}}
Claude has contributed to this document. Therefore, it's advisable to treat the
information here with caution and verify it if necessary. {{% /alert %}}

## Tool

The [UUID Generator](../../../uuid_generator.md) makes UUIDs as RFC 9562
describes them, up to 500 at once, as raw text, JSON, or YAML. It also decodes a
UUID: its version, its variant, and for versions 1, 6, and 7 the time it was
made. Every change makes new UUIDs at once.

## Versions

| Version | What it holds                            | Use it for                              |
| ------- | ---------------------------------------- | --------------------------------------- |
| v1      | The time and a random node               | Old systems that ask for version 1      |
| v3      | MD5 of a namespace and a name            | Old systems; prefer v5                  |
| v4      | 122 random bits                          | Most IDs (the default)                  |
| v5      | SHA-1 of a namespace and a name          | The same UUID for the same name, always |
| v6      | Version 1 with the time first            | Time-ordered IDs on version 1 systems   |
| v7      | The Unix time in milliseconds and random | Database keys that sort by time         |
| NIL     | All zeros                                | "No value"                              |
| Max     | All ones (`f`)                           | An upper bound                          |

For a new system, choose version 4, or version 7 when the IDs should sort by the
time they were made, such as primary keys in a database.

## Versions 3 and 5

Versions 3 and 5 are not random: they hash a namespace and a name, so the same
input always gives the same UUID. Choose one of the namespaces of RFC 9562 (DNS,
URL, OID, or X.500) or your own namespace UUID, and type the name. With the DNS
namespace, `www.example.com` gives:

```text
v3  5df41881-3aed-3515-88a7-2f4a814cf09e
v5  2ed6657d-e927-568b-95e1-2665a8aea6a2
```

The name is read as UTF-8, at most 1,024 characters. Version 3 uses MD5 and
version 5 SHA-1. Both are broken for security, but a UUID does not rely on them
being secret, only on giving the same result for the same input.

## Options

- **Format**: uppercase, no hyphens, or braces (`{…}`, as in Windows and .NET).
- **Output**: one UUID per line (RAW), a JSON array, or a YAML list. YAML
  strings are quoted, because a UUID in braces would read as a mapping.
- **Quantity**: 1 to 500, 5 by default. Versions 3 and 5, NIL, and Max always
  give one UUID.

## How It Works

- **Randomness**: random bits come from `crypto.getRandomValues`, the
  cryptographically secure generator of the browser.
- **Versions 1 and 6**: the node is a random number with the multicast bit set,
  as RFC 9562 recommends, never the MAC address of your device. The node and the
  clock sequence are random for each visit of the page.
- **Order**: UUIDs of versions 1, 6, and 7 keep increasing, also when many are
  made in the same millisecond. Version 7 does this with a 12-bit counter that
  starts at a random value (RFC 9562, method 1).

## What a UUID Reveals

A UUID is an identifier, not a secret. Versions 1, 6, and 7 hold the time they
were made, which the decoder shows; anyone with the UUID can read it. Do not use
a UUID as a password, an API key, or a session token: use the
[Token Generator](token_generator.md) for those.

## Privacy and Safety

The tool follows the rules of the security tools: it runs in your browser, sends
nothing, saves nothing, puts nothing in the address bar, clears its values when
you leave the page, and does not start inside a frame of another website.

## In a Terminal

```bash
# A random UUID (version 4)
uuidgen
cat /proc/sys/kernel/random/uuid

# A time-based UUID (version 1) and a name-based UUID (version 5)
uuidgen --time
uuidgen --sha1 --namespace @dns --name www.example.com

# Version 7 with Python 3.14 or later
python3 -c 'import uuid; print(uuid.uuid7())'
```
