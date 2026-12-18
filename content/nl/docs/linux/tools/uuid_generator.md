---
title: "UUID-generator"
description:
  "Hoe de UUID-generator werkt: de UUID-versies van RFC 9562, welke je kiest,
  hoe versie 3 en 5 een namespace gebruiken en wat een UUID verraadt."
url: "linux/hulpmiddelen/uuid-generator"
lastmod: "2026-12-18T06:10:00+00:00"
aliases:
  - "/linux/tools/uuid-generator/"
icon: "fingerprint"

params:
  author:
    name: "Homelab-Alpha"
    email: ""

categories:
  - Linux
series:
  - Linux
tags:
  - beveiliging
  - UUID
  - identificatie
keywords:
  - uuid generator
  - uuid v4
  - uuid v7
  - uuid v5 namespace
  - uuid ontleden

weight: 8208

toc: true
---

<!-- textlint-disable terminology -->
<!-- The terminology rules are for English; this page is Dutch. -->

{{% alert context="primary" %}}
Claude heeft bijgedragen aan dit document. Wees daarom voorzichtig met de
informatie hier en controleer die zo nodig. {{% /alert %}}

## Hulpmiddel

De [UUID-generator](../../../uuid_generator.md) maakt UUID's zoals RFC 9562 ze
beschrijft, tot 500 tegelijk, als tekst, JSON of YAML. Hij ontleedt ook een
UUID: de versie, de variant en bij versie 1, 6 en 7 het tijdstip waarop hij is
gemaakt. Elke wijziging maakt meteen nieuwe UUID's.

## Versies

| Versie | Wat erin zit                               | Gebruik het voor                          |
| ------ | ------------------------------------------ | ----------------------------------------- |
| v1     | De tijd en een willekeurige node           | Oude systemen die versie 1 vragen         |
| v3     | MD5 van een namespace en een naam          | Oude systemen; kies liever v5             |
| v4     | 122 willekeurige bits                      | De meeste ID's (de standaard)             |
| v5     | SHA-1 van een namespace en een naam        | Altijd dezelfde UUID voor dezelfde naam   |
| v6     | Versie 1 met de tijd vooraan               | ID's op tijdvolgorde op versie 1-systemen |
| v7     | De Unix-tijd in milliseconden en willekeur | Databasesleutels die op tijd sorteren     |
| NIL    | Alleen nullen                              | "Geen waarde"                             |
| Max    | Alleen enen (`f`)                          | Een bovengrens                            |

Kies voor een nieuw systeem versie 4, of versie 7 als de ID's moeten sorteren op
het moment waarop ze zijn gemaakt, zoals primaire sleutels in een database.

## Versie 3 en 5

Versie 3 en 5 zijn niet willekeurig: ze hashen een namespace en een naam, dus
dezelfde invoer geeft altijd dezelfde UUID. Kies een van de namespaces van RFC
9562 (DNS, URL, OID of X.500) of je eigen namespace-UUID, en typ de naam. Met de
DNS-namespace geeft `www.example.com`:

```text
v3  5df41881-3aed-3515-88a7-2f4a814cf09e
v5  2ed6657d-e927-568b-95e1-2665a8aea6a2
```

De naam wordt als UTF-8 gelezen, hoogstens 1.024 tekens. Versie 3 gebruikt MD5
en versie 5 SHA-1. Beide zijn gebroken voor beveiliging, maar een UUID hoeft
niet geheim te zijn; hij moet alleen voor dezelfde invoer hetzelfde resultaat
geven.

## Opties

- **Opmaak**: hoofdletters, zonder streepjes of met accolades (`{…}`, zoals in
  Windows en .NET).
- **Uitvoer**: één UUID per regel (RAW), een JSON-array of een YAML-lijst.
  YAML-strings krijgen aanhalingstekens, omdat een UUID tussen accolades anders
  als mapping wordt gelezen.
- **Aantal**: 1 tot 500, standaard 5. Versie 3 en 5, NIL en Max geven altijd één
  UUID.

## Hoe het werkt

- **Willekeur**: willekeurige bits komen uit `crypto.getRandomValues`, de
  cryptografisch veilige generator van de browser.
- **Versie 1 en 6**: de node is een willekeurig getal met de multicast-bit aan,
  zoals RFC 9562 aanraadt, nooit het MAC-adres van je apparaat. De node en de
  clock sequence zijn willekeurig per bezoek aan de pagina.
- **Volgorde**: UUID's van versie 1, 6 en 7 blijven oplopen, ook als er veel in
  dezelfde milliseconde worden gemaakt. Versie 7 doet dat met een teller van 12
  bits die bij een willekeurige waarde begint (RFC 9562, methode 1).

## Wat een UUID verraadt

Een UUID is een kenmerk, geen geheim. Versie 1, 6 en 7 bevatten het tijdstip
waarop ze zijn gemaakt, dat de ontleder toont; iedereen met de UUID kan het
lezen. Gebruik een UUID niet als wachtwoord, API-sleutel of sessietoken; gebruik
daarvoor de [tokengenerator](token_generator.md).

## Privacy en veiligheid

Het hulpmiddel volgt de regels van de beveiligingshulpmiddelen: het draait in je
browser, verstuurt niets, slaat niets op, zet niets in de adresbalk, wist zijn
waarden als je de pagina verlaat en start niet binnen een frame van een andere
website.

## In een terminal

```bash
# A random UUID (version 4)
uuidgen
cat /proc/sys/kernel/random/uuid

# A time-based UUID (version 1) and a name-based UUID (version 5)
uuidgen --time
uuidgen --sha1 --namespace @dns --name www.example.com

# Version 7 with Python 3.14 or later
python3 -c 'import uuid; print(uuid.uuid7())'
```
