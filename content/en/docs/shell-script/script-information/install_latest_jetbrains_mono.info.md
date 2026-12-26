---
title:
  "Install the JetBrains Mono Font on Linux (install_latest_jetbrains_mono.sh)"
linkTitle: "install_latest_jetbrains_mono.info"
description:
  "A script that installs the latest JetBrains Mono font from GitHub for the
  whole system and cleans up, with error handling."
url: "shell-script/script-info/install-latest-jetbrains-mono"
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
  - JetBrains Mono
  - Font Installation
  - Shell Script
  - Automation
  - GitHub API
  - Linux Fonts
keywords:
  - JetBrains Mono
  - install script
  - download font
  - GitHub releases
  - system fonts
  - shell script
  - Linux automation
  - font management

weight: 10212

toc: true
---

{{% alert context="primary" %}}
Claude has contributed to this document. Therefore, it's advisable to treat the
information here with caution and verify it if necessary. {{% /alert %}}

JetBrains Mono is a monospaced font made for reading code. This script downloads
the latest release from GitHub, verifies its checksum, installs it for all users
in `/usr/share/fonts/jetbrains-mono`, and refreshes the font cache.

Use it to install the font or to update it to a newer release. It replaces the
contents of that folder, needs `sudo`, and requires `curl`, `wget`, `unzip`, and
`fc-cache`.

## Script Metadata

- **Filename**: `install_latest_jetbrains_mono.sh`
- **Author**: GJS (homelab-alpha)
- **Date**: December 26, 2026
- **Version**: 1.2.0
- **Description**: The script fetches the latest version of JetBrains Mono from
  the official GitHub repository, downloads it, verifies its SHA-256 checksum,
  installs it to the system-wide fonts directory, and cleans up the downloaded
  files.
- **Usage**: `sudo ./install_latest_jetbrains_mono.sh`
- **RAW Script**: [install_latest_jetbrains_mono.sh]

## Logging

The script prints every message to the terminal and appends it to the log file
`$HOME/.bash-script/install_latest_jetbrains_mono.log`. The `log` function
records informational messages and the `log_error` function records errors, both
with a timestamp. The script does not create the log directory itself.

