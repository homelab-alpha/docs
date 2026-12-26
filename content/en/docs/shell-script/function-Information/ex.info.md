---
title: "Extract Any Archive with One Command (ex.sh)"
linkTitle: "ex.info"
description:
  "The ex shell function extracts any common archive format: it detects the file
  type and runs the right extraction command."
url: "shell-script/function-info/ex"
lastmod: "2026-12-26T09:21:00+00:00"
aliases: ""
icon: "code"

params:
  author:
    name: "Homelab-Alpha"
    email: ""

categories:
  - Shell Script
series:
  - Function Information
tags:
  - shell
  - script
  - extraction
  - archive
  - automation
  - command-line
  - linux
  - unix
keywords:
  - shell script
  - archive extraction
  - file decompression
  - tar
  - zip
  - gzip
  - bzip2
  - rar
  - automation tools
  - command-line utilities

weight: 10104

toc: true
---

{{% alert context="primary" %}}
Claude has contributed to this document. Therefore, it's advisable to treat the
information here with caution and verify it if necessary. {{% /alert %}}

Every archive format has its own command and options. The `ex` function looks at
the file extension and runs the matching tool, for formats such as tar, gzip,
bzip2, zip, and rar.

Use it when you do not want to remember how to unpack each format. The tool for
that format, such as `unzip` or `unrar`, must be installed. Be careful with
archives from unknown sources.

## Script Metadata

- **Filename**: `ex.sh`
- **Author**: GJS (homelab-alpha)
- **Date**: December 26, 2026
- **Version**: 1.1
- **Description**: This script provides a convenient way to extract various
  archive formats including tar, zip, gzip, bzip2, rar, etc. It simplifies the
  extraction process by automatically detecting the file format and applying the
  appropriate extraction method.
- **RAW Script**: [ex.sh]

## Function Declaration

```bash
# Function: ex
function ex() {
```

The script defines a function called `ex`. This function is responsible for
handling the extraction of different archive formats.

## File Existence Check

```bash
  if [ -f "$1" ]; then
```

The function starts by checking if the input file (passed as the first argument
`$1`) exists using the `-f` flag.

## Case Statement for File Type Detection

```bash
    # The first pattern that matches wins, so the double extensions (.tar.bz2,
    # .tar.gz, .tar.zip, .pax.Z) come before the single ones (.bz2, .gz, .zip, .Z).
    case "$1" in
```

The script uses a `case` statement to determine the file type based on the file
extension of the input file.

## Handling Different File Types

Each case within the `case` statement handles a specific file extension:

- **`.tar.bz2`**: Extracts using `tar -jxvf`

  ```bash
    *.tar.bz2) tar -jxvf "$1" ;;
  ```

- **`.tar.gz`**: Extracts using `tar -zxvf`

  ```bash
    *.tar.gz) tar -zxvf "$1" ;;
  ```

- **`.bz2`**: Extracts using `bunzip2`

  ```bash
    *.bz2) bunzip2 "$1" ;;
  ```

- **`.dmg`**: Mounts the disk image using `hdiutil`

  ```bash
    *.dmg) hdiutil mount "$1" ;; # macOS disk image: mounted, not extracted
  ```

- **`.gz`**: Extracts using `gunzip`

  ```bash
    *.gz) gunzip "$1" ;;
  ```

- **`.tar`**: Extracts using `tar -xvf`

  ```bash
    *.tar) tar -xvf "$1" ;;
  ```

- **`.tbz2`**: Extracts using `tar -jxvf`

  ```bash
    *.tbz2) tar -jxvf "$1" ;;
  ```

- **`.tgz`**: Extracts using `tar -zxvf`

  ```bash
    *.tgz) tar -zxvf "$1" ;;
  ```

- **`.tar.zip`**: Extracts using 7-Zip (`7z`, `7zz`, or `7za`), because `unzip`
  cannot open the AES encryption of `tarzip`

  ```bash
    *.tar.zip) "$(command -v 7z || command -v 7zz || command -v 7za || echo 7z)" x -- "$1" ;; # From tarzip: unzip does not support AES
  ```

- **`.zip` or `.ZIP`**: Extracts using `unzip`

  ```bash
    *.zip | *.ZIP) unzip "$1" ;;
  ```

- **`.pax`**: Extracts using `pax`

  ```bash
    *.pax) pax -r <"$1" ;;
  ```

- **`.pax.Z`**: Uncompresses and extracts using `uncompress` piped to `pax`

  ```bash
    *.pax.Z) uncompress "$1" --stdout | pax -r ;;
  ```

- **`.rar`**: Extracts using `unrar`

  ```bash
    *.rar) unrar x "$1" ;;
  ```

- **`.Z`**: Extracts using `uncompress`

  ```bash
    *.Z) uncompress "$1" ;;
  ```

## Unsupported File Format

```bash
    *) echo "$1 cannot be extracted/mounted via ex()" ;;
```

If the file extension does not match any of the supported formats, the script
prints a message indicating that the file cannot be extracted.

## Non-Existent File Handling

```bash
  else
    echo "$1 is not a valid file"
  fi
```

If the input file does not exist, the script prints an error message indicating
that the file is not valid.

## Conclusion

This script effectively handles the extraction of various archive formats,
making it a handy tool for simplifying the process of dealing with compressed
files.

[ex.sh]:
  https://raw.githubusercontent.com/homelab-alpha/shell-script/main/functions/ex.sh
