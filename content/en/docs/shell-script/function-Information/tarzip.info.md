---
title: "Create a Password-Protected Zip Archive (tarzip.sh)"
linkTitle: "tarzip.info"
description:
  "The tarzip.sh shell function combines tar and zip to create a
  password-protected .zip archive of a directory, and verifies it."
url: "shell-script/function-info/tarzip"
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
  - Bash
  - Archiving
  - Compression
  - Backup
  - Shell Scripting
  - tar
  - zip
keywords:
  - tarzip.sh
  - Bash script
  - file compression
  - directory archiving
  - backup script
  - shell function
  - Homelab-Alpha
  - tar command
  - zip command
  - automated backup

weight: 10109

toc: true
---

{{% alert context="primary" %}}
Claude has contributed to this document. Therefore, it's advisable to treat the
information here with caution and verify it if necessary. {{% /alert %}}

Some recipients expect a zip file rather than a tar.gz archive. The `tarzip`
function packs a folder with `tar` and puts that file in a zip archive with a
password, encrypted with AES-256, and then tests it.

Use it to share a folder with someone who can open zip files with AES
encryption, for example with 7-Zip. The `unzip` command cannot. The name of the
file inside the archive stays readable, and the protection is only as strong as
the password. The function needs 7-Zip: `7z`, `7zz`, or `7za`.

## Script Metadata

- **Filename**: `tarzip.sh`
- **Author**: GJS (homelab-alpha)
- **Date**: December 26, 2026
- **Version**: 1.1
- **Description**: The script provides a function `tarzip` to create a tar
  archive of a specified folder and then compress it with 7-Zip into a .zip file
  that is encrypted with AES-256, with a timestamp in the filename. It also
  includes verification of the compressed file.
- **RAW Script**: [tarzip.sh]

The script is written in Bash and defines a single function called `tarzip`.
Let's go through it step by step.

## Function Definition and Input Validation

```bash
function tarzip() {
  local input_folder
  input_folder="$1"

  if [ $# -ne 1 ]; then
    echo "Usage: tarzip <folder>"
    return 1
  fi

  if [ ! -d "$input_folder" ]; then
    echo "Error: '$input_folder' is not a valid directory."
    return 1
  fi

  local cmd
  cmd="$(command -v 7z || command -v 7zz || command -v 7za)"
  if [ -z "$cmd" ]; then
    echo "Error: 7-Zip (7z) is not installed."
    return 1
  fi
```

The function `tarzip` starts by defining a local variable `input_folder` to hold
the first argument passed to the function. It checks if the number of arguments
is exactly one. If not, it prints a usage message and exits with a return code
of 1. It then checks if the argument is a valid directory. If not, it prints an
error message and exits with a return code of 1. It also stops when 7-Zip is not
installed.

## Generating a Timestamp and Filenames

```bash
  local timestamp
  timestamp="$(date +'%b %d, %Y - %H%M%S')"

  local tmp_file
  tmp_file="${input_folder%/} [$timestamp].tar"

  local zip_file
  zip_file="${input_folder%/} [$timestamp].tar.zip"
```

The script generates a timestamp using the `date` command formatted as "Month
Day, Year - HHMMSS". It then constructs the temporary tar filename and the final
zip filename by appending the timestamp to the input folder name.

## Creating the Tar Archive

```bash
  echo "Creating .tar archive for $input_folder..."
  tar --create --file="$tmp_file" --verbose "$input_folder" || return 1
```

It prints a message indicating that it's creating a tar archive for the input
folder. The `tar` command is used to create a tar archive (`--create`) with the
specified filename (`--file="$tmp_file"`) and verbose output (`--verbose`).

## Checking the Tar File Size

```bash
  local size
  size=$(stat -c "%s" "$tmp_file" 2>/dev/null)
  [ -z "$size" ] && size=$(stat -f "%z" "$tmp_file" 2>/dev/null)

  echo ""
  echo "Size of $tmp_file: $size bytes"
```

It retrieves the size of the tar file using the `stat` command. This is done to
ensure that the file was created successfully. It tries two different `stat`
formats (`-c` and `-f`) for compatibility with different systems.

## Compressing and Encrypting the Tar Archive

```bash
  # -p without a value lets 7-Zip ask for the password, so it is not in the
  # process list or in the shell history
  echo ""
  echo "Compressing and encrypting .tar using $cmd..."
  if ! "$cmd" a -tzip -mem=AES256 -mx=9 -p -- "$zip_file" "$tmp_file"; then
    command rm -f "$tmp_file" "$zip_file"
    return 1
  fi
  command rm -f "$tmp_file"
```

1. 7-Zip puts the tar file (`$tmp_file`) in a zip file (`$zip_file`). The
   options used are:
   - `-tzip` to create a zip archive.
   - `-mem=AES256` to encrypt with AES-256 instead of the weak classic zip
     encryption.
   - `-mx=9` for maximum compression.
   - `-p` without a value, so 7-Zip asks for the password.

2. The tar file is not encrypted, so the function removes it, also when 7-Zip
   fails. `command rm` skips an alias of `rm` that moves files to the trash.

## Refusing an Empty Password

```bash
  # An archive that opens with an empty password is not protected
  if printf '\n' | "$cmd" t -- "$zip_file" >/dev/null 2>&1; then
    echo "Error: the password is empty, so the archive is not protected."
    command rm -f "$zip_file"
    return 1
  fi
```

7-Zip accepts an empty password. The function tries to open the archive with an
empty password, and removes the archive when that works.

## Verifying the Zip Archive

```bash
  # 7-Zip asks for the password only once above, so this also finds a typo
  echo ""
  echo "Verifying $zip_file using $cmd. Enter the same password again..."
  if ! "$cmd" t -- "$zip_file"; then
    echo "Error: the verification failed. Remove $zip_file and try again."
    return 1
  fi
```

7-Zip asks for the password again and tests the integrity of the zip file. A
wrong password fails the test, so a typo in the first password also shows up
here. The original folder is never changed.

## Finalizing

```bash
  echo ""
  echo "$zip_file has been successfully created and verified."
  chmod 644 "$zip_file"
}
```

It prints a success message indicating that the zip file has been created and
verified. It sets the permissions of the zip file to `644` using `chmod`, making
it readable by everyone but writable only by the owner.

## Conclusion

The `tarzip.sh` script is a useful tool for creating compressed archives of
directories. It includes robust input validation, generates filenames with
timestamps, encrypts the archive with AES-256, and ensures its integrity through
verification. The detailed messages and verbose output help in understanding
each step of the process.

[tarzip.sh]:
  https://raw.githubusercontent.com/homelab-alpha/shell-script/main/functions/tarzip.sh
