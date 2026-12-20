---
title: "Een clientcertificaat maken (cert_client.sh)"
linkTitle: "cert_client.info"
description:
  "Een script dat een ML-DSA-65-clientcertificaat maakt: sleutel, CSR, uitgifte,
  ketenbundel en controle, voor wederzijdse TLS (mTLS)."
url: "openssl/dev/script-info/cert-client"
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
  - OpenSSL-dev-scriptinformatie
tags:
  - ML-DSA
  - clientcertificaat
  - OpenSSL
  - certificaatautomatisering
  - CSR
  - certificaten uitgeven
  - certificaten controleren
keywords:
  - ML-DSA-clientcertificaat maken
  - scripts met OpenSSL
  - certificaten automatisch maken
  - script om een CSR te maken
  - certificaatketen controleren
  - SSL/TLS-certificaten
  - beveiligingsautomatisering
  - PEM omzetten naar CRT
  - sleutelbeheer
  - script voor digitale certificaten

weight: 9603

toc: true
---

<!-- textlint-disable terminology -->
<!-- The terminology rules are for English; this page is Dutch. -->

{{% alert context="primary" %}}
Claude heeft bijgedragen aan dit document. Wees daarom voorzichtig met de
informatie hier en controleer die zo nodig. {{% /alert %}}

{{% alert context="warning" %}}
**Ontwikkelversie, niet uitgebracht.** Deze sectie beschrijft de branch
`dev/v1.0.0/ml-dsa-migration`: elke sleutel is een ML-DSA-sleutel (FIPS 204),
waarvoor OpenSSL 3.5 of nieuwer nodig is. Apparaten en browsers van Apple,
Google en Microsoft ondersteunen ML-DSA-certificaten nog niet volledig; brede
ondersteuning wordt in 2027 verwacht. Gebruik tot die tijd de
[stabiele OpenSSL-docs](../../_index.md) en scripts. {{% /alert %}}

Met een clientcertificaat bewijst een persoon of apparaat zijn identiteit aan
een server, als aanvulling op of in plaats van een wachtwoord. Gebruik dit
script voor services die wederzijdse TLS (mTLS) vereisen en ML-DSA-sleutels
ondersteunen.

Dit script maakt een clientcertificaat met een ML-DSA-65-sleutel, ondertekend
door de tussenliggende certificaatautoriteit. Het maakt ook de ketenbundel. Het
werk doet `cert.sh` in dezelfde map. Dit script start het met `--role` client en
geeft alle andere opties door.

## Scriptgegevens {#script-metadata}

- **Bestandsnaam**: `cert_client.sh`
- **Auteur**: GJS (homelab-alpha)
- **Datum**: 19 december 2026
- **Versie**: 4.0.0
- **Beschrijving**: dit script maakt een clientcertificaat met een
  ML-DSA-65-sleutel, ondertekend door de tussenliggende certificaatautoriteit.
- **RAW-script**: [cert_client.sh]

## Gebruik {#usage}

```bash
./cert_client.sh [--fqdn <fqdn>] [--www] [--reuse-key] [-h|--help]
```

| Optie           | Betekenis                                                                                                                                         |
| :-------------- | :------------------------------------------------------------------------------------------------------------------------------------------------ |
| `--fqdn <fqdn>` | Werk zonder vragen voor deze FQDN.                                                                                                                |
| `--www`         | Voeg ook `www.<fqdn>` toe aan de alternatieve namen (SAN's).                                                                                      |
| `--reuse-key`   | Gebruik de bestaande privésleutel van deze FQDN opnieuw in plaats van een nieuwe te maken. De sleutel moet bestaan en een ML-DSA-65-sleutel zijn. |
| `-h`, `--help`  | Toon deze hulp.                                                                                                                                   |

De alias is `new-cert-client`.

Zonder `--fqdn` vraagt het script om de gegevens. De Common Name is altijd de
FQDN.

## Opmerkingen {#notes}

- De certificaten zijn voor een homelab en om te testen.
- Certificaten staan onder `$HOME/tls`.
- Een certificaat dekt de FQDN. Gebruik `--www` om `www.<fqdn>` toe te voegen.

## Uitgebreide uitleg {#detailed-explanation}

De secties hieronder volgen het script van boven naar beneden.

### `cert.sh` starten met de vaste opties {#start-certsh-with-the-fixed-options}

Het script toont een eigen helptekst bij `-h` en `--help`. Bij elke andere
aanroep start het `cert.sh` in dezelfde map met de vaste opties, en geeft het
alle andere opties door.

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

## Conclusie {#conclusion}

Dit script maakt een clientcertificaat met een ML-DSA-65-sleutel, ondertekend
door de tussenliggende certificaatautoriteit.

[cert_client.sh]:
  https://raw.githubusercontent.com/homelab-alpha/openssl/refs/heads/dev/v1.0.0/ml-dsa-migration/scripts/certificate/cert_client.sh