```bash
LOG_DIR="$HOME/.bash-script"
LOG_FILE="$LOG_DIR/install_latest_jetbrains_mono.log"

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

The script starts by fetching the latest version of JetBrains Mono using the
GitHub API. It uses `curl` to send a request to the GitHub API endpoint for
JetBrains Mono releases and `grep` to extract the tag name of the latest
release. The tag name, which includes the version number, is then cleaned up
using `sed` to isolate just the version number.

```bash
RELEASE_JSON=$(curl -fsSL https://api.github.com/repos/JetBrains/JetBrainsMono/releases/latest)
LATEST_VERSION=$(grep '"tag_name":' <<<"$RELEASE_JSON" | sed -E 's/.*"v([^"]+)".*/\1/')
```

## Error Handling for Version Fetching

The script checks if the version fetching was successful by verifying if the
`LATEST_VERSION` variable is not empty. If it is empty, an error message is
displayed, and the script exits with a status of 1.

```bash
if [ -z "$LATEST_VERSION" ]; then
  log_error "Failed to fetch the latest version of JetBrains Mono. Exiting."
  exit 1
fi
```

## Constructing the Download URL

Using the fetched version number, the script constructs the URL to download the
latest JetBrains Mono zip file.

```bash
DOWNLOAD_URL="https://github.com/JetBrains/JetBrainsMono/releases/download/v${LATEST_VERSION}/JetBrainsMono-${LATEST_VERSION}.zip"
```

## Defining the Download Directory

The script defines a directory where the downloaded file will be saved. In this
case, it uses the `Downloads` directory in the user's home directory.

```bash
DOWNLOAD_DIR="$HOME/Downloads"
```

## Checking and Creating the Download Directory

The script checks if the download directory exists, and if not, it creates it.

```bash
log "Ensuring download directory exists: $DOWNLOAD_DIR"
mkdir -p "$DOWNLOAD_DIR"
```

## Downloading the Latest Version

The script uses `wget` to download the JetBrains Mono zip file to the specified
download directory.

```bash
if ! wget -v "$DOWNLOAD_URL" -O "$DOWNLOAD_DIR/JetBrainsMono-${LATEST_VERSION}.zip"; then
  log_error "Failed to download JetBrains Mono version ${LATEST_VERSION}. Exiting."
  exit 1
fi
```

## Error Handling for Downloading

It checks if `wget` successfully downloaded the file by verifying its existence.
If the download fails, an error message is displayed, and the script exits with
a status of 1.

```bash
log "Successfully downloaded JetBrains Mono to $DOWNLOAD_DIR."
```

## Verifying the Checksum

GitHub publishes the SHA-256 digest of every release file in the response of the
API. The script reads the digest of the file that it downloads. Version 2.304 is
older than these digests, so the checksum of that version is fixed in the
script.

```bash
# GitHub publishes the SHA-256 digest of every release file in the same response
CHECKSUM=$(awk -F'"' -v asset="JetBrainsMono-${LATEST_VERSION}.zip" '
  $2 == "name" { name = $4 }
  $2 == "digest" && name == asset { sub(/^sha256:/, "", $4); print $4; exit }
' <<<"$RELEASE_JSON")

# Version 2.304 is older than these digests (June 2025) and JetBrains publishes no
# checksum for it, so the checksum of that version is fixed here.
if [[ -z "$CHECKSUM" && "$LATEST_VERSION" == "2.304" ]]; then
  CHECKSUM="6f6376c6ed2960ea8a963cd7387ec9d76e3f629125bc33d1fdcd7eb7012f7bbf"
fi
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
if ! verify_checksum "$DOWNLOAD_DIR/JetBrainsMono-${LATEST_VERSION}.zip" "$CHECKSUM"; then
  log_error "JetBrains Mono was not installed. Exiting."
  exit 1
fi
```

The checksum protects against a damaged or changed download. It comes from the
same source as the release, so it does not protect against a release that was
changed at the source.

## Extracting the Downloaded File

The script extracts the contents of the downloaded zip file to the download
directory using `unzip`.

```bash
unzip "$DOWNLOAD_DIR/JetBrainsMono-${LATEST_VERSION}.zip" -d "$DOWNLOAD_DIR/JetBrainsMono-${LATEST_VERSION}"
```

## Preparing the Installation Directory

The script creates the target directory `/usr/share/fonts/jetbrains-mono` if it
does not already exist.

```bash
JETBRAINS_MONO_DIR="/usr/share/fonts/jetbrains-mono"
sudo mkdir -p "$JETBRAINS_MONO_DIR"
```

## Removing Previous Installations

To avoid conflicts, the script removes any previous installations of JetBrains
Mono fonts in the target directory.

```bash
sudo rm -rf "$JETBRAINS_MONO_DIR"/*
```

## Moving Files to the Installation Directory

The script moves the font files to the system-wide fonts directory.

```bash
sudo mv "$DOWNLOAD_DIR/JetBrainsMono-${LATEST_VERSION}/fonts/"* "$JETBRAINS_MONO_DIR"
```

## Verifying the Installation

It checks if the font files were successfully moved to the target directory. If
the files are not found, an error message is displayed, and the script exits
with a status of 1.

```bash
if [ ! -f "$JETBRAINS_MONO_DIR/ttf/JetBrainsMono-Regular.ttf" ]; then
  log_error "Failed to move JetBrains Mono fonts to $JETBRAINS_MONO_DIR. Exiting."
  exit 1
fi
```

## Updating the Font Cache

The script updates the font cache to make the new fonts available system-wide.

```bash
sudo fc-cache -f -v
```

## Cleaning Up

The script removes the downloaded zip file and the extracted directory to clean
up unnecessary files.

```bash
rm "$DOWNLOAD_DIR/JetBrainsMono-${LATEST_VERSION}.zip"
rm -r "$DOWNLOAD_DIR/JetBrainsMono-${LATEST_VERSION}"
```

## Verifying the Installation by Listing Installed Fonts

Finally, the script checks if the JetBrains Mono font was successfully installed
by listing installed fonts and checking for its presence. If the font is not
found, an error message is displayed; otherwise, a success message is shown.

```bash
if ! fc-list | grep -q "JetBrains Mono"; then
  log_error "JetBrains Mono font not found. Installation may have failed."
  exit 1
fi
log "JetBrains Mono font installed successfully."
```

## Conclusion

This script automates the process of downloading and installing the latest
version of JetBrains Mono, ensuring that users always have the most up-to-date
version with minimal manual intervention. It includes comprehensive error
handling and provides clear instructions for users to finalize their setup if
necessary.

[install_latest_jetbrains_mono.sh]:
  https://raw.githubusercontent.com/homelab-alpha/shell-script/main/scripts/install_latest_jetbrains_mono.sh
