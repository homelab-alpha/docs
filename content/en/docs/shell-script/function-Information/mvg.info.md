---
title: "Move and Change Directory in One Step (mvg.sh)"
linkTitle: "mvg.info"
description:
  "This documentation provides an in-depth explanation of the `mvg.sh` script,
  authored by Homelab-Alpha. The script is designed to move a file or directory
  to a specified destination and then change the working directory to the new
  location. It includes validation checks for the source and destination and can
  add metadata to itself if it's missing."
url: "shell-script/function-info/mvg"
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
  - shell-scripting
  - file-management
  - automation
  - linux
keywords:
  - shell script
  - move files
  - directory management
  - bash function
  - script metadata
  - automation tools
  - linux commands

weight: 10107

toc: true
katex: true
---

{{% alert context="primary" %}}
Claude has contributed to this document. Therefore, it's advisable to treat the
information here with caution and verify it if necessary. {{% /alert %}}

When you move a project folder, you usually want to follow it. The `mvg`
function moves a file or folder to an existing directory and then changes into
the moved folder, or into that directory when you move a single file.

Use it to reorganize files and folders without typing the path twice. When a
step fails, your shell stays open.

## Script Metadata

- **Filename**: `mvg.sh`
- **Author**: GJS (homelab-alpha)
- **Date**: December 1, 2026
- **Version**: 1.1
- **Description**: This script moves a file or directory to a specified
  destination and then enters the destination directory.
- **RAW Script**: [mvg.sh]

## Function: `mvg`

The function `mvg` is the core of the script. Here's a step-by-step breakdown of
what it does:

### Argument Check

```bash
if [ $# -ne 2 ]; then
  echo "Usage: mvg source destination"
  return 1
fi
```

The script first checks if the number of arguments provided is exactly two (the
source and the destination). If not, it prints a usage message and exits the
function with a status of `1`.

### Variable Assignment

```bash
local source="$1"
local destination="$2"
```

The script assigns the first argument to `source` and the second argument to
`destination`.

### Source Existence Check

```bash
if [ ! -e "$source" ]; then
  echo "Source does not exist: $source"
  return 1
fi
```

It checks if the source exists using the `-e` flag. If the source doesn't exist,
it prints an error message and exits the function with a status of `1`.

### Destination Validity Check

```bash
if [ ! -d "$destination" ]; then
  echo "Destination is not a directory: $destination"
  return 1
fi
```

It checks if the destination exists and is a directory using the `-d` flag. If
the destination is not a directory, it prints an error message and exits the
function with a status of `1`.

### Move and Enter Directory

```bash
# Move the source
local name
name=$(basename "$source")
mv "$source" "$destination" || return 1

# Enter the moved directory, or the destination directory for a file
if [ -d "$destination/$name" ]; then
  cd "$destination/$name" || return 1
else
  cd "$destination" || return 1
fi
```

If both checks pass, the function moves the source with `mv`. It then enters the
moved folder, or the destination directory for a single file. When a step fails,
it returns `1`.

## Conclusion

The function combines moving and changing directory in one command.

[mvg.sh]:
  https://raw.githubusercontent.com/homelab-alpha/shell-script/main/functions/mvg.sh
