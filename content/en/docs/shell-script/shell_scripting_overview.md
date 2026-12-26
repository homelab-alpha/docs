---
title: "Shell Scripting Overview"
description:
  "Discover the Fundamentals of Shell Scripting with This Comprehensive Overview"
url: "shell-script/overview"
lastmod: "2026-12-26T09:21:00+00:00"
aliases: ""
icon: "overview"

params:
  author:
    name: "Homelab-Alpha"
    email: ""

categories:
  - Shell Script
series:
  - Shell Script
tags:
  - shell scripting
  - shell script
  - automation
  - system configuration
  - Unix-like systems
keywords:
  - shell scripting
  - shell script overview
  - shell script basics
  - shell script usage
  - shell script examples
  - shell script repository
  - shell script contributions
  - log files
  - shellcheck
  - bash scripting guide
  - copyright
  - license

weight: 10901

toc: true
---

{{% alert context="warning" %}}
**Caution** - This documentation is in progress {{% /alert %}}

## Introduction

Shell script are plain text files containing commands that are interpreted and
executed by the shell. They are commonly used for automating tasks, managing
system configurations, and performing various operations in Unix-like operating
systems.

## Usage

Each shell script in this repository is self-contained and can be run directly
from the command-line. Before executing a script, ensure that you have the
necessary permissions and dependencies installed on your system.

To run a shell script, navigate to its location in the terminal and execute the
following command:

```bash
./script_name.sh
```

Replace `script_name.sh` with the name of the script you want to run.

## Shell Scripts

Here's a brief overview of the scripts available in Homelab-Alpha Shell Script
repository. Feel free to explore each script documentation for more details.

### audio_converter.sh

**Description:** This script converts audio files in various formats (m4a, mp3,
wma) to MP3 format with a bitrate of 128k, 44.1kHz sampling rate, and 2-channel
audio.\
**Detailed Explanation:** [audio_converter.info]\
**RAW Script:** [audio_converter.sh]

### check_pi_throttling.sh

**Description:** This script checks the throttling status of a Raspberry Pi by
querying the vcgencmd tool.\
**Detailed Explanation:** [check_pi_throttling.info]\
**RAW Script:** [check_pi_throttling.sh]

### check_system_info.sh

**Description:** This script checks system information. It provides details
about system uptime, hardware information, system temperature, systemctl status,
RAM/SWAP usage, disk usage, disk usage inodes, and last reboot/shutdown events.\
**Detailed Explanation:** [check_system_info.info]\
**RAW Script:** [check_system_info.sh]

### clearcache.sh

**Description:** This script writes the file system buffers to disk (sync) and
then drops the clean page cache.\
**Detailed Explanation:** [clearcache.info]\
**RAW Script:** [clearcache.sh]

### cronjob_template.sh

**Description:** This script is a cronjob template and sends a ping to a
monitoring server for system health check. \
**Detailed Explanation:** [cronjob_template.info]\
**RAW Script:** [cronjob_template.sh]

### github_pr_inspector.sh

**Description:** This script provides an interactive interface for generating
.patch and .diff links for GitHub pull requests. It allows users to inspect PR
changes directly in their terminal by accessing these links. The script supports
interactive menu options, hardcoded repositories, and custom input, ensuring a
flexible user experience \
**Detailed Explanation:** [github_pr_inspector.info]\
**RAW Script:** [github_pr_inspector.sh]

### gnome_keybindings_backup_restore.sh

**Description:** This script makes a backup of the GNOME keybindings, or
restores one. A backup is a folder in `$HOME/Backup/Gnome/` named after the date
and time.\
**Detailed Explanation:** [gnome_keybindings_backup_restore.info]\
**RAW Script:** [gnome_keybindings_backup_restore.sh]

### gpg_keygen_script.sh

**Description:** This script generates a GPG key pair for secure communication.
It checks for required software, generates the key pair, and logs the actions.
The script also provides options for verbose output and specifying the GPG
directory.\
**Detailed Explanation:** [gpg_keygen_script.info]\
**RAW Script:** [gpg_keygen_script.sh]

### install_latest_dart_sass.sh

