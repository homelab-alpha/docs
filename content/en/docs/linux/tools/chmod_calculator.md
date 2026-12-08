---
title: "chmod Calculator"
description:
  "How the chmod Calculator works: what the numbers and letters of Linux file
  permissions mean, the special bits, common modes, and tips."
url: "linux/tools/chmod-calculator"
lastmod: "2026-12-08T12:00:00+00:00"
aliases: ""
icon: "shield_locked"

params:
  author:
    name: "Homelab-Alpha"
    email: ""

categories:
  - Linux
series:
  - Linux
tags:
  - chmod
  - Permissions
  - File System
  - System Administration
keywords:
  - chmod calculator
  - Linux file permissions
  - octal permissions
  - symbolic permissions
  - setuid setgid sticky bit

weight: 8202

toc: true
---

{{% alert context="primary" %}}
Claude has contributed to this document. Therefore, it's advisable to treat the
information here with caution and verify it if necessary. {{% /alert %}}

## Calculator

The [chmod Calculator](../../../chmod_calculator.md) converts permissions
between checkboxes, a numeric mode such as `755`, and a symbolic mode such as
`rwxr-xr-x`, and gives the `chmod` commands. Share a mode with the link in the
address bar, for example `/chmod-calculator/#2775`. This page explains the
numbers and letters behind it.

## How the Numbers Work

Each class of users gets one digit. The digit is the sum of its permissions:

| Permission | Letter | Value | On a file           | On a folder                |
| ---------- | ------ | ----- | ------------------- | -------------------------- |
| Read       | `r`    | 4     | Read the content    | List the names inside      |
| Write      | `w`    | 2     | Change the content  | Create, delete, and rename |
| Execute    | `x`    | 1     | Run it as a program | Enter it with `cd`         |
| No access  | `-`    | 0     |                     |                            |

The three digits are for the owner, the group, and others, in that order. For
example, `750` is `7` (4 + 2 + 1, `rwx`) for the owner, `5` (4 + 1, `r-x`) for
the group, and `0` (`---`) for others.

## Special Bits

An optional fourth digit comes first and holds the special bits:

| Bit          | Value | Shown as       | Meaning                                                    |
| ------------ | ----- | -------------- | ---------------------------------------------------------- |
| Set user ID  | 4     | `s` for owner  | A program runs with the rights of its owner                |
| Set group ID | 2     | `s` for group  | Runs as the group; new files in a folder inherit the group |
| Sticky bit   | 1     | `t` for others | In a folder, only the owner can delete a file              |

A capital `S` or `T` means the special bit is set without the execute bit.

## Common Modes

| Mode   | Symbolic    | Use                                           |
| ------ | ----------- | --------------------------------------------- |
| `644`  | `rw-r--r--` | Normal files                                  |
| `600`  | `rw-------` | Private files, such as SSH keys               |
| `755`  | `rwxr-xr-x` | Folders and programs                          |
| `700`  | `rwx------` | Private folders, such as `~/.ssh`             |
| `775`  | `rwxrwxr-x` | Shared folders for a group                    |
| `2775` | `rwxrwsr-x` | Shared folders where new files keep the group |
| `1777` | `rwxrwxrwt` | Folders for everyone, such as `/tmp`          |

## Tips

- Show the mode of a file with `ls -l file` or `stat -c '%a %A' file`.
- Change a folder and everything in it with `chmod -R`. To give files and
  folders different modes, use `find`: `find dir -type d -exec chmod 755 {} +`
  and `find dir -type f -exec chmod 644 {} +`.
- Avoid `777`: everyone on the system can then change the file.
- `chmod u+x script.sh` adds one permission and keeps the others.
