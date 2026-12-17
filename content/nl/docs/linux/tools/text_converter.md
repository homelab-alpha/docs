---
title: "Tekstconverter"
description:
  "Hoe de tekstconverter werkt: welke conversies er zijn, wat elke conversie
  ondersteunt, hoe hij een conversie kiest en hoe je terug omzet."
url: "linux/hulpmiddelen/tekstconverter"
lastmod: "2026-12-17T12:20:00+00:00"
aliases:
  - "/linux/tools/text-converter/"
icon: "transform"

params:
  author:
    name: "Homelab-Alpha"
    email: ""

categories:
  - Linux
series:
  - Linux
tags:
  - tekst
  - Markdown
  - JSON
  - YAML
keywords:
  - markdown naar html
  - html naar markdown
  - json naar yaml
  - yaml naar json
  - base64 decoderen

weight: 8206

toc: true
---

<!-- textlint-disable terminology -->
<!-- The terminology rules are for English; this page is Dutch. -->

{{% alert context="primary" %}}
Claude heeft bijgedragen aan dit document. Wees daarom voorzichtig met de
informatie hier en controleer die zo nodig. {{% /alert %}}

## Hulpmiddel

De [tekstconverter](../../../text_converter.md) zet de tekst links om naar het
resultaat rechts terwijl je typt. Alles draait in je browser: de tekst wordt
nergens heen gestuurd en komt niet in de adresbalk. Om twee teksten te
vergelijken, gebruik je de [tekstvergelijker](text_diff.md).

## Hoe het werkt

- **Conversie**: kies een conversie in de lijst. Zolang je er geen kiest, stelt
  het hulpmiddel er een voor die bij de herkende taal past: Markdown → HTML,
  HTML → Markdown, JSON → YAML of YAML → JSON.
- **Resultaat als invoer**: zet het resultaat in de invoer en kiest de
  omgekeerde conversie, zoals HTML → Markdown na Markdown → HTML. Een conversie
  naar platte tekst heeft geen omgekeerde; die blijft zoals ze is.
- **Kopiëren**: de knop naast het resultaat kopieert het.
- **Statistieken**: de tekens, woorden, regels en grootte van de invoer en het
  resultaat, met het verschil. Zie [Statistieken](text_diff.md#statistieken) bij
  de tekstvergelijker voor wat ze tellen.

De invoer en het resultaat krijgen kleuren naar hun taal, net als in de
tekstvergelijker.

## Conversies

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

- Zet een Docker Compose-bestand om naar JSON om de opbouw te controleren, of
  JSON van een API naar YAML om het makkelijker te lezen.
- Maak een JSON-bestand op één regel eerst op met **JSON → opgemaakte JSON**
  voordat je het vergelijkt in de [tekstvergelijker](text_diff.md).
- Decodeer een Base64-waarde uit een Kubernetes-secret of een
  configuratiebestand met **Base64 → tekst**.
