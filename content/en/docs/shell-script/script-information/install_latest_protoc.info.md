---
title: "Install the Latest Protoc Compiler on Linux (install_latest_protoc.sh)"
linkTitle: "install_latest_protoc.info"
description:
  "A shell script that fetches, installs, and cleans up the latest Protoc
  (Protocol Buffers) release from its official GitHub repository."
url: "shell-script/script-info/install-latest-protoc"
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
  - Shell Script Information
tags:
  - Shell Script
  - GitHub
  - Automation
  - Installation
  - Protocol Buffers
keywords:
  - Protoc installation
  - Shell script
  - GitHub API
  - Automated deployment
  - Error handling

weight: 10213

toc: true
---

{{% alert context="primary" %}}
Claude has contributed to this document. Therefore, it's advisable to treat the
information here with caution and verify it if necessary. {{% /alert %}}

Protoc compiles Protocol Buffers definitions into code for your programming
language. This script looks up the latest release on GitHub, downloads it,
verifies its checksum, and installs it in `/usr/local/protoc`.

Use it on a 64-bit x86 Linux machine when your project needs a newer compiler
than your distribution offers. It removes the previous installation in that
folder and needs `sudo`.

## Script Metadata

- **Filename**: `install_latest_protoc.sh`
- **Author**: GJS (homelab-alpha)
- **Date**: December 26, 2026
- **Version**: 1.1.0
- **Description**: This script fetches the latest version of Protoc (Protocol
  Buffers) from the official GitHub repository, downloads it, verifies its
  SHA-256 checksum, installs it to `/usr/local/protoc`, and cleans up the
  downloaded files.
- **RAW Script**: [install_latest_protoc.sh]

## Logging

The script prints every message to the terminal and appends it to the log file
`$HOME/.bash-script/install_latest_protoc.log`. The `log` function records
informational messages and the `log_error` function records errors, both with a
timestamp. The script does not create the log directory itself.

```bash
LOG_DIR="$HOME/.bash-script"
LOG_FILE="$LOG_DIR/install_latest_protoc.log"

log() {
  local TIMESTAMP
  TIMESTAMP=$(date +"%b %d, %Y %H:%M:%S")
  echo "$TIMESTAMP [INFO] - $1" | tee -a "$LOG_FILE"
}

log_error() {
  local TIMESTAMP
  TIMESTAMP=$(date +"%b %d, %Y %H:%M:%S")
  echo "$TIMESTAMP [ERROR] - $1" | tee -a "$LOG_FILE"
}
```

## Fetching the Latest Version

The script starts by fetching the latest version of Protoc using the GitHub API.
It uses `curl` to send a request to the GitHub API endpoint for Protoc releases
and `grep` to extract the tag name of the latest release. The tag name, which
includes the version number, is then cleaned up using `sed` to isolate just the
version number.

```bash
RELEASE_JSON=$(curl -fsSL https://api.github.com/repos/protocolbuffers/protobuf/releases/latest)
LATEST_VERSION=$(grep '"tag_name":' <<<"$RELEASE_JSON" | sed -E 's/.*"([^"]+)".*/\1/')
```

## Error Handling for Version Fetching

The script checks if the version fetching was successful by verifying if the
`LATEST_VERSION` variable is not empty. If it is empty, an error message is
displayed, and the script exits with a status of 1.

```bash
if [ -z "$LATEST_VERSION" ]; then
  log_error "Unable to fetch the latest version of Protoc. Exiting."
  exit 1
fi
```

## Constructing the Download URL

Using the fetched version number, the script constructs the URL to download the
latest Protoc (Protocol Buffers) binary.

```bash
DOWNLOAD_URL="https://github.com/protocolbuffers/protobuf/releases/download/${LATEST_VERSION}/protoc-${LATEST_VERSION#v}-linux-x86_64.zip"
```

## Defining the Download Directory

The script defines a directory where the downloaded file will be saved. In this
case, it uses the `Downloads` directory in the user's home directory.

```bash
DOWNLOAD_DIR="$HOME/Downloads"
```

## Downloading the Latest Version

The script uses `wget` to download the Protoc .zip file to the specified
download directory. It includes error handling to check if the download was
successful.