**Description:** This script fetches the latest version of Dart Sass from the
official GitHub repository, downloads it, verifies its SHA-256 checksum,
installs it to /usr/local/dart-sass, and cleans up the downloaded files.\
**Detailed Explanation:** [install_latest_dart_sass.info]\
**RAW Script:** [install_latest_dart_sass.sh]

### install_latest_go.sh

**Description:** This script fetches the latest version of Go from the official
Go download page, downloads it, verifies its SHA-256 checksum, installs it to
/usr/local/go, and cleans up the downloaded files.\
**Detailed Explanation:** [install_latest_go.info]\
**RAW Script:** [install_latest_go.sh]

### install_latest_hugo.sh

**Description:** This script fetches the latest version of Hugo from the
official GitHub repository, downloads it, verifies its SHA-256 checksum,
installs it to /usr/local/hugo-extended, and cleans up the downloaded files.\
**Detailed Explanation:** [install_latest_hugo.info]\
**RAW Script:** [install_latest_hugo.sh]

### install_latest_jetbrains_mono.sh

**Description:** The script fetches the latest version of JetBrains Mono from
the official GitHub repository, downloads it, verifies its SHA-256 checksum,
installs it to the system-wide fonts directory, and cleans up the downloaded
files.\
**Detailed Explanation:** [install_latest_jetbrains_mono.info]\
**RAW Script:** [install_latest_jetbrains_mono.sh]

### install_latest_protoc.sh

**Description:** This script fetches the latest version of protoc (Protocol
Buffers) from the official GitHub repository, downloads it, verifies its SHA-256
checksum, installs it to /usr/local/protoc, and cleans up the downloaded files.\
**Detailed Explanation:** [install_latest_protoc.info]\
**RAW Script:** [install_latest_protoc.sh]

### maintain_git_repo.sh

**Description:** This script replaces the history of the `main` branch with a
single new commit and force-pushes it to `origin`, after you confirm. The old
history is removed from the branch. This can be useful after importing from
another version control system.\
**Detailed Explanation:** [maintain_git_repo.info]\
**RAW Script:** [maintain_git_repo.sh]

### new_docker_compose_file.sh

**Description:** This script creates a new Docker-Compose file and configuration
files based on user input.\
**Detailed Explanation:** [new_docker_compose_file.info]\
**RAW Script:** [new_docker_compose_file.sh]

### new_docker_project.sh

**Description:** This script creates a new Docker container directory structure
and configuration files based on user input.\
**Detailed Explanation:** [new_docker_project.info]\
**RAW Script:** [new_docker_project.sh]

### ssh_keygen_script.sh

**Description:** This script automates the generation and conversion of SSH key
pairs for secure communication. It supports both ed25519 and RSA key types,
allowing users to specify the desired key type, filename for the key pair, and
SSH directory. The script logs all actions and errors to a designated log file
for traceability.\
**Detailed Explanation:** [ssh_keygen_script.info]\
**RAW Script:** [ssh_keygen_script.sh]

### super_linter.sh

**Description:** This script facilitates local linting of code repositories
using the GitHub Super Linter tool. It wraps the Super Linter Docker container,
providing options for linting either a local Git repository or a specific
folder.\
**Detailed Explanation:** [super_linter.info]\
**RAW Script:** [super_linter.sh]

### sync_containers.sh

**Description:** This script synchronizes Docker container images from a
predefined list. It checks the available disk space, verifies the format of the
Docker container labels, and logs all actions and errors to a log file.\
**Detailed Explanation:** [sync_containers.info]\
**RAW Script:** [sync_containers.sh]

### uptime_kuma_pr_test_v2.sh

**Description:** Enables developers to verify pull requests for Uptime-Kuma by
running a Docker container with the specified Uptime-Kuma image on designated
ports for the app and API.\
**Detailed Explanation:** [uptime_kuma_pr_test_v2.info]\
**RAW Script:** [uptime_kuma_pr_test_v2.sh]

### user_accounts_info.sh

**Description:** This script retrieves information about system user accounts
and organizes them into system and normal user categories.\
**Detailed Explanation:** [user_accounts_info.info]\
**RAW Script:** [user_accounts_info.sh]

