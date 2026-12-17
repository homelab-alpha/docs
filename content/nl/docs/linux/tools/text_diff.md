---
title: "Tekstvergelijker"
description:
  "Hoe de tekstvergelijker werkt: hoe hij teksten vergelijkt, welke talen hij
  kleurt, wat de statistieken tellen en wat elke conversie ondersteunt."
url: "linux/hulpmiddelen/tekstvergelijker"
lastmod: "2026-12-17T09:30:00+00:00"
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
  - Markdown
  - JSON
  - YAML
keywords:
  - tekstvergelijker
  - twee teksten vergelijken
  - markdown naar html
  - json naar yaml
  - base64 decoderen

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
naar hun taal, telt wat erin staat en zet een tekst om naar een ander formaat.
Alles draait in je browser: de teksten worden nergens heen gestuurd en komen
niet in de adresbalk.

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

## Conversies

Kies de tekst (origineel of gewijzigd) en een conversie; het resultaat heeft een
kopieerknop. Het hulpmiddel stelt een conversie voor die bij de taal van de
tekst past.

| Conversie                  | Ondersteunt                                                   |
| -------------------------- | ------------------------------------------------------------- |
| Markdown → HTML            | Koppen, alinea's, lijsten, citaten, code, links, vet en meer  |
| Markdown → platte tekst    | De tekst zonder Markdown-tekens; links houden hun URL         |
| HTML → Markdown            | Koppen, alinea's, lijsten, links, afbeeldingen, code, nadruk  |
| HTML → platte tekst        | De tekst, met regeleinden voor blokken; zonder scripts        |
| JSON → YAML                | Elke JSON-waarde; strings krijgen aanhalingstekens waar nodig |
| YAML → JSON                | Mappings, lijsten, waarden, strings, `[a, b]`, commentaar     |
| JSON → opgemaakt / compact | JSON met twee spaties inspringing, of op één regel            |
| Tekst ↔ Base64             | UTF-8-tekst; decoderen leest ook Base64URL en zonder padding  |
| Tekst ↔ URL-gecodeerd      | Procentcodering, zoals in een querystring; `+` wordt spatie   |

De converters dekken de gangbare syntaxis, niet alles:

- Markdown → HTML zet geen tabellen, geneste lijsten of HTML in de Markdown om;
  HTML in de tekst wordt ge-escaped. Een `javascript:`- of `data:`-link wordt
  `#`.
- YAML → JSON leest geen anchors (`&`, `*`), tags (`!`), bloktekst (`|` en `>`)
  of meer documenten in één tekst. Het hulpmiddel zegt dan op welke regel het
  stopte.

## Tips

- Vergelijk twee versies van een Docker Compose-bestand om te zien wat een
  update verandert, zoals een image-tag of een poort.
- Zet **Witruimte negeren** aan wanneer een bestand alleen anders is opgemaakt.
- Gebruik eerst **JSON → opgemaakte JSON** op beide teksten wanneer een
  JSON-bestand op één regel staat; dan toont de vergelijking elke gewijzigde
  waarde.
