---
title: "Case-converter"
description:
  "Hoe de case-converter werkt: hoe hij de woorden in een tekst vindt, hoe elke
  notatie eruitziet en waar de notaties worden gebruikt."
url: "linux/hulpmiddelen/case-converter"
lastmod: "2026-12-17T08:00:00+00:00"
aliases:
  - "/linux/tools/case-converter/"
icon: "text_fields"

params:
  author:
    name: "Homelab-Alpha"
    email: ""

categories:
  - Linux
series:
  - Linux
tags:
  - naamgeving
  - programmeren
  - tekst
keywords:
  - case-converter
  - camelCase snake_case kebab-case
  - naamgevingsconventies
  - title case
  - hoofdletters omzetten

weight: 8204

toc: true
---

<!-- textlint-disable terminology -->
<!-- The terminology rules are for English; this page is Dutch. -->

{{% alert context="primary" %}}
Claude heeft bijgedragen aan dit document. Wees daarom voorzichtig met de
informatie hier en controleer die zo nodig. {{% /alert %}}

## Converter

De [case-converter](../../../case_converter.md) schrijft een tekst in 19
notaties tegelijk, elk met een kopieerknop. De tekst blijft in je browser; hij
komt niet in de adresbalk en wordt nergens heen gestuurd.

## Hoe hij de woorden vindt

De meeste notaties splitsen de tekst eerst in woorden. Een nieuw woord begint:

- Na elk teken dat geen letter of cijfer is, zoals een spatie, `_`, `-`, `.` of
  `/`.
- Waar een kleine letter of een cijfer wordt gevolgd door een hoofdletter:
  `userAccount` wordt `user` en `account`.
- Voor de laatste hoofdletter van een reeks hoofdletters die wordt gevolgd door
  een kleine letter: `HTTPServer` wordt `http` en `server`.

Zo kun je van de ene notatie naar de andere omzetten, bijvoorbeeld
`MAX_RETRY_COUNT` naar `maxRetryCount`. Letters buiten ASCII, zoals `é`, blijven
deel van hun woord.

Lowercase, Uppercase, Inversecase, Mockingcase en Reversecase splitsen de tekst
niet: ze houden elk teken, ook spaties en leestekens.

## De notaties

### Tekst

| Notatie      | Voorbeeld                          | Gebruik                         |
| ------------ | ---------------------------------- | ------------------------------- |
| Lowercase    | `lorem ipsum dolor sit amet`       | Gewone tekst, tags              |
| Uppercase    | `LOREM IPSUM DOLOR SIT AMET`       | Koppen, nadruk                  |
| Sentencecase | `Lorem ipsum dolor sit amet`       | Zinnen, labels in een interface |
| Capitalcase  | `Lorem Ipsum Dolor Sit Amet`       | Elk woord met een hoofdletter   |
| Titlecase    | `A Guide to the Linux File System` | Engelse titels                  |
| Nocase       | `lorem ipsum dolor sit amet`       | Alleen woorden, geen leestekens |

Titlecase volgt Engelse regels: korte woorden zoals `a`, `and`, `of` en `the`
blijven klein, behalve als eerste of laatste woord. Voor Nederlandse tekst past
Sentencecase meestal beter.

### Code

| Notatie    | Voorbeeld                | Gebruik                              |
| ---------- | ------------------------ | ------------------------------------ |
| Camelcase  | `loremIpsumDolorSitAmet` | Variabelen in JavaScript, Java en Go |
| Pascalcase | `LoremIpsumDolorSitAmet` | Klassen en typen                     |
| Flatcase   | `loremipsumdolorsitamet` | Pakketnamen, zoals in Java           |

### Met een scheidingsteken

| Notatie      | Voorbeeld                    | Gebruik                                |
| ------------ | ---------------------------- | -------------------------------------- |
| Snakecase    | `lorem_ipsum_dolor_sit_amet` | Python, databasekolommen               |
| Constantcase | `LOREM_IPSUM_DOLOR_SIT_AMET` | Constanten, omgevingsvariabelen        |
| Paramcase    | `lorem-ipsum-dolor-sit-amet` | URL's, bestandsnamen, CSS (kebab-case) |
| Headercase   | `Lorem-Ipsum-Dolor-Sit-Amet` | HTTP-headers (Train-Case)              |
| Cobolcase    | `LOREM-IPSUM-DOLOR-SIT-AMET` | COBOL                                  |
| Dotcase      | `lorem.ipsum.dolor.sit.amet` | Configuratiesleutels, pakketnamen      |
| Pathcase     | `lorem/ipsum/dolor/sit/amet` | Paden in een bestandssysteem of URL    |

### Speels

| Notatie     | Voorbeeld                     | Wat het doet                           |
| ----------- | ----------------------------- | -------------------------------------- |
| Inversecase | `Hello World` → `hELLO wORLD` | Wisselt hoofdletters en kleine letters |
| Mockingcase | `LoReM IpSuM DoLoR SiT AmEt`  | Afwisselend hoofdletter en kleine      |
| Reversecase | `tema tis rolod muspi merol`  | Schrijft de tekst van achter naar voor |

## Tips

- Omgevingsvariabelen in een Docker Compose-bestand zijn meestal Constantcase:
  `POSTGRES_PASSWORD`. Namen van services en containers zijn meestal Paramcase
  of Snakecase.
- Bestandsnamen in deze repository zijn kleine letters met underscores
  (Snakecase) en mapnamen kleine letters met koppeltekens (Paramcase).
- Een notatie met alleen kleine letters verliest de hoofdletters van
  afkortingen: `HTTPServer` wordt `httpServer` in Camelcase, niet `HTTPServer`.