## Function Scripts

Here's a brief overview of the function scripts available in Homelab-Alpha Shell
Script repository:

### cpg.sh

**Description:** This script provides a function 'cpg' to copy files or
directories from a source to a destination. It handles both single files and
directories, including recursive copying. \
**Detailed Explanation:** [cpg.info]\
**RAW Script:** [cpg.sh]

### dns_check.sh

**Description:** This script checks network connectivity and DNS server
availability. It does not perform any specific task but can be used to diagnose
network issues. \
**Detailed Explanation:** [dns_check.info]\
**RAW Script:** [dns_check.sh]

### encrypt_and_decrypt.sh

**Description:** This script provides functions to encrypt and decrypt a file
with AES-256 through OpenSSL. Put a directory in an archive first.\
**Detailed Explanation:** [encrypt_and_decrypt.info]\
**RAW Script:** [encrypt_and_decrypt.sh]

### ex.sh

**Description:** This script provides a convenient way to extract various
archive formats including tar, zip, gzip, bzip2, rar, etc. It simplifies the
extraction process by automatically detecting the file format and applying the
appropriate extraction method.\
**Detailed Explanation:** [ex.info]\
**RAW Script:** [ex.sh]

### health_check.sh

**Description:** This script checks the availability of a given URL using both
HTTP and HTTPS protocols.\
**Detailed Explanation:** [health_check.info]\
**RAW Script:** [health_check.sh]

### mkdirg.sh

**Description:** This script creates a directory if it doesn't exist and
navigates into it.\
**Detailed Explanation:** [mkdirg.info]\
**RAW Script:** [mkdirg.sh]

### mvg.sh

**Description:** This script moves a file or directory to a specified directory
and then enters the moved directory, or the destination for a single file.\
**Detailed Explanation:** [mvg.info]\
**RAW Script:** [mvg.sh]

### targzip.sh

**Description:** This script creates a tar archive of a directory or file and
compresses it using gzip.\
**Detailed Explanation:** [targzip.info]\
**RAW Script:** [targzip.sh]

### tarzip.sh

**Description:** This script creates an encrypted .zip archive of a directory,
using tar and 7-Zip (AES-256).\
**Detailed Explanation:** [tarzip.info]\
**RAW Script:** [tarzip.sh]

### up.sh

**Description:** This script defines a function 'up()' to navigate up a
specified number of directory levels in the file system. To use it, source the
file and run `up` with the number of levels to move up.\
**Detailed Explanation:** [up.info]\
**RAW Script:** [up.sh]

## Dotfiles Scripts

Here's a brief overview of scripts that are available in Homelab-Alpha Dotfiles
repository:

### dotfiles_installer.sh

**Description:** The script provides a function to install and uninstall
dotfiles, including creating backups and restoring them if necessary.\
**Detailed Explanation:** [dotfiles_installer.info]\
**RAW Script:** [dotfiles_installer.sh]

## OpenSSL Scripts

Here's a brief overview of scripts that are available in Homelab-Alpha OpenSSL
repository:

### tls_dotfiles_installer.sh

**Description:** This script adds specified content to the ~/.bashrc file,
avoiding duplication. It checks if ~/.bashrc exists and appends the content to
the end if it doesn't already exist..\
**Detailed Explanation:** [tls_dotfiles_installer.info]\
**RAW Script:** [tls_dotfiles_installer.sh]

### tls_directory_setup.sh

**Description:** Sets up the TLS certificate management directories, creates a
database for each authority, and copies the OpenSSL configuration files. The
script is safe to run again.\
**Detailed Explanation:** [tls_directory_setup.info]\
**RAW Script:** [tls_directory_setup.sh]

### tls_directory_migrate.sh

**Description:** This script moves the old directory ~/ssl to ~/tls, leaves a
symbolic link behind, and changes the old path in the OpenSSL configuration
files.\
**Detailed Explanation:** [tls_directory_migrate.info]\
**RAW Script:** [tls_directory_migrate.sh]

### trusted_id.sh

