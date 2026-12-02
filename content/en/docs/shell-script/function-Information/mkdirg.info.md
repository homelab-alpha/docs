---
title: "Create a Directory and Enter It (mkdirg.sh)"
linkTitle: "mkdirg.info"
description:
  "A shell script function that creates a directory if it doesn't exist and
  navigates into it. The script ensures the correct number of arguments, checks
  for existing directories, and handles errors gracefully. Additionally, it
  verifies and updates script metadata comments for better documentation."
url: "shell-script/function-info/mkdirg"
lastmod: "2026-12-01T14:58:35+01:00"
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
  - Shell Scripting
  - Bash Function
  - Directory Management
  - Script Documentation
  - Automation
keywords:
  - mkdirg
  - bash script
  - shell function
  - directory creation
  - scripting
  - automation
  - metadata verification

weight: 10106

toc: true
katex: true
---

{{% alert context="primary" %}}
Claude has contributed to this document. Therefore, it's advisable to treat the
information here with caution and verify it if necessary. {{% /alert %}}

Creating a folder and then changing into it takes two commands. The `mkdirg`
function does both, including any missing parent directories.

Use it when you start a new project or working folder. If the directory already
exists, the function reports that and does nothing.

## Script Metadata

- **Filename**: `mkdirg.sh`
- **Author**: GJS (homelab-alpha)
- **Date**: December 1, 2026
- **Version**: 1.1
- **Description**: This script creates a directory if it doesn't exist and
  navigates into it.
- **RAW Script**: [mkdirg.sh]

## Function Definition

The script defines a function `mkdirg`:

```bash
function mkdirg() {
```

## Argument Check

The function first checks if exactly one argument is provided, which should be
the name of the directory to create:

```bash
  # Check if the correct number of arguments is provided
  if [ $# -ne 1 ]; then
    echo "Usage: mkdirg directory_name"
    return 1
  fi
```

If the number of arguments is not exactly one, it prints a usage message and
returns with a status of 1, indicating an error.

## Directory Name Storage

The provided directory name is stored in a local variable:

```bash
  # Store the directory name provided as an argument
  local directory_name="$1"
```

## Directory Existence Check

The script checks if the directory already exists:

```bash
  # Check if the directory already exists
  if [ -d "$directory_name" ]; then
    echo "Directory already exists: $directory_name"
    return 1
  fi
```

If the directory exists, it prints a message and returns with a status of 1.

## Directory Creation and Navigation

If the directory does not exist, it creates the directory and navigates into it:

```bash
  # Create the directory and navigate into it
  mkdir -p "$directory_name" && cd "$directory_name" || return 1
}
```

The `mkdir -p` command also creates missing parent directories. The function
changes the directory only when that succeeds. When a step fails, it returns `1`
and your shell stays open.

## Conclusion

The function creates a directory and enters it in one command.

[mkdirg.sh]:
  https://raw.githubusercontent.com/homelab-alpha/shell-script/main/functions/mkdirg.sh
