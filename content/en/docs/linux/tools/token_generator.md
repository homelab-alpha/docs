---
title: "Token Generator"
description:
  "How the Token Generator works: where its randomness comes from, what entropy
  means, how long a token must be for quantum resistance, and how it stays safe."
url: "linux/tools/token-generator"
lastmod: "2026-12-17T13:55:00+00:00"
aliases: ""
icon: "key"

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
  - Passwords
  - Tokens
keywords:
  - token generator
  - random password generator
  - password entropy
  - quantum resistant password
  - api key generator

weight: 8207

toc: true
---

{{% alert context="primary" %}}
Claude has contributed to this document. Therefore, it's advisable to treat the
information here with caution and verify it if necessary. {{% /alert %}}

## Tool

The [Token Generator](../../../token_generator.md) makes random tokens and
passwords from the characters you choose: uppercase letters, lowercase letters,
numbers, and symbols, all four by default, without look-alikes. Every change
makes new tokens at once. The tokens start hidden, so they do not show on a
shared screen; the copy buttons still copy them. It shows the entropy of a token
and the length you need for quantum resistance.

## How It Works

- **Randomness**: every character comes from `crypto.getRandomValues`, the
  cryptographically secure random number generator of the browser. The tool
  never uses `Math.random`.
- **No bias**: a random number that would make some characters more likely than
  others is drawn again (rejection sampling), so every character of the set is
  equally likely.
- **Every type at least once**: a token that misses one of the chosen types is
  drawn again as a whole. Every valid token is then equally likely, which is not
  true when you fill in one character of each type and shuffle.

## Options

| Option                          | What it does                                                   |
| ------------------------------- | -------------------------------------------------------------- |
| Uppercase, Lowercase, Numbers   | `A` to `Z`, `a` to `z`, and `0` to `9`                         |
| Symbols                         | The symbols in the field below it: `!#$%&*+-=?@^_~` by default |
| Length                          | 8 to 512 characters; 16 by default                             |
| Avoid look-alikes               | On by default: leaves out `0 O o 1 l I \|`, which look alike   |
| Every chosen type at least once | For password rules that ask for, say, a digit and a symbol     |
| Quantity                        | 1 to 500 tokens at once                                        |
| Hide tokens                     | On by default: dots instead of the tokens; copying still works |

The symbols field takes printable ASCII that is not a letter, a digit, or a
space, each symbol once and at most 32. The default leaves out quotes,
backslashes, and brackets, so a token works in most shells and configuration
files without escaping.

## Entropy and Quantum Resistance

The entropy of a token is the number of bits an attacker must guess: the length
times log2 of the number of characters in the set. A 16-character token of
letters, numbers, and the 14 default symbols (76 characters) has about 99 bits.

A quantum computer with Grover's algorithm halves the effective number of bits.
A token is therefore called quantum resistant here from 256 bits of entropy,
which still leaves 128 bits against such an attack. That is the usual level for
a key, such as AES-256.

| Characters                             | Set | Length for 256 bits |
| -------------------------------------- | --- | ------------------- |
| Numbers                                | 10  | 78                  |
| Lowercase letters                      | 26  | 55                  |
| Uppercase, lowercase, and numbers      | 62  | 43                  |
| The same with the 14 symbols           | 76  | 41                  |
| The same without look-alikes (default) | 70  | 42                  |

"Every chosen type at least once" lowers the entropy a little, because it rules
out some tokens; the tool counts that in.

A password that you type yourself does not need 256 bits: a website limits the
number of attempts. Quantum resistance matters for keys and tokens that an
attacker can test offline, such as an API key, a JWT secret, or a key for
encrypted backups.

## Privacy and Safety

- The tool runs in your browser. The tokens are not sent anywhere, not saved,
  and not put in the address bar.
- When you leave the page, the tool clears the tokens, so they do not stay in
  the back/forward cache of the browser.
- Spell checking, autocorrect, and autocomplete are off in every field. An
  enhanced spell checker would send what you type to a server.
- The tool does not start inside a frame of another website.
- What a website cannot prevent: a copied token stays on the clipboard and in a
  clipboard history; a token stays in the memory of the browser until it is
  cleaned up; and a browser extension can read every page. For a production
  secret, use the terminal commands below.

## In a Terminal

The same kind of tokens, made on your own machine:

```bash
# 32 random bytes (256 bits) as Base64 or as hex
openssl rand -base64 32
openssl rand -hex 32

# 43 characters of letters and numbers (256 bits)
LC_ALL=C tr -dc 'A-Za-z0-9' </dev/urandom | head -c 43; echo

# A URL-safe token of 32 random bytes with Python
python3 -c 'import secrets; print(secrets.token_urlsafe(32))'
```