**Description:** This script generates and manages a trusted root certificate,
including key generation, certificate creation, verification, and format
conversion.\
**Detailed Explanation:** [trusted-id.info]\
**RAW Script:** [trusted_id.sh]

### root_ca.sh

**Description:** This script sets up and manages a Root Certificate Authority,
handling key generation, CSR creation, certificate issuance, and verification
processes.\
**Detailed Explanation:** [root_ca.info]\
**RAW Script:** [root_ca.sh]

### ca.sh

**Description:** This script manages an Intermediate Certificate Authority,
handling key generation, CSR creation, certificate issuance, and verification
processes.\
**Detailed Explanation:** [ca.info]\
**RAW Script:** [ca.sh]

### cert_ecdsa_localhost.sh

**Description:** This script automates the generation of an ECDSA certificate
for localhost, handling key generation, CSR creation, certificate issuance, and
verification.\
**Detailed Explanation:** [cert_ecdsa_localhost.info]\
**RAW Script:** [cert_ecdsa_localhost.sh]

### cert_ecdsa_server.sh

**Description:** This script automates the generation of an ECDSA server
certificate, handling key generation, CSR creation, certificate issuance, and
verification.\
**Detailed Explanation:** [cert_ecdsa_server.info]\
**RAW Script:** [cert_ecdsa_server.sh]

### cert_ecdsa_client.sh

**Description:** This script automates the generation of an ECDSA client
certificate, including key creation, CSR generation, certificate issuance, and
verification.\
**Detailed Explanation:** [cert_ecdsa_client.info]\
**RAW Script:** [cert_ecdsa_client.sh]

### cert_rsa_server.sh

**Description:** This script automates the process of creating and managing RSA
certificates for server authentication, including key generation, CSR creation,
certificate issuance, verification, and preparation of certificate chain
bundles.\
**Detailed Explanation:** [cert_rsa_server.info]\
**RAW Script:** [cert_rsa_server.sh]

### cert_rsa_client.sh

**Description:** Automates the process of creating and managing RSA client
certificates, including key generation, CSR creation, certificate issuance,
verification, and preparation of certificate chain bundles.\
**Detailed Explanation:** [cert_rsa_client.info]\
**RAW Script:** [cert_rsa_client.sh]

### cert.sh

**Description:** This script issues every server and client certificate, with an
ECDSA or RSA key, signed by the intermediate certificate authority. The five
`cert_*.sh` scripts start it with fixed options.\
**Detailed Explanation:** [cert.info]\
**RAW Script:** [cert.sh]

### common.sh

**Description:** The shared functions of the OpenSSL scripts: messages, the base
directory, input checks, passphrases, the lock, and the archive. The other
scripts load this file with `source`.\
**Detailed Explanation:** [common.info]\
**RAW Script:** [common.sh]

### tls_certificate_status.sh

**Description:** This script reports the expiry date and the days left of all
certificates. It is read only.\
**Detailed Explanation:** [tls_certificate_status.info]\
**RAW Script:** [tls_certificate_status.sh]

### renew_tls_certificates.sh

**Description:** This script renews server and client certificates before they
expire.\
**Detailed Explanation:** [renew_tls_certificates.info]\
**RAW Script:** [renew_tls_certificates.sh]

### revoke_tls_certificates.sh

**Description:** This script revokes a certificate or an authority and generates
a Certificate Revocation List (CRL).\
**Detailed Explanation:** [revoke_tls_certificates.info]\
**RAW Script:** [revoke_tls_certificates.sh]

### verify_tls_certificates.sh

**Description:** This script verifies TLS certificates by checking them against
their corresponding chain of trust. It includes options for verbose output for
detailed verification processes.\
**Detailed Explanation:** [verify_tls_certificates.info]\
**RAW Script:** [verify_tls_certificates.sh]

## Log Files

The location of log files can vary depending on the specific operating system
and application being used. Log files are often stored in a subdirectory within
the application's installation directory or in a system directory such as
`/var/log` on Linux

## Contribute to Homelab-Alpha - Shell Script

We value your contribution. We want to make it as easy as possible to submit
your contributions to the Homelab-Alpha - shell-script repository. Changes to
the shell-script are handled through pull requests against the `main` branch. To
learn how to contribute, see [contribute].

