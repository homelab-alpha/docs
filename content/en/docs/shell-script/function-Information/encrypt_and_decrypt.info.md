---
title: "Encrypt and Decrypt Files with OpenSSL (encrypt_and_decrypt.sh)"
linkTitle: "encrypt_and_decrypt.info"
description:
  "Shell functions that encrypt and decrypt single files with a password, using
  OpenSSL and AES-256."
url: "shell-script/function-info/encrypt-and-decrypt"
lastmod: "2026-12-24T07:34:21+00:00"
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
  - encryption
  - decryption
  - AES-256
  - OpenSSL
  - shell script
  - data security
keywords:
  - encrypt files
  - decrypt files
  - shell script encryption
  - AES-256 encryption
  - OpenSSL encryption
  - data protection
  - command-line encryption

weight: 10103

toc: true
---

{{% alert context="primary" %}}
Claude has contributed to this document. Therefore, it's advisable to treat the
information here with caution and verify it if necessary. {{% /alert %}}

Sometimes a file has to pass through storage that you do not fully trust. The
functions `file-encrypt` and `file-decrypt` protect a file with a password using
OpenSSL and AES-256, and do not overwrite an existing output file.

Use them for single files; pack a folder into an archive first. The AES-CTR mode
used here does not detect changes to the encrypted file, so check the integrity
in another way when that matters.

## Script Metadata

- **Filename**: `encrypt_and_decrypt.sh`
- **Author**: GJS (homelab-alpha)
- **Date**: December 24, 2026
- **Version**: 1.1
- **Description**: This script provides functions for encrypting and decrypting
  a file using AES-256 encryption with OpenSSL. Put a directory in an archive
  first.
- **RAW Script**: [encrypt_and_decrypt.sh]

## Script Overview

The script defines two main functions:

1. `file-encrypt`: Encrypts a given file.
2. `file-decrypt`: Decrypts a previously encrypted file.

## Function: file-encrypt

The `file-encrypt` function encrypts a file using the AES-256 encryption
algorithm with OpenSSL.

### Usage

```bash
file-encrypt <input_file>
```

- `<input_file>`: The file to be encrypted.

### Code Breakdown

```bash
function file-encrypt() {
    if [ -z "$1" ]; then
        echo "Usage: file-encrypt <input_file>"
        return 1
    fi

    local input="$1"
    local output="${input}.aes256"

    if [ -e "$output" ]; then
        echo "Error: Output file already exists. Please choose a different name."
        return 1
    fi

    openssl enc -aes-256-ctr -pbkdf2 -salt -in "$input" -out "$output"
    if openssl_exit_code=$? && [ $openssl_exit_code -eq 0 ]; then
        echo ""
        echo "${input} has been successfully encrypted as ${output}."
        chmod 644 "$output"
    else
        echo "Encryption failed."
    fi
}
```

1. **Parameter Check**: The function first checks if the user provided an input
   file. If not, it prints the usage message and exits with a status of 1.
2. **Variables**:
   - `input`: Stores the input filename.
   - `output`: Stores the name of the output encrypted file, which is the input
     name appended with `.aes256`.
3. **Output File Check**: Checks if a file with the output name already exists.
   If it does, it prints an error message and exits.
4. **Encryption**: Uses the OpenSSL command to encrypt the input file with
   AES-256 in CTR mode, using PBKDF2 for key derivation and adding a salt.
5. **Success Message**: If the encryption is successful, it prints a success
   message and sets the permissions of the output file to `644`. If the
   encryption fails, it prints an error message.

## Function: file-decrypt

### Purpose

The `file-decrypt` function decrypts a file that was encrypted using the AES-256
encryption algorithm with OpenSSL.

### Usage

```bash
file-decrypt <input_file>
```

- `<input_file>`: The file to be decrypted.

### Code Breakdown

```bash
function file-decrypt() {
    if [ -z "$1" ]; then
        echo "Usage: file-decrypt <input_file>"
        return 1
    fi

    local input="$1"
    local output="${input%.aes256}"

    if [ -e "$output" ]; then
        echo "Error: Output file already exists. Please choose a different name."
        return 1
    fi

    # The umask keeps the file private while OpenSSL writes it
    (umask 077 && openssl enc -aes-256-ctr -pbkdf2 -d -salt -in "$input" -out "$output")
    if openssl_exit_code=$? && [ $openssl_exit_code -eq 0 ]; then
        echo ""
        echo "${input} has been successfully decrypted as ${output}."
        chmod 600 "$output"
    else
        echo "Decryption failed."
    fi
}
```

1. **Parameter Check**: Similar to `file-encrypt`, it checks if an input file is
   provided. If not, it prints the usage message and exits with a status of 1.
2. **Variables**:
   - `input`: Stores the input filename.
   - `output`: Stores the name of the output decrypted file by removing the
     `.aes256` extension from the input name.
3. **Output File Check**: Checks if a file with the output name already exists.
   If it does, it prints an error message and exits.
4. **Decryption**: Uses the OpenSSL command to decrypt the input file with
   AES-256 in CTR mode, using PBKDF2 for key derivation and adding a salt. The
   `umask` keeps the output file private while OpenSSL writes it.
5. **Success Message**: If the decryption is successful, it prints a success
   message and sets the permissions of the output file to `600`, so only the
   owner can read it. If the decryption fails, it prints an error message.

## Conclusion

By following these steps, the script ensures secure encryption and decryption of
files, making it useful for protecting sensitive data.

[encrypt_and_decrypt.sh]:
  https://raw.githubusercontent.com/homelab-alpha/shell-script/main/functions/encrypt_and_decrypt.sh
