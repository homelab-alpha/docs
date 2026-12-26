---
title: "Install the Latest Hugo Extended on Linux (install_latest_hugo.sh)"
linkTitle: "install_latest_hugo.info"
description:
  "A shell script that fetches, installs, and cleans up the latest Hugo release
  from its official GitHub repository."
url: "shell-script/script-info/install-latest-hugo"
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
  - Hugo
  - GitHub
  - Automation
  - Installation
keywords:
  - Hugo installation
  - Shell script
  - GitHub API
  - Automated deployment
  - Error handling

weight: 10211

toc: true
---

{{% alert context="primary" %}}
Claude has contributed to this document. Therefore, it's advisable to treat the
information here with caution and verify it if necessary. {{% /alert %}}

Many Hugo themes need a recent extended release, which distribution packages
often do not offer. This script looks up the latest release on GitHub, downloads
the extended edition, verifies its checksum, and installs it in
`/usr/local/hugo-extended`.

Use it on a 64-bit x86 Linux machine to install or update Hugo. It removes the
previous installation in that folder and needs `sudo`. If your site pins a Hugo
version, install that version instead.

## Script Metadata

- **Filename**: `install_latest_hugo.sh`
- **Author**: GJS (homelab-alpha)
- **Date**: December 26, 2026
- **Version**: 1.2.0
- **Description**: This script fetches the latest version of Hugo from the
  official GitHub repository, downloads it, verifies its SHA-256 checksum,
  installs it to `/usr/local/hugo-extended`, and cleans up the downloaded files.
- **RAW Script**: [install_latest_hugo.sh]

## Logging

The script prints every message to the terminal and appends it to the log file
`$HOME/.bash-script/install_latest_hugo.log`. The `log` function records
informational messages and the `log_error` function records errors, both with a
timestamp. The script does not create the log directory itself.

```bash
LOG_DIR="$HOME/.bash-script"
LOG_FILE="$LOG_DIR/install_latest_hugo.log"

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

## Checking the Current Version

Before it fetches the latest version, the script checks whether Hugo is already
available and logs the installed version.

```bash
if command -v hugo &>/dev/null; then
  log "Hugo version: $(hugo version)"
else
  log "Hugo is not currently installed."
fi
```

## Fetching the Latest Version

The script fetches the latest version of Hugo using the GitHub API. It sends a
`curl` request to the GitHub API endpoint for Hugo releases and uses `grep` and
`sed` to extract and clean the version number.

```bash
LATEST_VERSION=$(curl -s https://api.github.com/repos/gohugoio/hugo/releases/latest | grep '"tag_name":' | sed -E 's/.*"v([^"]+)".*/\1/')
```

## Error Handling for Version Fetching

If the script fails to fetch the latest version of Hugo, it checks if the
`LATEST_VERSION` variable is empty. If so, it logs an error and exits with a
status of 1.

```bash
if [ -z "$LATEST_VERSION" ]; then
  log_error "Failed to fetch the latest version of Hugo. Exiting."
  exit 1
fi
```

## Constructing the Download URL

The script constructs the download URL for the Hugo binary using the fetched
version number.

```bash
DOWNLOAD_URL="https://github.com/gohugoio/hugo/releases/download/v${LATEST_VERSION}/hugo_extended_${LATEST_VERSION}_linux-amd64.tar.gz"
```

## Defining the Download Directory

The script saves the downloaded file in the `Downloads` directory located in the
user's home directory.

```bash
DOWNLOAD_DIR="$HOME/Downloads"
```

## Downloading the Latest Version

The script uses `wget` to download the tar.gz file for the latest Hugo version.

```bash
wget "$DOWNLOAD_URL" -O "$DOWNLOAD_DIR/hugo_extended_${LATEST_VERSION}_linux-amd64.tar.gz"
```

## Error Handling for Downloading

If the download fails, the script logs an error and exits.

```bash
if ! wget "$DOWNLOAD_URL" -O "$DOWNLOAD_DIR/hugo_extended_${LATEST_VERSION}_linux-amd64.tar.gz"; then
  log_error "Failed to download Hugo version ${LATEST_VERSION}. Exiting."
  exit 1
fi
```

## Verifying the Checksum

Every Hugo release has a file with the SHA-256 checksums of its downloads. The
script reads the checksum of the file that it downloads.

```bash
# Every Hugo release has a file with the SHA-256 checksums of its downloads
CHECKSUM=$(curl -fsSL "https://github.com/gohugoio/hugo/releases/download/v${LATEST_VERSION}/hugo_${LATEST_VERSION}_checksums.txt" |
  awk -v file="hugo_extended_${LATEST_VERSION}_linux-amd64.tar.gz" '$2 == file { print $1 }')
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
if ! verify_checksum "$DOWNLOAD_DIR/hugo_extended_${LATEST_VERSION}_linux-amd64.tar.gz" "$CHECKSUM"; then
  log_error "Hugo was not installed. Exiting."
  exit 1
fi
```

The checksum protects against a damaged or changed download. It comes from the
same source as the release, so it does not protect against a release that was
changed at the source.

## Extracting the Downloaded File

The script extracts the downloaded tar.gz file into the download directory.

```bash
tar -xzf "$DOWNLOAD_DIR/hugo_extended_${LATEST_VERSION}_linux-amd64.tar.gz" -C "$DOWNLOAD_DIR"
```

## Preparing the Installation Directory

The script ensures the target directory `/usr/local/hugo-extended` exists and
cleans up any existing Hugo installation.

```bash
sudo mkdir -p /usr/local/hugo-extended
sudo rm -rf /usr/local/hugo-extended/*
```

## Moving Files to the Installation Directory

The Hugo binary and related files are moved to the target installation
directory.

```bash
sudo mv "$DOWNLOAD_DIR/hugo" /usr/local/hugo-extended/
sudo mv "$DOWNLOAD_DIR/LICENSE" /usr/local/hugo-extended/
sudo mv "$DOWNLOAD_DIR/README.md" /usr/local/hugo-extended/
```

## Verifying the Installation

If the Hugo binary is not found in the target directory, an error is logged, and
the script exits with a failure status.

```bash
if [ ! -f "/usr/local/hugo-extended/hugo" ]; then
  log_error "Failed to move Hugo binary to /usr/local/hugo-extended. Exiting."
  exit 1
fi
```

## Cleaning Up

The script cleans up the downloaded tar.gz file from the `Downloads` directory.

```bash
rm "$DOWNLOAD_DIR/hugo_extended_${LATEST_VERSION}_linux-amd64.tar.gz"
log "Cleanup complete."
```

## Checking for Hugo Command Availability

Finally, the script verifies whether the `hugo` command is available in the
user's `PATH`. If it is not, the script suggests adding it to the `PATH` and
provides instructions for doing so.

```bash
if ! command -v hugo &>/dev/null; then
  log_error "Hugo command not found. You may need to add Hugo to your PATH."
  log_error "To do this, add the following line to your ~/.bashrc or ~/.bash_profile:"
  log_error "export PATH=\$PATH:/usr/local/hugo-extended"
  exit 1
else
  log "Verification: Hugo is installed and available."
  log "Hugo version: $(hugo version)"
fi
```

## Conclusion

This script automates the process of downloading and installing the latest
version of Hugo, ensuring that users always have the most up-to-date version. It
includes comprehensive error handling and provides clear instructions to
complete the installation if needed.

[install_latest_hugo.sh]:
  https://raw.githubusercontent.com/homelab-alpha/shell-script/main/scripts/install_latest_hugo.sh
