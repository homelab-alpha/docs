---
title: "Create a Localhost HTTPS Certificate (cert_localhost.sh)"
linkTitle: "cert_localhost.info"
description:
  "Create an ML-DSA-65 server certificate for localhost from your own
  certificate authority, with a chain bundle and a bundle for HAProxy."
url: "openssl/dev/script-info/cert-localhost"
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
  - SSL
  - Certificate Generation
  - OpenSSL Script
  - Localhost Security
keywords:
  - ML-DSA certificate
  - localhost SSL
  - OpenSSL automation
  - certificate signing request
  - SSL key generation
  - certificate verification
  - HAProxy SSL
  - certificate format conversion

weight: 9604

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

Some browser features and APIs only work over HTTPS, also during local
development. Use this script to get a certificate for localhost from your own
CA, so a development server runs without certificate warnings on machines that
trust your chain.

This script creates a server certificate for localhost with an ML-DSA-65 key,
signed by the intermediate certificate authority. It also creates the chain
bundle and a bundle for HAProxy. The work is done by `cert.sh` in the same
folder. This script starts it with `--role` server `--localhost` and passes all
other options on.

## Script Metadata

- **Filename**: `cert_localhost.sh`
- **Author**: GJS (homelab-alpha)
- **Date**: December 19, 2026
- **Version**: 4.0.0
- **Description**: This script creates a server certificate with an ML-DSA-65
  key for localhost, signed by the intermediate certificate authority.
- **RAW Script**: [cert_localhost.sh]

## Usage

```bash
./cert_localhost.sh [--non-interactive] [--reuse-key] [-h|--help]
```

| Option              | Meaning                                                                                                     |
| :------------------ | :---------------------------------------------------------------------------------------------------------- |
| `--non-interactive` | Kept for older commands. The script never asks a question.                                                  |
| `--reuse-key`       | Reuse the existing private key instead of generating a new one. The key must exist and be an ML-DSA-65 key. |
| `-h`, `--help`      | Show this help.                                                                                             |

The alias is `new-cert-localhost`.

The Common Name is localhost.

## Notes

- The certificates are for a homelab and for testing.
- Certificates are stored under `$HOME/tls`.
- The certificate covers localhost, `*.localhost`, and 127.0.0.1.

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

exec bash "$script_dir/cert.sh" --role server --localhost "$@"
```

## Conclusion

This script creates a server certificate for localhost with an ML-DSA-65 key,
signed by the intermediate certificate authority.

[cert_localhost.sh]:
  https://raw.githubusercontent.com/homelab-alpha/openssl/refs/heads/dev/v1.0.0/ml-dsa-migration/scripts/certificate/cert_localhost.sh