## Acknowledgements

- [ShellCheck]: A tool for analyzing shell scripts and providing suggestions for
  improvement.
- [Bash Scripting Guide]: A comprehensive guide to bash scripting.

## License

This project is licensed under the **Creative Commons
Attribution-NonCommercial-ShareAlike 4.0 International License** (CC BY-NC-SA
4.0). See the [license] page for the full license text and the [NOTICE] file for
the attribution requirements.

[audio_converter.info]: script-information/audio_converter.info.md
[audio_converter.sh]:
  https://raw.githubusercontent.com/homelab-alpha/shell-script/main/scripts/audio_converter.sh
[check_pi_throttling.info]: script-information/check_pi_throttling.info.md
[check_pi_throttling.sh]:
  https://raw.githubusercontent.com/homelab-alpha/shell-script/main/scripts/check_pi_throttling.sh
[check_system_info.info]: script-information/check_system_info.info.md
[check_system_info.sh]:
  https://raw.githubusercontent.com/homelab-alpha/shell-script/main/scripts/check_system_info.sh
[clearcache.info]: script-information/clearcache.info.md
[clearcache.sh]:
  https://raw.githubusercontent.com/homelab-alpha/shell-script/main/scripts/clearcache.sh
[cronjob_template.info]: script-information/cronjob_template.info.md
[cronjob_template.sh]:
  https://raw.githubusercontent.com/homelab-alpha/shell-script/main/scripts/cronjob_template.sh
[github_pr_inspector.info]: script-information/github_pr_inspector.info.md
[github_pr_inspector.sh]:
  https://raw.githubusercontent.com/homelab-alpha/shell-script/main/scripts/github_pr_inspector.sh
[gnome_keybindings_backup_restore.info]:
  script-information/gnome_keybindings_backup_restore.info.md
[gnome_keybindings_backup_restore.sh]:
  https://raw.githubusercontent.com/homelab-alpha/shell-script/main/scripts/gnome_keybindings_backup_restore.sh
[gpg_keygen_script.info]: script-information/gpg_keygen_script.info.md
[gpg_keygen_script.sh]:
  https://raw.githubusercontent.com/homelab-alpha/shell-script/main/scripts/gpg_keygen_script.sh
[install_latest_dart_sass.info]:
  script-information/install_latest_dart_sass.info.md
[install_latest_dart_sass.sh]:
  https://raw.githubusercontent.com/homelab-alpha/shell-script/main/scripts/install_latest_dart_sass.sh
[install_latest_go.info]: script-information/install_latest_go.info.md
[install_latest_go.sh]:
  https://raw.githubusercontent.com/homelab-alpha/shell-script/main/scripts/install_latest_go.sh
[install_latest_hugo.info]: script-information/install_latest_hugo.info.md
[install_latest_hugo.sh]:
  https://raw.githubusercontent.com/homelab-alpha/shell-script/main/scripts/install_latest_hugo.sh
[install_latest_jetbrains_mono.info]:
  script-information/install_latest_jetbrains_mono.info.md
[install_latest_jetbrains_mono.sh]:
  https://raw.githubusercontent.com/homelab-alpha/shell-script/main/scripts/install_latest_jetbrains_mono.sh
[install_latest_protoc.info]: script-information/install_latest_protoc.info.md
[install_latest_protoc.sh]:
  https://raw.githubusercontent.com/homelab-alpha/shell-script/main/scripts/install_latest_protoc.sh
[maintain_git_repo.info]: script-information/maintain_git_repo.info.md
[maintain_git_repo.sh]:
  https://raw.githubusercontent.com/homelab-alpha/shell-script/main/scripts/maintain_git_repo.sh
[new_docker_compose_file.info]:
  script-information/new_docker_compose_file.info.md
[new_docker_compose_file.sh]:
  https://raw.githubusercontent.com/homelab-alpha/shell-script/main/scripts/new_docker_compose_file.sh
[new_docker_project.info]: script-information/new_docker_project.info.md
[new_docker_project.sh]:
  https://raw.githubusercontent.com/homelab-alpha/shell-script/main/scripts/new_docker_project.sh
