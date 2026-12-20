---
title: "Verify a TLS Certificate Chain (verify_tls_certificates.sh)"
linkTitle: "verify_tls_certificates.info"
description:
  "A comprehensive guide and script for verifying TLS certificates using
  OpenSSL, ensuring proper chain of trust validation from root to individual
  certificates."
url: "openssl/dev/script-info/verify-tls-certificates"
lastmod: "2026-12-20T08:58:00+00:00"
aliases: ""
icon: "code"

params:
  author:
    name: "Homelab-Alpha"
    email: ""

categories:
  - OpenSSL
series:
  - OpenSSL Dev Script Information
tags:
  - TLS
  - Certificates
  - OpenSSL
  - Security
  - Verification
  - Scripting
  - Homelab
  - DevOps
keywords:
  - TLS verification
  - TLS verification
  - OpenSSL script
  - certificate chain of trust
  - verify certificates
  - OpenSSL tutorial
  - TLS security
  - scripting with OpenSSL
  - homelab security
  - DevOps tools

weight: 9617

toc: true
---

{{% alert context="primary" %}}
Claude has contributed to this document. Therefore, it's advisable to treat the
information here with caution and verify it if necessary. {{% /alert %}}

{{% alert context="warning" %}}
**Development version, not released.** This section describes the branch
`dev/v1.0.0/ml-dsa-migration`: every key is an ML-DSA key (FIPS 204), which
needs OpenSSL 3.5 or newer. Devices and browsers from Apple, Google, and
Microsoft do not fully support ML-DSA certificates yet; broad support is
expected in 2027. Until then, use the [stable OpenSSL docs](../../_index.md) and
scripts. {{% /alert %}}

Most TLS errors in a private PKI come from a chain that does not fit together.
Use this script after you create or renew a certificate, or when a client
reports that it cannot verify the issuer.

This script verifies TLS certificates against their chain of trust:

- The trusted identity against itself.
- The root certificate authority against the trusted identity.
- The intermediate certificate authority against the root chain.
- A server or client certificate against the intermediate chain, and its chain
  bundle and HAProxy bundle when they exist.

The result of each check comes from the exit status of openssl verify. The
script never changes a file.

## Script Metadata

- **Filename**: `verify_tls_certificates.sh`
- **Author**: GJS (homelab-alpha)
- **Date**: December 19, 2026
- **Version**: 4.0.0
- **Description**: This script verifies TLS certificates against their chain of
  trust.
- **RAW Script**: [verify_tls_certificates.sh]

## Usage

```bash
./verify_tls_certificates.sh [-v|--verbose] [-h|--help] <certificate_name>
```

| Option               | Meaning                                                                                                                                                                  |
| :------------------- | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `-v`, `--verbose`    | Show the output of openssl verify for each check.                                                                                                                        |
| `-h`, `--help`       | Show this help.                                                                                                                                                          |
| `<certificate_name>` | The certificate to verify: `trusted_id.pem`, `root_ca.pem`, `ca.pem`, or the name of a server or client certificate without extension (for example server.example.test). |

The alias is `openssl-verify`.

## Exit Codes

| Exit code | Meaning                                             |
| :-------- | :-------------------------------------------------- |
| `0`       | All checks passed.                                  |
| `1`       | One or more checks failed, or a file was not found. |
| `2`       | Wrong usage.                                        |

## Example Usage

- `./verify_tls_certificates.sh root_ca.pem` (verifies root certificate
  authority)
- `./verify_tls_certificates.sh -v ca.pem` (verifies intermediate certificate
  with verbose output)

## Detailed Explanation

The sections below follow the script from top to bottom. Functions that are not
defined here, such as `print_error`, come from `scripts/lib/common.sh`.

### Stop script on error

Stop script on error. The functions below return a status on purpose, and the
callers decide what a failure means.

```bash
# Stop script on error. The functions below return a status on purpose, and
# the callers decide what a failure means.
set -Eeuo pipefail
```

### Load the shared functions

The shared functions, such as the messages and the checks, are in
`scripts/lib/common.sh`.

```bash
# shellcheck source=scripts/lib/common.sh
source "$(dirname "$(readlink -f "${BASH_SOURCE[0]}")")/lib/common.sh" || exit 2
```

### Set the colors

