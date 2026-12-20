---
title: "OpenSSL Development (v1.0.0)"
linkTitle: "Development (v1.0.0)"
description:
  "The unreleased v1.0.0 of the Homelab-Alpha OpenSSL scripts: post-quantum
  ML-DSA keys, OpenSSL 3.5 or newer, and only the name tls."
url: "openssl/dev"
lastmod: "2026-12-20T10:00:00+01:00"
icon: "deployed_code"

weight: 9500
---

{{% alert context="warning" %}}
**Development version, not released.** This section describes the branch
`dev/v1.0.0/ml-dsa-migration`: every key is an ML-DSA key (FIPS 204), which
needs OpenSSL 3.5 or newer. Devices and browsers from Apple, Google, and
Microsoft do not fully support ML-DSA certificates yet; broad support is
expected in 2027. Until then, use the [stable OpenSSL docs](../_index.md) and
scripts. {{% /alert %}}

These pages describe the next major version of the Homelab-Alpha OpenSSL
scripts, while it is still on the development branch. Start with the
[quickstart](openssl_quickstart_guide.md); the
[Script Information](script-information/_index.md) pages describe each script.

## What Changes in v1.0.0

- **Post-quantum keys**: the trusted identity, the root CA, and the intermediate
  CA use ML-DSA-87 keys (NIST security category 5). Server, client, and
  localhost certificates use ML-DSA-65 keys (NIST security category 3).
- **OpenSSL 3.5 or newer**: the scripts stop with a clear message when OpenSSL
  cannot create ML-DSA keys.
- **New certificate scripts**: `cert_server.sh`, `cert_client.sh`, and
  `cert_localhost.sh`. The ECDSA and RSA scripts, the aliases
  `new-cert-rsa-server` and `new-cert-rsa-client`, and the option `--algo` are
  removed. The aliases `new-cert-server`, `new-cert-client`, and
  `new-cert-localhost` keep their names.
- **Renewal migrates**: `openssl-renew` renews an ECDSA or RSA certificate as an
  ML-DSA-65 certificate with a new key. `--reuse-key` only works for a
  certificate that already has an ML-DSA-65 key.
- **Only the name tls**: the old `ssl` script names, the fallback to `~/ssl`,
  and the migration script `tls_directory_migrate.sh` are removed.
- **Intermediate CA name**: the default name is `HA M1` (was `HA E1`).

## Client Support

A client must support ML-DSA signatures to accept these certificates. Check the
devices and browsers that you use before you move a service to ML-DSA: a client
without support refuses the connection. The certificates protect the
authentication; set a post-quantum key exchange, such as the hybrid group
`X25519MLKEM768`, in the server.