```bash
if ! wget "$DOWNLOAD_URL" -O "$DOWNLOAD_DIR/protoc-${LATEST_VERSION}-linux-x86_64.zip"; then
  log_error "Failed to download Protoc version ${LATEST_VERSION}. Exiting."
  exit 1
fi
echo
log "Successfully downloaded Protoc version ${LATEST_VERSION} to $DOWNLOAD_DIR."
```

## Verifying the Checksum

GitHub publishes the SHA-256 digest of every release file in the response of the
API. The script reads the digest of the file that it downloads.

```bash
# GitHub publishes the SHA-256 digest of every release file in the same response
CHECKSUM=$(awk -F'"' -v asset="protoc-${LATEST_VERSION#v}-linux-x86_64.zip" '
  $2 == "name" { name = $4 }
  $2 == "digest" && name == asset { sub(/^sha256:/, "", $4); print $4; exit }
' <<<"$RELEASE_JSON")
```

The `verify_checksum` function compares the checksum with the download. When the
checksum is missing or differs, it removes the download.

```bash
verify_checksum() {
  local FILE="$1"
  local EXPECTED="$2"

  if [[ ! "$EXPECTED" =~ ^[0-9a-f]{64}$ ]]; then
    log_error "No SHA-256 checksum found for $(basename "$FILE")."
    rm -f "$FILE"
    return 1
  fi

  if ! echo "$EXPECTED  $FILE" | sha256sum --check --status; then
    log_error "The SHA-256 checksum of $(basename "$FILE") does not match the published checksum."
    rm -f "$FILE"
    return 1
  fi

  log "SHA-256 checksum verified: $EXPECTED"
}
```

The script then stops before anything is extracted or installed.

```bash
if ! verify_checksum "$DOWNLOAD_DIR/protoc-${LATEST_VERSION}-linux-x86_64.zip" "$CHECKSUM"; then
  log_error "Protoc was not installed. Exiting."
  exit 1
fi
```

The checksum protects against a damaged or changed download. It comes from the
same source as the release, so it does not protect against a release that was
changed at the source.

## Extracting the Downloaded File

The script extracts the contents of the downloaded .zip file to the download
directory using `unzip`.

```bash
unzip -o "$DOWNLOAD_DIR/protoc-${LATEST_VERSION}-linux-x86_64.zip" -d "$DOWNLOAD_DIR/protoc"
```

## Preparing the Installation Directory

The script creates the target directory `/usr/local/protoc` if it does not
already exist. It then removes any previous installations in that directory to
ensure a clean installation.

```bash
sudo mkdir -p /usr/local/protoc
sudo rm -rf /usr/local/protoc/*
```

## Moving Files to the Installation Directory

The script moves the extracted files to the target directory. It includes error
handling to check if the move was successful.

```bash
if ! sudo mv "$DOWNLOAD_DIR/protoc"/* /usr/local/protoc/; then
  log_error "Failed to move Protoc files to /usr/local/protoc. Exiting."
  exit 1
fi
log "Protoc version ${LATEST_VERSION} installed successfully."
```

## Cleaning Up

The script removes the downloaded .zip file and the extracted directory from the
download directory to clean up unnecessary files.

```bash
rm -r "$DOWNLOAD_DIR/protoc-${LATEST_VERSION}-linux-x86_64.zip"
rm -rf "$DOWNLOAD_DIR/protoc"
log "Cleanup complete."
```

## Checking for Protoc Command Availability

Finally, the script checks if the `protoc` command is available in the user's
PATH. If it is not found, it provides instructions for adding Protoc to the
PATH.

```bash
if ! command -v protoc &>/dev/null; then
  log_error "Protoc command not found. You may need to add Protoc to your PATH."
  log_error "To do this, add the following line to your ~/.bashrc or ~/.bash_profile:"
  log_error "export PATH=\$PATH:/usr/local/protoc/bin"
  exit 1
else
  log "Verification: Protoc is installed and available."
  log "Protoc version: $(protoc --version)"
fi
```

## Conclusion

This script automates the process of downloading and installing the latest
version of Protoc (Protocol Buffers), ensuring that users always have the most
up-to-date version with minimal manual intervention. It includes comprehensive
error handling and provides clear instructions for users to finalize their setup
if necessary.

[install_latest_protoc.sh]:
  https://raw.githubusercontent.com/homelab-alpha/shell-script/main/scripts/install_latest_protoc.sh
