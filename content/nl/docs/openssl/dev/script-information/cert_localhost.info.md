---
title: "Een HTTPS-certificaat voor localhost maken (cert_localhost.sh)"
linkTitle: "cert_localhost.info"
description:
  "Maak een ML-DSA-65-servercertificaat voor localhost vanuit je eigen
  certificaatautoriteit, met een ketenbundel en een bundel voor HAProxy."
url: "openssl/dev/script-info/cert-localhost"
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
  - SSL
  - certificaten maken
  - OpenSSL-script
  - beveiliging van localhost
keywords:
  - ML-DSA-certificaat
  - SSL voor localhost
  - OpenSSL-automatisering
  - certificaatondertekeningsverzoek
  - SSL-sleutels maken
  - certificaten controleren
  - HAProxy met SSL
  - certificaatformaat omzetten

weight: 9604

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

Sommige browserfuncties en API's werken alleen via HTTPS, ook tijdens lokale
ontwikkeling. Gebruik dit script voor een localhost-certificaat van je eigen CA,
zodat een ontwikkelserver zonder certificaatwaarschuwingen draait op machines
die je keten vertrouwen.

Dit script maakt een servercertificaat voor localhost met een ML-DSA-65-sleutel,
ondertekend door de tussenliggende certificaatautoriteit. Het maakt ook de
ketenbundel en een bundel voor HAProxy. Het werk doet `cert.sh` in dezelfde map.
Dit script start het met `--role` server `--localhost` en geeft alle andere
opties door.

## Scriptgegevens {#script-metadata}

- **Bestandsnaam**: `cert_localhost.sh`
- **Auteur**: GJS (homelab-alpha)
- **Datum**: 19 december 2026
- **Versie**: 4.0.0
- **Beschrijving**: dit script maakt een servercertificaat met een
  ML-DSA-65-sleutel voor localhost, ondertekend door de tussenliggende
  certificaatautoriteit.
- **RAW-script**: [cert_localhost.sh]

## Gebruik {#usage}

```bash
./cert_localhost.sh [--non-interactive] [--reuse-key] [-h|--help]
```

| Optie               | Betekenis                                                                                                                           |
| :------------------ | :---------------------------------------------------------------------------------------------------------------------------------- |
| `--non-interactive` | Bewaard voor oudere commando's. Het script stelt nooit een vraag.                                                                   |
| `--reuse-key`       | Gebruik de bestaande privésleutel opnieuw in plaats van een nieuwe te maken. De sleutel moet bestaan en een ML-DSA-65-sleutel zijn. |
| `-h`, `--help`      | Toon deze hulp.                                                                                                                     |

De alias is `new-cert-localhost`.

De Common Name is localhost.

## Opmerkingen {#notes}

- De certificaten zijn voor een homelab en om te testen.
- Certificaten staan onder `$HOME/tls`.
- Het certificaat dekt localhost, `*.localhost` en 127.0.0.1.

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

exec bash "$script_dir/cert.sh" --role server --localhost "$@"
```

## Conclusie {#conclusion}

Dit script maakt een servercertificaat voor localhost met een ML-DSA-65-sleutel,
ondertekend door de tussenliggende certificaatautoriteit.

[cert_localhost.sh]:
  https://raw.githubusercontent.com/homelab-alpha/openssl/refs/heads/dev/v1.0.0/ml-dsa-migration/scripts/certificate/cert_localhost.sh
