---
title: "Bcrypt"
description:
  "How the Bcrypt tool works: what a bcrypt hash holds, how to choose the cost,
  the 72-byte limit, the $2a$, $2b$, and $2y$ versions, and how to check one."
url: "linux/tools/bcrypt"
lastmod: "2026-12-18T09:15:00+00:00"
aliases: ""
icon: "lock"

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
  - Hashing
keywords:
  - bcrypt generator
  - bcrypt hash checker
  - bcrypt cost factor
  - password hashing
  - htpasswd bcrypt

weight: 8211

toc: true
---

{{% alert context="primary" %}}
Claude has contributed to this document. Therefore, it's advisable to treat the
information here with caution and verify it if necessary. {{% /alert %}}

## Tool

The [Bcrypt](../../../bcrypt.md) tool makes a bcrypt hash of a password, checks
a password against a bcrypt hash, and takes a hash apart. bcrypt is slow on
purpose, so the work runs in a background worker: the page stays responsive,
**Cancel** stops it, and the tool shows how long it took. It can also give the
hash as an htpasswd line or for Docker Compose.

## What a bcrypt Hash Holds

```text
$2b$10$be3YLMS6EbOfX2bzqN4FO.0CQFuGWOmSHtrKiui1/7ekHLQcLxYLK
 |  |  |                     |
 |  |  |                     hash (31 characters)
 |  |  salt (22 characters, 128 bits)
 |  cost: 2^10 = 1,024 rounds
 version
```

The salt is random for every hash, so the same password gives a different hash
each time; the check reads the salt and the cost from the hash itself. The
characters are bcrypt's own Base64 (`./A-Za-z0-9`).

## Cost

Every step of the cost doubles the time. A server checks the password at every
login, so choose the highest cost your server can afford: a check of a few
hundred milliseconds is usual.

| Cost | Rounds | In a browser (about) | Use                                |
| ---- | ------ | -------------------- | ---------------------------------- |
| 4–9  | 16–512 | under 50 ms          | Tests only: too fast for passwords |
| 10   | 1,024  | 90 ms                | The default of many frameworks     |
| 12   | 4,096  | 300 ms               | A good choice for a server today   |
| 14   | 16,384 | 1.4 s                | Slow; the tool warns from here     |
| 15   | 32,768 | 2.8 s                | The highest in this tool           |

The times were measured on one computer; yours may differ, and the tool shows
the time it took on your device.

## The 72-Byte Limit

bcrypt uses only the first 72 bytes of a password (as UTF-8): two passwords that
only differ after byte 72 give the same hash. A character outside ASCII, such as
`é` or `✓`, takes 2 to 4 bytes. The tool warns when a password is longer than 72
bytes. For longer passphrases, choose a password hash without this limit, such
as Argon2id.

## Versions

| Version | Meaning                                                                  |
| ------- | ------------------------------------------------------------------------ |
| `$2a$`  | The original; older libraries                                            |
| `$2b$`  | OpenBSD's fix for passwords over 255 bytes (2014); the tool's default    |
| `$2y$`  | PHP's name for a correct `$2a$` (crypt_blowfish, 2011); also in the tool |

For passwords up to 72 bytes the three give the same hash, so the tool checks
all three.

## htpasswd and Docker Compose

**Output** shows the same hash in three forms; changing it does not make a new
hash.

| Output         | Example               | For                                                 |
| -------------- | --------------------- | --------------------------------------------------- |
| Hash only      | `$2b$10$...`          | A configuration file or a database                  |
| htpasswd line  | `admin:$2b$10$...`    | An `.htpasswd` file (Apache, Nginx, Traefik)        |
| Docker Compose | `admin:$$2b$$10$$...` | A Compose file, such as Traefik's `basicauth.users` |

The htpasswd forms need a **username** without a colon or spaces. In a Compose
file, Compose reads `$` as the start of a variable, so every `$` is written
`$$`.

`htpasswd -nbB admin 'password'` gives the same line with `$2y$` and cost 5.
Choose **Version** `$2y$` for Apache; Nginx and Traefik accept both. For a
password up to 72 bytes, the two versions give the same hash.

## Privacy and Safety

The tool follows the rules of the security tools: it runs in your browser, sends
nothing, saves nothing, puts nothing in the address bar, clears the passwords
and hashes when you leave the page, and does not start inside a frame of another
website. The passwords are password fields; **Show** shows them. The background
worker is a file of this site, and the content security policy allows no other.

bcrypt and Blowfish are the site's own code, tested against the OpenBSD and
OpenWall test vectors and against hashes made with the Python `bcrypt` package.

What a website cannot prevent: a value you copy stays on the clipboard and in a
clipboard history; a value stays in the memory of the browser until it is
cleaned up; and a browser extension can read every page. Password managers are
asked not to fill in or save the password fields, but the browser's own password
manager may still offer it: decline. For a production secret, use the terminal
commands below.

## In a Terminal

```bash
# A bcrypt hash for an htpasswd file (Apache, Nginx, Traefik), cost 12
htpasswd -nbBC 12 admin 'your password'

# With Python and the bcrypt package
python3 -c 'import bcrypt; print(bcrypt.hashpw(b"your password", bcrypt.gensalt(12)).decode())'

# Check a password against a hash
python3 -c 'import bcrypt, sys; print(bcrypt.checkpw(sys.argv[1].encode(), sys.argv[2].encode()))' 'your password' '$2b$12$...'
```