[ssh_keygen_script.info]: script-information/ssh_keygen_script.info.md
[ssh_keygen_script.sh]:
  https://raw.githubusercontent.com/homelab-alpha/shell-script/main/scripts/ssh_keygen_script.sh
[super_linter.info]: script-information/super_linter.info.md
[super_linter.sh]:
  https://raw.githubusercontent.com/homelab-alpha/shell-script/main/scripts/super_linter.sh
[sync_containers.info]: script-information/sync_containers.info.md
[sync_containers.sh]:
  https://raw.githubusercontent.com/homelab-alpha/shell-script/main/scripts/sync_containers.sh
[uptime_kuma_pr_test_v2.info]: script-information/uptime_kuma_pr_test_v2.info.md
[uptime_kuma_pr_test_v2.sh]:
  https://raw.githubusercontent.com/homelab-alpha/shell-script/main/scripts/uptime_kuma_pr_test_v2.sh
[user_accounts_info.info]: script-information/user_accounts_info.info.md
[user_accounts_info.sh]:
  https://raw.githubusercontent.com/homelab-alpha/shell-script/main/scripts/user_accounts_info.sh
[cpg.info]: docs/../../shell-script/function-Information/cpg.info.md
[cpg.sh]:
  https://raw.githubusercontent.com/homelab-alpha/shell-script/main/functions/cpg.sh
[dns_check.info]: docs/../../shell-script/function-Information/dns_check.info.md
[dns_check.sh]:
  https://raw.githubusercontent.com/homelab-alpha/shell-script/main/functions/dns_check.sh
[encrypt_and_decrypt.info]:
  docs/../../shell-script/function-Information/encrypt_and_decrypt.info.md
[encrypt_and_decrypt.sh]:
  https://raw.githubusercontent.com/homelab-alpha/shell-script/main/functions/encrypt_and_decrypt.sh
[ex.info]: docs/../../shell-script/function-Information/ex.info.md
[ex.sh]:
  https://raw.githubusercontent.com/homelab-alpha/shell-script/main/functions/ex.sh
[health_check.info]:
  docs/../../shell-script/function-Information/health_check.info.md
[health_check.sh]:
  https://raw.githubusercontent.com/homelab-alpha/shell-script/main/functions/health_check.sh
[mkdirg.info]: docs/../../shell-script/function-Information/mkdirg.info.md
[mkdirg.sh]:
  https://raw.githubusercontent.com/homelab-alpha/shell-script/main/functions/mkdirg.sh
[mvg.info]: docs/../../shell-script/function-Information/mvg.info.md
[mvg.sh]:
  https://raw.githubusercontent.com/homelab-alpha/shell-script/main/functions/mvg.sh
[targzip.info]: docs/../../shell-script/function-Information/targzip.info.md
[targzip.sh]:
  https://raw.githubusercontent.com/homelab-alpha/shell-script/main/functions/targzip.sh
[tarzip.info]: docs/../../shell-script/function-Information/tarzip.info.md
[tarzip.sh]:
  https://raw.githubusercontent.com/homelab-alpha/shell-script/main/functions/tarzip.sh
[up.info]: docs/../../shell-script/function-Information/up.info.md
[up.sh]:
  https://raw.githubusercontent.com/homelab-alpha/shell-script/main/functions/up.sh
[dotfiles_installer.info]: docs/../../dotfiles/dotfiles_install.info.md
[dotfiles_installer.sh]:
  https://raw.githubusercontent.com/homelab-alpha/dotfiles/main/dotfiles_installer.sh
[tls_dotfiles_installer.info]:
  docs/../../openssl/script-information/tls_dotfiles_installer.info.md
[tls_dotfiles_installer.sh]:
  https://raw.githubusercontent.com/homelab-alpha/openssl/main/scripts/tls_dotfiles_installer.sh
[tls_directory_setup.info]:
  docs/../../openssl/script-information/tls_directory_setup.info.md
[tls_directory_setup.sh]:
  https://raw.githubusercontent.com/homelab-alpha/openssl/main/scripts/tls_directory_setup.sh
