---
title: "Een servercertificaat maken (cert_server.sh)"
linkTitle: "cert_server.info"
description:
  "Een script dat een ML-DSA-65-servercertificaat maakt: sleutel, CSR, uitgifte,
  controle en omzetting naar formaten voor andere toepassingen."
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
  - OpenSSL-dev-scriptinformatie
tags:
  - OpenSSL
  - ML-DSA
  - servercertificaat
  - automatisering
  - certificaatbeheer
keywords:
  - ML-DSA-servercertificaat
  - sleutels maken
  - CSR maken
  - certificaten uitgeven
  - controle

weight: 9605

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

Gebruik dit script wanneer een webserver, proxy of andere service in je netwerk
een TLS-certificaat van je eigen CA nodig heeft. Het certificaat heeft een
post-quantum ML-DSA-65-sleutel; controleer eerst of je clients ML-DSA
ondersteunen.

Dit script maakt een servercertificaat met een ML-DSA-65-sleutel, ondertekend
door de tussenliggende certificaatautoriteit. Het maakt ook de ketenbundel en
een bundel voor HAProxy. Het werk doet `cert.sh` in dezelfde map. Dit script
start het met `--role` server en geeft alle andere opties door.

## Scriptgegevens {#script-metadata}

- **Bestandsnaam**: `cert_server.sh`
- **Auteur**: GJS (homelab-alpha)
- **Datum**: 19 december 2026
- **Versie**: 4.0.0
- **Beschrijving**: dit script maakt een servercertificaat met een
  ML-DSA-65-sleutel, ondertekend door de tussenliggende certificaatautoriteit.
- **RAW-script**: [cert_server.sh]

## Gebruik {#usage}

```bash
./cert_server.sh [--fqdn <fqdn> [--ip <ipv4>[,<ipv4>...]]] [--reuse-key] [-h|--help]
```

| Optie           | Betekenis                                                                                                                                                                                                                             |
| :-------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `--fqdn <fqdn>` | Werk zonder vragen voor deze FQDN.                                                                                                                                                                                                    |
| `--ip <list>`   | Voeg een of meer IPv4-adressen toe aan de alternatieve namen, gescheiden door komma's (bijvoorbeeld 192.168.0.1,192.168.0.2). Een spatie na een komma mag (192.168.0.1, 192.168.0.2). Mag vaker voorkomen. Alleen samen met `--fqdn`. |
| `--reuse-key`   | Gebruik de bestaande privésleutel van deze FQDN opnieuw in plaats van een nieuwe te maken. De sleutel moet bestaan en een ML-DSA-65-sleutel zijn.                                                                                     |
| `-h`, `--help`  | Toon deze hulp.                                                                                                                                                                                                                       |

De alias is `new-cert-server`.

Zonder `--fqdn` vraagt het script om de gegevens. De Common Name is altijd de
FQDN.

## Opmerkingen {#notes}

- De certificaten zijn voor een homelab en om te testen.
- Certificaten staan onder `$HOME/tls`.
- Een certificaat dekt de FQDN en `www.<fqdn>`. Bij een wildcard-FQDN, zoals
  `*.example.test`, dekt het de wildcard en het domein zelf (example.test),
  omdat de wildcard www.example.test al dekt en het domein zelf niet.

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

exec bash "$script_dir/cert.sh" --role server "$@"
```

## Conclusie {#conclusion}

Dit script maakt een servercertificaat met een ML-DSA-65-sleutel, ondertekend
door de tussenliggende certificaatautoriteit.

[cert_server.sh]:
  https://raw.githubusercontent.com/homelab-alpha/openssl/refs/heads/dev/v1.0.0/ml-dsa-migration/scripts/certificate/cert_server.sh
