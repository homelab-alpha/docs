---
title: "Password Strength"
description:
  "How the Password Strength tool works: the patterns it finds, entropy after
  patterns and after Grover, the four attacks, and the SecLists word list."
url: "linux/tools/password-strength"
lastmod: "2026-12-18T09:15:00+00:00"
aliases: ""
icon: "password"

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
keywords:
  - password strength checker
  - password entropy
  - password crack time
  - common passwords
  - seclists

weight: 8212

toc: true
---

{{% alert context="primary" %}}
Claude has contributed to this document. Therefore, it's advisable to treat the
information here with caution and verify it if necessary. {{% /alert %}}

## Tool

The [Password Strength](../../../password_strength.md) tool estimates how many
guesses an attacker needs for a password, and shows why: the patterns it found,
the entropy, the time for four kinds of attack, the character sets, and tips.
For a strong password, use the [Token Generator](../../../token_generator.md).

## How the Estimate Works

An attacker does not try every combination of characters: they try common
passwords first, then words with capitals and digits, years, sequences, and
keyboard rows. The tool looks for these patterns and gives each a number of
guesses. Then it takes the cheapest way to build the whole password from
patterns and random characters. The base-2 logarithm of that number of guesses
is the **entropy after patterns**; the verdict uses it.

| Pattern         | Example                  | Guesses                                       |
| --------------- | ------------------------ | --------------------------------------------- |
| Common password | `password`, `P@ssw0rd`   | its rank in the list, more with capitals/l33t |
| Year            | `1987`, `2024`           | about 120                                     |
| Repeat          | `aaaa`, `abcabc`         | the part once, times the number of repeats    |
| Sequence        | `abcd`, `9876`           | the start and the length                      |
| Keyboard row    | `qwerty`, `asdf`, `azer` | the start and the length                      |
| Random          | `K#q7`                   | the character sets, per character             |

The idea comes from zxcvbn (Dropbox), in a smaller form. **As random
characters** is the entropy without patterns: the number of characters of the
sets used, per position. The estimate after patterns is never higher.

| Entropy after patterns | Verdict     |
| ---------------------- | ----------- |
| under 28 bits          | Very weak   |
| 28 to 35 bits          | Weak        |
| 36 to 59 bits          | Fair        |
| 60 to 79 bits          | Strong      |
| 80 bits or more        | Very strong |

## Four Attacks

| Attack          | Guesses per second | Example                                    |
| --------------- | ------------------ | ------------------------------------------ |
| Online, limited | 100 per hour       | A login with a lockout or a delay          |
| Online          | 10                 | A login without limits                     |
| Offline, slow   | 10,000             | A stolen database with bcrypt hashes       |
| Offline, fast   | 10 billion         | A stolen database with MD5 or SHA-1 hashes |

The time is the time to try every guess; on average, an attacker needs half of
it. The offline times are why a server should store passwords with a slow hash,
such as [bcrypt](bcrypt.md) or Argon2id.

## Quantum Computers

Grover's algorithm searches with about the square root of the guesses, so a
quantum computer halves the entropy. The tool shows the entropy after Grover and
calls a password quantum resistant from 256 bits after patterns, the same rule
as the Token Generator.

## The Word List

The common passwords are the 10,000 most common passwords of
[SecLists](https://github.com/danielmiessler/SecLists) (MIT license), at a fixed
commit, listed in `.github/vendored_assets.json`. The list is part of the
script, so the page fetches nothing. A word that is not in the list counts as
random characters: a password made of other words, such as a passphrase, can be
weaker than the tool shows.

## Privacy and Safety

The tool follows the rules of the security tools: it runs in your browser, sends
nothing, saves nothing, puts nothing in the address bar, clears the password
when you leave the page, and does not start inside a frame of another website.
It does not check online whether a password has leaked. The password is a
password field; the marked characters appear only after **Show password**.

Still, do not type a password you use for something important into any website.
Test a password of the same kind instead.

What a website cannot prevent: a value you copy stays on the clipboard and in a
clipboard history; a value stays in the memory of the browser until it is
cleaned up; and a browser extension can read every page. Password managers are
asked not to fill in or save the password fields, but the browser's own password
manager may still offer it: decline.

## In a Terminal

```bash
# Is the password in the SecLists list? (prints the line number)
grep -nxF 'your password' 10k-most-common.txt

# A random password of 24 characters
openssl rand -base64 18
```
