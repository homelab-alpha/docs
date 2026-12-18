---
title: "Hash Text"
description:
  "How Hash Text works: the hash algorithms, HMAC, the digest encodings, what
  the quantum column means, and why a plain hash is not for passwords."
url: "linux/tools/hash-text"
lastmod: "2026-12-18T09:15:00+00:00"
aliases: ""
icon: "tag"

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
  - Hashing
  - Checksums
keywords:
  - hash generator
  - sha256 online
  - sha3 hash
  - hmac generator
  - md5 hash

weight: 8210

toc: true
---

{{% alert context="primary" %}}
Claude has contributed to this document. Therefore, it's advisable to treat the
information here with caution and verify it if necessary. {{% /alert %}}

## Tool

[Hash Text](../../../hash_text.md) hashes a text with every algorithm at once
and shows the digests in a table, each with a copy button and its strength
against a quantum computer. The text is hashed as UTF-8 bytes, again a moment
after every change. The tool works on typed or pasted text only; it has no file
upload.

## Algorithms

| Algorithm                | Output   | Quantum (Grover) | Notes                                 |
| ------------------------ | -------- | ---------------- | ------------------------------------- |
| MD5                      | 128 bits | Broken today     | Collisions are easy; checksums only   |
| SHA-1                    | 160 bits | Broken today     | Collisions have been made (2017)      |
| SHA-224, SHA-256         | 224, 256 | 112, 128 bits    | SHA-2, the common choice              |
| SHA-384, SHA-512         | 384, 512 | 192, 256 bits    | SHA-2 with 64-bit words               |
| SHA3-224 to SHA3-512     | 224–512  | 112–256 bits     | SHA-3 (Keccak), a different design    |
| RIPEMD-160               | 160 bits | 80 bits          | Used in Bitcoin addresses             |
| BLAKE2b-512, BLAKE2s-256 | 512, 256 | 256, 128 bits    | Fast; used by Argon2 and WireGuard    |
| CRC-32                   | 32 bits  | No security      | A checksum against accidental changes |

SHA-1, SHA-256, SHA-384, and SHA-512 come from WebCrypto, the cryptography of
the browser. The others are the site's own code, tested against the official
examples (RFC 1321, FIPS 180-4, FIPS 202, RFC 7693, and the RIPEMD-160 paper)
and against OpenSSL.

## HMAC

With a key, every hash becomes an HMAC (RFC 2104): a hash that only someone with
the same key can make, used to sign webhooks and API requests. The key is a
password field; **Show key** shows it. CRC-32 has no HMAC and is left out. MD5
and SHA-1 are broken for collisions, but HMAC-MD5 and HMAC-SHA1 are still sound,
so with a key the quantum column shows their bits instead of "broken".

## Encodings

| Encoding  | Example (the first bytes) | Use                                             |
| --------- | ------------------------- | ----------------------------------------------- |
| Hex       | `fbff003e`                | Most checksums and tools                        |
| HEX       | `FBFF003E`                | Tools that print uppercase                      |
| Base64    | `+/8APg==`                | HTTP headers, Kubernetes, Subresource Integrity |
| Base64URL | `-_8APg`                  | URLs and JWTs, without padding                  |
| Binary    | `11111011 11111111 …`     | Learning how a digest looks as bits             |

## The Quantum Column

A quantum computer with Grover's algorithm can search for an input with a given
hash (a preimage) in about the square root of the usual work. The strength that
is left is half the bits of the digest: 128 bits for SHA-256, 256 bits for
SHA-512. The column is green from 128 bits, the usual level for long-term
security, and yellow below. MD5 and SHA-1 are red because they are broken
without a quantum computer; CRC-32 is red because it was never a security hash.

## Passwords

A plain hash is not for storing passwords: SHA-256 is designed to be fast, so a
graphics card tries billions of guesses per second. Store passwords with a slow
password hash, such as bcrypt or Argon2, which also adds a salt.

## Privacy and Safety

The tool follows the rules of the security tools: it runs in your browser, sends
nothing, saves nothing, puts nothing in the address bar, clears the text and the
key when you leave the page, and does not start inside a frame of another
website. The text and the key are limited to 1 MiB each, and the hashing runs in
a background worker (a file of this site), so a long paste does not freeze the
page.

What a website cannot prevent: a value you copy stays on the clipboard and in a
clipboard history; a value stays in the memory of the browser until it is
cleaned up; and a browser extension can read every page. Password managers are
asked not to fill in or save the password fields, but the browser's own password
manager may still offer it: decline. For a production secret, use the terminal
commands below.

## In a Terminal

```bash
# Hash a text (no newline at the end)
printf '%s' 'homelab-alpha' | sha256sum
printf '%s' 'homelab-alpha' | openssl dgst -sha3-256

# HMAC-SHA256 with a key
printf '%s' 'message' | openssl dgst -sha256 -hmac 'secret key'

# Base64 instead of hex
printf '%s' 'homelab-alpha' | openssl dgst -sha256 -binary | base64
```
