---
title: "Create a Client Certificate (cert_client.sh)"
linkTitle: "cert_client.info"
description:
  "A script that creates an ML-DSA-65 client certificate: key, CSR, issuance,
  chain bundle, and verification, for mutual TLS (mTLS)."
url: "openssl/dev/script-info/cert-client"
lastmod: "2026-12-20T10:00:00+01:00"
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
  - ML-DSA
  - Client Certificate
  - OpenSSL
  - Certificate Automation
  - CSR
  - Certificate Issuance
  - Certificate Verification
keywords:
  - ML-DSA client certificate generation
  - OpenSSL scripting
  - Automated certificate creation
  - CSR generation script
  - Certificate chain verification
  - SSL/TLS certificates
  - Security automation
  - PEM to CRT conversion
  - Key management
  - Digital certificate script

weight: 9603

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

A client certificate lets a person or device prove its identity to a server, in
addition to or instead of a password. Use this script for services that require
mutual TLS (mTLS) and support ML-DSA keys.

This script creates a client certificate with an ML-DSA-65 key, signed by the
intermediate certificate authority. It also creates the chain bundle. The work
is done by `cert.sh` in the same folder. This script starts it with `--role`
client and passes all other options on.

## Script Metadata

- **Filename**: `cert_client.sh`
- **Author**: GJS (homelab-alpha)
- **Date**: December 19, 2026
- **Version**: 4.0.0
- **Description**: This script creates a client certificate with an ML-DSA-65
  key, signed by the intermediate certificate authority.
- **RAW Script**: [cert_client.sh]

## Usage

```bash
./cert_client.sh [--fqdn <fqdn>] [--www] [--reuse-key] [-h|--help]
```

| Option          | Meaning                                                                                                                  |
| :-------------- | :----------------------------------------------------------------------------------------------------------------------- |
| `--fqdn <fqdn>` | Run without questions for this FQDN.                                                                                     |
| `--www`         | Also add `www.<fqdn>` to the subject alternative names.                                                                  |
| `--reuse-key`   | Reuse the existing private key of this FQDN instead of generating a new one. The key must exist and be an ML-DSA-65 key. |
| `-h`, `--help`  | Show this help.                                                                                                          |

The alias is `new-cert-client`.

Without `--fqdn` the script asks for the details. The Common Name is always the
FQDN.

## Notes

- The certificates are for a homelab and for testing.
- Certificates are stored under `$HOME/tls`.
- A certificate covers the FQDN. Use `--www` to add `www.<fqdn>`.

## Detailed Explanation

The sections below follow the script from top to bottom.

### Start `cert.sh` with the fixed options

The script shows its own help text for `-h` and `--help`. For every other call
it starts `cert.sh` in the same folder with the fixed options, and passes all
other options on.

```bash
script_dir="$(dirname "$(readlink -f "${BASH_SOURCE[0]}")")"

for argument in "$@"; do
  case "$argument" in
  -h | --help)
    sed -n '/^# Usage:/,/^$/p' "$0" | sed '$d' | sed 's/^# \{0,1\}//'
    exit 0
    ;;
  esac
done

exec bash "$script_dir/cert.sh" --role client "$@"
```

## Conclusion

This script creates a client certificate with an ML-DSA-65 key, signed by the
intermediate certificate authority.

[cert_client.sh]:
  https://raw.githubusercontent.com/homelab-alpha/openssl/refs/heads/dev/v1.0.0/ml-dsa-migration/scripts/certificate/cert_client.sh