[tls_directory_migrate.info]:
  docs/../../openssl/script-information/tls_directory_migrate.info.md
[tls_directory_migrate.sh]:
  https://raw.githubusercontent.com/homelab-alpha/openssl/main/scripts/tls_directory_migrate.sh
[trusted-id.info]: docs/../../openssl/script-information/trusted_id.info.md
[trusted_id.sh]:
  https://raw.githubusercontent.com/homelab-alpha/openssl/main/scripts/certificate-authority/trusted_id.sh
[root_ca.info]: docs/../../openssl/script-information/root_ca.info.md
[root_ca.sh]:
  https://raw.githubusercontent.com/homelab-alpha/openssl/main/scripts/certificate-authority/root_ca.sh
[ca.info]: docs/../../openssl/script-information/ca.info.md
[ca.sh]:
  https://raw.githubusercontent.com/homelab-alpha/openssl/main/scripts/intermediate-certificate-authority/ca.sh
[cert_ecdsa_localhost.info]:
  docs/../../openssl/script-information/cert_ecdsa_localhost.info.md
[cert_ecdsa_localhost.sh]:
  https://raw.githubusercontent.com/homelab-alpha/openssl/main/scripts/certificate/cert_ecdsa_localhost.sh
[cert_ecdsa_server.info]:
  docs/../../openssl/script-information/cert_ecdsa_server.info.md
[cert_ecdsa_server.sh]:
  https://raw.githubusercontent.com/homelab-alpha/openssl/main/scripts/certificate/cert_ecdsa_server.sh
[cert_ecdsa_client.info]:
  docs/../../openssl/script-information/cert_ecdsa_client.info.md
[cert_ecdsa_client.sh]:
  https://raw.githubusercontent.com/homelab-alpha/openssl/main/scripts/certificate/cert_ecdsa_client.sh
[cert_rsa_server.info]:
  docs/../../openssl/script-information/cert_rsa_server.info.md
[cert_rsa_server.sh]:
  https://raw.githubusercontent.com/homelab-alpha/openssl/main/scripts/certificate/cert_rsa_server.sh
[cert_rsa_client.info]:
  docs/../../openssl/script-information/cert_rsa_client.info.md
[cert_rsa_client.sh]:
  https://raw.githubusercontent.com/homelab-alpha/openssl/main/scripts/certificate/cert_rsa_client.sh
[cert.info]: docs/../../openssl/script-information/cert.info.md
[cert.sh]:
  https://raw.githubusercontent.com/homelab-alpha/openssl/main/scripts/certificate/cert.sh
[common.info]: docs/../../openssl/script-information/common.info.md
[common.sh]:
  https://raw.githubusercontent.com/homelab-alpha/openssl/main/scripts/lib/common.sh
[tls_certificate_status.info]:
  docs/../../openssl/script-information/tls_certificate_status.info.md
[tls_certificate_status.sh]:
  https://raw.githubusercontent.com/homelab-alpha/openssl/main/scripts/tls_certificate_status.sh
[renew_tls_certificates.info]:
  docs/../../openssl/script-information/renew_tls_certificates.info.md
[renew_tls_certificates.sh]:
  https://raw.githubusercontent.com/homelab-alpha/openssl/main/scripts/renew_tls_certificates.sh
[revoke_tls_certificates.info]:
  docs/../../openssl/script-information/revoke_tls_certificates.info.md
[revoke_tls_certificates.sh]:
  https://raw.githubusercontent.com/homelab-alpha/openssl/main/scripts/revoke_tls_certificates.sh
[verify_tls_certificates.info]:
  docs/../../openssl/script-information/verify_tls_certificates.info.md
[verify_tls_certificates.sh]:
  https://raw.githubusercontent.com/homelab-alpha/openssl/main/scripts/verify_tls_certificates.sh
[contribute]: ../contributing/how_to_contribute.md
[ShellCheck]: https://www.shellcheck.net/
[Bash Scripting Guide]: https://www.tldp.org/LDP/abs/html/
[license]: ../license.md
[NOTICE]: https://github.com/homelab-alpha/shell-script/blob/main/NOTICE
