---
title: "Create a Server Certificate (cert_server.sh)"
linkTitle: "cert_server.info"
description:
  "A script that creates an ML-DSA-65 server certificate: key, CSR, issuance,
  verification, and conversion to formats for other applications."
url: "openssl/dev/script-info/cert-server"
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
  - OpenSSL
  - ML-DSA
  - Server Certificate
  - Automation
  - Certificate Management
keywords:
  - ML-DSA server certificate
  - key generation
  - CSR creation
  - certificate issuance
  - verification

weight: 9605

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

Use this script when a web server, proxy, or other service on your network needs
a TLS certificate from your own CA. The certificate has a post-quantum ML-DSA-65
key; check that your clients support ML-DSA first.

This script creates a server certificate with an ML-DSA-65 key, signed by the
intermediate certificate authority. It also creates the chain bundle and a
bundle for HAProxy. The work is done by `cert.sh` in the same folder. This
script starts it with `--role` server and passes all other options on.

## Script Metadata

- **Filename**: `cert_server.sh`
- **Author**: GJS (homelab-alpha)
- **Date**: December 19, 2026
- **Version**: 4.0.0
- **Description**: This script creates a server certificate with an ML-DSA-65
  key, signed by the intermediate certificate authority.
- **RAW Script**: [cert_server.sh]

## Usage

```bash
./cert_server.sh [--fqdn <fqdn> [--ip <ipv4>[,<ipv4>...]]] [--reuse-key] [-h|--help]
```

| Option          | Meaning                                                                                                                                                                                                                                     |
| :-------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `--fqdn <fqdn>` | Run without questions for this FQDN.                                                                                                                                                                                                        |
| `--ip <list>`   | Add one or more IPv4 addresses to the subject alternative names, separated by commas (for example 192.168.0.1,192.168.0.2). A space after a comma is allowed (192.168.0.1, 192.168.0.2). Can be repeated. Only used together with `--fqdn`. |
| `--reuse-key`   | Reuse the existing private key of this FQDN instead of generating a new one. The key must exist and be an ML-DSA-65 key.                                                                                                                    |
| `-h`, `--help`  | Show this help.                                                                                                                                                                                                                             |

The alias is `new-cert-server`.

Without `--fqdn` the script asks for the details. The Common Name is always the
FQDN.

## Notes

- The certificates are for a homelab and for testing.
- Certificates are stored under `$HOME/tls`.
- A certificate covers the FQDN and `www.<fqdn>`. For a wildcard FQDN, such as
  `*.example.test`, it covers the wildcard and the domain itself (example.test),
  because the wildcard already covers www.example.test and does not cover the
  domain itself.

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

exec bash "$script_dir/cert.sh" --role server "$@"
```

## Conclusion

This script creates a server certificate with an ML-DSA-65 key, signed by the
intermediate certificate authority.

[cert_server.sh]:
  https://raw.githubusercontent.com/homelab-alpha/openssl/refs/heads/dev/v1.0.0/ml-dsa-migration/scripts/certificate/cert_server.sh
