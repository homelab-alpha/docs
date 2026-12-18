---
title: "ULID-generator"
description:
  "Hoe de ULID-generator werkt: wat een ULID bevat, hoe monotone ULID's hun
  volgorde houden, hoe je er een ontleedt en wanneer je een ULID kiest."
url: "linux/hulpmiddelen/ulid-generator"
lastmod: "2026-12-18T06:30:00+00:00"
aliases:
  - "/linux/tools/ulid-generator/"
icon: "schedule"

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
  - ULID
  - identificatie
keywords:
  - ulid generator
  - monotone ulid
  - ulid ontleden
  - ulid naar uuid
  - sorteerbare id

weight: 8209

toc: true
---

<!-- textlint-disable terminology -->
<!-- The terminology rules are for English; this page is Dutch. -->

{{% alert context="primary" %}}
Claude heeft bijgedragen aan dit document. Wees daarom voorzichtig met de
informatie hier en controleer die zo nodig. {{% /alert %}}

## Hulpmiddel

De [ULID-generator](../../../ulid_generator.md) maakt ULID's, tot 500 tegelijk,
als tekst, JSON of YAML. Hij ontleedt ook een ULID: het tijdstip waarop hij is
gemaakt, het willekeurige deel en dezelfde 128 bits als UUID. Elke wijziging
maakt meteen nieuwe ULID's.

## Wat een ULID bevat

Een ULID (Universally Unique Lexicographically Sortable Identifier) is 128 bits:
48 bits Unix-tijd in milliseconden en 80 willekeurige bits, geschreven als 26
tekens van Crockford's Base32.

```text
 01ARZ3NDEK      TSV4RRFFQ69G5FAV
|----------|    |----------------|
 time (48 bits)  random (80 bits)
```

Crockford's Base32 gebruikt `0` tot `9` en de letters zonder `I`, `L`, `O` en
`U`, zodat een ULID geen tekens heeft die op elkaar lijken en geen woorden per
ongeluk vormt. Het eerste teken is `0` tot `7`: de grootste ULID is
`7ZZZZZZZZZZZZZZZZZZZZZZZZZ`, in het jaar 10889.

## Monotone ULID's

ULID's sorteren als gewone tekst op tijd. Binnen één milliseconde bepalen de
willekeurige delen de volgorde. Met **Monotoon** aan (de standaard) krijgt een
ULID uit dezelfde milliseconde als de vorige het willekeurige deel van die
vorige plus 1, zodat de ULID's sorteren in de volgorde waarin ze zijn gemaakt.
Als het willekeurige deel zou overlopen (na 2^80 ULID's in één milliseconde),
gaat de volgende ULID naar de volgende milliseconde.

Met Monotoon uit krijgt elke ULID nieuwe willekeurige bits; ULID's uit dezelfde
milliseconde sorteren dan in een willekeurige volgorde.

## Opties

- **Kleine letters**: de specificatie schrijft ULID's in hoofdletters; de
  ontleder leest beide.
- **Uitvoer**: één ULID per regel (RAW), een JSON-array of een YAML-lijst.
- **Aantal**: 1 tot 500, standaard 5.

## ULID of UUID

| Nodig                                        | Kies          |
| -------------------------------------------- | ------------- |
| ID's die op tijd sorteren, kort en leesbaar  | ULID          |
| ID's die op tijd sorteren, in een UUID-kolom | UUID versie 7 |
| ID's die niets over de tijd verraden         | UUID versie 4 |

Een ULID en een UUID versie 7 bevatten hetzelfde soort gegevens. De ontleder
toont de ULID als UUID, zodat je hem in een databasekolom van het type UUID kunt
bewaren; die UUID is geen geldige versie 7-UUID, omdat de versie- en variantbits
willekeurig zijn. Zie de [UUID-generator](uuid_generator.md).

## Wat een ULID verraadt

Een ULID is een kenmerk, geen geheim. Iedereen met een ULID kan het tijdstip
lezen waarop hij is gemaakt, tot op de milliseconde. Gebruik een ULID niet als
wachtwoord, API-sleutel of sessietoken; gebruik daarvoor de
[tokengenerator](token_generator.md).

## Privacy en veiligheid

Het hulpmiddel volgt de regels van de beveiligingshulpmiddelen: willekeurige
bits komen uit `crypto.getRandomValues`, en het draait in je browser, verstuurt
niets, slaat niets op, zet niets in de adresbalk, wist zijn waarden als je de
pagina verlaat en start niet binnen een frame van een andere website.