The results are green for `[PASS]` and red for `[FAIL]`. Set `NO_COLOR` to any
value to print them without color (see [no-color.org](https://no-color.org)).

```bash
# Colors of the results, empty when NO_COLOR is set (https://no-color.org)
red='\033[31m' green='\033[32m' reset='\033[0m'
if [[ -n "${NO_COLOR:-}" ]]; then
  red="" green="" reset=""
fi
```

### Set the base directory

Set the base directory.

```bash
# Set the base directory
set_base_dir
certs_dir="$base_dir/certs"
```

### Set directories for various components

```bash
# Set directories for various components
certs_root_dir="$certs_dir/root"
certs_intermediate_dir="$certs_dir/intermediate"
certs_certificates_dir="$certs_dir/certificates"
```

### Default to non-verbose mode

```bash
# Default to non-verbose mode
verbose=false
file_name=""
failures=0
```

### Function: verify a certificate against a chain file

```bash
# Function to verify a certificate against a chain file
verify_certificate() {
  local title="$1" cert_path="$2" chain_path="$3" result status=0 file options=()

  print_section_header "$title"
  for file in "$cert_path" "$chain_path"; do
    if [[ ! -f "$file" ]]; then
      echo -e "$file: ${red}[FAIL] - File not found${reset}"
      failures=$((failures + 1))
      return
    fi
  done

  [[ "$verbose" == "false" ]] || options=(-show_chain)
  result=$(openssl verify ${options[@]+"${options[@]}"} -CAfile "$chain_path" "$cert_path" 2>&1) || status=$?

  if [[ "$status" -eq 0 ]]; then
    echo -e "$cert_path: ${green}[PASS]${reset}"
  else
    echo -e "$cert_path: ${red}[FAIL]${reset}"
    failures=$((failures + 1))
  fi

  # Show verbose output if enabled, and always for a failed check
  if [[ "$verbose" == "true" || "$status" -ne 0 ]]; then
    echo "$result"
  fi
}
```

### Function: parse arguments

```bash
# Function to parse arguments
parse_arguments() {
  while [[ $# -gt 0 ]]; do
    case "$1" in
    -v | --verbose)
      verbose=true
      shift
      ;;
    -h | --help)
      show_usage '^# Example usage:'
      exit 0
      ;;
    -*)
      print_error "Unknown option: $1"
      exit 2
      ;;
    *)
      [[ -z "$file_name" ]] || {
        print_error "Give only one certificate name."
        exit 2
      }
      file_name="$1"
      shift
      ;;
    esac
  done

  # If no file name is provided, prompt the user for it
  if [[ -z "$file_name" ]]; then
    read -r -p "Enter the name of the certificate to verify: " file_name || true
  fi
  if [[ -z "$file_name" || "$file_name" == */* ]]; then
    print_error "'$file_name' is not a certificate name."
    exit 2
  fi
}
```

### Function: check that a bundle holds a complete chain

Function to check that a bundle holds a complete chain: the certificate is
verified with only the trusted identity as trust anchor and the certificates of
the bundle as the chain in between. openssl verify on the bundle itself would
only look at its first certificate.

```bash
# Function to check that a bundle holds a complete chain: the certificate is
# verified with only the trusted identity as trust anchor and the certificates
# of the bundle as the chain in between. openssl verify on the bundle itself
# would only look at its first certificate.
verify_bundle() {
  local title="$1" cert_path="$2" bundle_path="$3" anchor="$certs_root_dir/trusted_id.pem" result status=0 file

  print_section_header "$title"
  for file in "$cert_path" "$bundle_path" "$anchor"; do
    if [[ ! -f "$file" ]]; then
      echo -e "$file: ${red}[FAIL] - File not found${reset}"
      failures=$((failures + 1))
      return
    fi
  done

  result=$(openssl verify -CAfile "$anchor" -untrusted "$bundle_path" "$cert_path" 2>&1) || status=$?
  # The bundle must start with the certificate itself
  if [[ "$status" -eq 0 ]] && [[ "$(openssl x509 -in "$bundle_path" -noout -fingerprint -sha256 2>/dev/null)" != \
  "$(openssl x509 -in "$cert_path" -noout -fingerprint -sha256 2>/dev/null)" ]]; then
    status=1
    result="The bundle does not start with the certificate."
  fi

  if [[ "$status" -eq 0 ]]; then
    echo -e "$bundle_path: ${green}[PASS]${reset}"
  else
    echo -e "$bundle_path: ${red}[FAIL]${reset}"
    failures=$((failures + 1))
  fi
  if [[ "$verbose" == "true" || "$status" -ne 0 ]]; then
    echo "$result"
  fi
}
```

### Function: check that the private key in a HAProxy bundle belongs to the certificate

```bash
# Function to check that the private key in a HAProxy bundle belongs to the
# certificate
verify_bundle_key() {
  local title="$1" cert_path="$2" bundle_path="$3"

  print_section_header "$title"
  if [[ "$(openssl pkey -in "$bundle_path" -pubout 2>/dev/null)" == "$(openssl x509 -in "$cert_path" -noout -pubkey 2>/dev/null)" ]]; then
    echo -e "$bundle_path: ${green}[PASS]${reset}"
  else
    echo -e "$bundle_path: ${red}[FAIL]${reset}"
    echo "The private key in the bundle does not match the certificate, or the bundle cannot be read."
    failures=$((failures + 1))
  fi
}
```

### Functions to verify each level of the chain

```bash
# Functions to verify each level of the chain
verify_trusted_id() {
  verify_certificate "Verify Trusted Identity against Trusted Identity" \
    "$certs_root_dir/trusted_id.pem" "$certs_root_dir/trusted_id.pem"
}
```

### Function: `verify_root_ca`

```bash
verify_root_ca() {
  verify_certificate "Verify Root Certificate Authority against Trusted Identity" \
    "$certs_root_dir/root_ca.pem" "$certs_root_dir/trusted_id.pem"
  verify_bundle "Verify the chain in the Root Certificate Authority Chain Bundle" \
    "$certs_root_dir/root_ca.pem" "$certs_root_dir/root_ca_chain_bundle.pem"
}
```

### Function: `verify_intermediate_ca`

```bash
verify_intermediate_ca() {
  verify_certificate "Verify Intermediate Certificate Authority against the Root Certificate Authority" \
    "$certs_intermediate_dir/ca.pem" "$certs_root_dir/root_ca_chain_bundle.pem"
  verify_bundle "Verify the chain in the Intermediate Certificate Authority Chain Bundle" \
    "$certs_intermediate_dir/ca.pem" "$certs_intermediate_dir/ca_chain_bundle.pem"
}
```

### Function: `verify_leaf`

```bash
verify_leaf() {
  local name="$1"
  verify_certificate "Verify Certificate against the Intermediate Certificate Chain" \
    "$certs_certificates_dir/${name}.pem" "$certs_intermediate_dir/ca_chain_bundle.pem"
  verify_bundle "Verify the chain in the Certificate Chain Bundle" \
    "$certs_certificates_dir/${name}.pem" "$certs_certificates_dir/${name}_chain_bundle.pem"
  # Only server certificates have a HAProxy bundle
  if [[ -f "$certs_certificates_dir/${name}_haproxy.pem" ]]; then
    verify_bundle "Verify the chain in the HAProxy Bundle" \
      "$certs_certificates_dir/${name}.pem" "$certs_certificates_dir/${name}_haproxy.pem"
    verify_bundle_key "Verify the private key in the HAProxy Bundle" \
      "$certs_certificates_dir/${name}.pem" "$certs_certificates_dir/${name}_haproxy.pem"
  fi
}
```

### Main process

```bash
# Main process
parse_arguments "$@"
require_openssl 2
```

### Determine which sections to verify based on the certificate

```bash
# Determine which sections to verify based on the certificate
case "$file_name" in
"trusted_id.pem")
  verify_trusted_id
  ;;
"root_ca.pem")
  verify_trusted_id
  verify_root_ca
  ;;
"ca.pem")
  verify_trusted_id
  verify_root_ca
  verify_intermediate_ca
  ;;
*)
  verify_trusted_id
  verify_root_ca
  verify_intermediate_ca
  verify_leaf "${file_name%.pem}"
  ;;
esac

echo
if [[ "$failures" -gt 0 ]]; then
  print_error "$failures check(s) failed."
  exit 1
fi
print_cyan "All checks passed."
exit 0
```

## Conclusion

This script verifies TLS certificates against their chain of trust.

[verify_tls_certificates.sh]:
  https://raw.githubusercontent.com/homelab-alpha/openssl/refs/heads/dev/v1.0.0/ml-dsa-migration/scripts/verify_tls_certificates.sh
