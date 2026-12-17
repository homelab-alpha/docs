---
title: "Tekstvergelijker"
description:
  "Hoe de tekstvergelijker werkt: hoe hij teksten vergelijkt, welke talen hij
  kleurt, wat de statistieken tellen en hoe je hem op volledig scherm gebruikt."
url: "linux/hulpmiddelen/tekstvergelijker"
lastmod: "2026-12-17T12:20:00+00:00"
aliases:
  - "/linux/tools/text-diff/"
icon: "difference"

params:
  author:
    name: "Homelab-Alpha"
    email: ""

categories:
  - Linux
series:
  - Linux
tags:
  - diff
  - tekst
  - code
keywords:
  - tekstvergelijker
  - twee teksten vergelijken
  - online diff
  - code vergelijken
  - woordverschillen

weight: 8205

toc: true
---

<!-- textlint-disable terminology -->
<!-- The terminology rules are for English; this page is Dutch. -->

{{% alert context="primary" %}}
Claude heeft bijgedragen aan dit document. Wees daarom voorzichtig met de
informatie hier en controleer die zo nodig. {{% /alert %}}

## Hulpmiddel

De [tekstvergelijker](../../../text_diff.md) vergelijkt twee teksten, kleurt ze
naar hun taal en telt wat erin staat. Om een tekst naar een ander formaat om te
zetten, gebruik je de [tekstconverter](text_converter.md). Alles draait in je
browser: de teksten worden nergens heen gestuurd en komen niet in de adresbalk.

## Teksten vergelijken

Het hulpmiddel vergelijkt de teksten per regel met het Myers-algoritme, de
methode van `git diff`. Zo toont het de kleinste set toegevoegde en verwijderde
regels.

- **Naast elkaar** toont het origineel links en de gewijzigde tekst rechts. Een
  verwijderde regel en de toegevoegde regel die hem vervangt staan op één rij,
  en de gewijzigde woorden erin zijn gemarkeerd.
- **Onder elkaar** toont één kolom met `−` voor een verwijderde regel en `+`
  voor een toegevoegde regel, zoals in een patch.
- **Witruimte negeren** ziet regels als gelijk wanneer alleen hun spaties
  verschillen: inspringing, spaties aan het eind of meer spaties achter elkaar.

Lange reeksen ongewijzigde regels worden ingeklapt, met drie regels context rond
elke wijziging. Kies de ingeklapte rij om de regels te tonen.

De vergelijking heeft grenzen, zodat de pagina snel blijft:

- Ze vergelijkt teksten tot 5.000 regels. Een langere tekst krijgt een melding;
  de statistieken en conversies werken nog wel.
- Ze zoekt tot 2.000 gewijzigde regels. Bij meer wijzigingen staat het
  gewijzigde deel als één verwijderd en één toegevoegd blok.
- Ze markeert tot 400 gewijzigde woorden in een regel; bij meer markeert ze de
  hele regel, zoals bij een JSON-bestand op één regel.

## Talen

Het hulpmiddel herkent de taal van elke tekst en kleurt die in de kleuren van de
codeblokken op deze site:

| Taal         | Herkend aan                                                   |
| ------------ | ------------------------------------------------------------- |
| JSON         | De hele tekst is geldige JSON                                 |
| HTML         | Begint met een tag of doctype en heeft een sluittag           |
| Dockerfile   | Een `FROM`-regel en instructies zoals `RUN` of `COPY`         |
| YAML         | De meeste regels zijn `sleutel: waarde` of `- item`           |
| TOML / INI   | `[secties]` en regels met `sleutel = waarde`                  |
| Markdown     | Koppen (`#`), codeblokken, of lijsten met links of vet        |
| Python       | Regels met `def`, `class` of `import`, of een Python-shebang  |
| SQL          | Opdrachten zoals `SELECT`, `INSERT INTO` of `CREATE`          |
| JavaScript   | `const`, `let`, `function`, pijlfuncties of `import ... from` |
| CSS          | Regels met een selector en regels met `eigenschap: waarde;`   |
| Bash         | Een shell-shebang of regels met bekende commando's zoals `cd` |
| Platte tekst | Al het andere                                                 |

De kleuren werken per regel: commentaar of een string over meer regels krijgt
alleen op de eerste regel kleur.

## Statistieken

| Telling | Wat het telt                                                        |
| ------- | ------------------------------------------------------------------- |
| Tekens  | Unicode-tekens; een emoji of `é` telt als één                       |
| Woorden | Reeksen tekens tussen spaties of regeleinden                        |
| Regels  | Regels van de tekst; een lege tekst heeft er geen                   |
| Grootte | Bytes in UTF-8, de codering van de meeste bestanden; `é` is 2 bytes |

De laatste kolom toont het verschil van het origineel naar de gewijzigde tekst.

## Volledig scherm

Kies **Volledig scherm** boven de vergelijking om die op het hele scherm te
tonen, met de weergave, **Witruimte negeren** en de telling bovenaan. Kies
**Volledig scherm sluiten** of druk op Escape om terug te gaan. De knop staat er
alleen als de browser volledig scherm ondersteunt; Safari op de iPhone doet dat
niet.

## Tips

- Vergelijk twee versies van een Docker Compose-bestand om te zien wat een
  update verandert, zoals een image-tag of een poort.
- Zet **Witruimte negeren** aan wanneer een bestand alleen anders is opgemaakt.
- Staat een JSON-bestand op één regel, maak dan eerst beide teksten op met
  **JSON → opgemaakte JSON** in de [tekstconverter](text_converter.md); dan
  toont de vergelijking elke gewijzigde waarde.
