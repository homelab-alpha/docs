---
title: "Kopiëren en meteen naar de map gaan (cpg.sh)"
linkTitle: "cpg.info"
description:
  "Het script cpg.info biedt de veelzijdige functie 'cpg' om bestanden of mappen
  van een bron naar een doel te kopiëren, losse bestanden en mappen, ook
  recursief. Ontdek hoe het werkt en hoe het bestandsbeheer eenvoudiger maakt."
url: "shell-script/functie-info/cpg"
lastmod: "2026-12-01T14:58:35+01:00"
aliases:
  - "/shell-script/function-info/cpg/"
icon: "code"

params:
  author:
    name: "Homelab-Alpha"
    email: ""

categories:
  - Shell Script
series:
  - Functie-informatie
tags:
  - Shell Script
  - bestandsbeheer
  - bestanden kopiëren
  - mappen kopiëren
  - recursief kopiëren
  - scripting
  - Bash-script
  - functie
keywords:
  - cpg.info
  - shellscript
  - bestandsbeheer
  - bestanden kopiëren
  - mappen kopiëren
  - recursief kopiëren
  - Bash-script
  - functie-informatie

weight: 10101

toc: true
katex: true
---

<!-- textlint-disable terminology -->
<!-- The terminology rules are for English; this page is Dutch. -->

{{% alert context="primary" %}}
Claude heeft bijgedragen aan dit document. Wees daarom voorzichtig met de
informatie hier en controleer die zo nodig. {{% /alert %}}

Na het kopiëren van een map wil je vaak in de kopie verder werken. De functie
`cpg` kopieert een bestand of map, en bij een map gaat ze ook meteen de nieuwe
kopie in.

Gebruik haar in je dagelijkse werk in de shell, waar je anders `cp -r` en daarna
`cd` zou typen. Bij een map moet de bestemming een bestaande map zijn.

## Scriptgegevens {#script-metadata}

- **Bestandsnaam**: `cpg.sh`
- **Auteur**: GJS (homelab-alpha)
- **Datum**: 1 december 2026
- **Versie**: 1.1
- **Beschrijving**: het script biedt de functie `cpg` om bestanden of mappen van
  een bron naar een doel te kopiëren; losse bestanden en mappen, recursief.
- **RAW-script**: [cpg.sh]

## Functie: cpg {#function-cpg}

Het belangrijkste deel van dit script is de functie `cpg`. Laten we stap voor
stap bekijken wat die doet.

## Definitie en controle van de argumenten {#definition-and-argument-check}

```bash
function cpg() {
  if [ $# -ne 2 ]; then
    echo "Usage: cpg source destination"
    return 1
  fi
```

Hier wordt de functie `cpg` gedefinieerd. Eerst controleert ze of er precies 2
argumenten zijn meegegeven. Zo niet, dan toont ze een gebruiksmelding
(`Usage: cpg source destination`) en geeft ze een foutstatus (`1`) terug.

## Variabelen toewijzen {#variables-assignment}

```bash
  local source="$1"
  local destination="$2"
```

Het script wijst het eerste argument toe aan de variabele `source` en het tweede
aan de variabele `destination`. Dat maakt de code leesbaarder en makkelijker om
mee te werken.

## Mapcontrole en recursief kopiëren {#directory-check-and-recursive-copy}

```bash
  if [ -d "$source" ]; then
    if [ -d "$destination" ]; then
      cp -r "$source" "$destination" && cd "$destination/$(basename "$source")" || return 1
    else
      echo "Destination is not a directory: $destination"
      return 1
    fi
  else
    cp "$source" "$destination"
  fi
}
```

Daarna controleert het script met de vlag `-d` of `source` een map is. Is
`source` een map, dan controleert het of `destination` ook een map is. Klopt dat
allebei, dan kopieert het de map `source` recursief naar `destination` met
`cp -r`. Na het kopiëren gaat het met `cd` naar de zojuist gekopieerde map in
`destination`. Mislukt dat, dan geeft de functie `1` terug en blijft je shell
open.

## Een los bestand kopiëren {#single-file-copy}

Is `source` geen map, dan kopieert het script het bestand `source` gewoon naar
`destination` met `cp`.

## Foutafhandeling {#error-handling}

Het script heeft eenvoudige foutafhandeling. Is `destination` geen map terwijl
`source` wel een map is, dan toont het een foutmelding
(`Destination is not a directory: $destination`) en geeft het een foutstatus
(`1`) terug.

## Conclusie {#conclusion}

Samengevat doet de functie `cpg` in het script `cpg.sh` het volgende:

1. **Controleert het aantal argumenten**: zorgt dat er precies twee argumenten
   zijn.
2. **Wijst variabelen toe**: bewaart de argumenten in `source` en `destination`.
3. **Verwerkt mappen**:
   - Zijn `source` en `destination` allebei mappen, dan kopieert ze `source`
     recursief naar `destination` en gaat ze naar de gekopieerde map.
   - Is `destination` geen map, dan toont ze een fout en geeft ze `1` terug.
4. **Verwerkt bestanden**: is `source` een bestand, dan kopieert ze het bestand
   naar `destination`.

Deze functie is een handig hulpmiddel om eenvoudig bestanden en mappen te
kopiëren, ook als mappen recursief moeten worden gekopieerd.

[cpg.sh]:
  https://raw.githubusercontent.com/homelab-alpha/shell-script/main/functions/cpg.sh
