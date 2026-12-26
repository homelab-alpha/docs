---
title: "Generate a GPG Key Pair (gpg_keygen_script.sh)"
linkTitle: "gpg_keygen_script.info"
description:
  "A shell script that generates a GPG key pair, with software checks, logging,
  verbose output, and a choice of GPG directory."
url: "shell-script/script-info/gpg-keygen-script"
lastmod: "2026-12-26T11:00:00+00:00"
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
  - GPG
  - Key Generation
  - Security
  - Shell Script
  - Homelab
keywords:
  - GPG key pair
  - shell script
  - secure communication
  - script logging
  - verbose mode
  - software check
  - GPG directory

weight: 10208

toc: true
---

{{% alert context="primary" %}}
Claude has contributed to this document. Therefore, it's advisable to treat the
information here with caution and verify it if necessary. {{% /alert %}}

A GPG key lets you sign commits and files, and receive encrypted messages. This
script checks that GPG is installed, starts the guided key generation of GPG,
and logs what happens.

Use it when you set up GPG on a machine for the first time. The script stops if
the GPG folder already contains a keyring, so it does not add a key next to an
existing one.

## Script Metadata

- **Filename**: `gpg_keygen_script.sh`
- **Author**: GJS (homelab-alpha)
- **Date**: December 26, 2026
- **Version**: 1.0.3
- **Description**: This script generates a GPG key pair for secure
  communication. It checks for required software, generates the key pair, and
  logs the actions. The script also provides options for verbose output and
  specifying the GPG directory.
- **RAW Script**: [gpg_keygen_script.sh]

## Script Header

The script begins with metadata and usage instructions, providing a clear
overview of its purpose, options, and examples of how to use it.

## Functions

### Color and Header Printing

- **print_cyan()**: This function prints text in cyan color, enhancing
  readability. Set `NO_COLOR` to any value to print it without color (see
  [no-color.org](https://no-color.org)).

```bash
print_cyan() {
  if [[ -n "${NO_COLOR:-}" ]]; then
    echo -e "$1"
  else
    echo -e "\e[36m$1\e[0m"
  fi
}
```

- **print_section_header()**: This function prints section headers in cyan to
  separate different parts of the script's output.

```bash
print_section_header() {
  echo ""
  echo ""
  echo -e "$(print_cyan "=== $1 ===")"
}
```

### Verbose Information Display

- **display_verbose_info()**: If the verbose mode is enabled, this function
  lists the GPG keys in long format.

```bash
display_verbose_info() {
  if [ "$verbose" == "true" ]; then
    print_section_header "GPG Key:"
    gpg --list-keys --keyid-format LONG
  fi
}
```

### Logging

- **log_message()**: This function logs messages with a timestamp to a specified
  log file. It ensures that all actions and errors are recorded.

```bash
log_message() {
  local timestamp
  timestamp=$(date +"%Y-%m-%d %H:%M:%S")
  local message="$1"

  echo "${timestamp} - ${message}" | tee -a "$log_file" >&2
}

# Function to log an interrupt (Ctrl+C) and stop the script
trap_handler() {
  echo ""
  log_message "Script execution interrupted."
  echo "=== end of the log ===" >>"$log_file"
  exit 1
}
```

### Usage Instructions

- **display_usage()**: This function displays usage instructions and exits the
  script. It is invoked when the user provides incorrect command-line options.

```bash
display_usage() {
  echo "Usage: $0 [-v] [-d /path/to/gpg_directory]"
  echo "Options:"
  echo "  -v, --verbose    Enable verbose mode"
  echo "  -d, --directory  Specify the path to the GPG directory (default is \$GNUPGHOME or \$HOME/.gnupg)"
  exit 1
}
```

### Software Check

- **check_required_software()**: This function checks if GPG is installed. If
  not, it logs an error and exits the script.

```bash
check_required_software() {
  if ! command -v "gpg" >/dev/null 2>&1; then
    log_message "Error: GPG is not installed. Please install GPG before running this script."
    exit 1
  else
    log_message "GPG is installed."
  fi
}
```

### Key Pair Generation

- **generate_key_pair()**: This function generates a new GPG key pair using
  `gpg --full-generate-key`. It logs the command and prints a section header.

```bash
generate_key_pair() {
  log_message "Generating new GPG key pair..."
  print_section_header "Generating new GPG key pair"
  log_message "Executing command: gpg --full-generate-key"
  gpg --full-generate-key
}
```

### Key File Existence Check

- **check_key_file_existence()**: This function checks if a GPG key pair already
  exists in the specified directory. If found, it logs a message and exits to
  prevent overwriting existing keys.

```bash
check_key_file_existence() {
  if [ -f "$gpg_dir/pubring.kbx" ]; then
    log_message "The GPG key pair already exists."
    log_message "=== end of the log ==="
    echo "$(print_cyan "Error:") The GPG key pair already exists."
    exit 1
  fi
}
```

### Command-Line Options Parsing

- **parse_command_line_options()**: This function parses the command-line
  options (`-v` for verbose mode and `-d` for specifying the GPG directory). It
  sets appropriate variables based on user input.

```bash
parse_command_line_options() {
  while [[ $# -gt 0 ]]; do
    case "$1" in
    -v | --verbose)
      verbose=true
      shift
      ;;
    -d | --directory)
      if [ -z "${2:-}" ]; then
        display_usage
      fi
      gpg_dir="$2"
      shift 2
      ;;
    *)
      display_usage
      ;;
    esac
  done
}
```

## Signal Trapping

- **trap_handler**: This function is set to handle interrupt signals (like
  `SIGINT` and `SIGTERM`). It ensures that the script handles interruptions
  gracefully.

```bash
trap trap_handler SIGINT SIGTERM
```

## Main Program Execution

1. **Default Values**: Sets the default GPG directory, which is `GNUPGHOME` or
   `~/.gnupg`, and sets verbose mode to false.

```bash
gpg_dir="${GNUPGHOME:-$HOME/.gnupg}"
verbose=false
```

2. **Parse Command-Line Options**: Parses any provided command-line options.

```bash
parse_command_line_options "$@"
```

3. **Create the GPG Directory**: Creates the GPG directory when it does not
   exist. Only the owner can open it, because it holds the private key.

```bash
if [ ! -d "$gpg_dir" ]; then
  if ! mkdir -p "$gpg_dir" || ! chmod 700 "$gpg_dir"; then
    echo "Error: Unable to create the GPG directory: $gpg_dir" >&2
    exit 1
  fi
fi
```

4. **Set the Directory for GPG**: Exports `GNUPGHOME`, so GPG stores the key
   pair in the chosen directory. Later, use `gpg --homedir <directory>` to work
   with a key that is not in the default directory.

```bash
gpg_dir="$(cd "$gpg_dir" && pwd)" || exit 1
export GNUPGHOME="$gpg_dir"
```

5. **Start Logging**: Begins logging in the GPG directory, marking the start of
   the log file with a separator.

```bash
log_file="$gpg_dir/gpg_keygen_script.log"
echo "" >>"$log_file" # An empty line between runs in the log
log_message "=== beginning of the log ==="
log_message "Script execution started"
log_message "GPG directory: $gpg_dir"
```

6. **Check Required Software**: Ensures GPG is installed.

```bash
check_required_software
```

7. **Check Key File Existence**: Ensures no existing GPG key pair is present to
   avoid overwriting.

```bash
check_key_file_existence
```

8. **Generate Key Pair**: Generates the GPG key pair.

```bash
generate_key_pair
```

9. **Display Verbose Information**: If verbose mode is enabled, it displays the
   generated keys.

```bash
display_verbose_info
```

10. **Complete Logging**: Marks the end of the log, indicating script
    completion.

```bash
log_message "Script execution completed."
log_message "=== end of the log ==="
```

## Conclusion

The `gpg_keygen_script.sh` script is a comprehensive tool for generating GPG key
pairs. It ensures necessary software is installed, handles user input
gracefully, provides verbose output if needed, logs all actions, and ensures
existing keys are not overwritten. This makes it a robust solution for secure
communication setup.

[gpg_keygen_script.sh]:
  https://raw.githubusercontent.com/homelab-alpha/shell-script/main/scripts/gpg_keygen_script.sh
