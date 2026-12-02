---
title: "Verplaatsen en meteen naar de map gaan (mvg.sh)"
linkTitle: "mvg.info"
description:
  "Deze documentatie legt het script `mvg.sh` van Homelab-Alpha uitgebreid uit.
  Het script verplaatst een bestand of map naar een opgegeven doel en maakt
  daarna de nieuwe locatie de werkmap. Het controleert de bron en het doel, en
  kan zijn eigen gegevens aanvullen als die ontbreken."
url: "shell-script/functie-info/mvg"
lastmod: "2026-12-01T14:58:35+01:00"
aliases:
  - "/shell-script/function-info/mvg/"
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
  - shell-scripting
  - bestandsbeheer
  - automatisering
  - linux
keywords:
  - shellscript
  - bestanden verplaatsen
  - mappenbeheer
  - Bash-functie
  - scriptmetadata
  - automatiseringstools
  - Linux-commando's

weight: 10107

toc: true
katex: true
---

<!-- textlint-disable terminology -->
<!-- The terminology rules are for English; this page is Dutch. -->

{{% alert context="primary" %}}
Claude heeft bijgedragen aan dit document. Wees daarom voorzichtig met de
informatie hier en controleer die zo nodig. {{% /alert %}}

Als je een projectmap verplaatst, wil je er meestal achteraan. De functie `mvg`
verplaatst een bestand of map naar een bestaande map en gaat daarna de
verplaatste map in, of die bestaande map als je één bestand verplaatst.

Gebruik haar om bestanden en mappen te ordenen zonder het pad twee keer te
typen. Mislukt een stap, dan blijft je shell open.

## Scriptgegevens {#script-metadata}

- **Bestandsnaam**: `mvg.sh`
- **Auteur**: GJS (homelab-alpha)
- **Datum**: 1 december 2026
- **Versie**: 1.1
- **Beschrijving**: dit script verplaatst een bestand of map naar een opgegeven
  doel en gaat daarna naar de doelmap.
- **RAW-script**: [mvg.sh]

## Functie: `mvg` {#function-mvg}

De functie `mvg` is de kern van het script. Dit doet ze, stap voor stap:

### Controle van de argumenten {#argument-check}

```bash
if [ $# -ne 2 ]; then
  echo "Usage: mvg source destination"
  return 1
fi
```

Het script controleert eerst of er precies twee argumenten zijn opgegeven (de
bron en het doel). Zo niet, dan toont het een gebruiksmelding en stopt de
functie met status `1`.

### Variabelen toewijzen {#variable-assignment}

```bash
local source="$1"
local destination="$2"
```

Het script wijst het eerste argument toe aan `source` en het tweede aan
`destination`.

### Controleren of de bron bestaat {#source-existence-check}

```bash
if [ ! -e "$source" ]; then
  echo "Source does not exist: $source"
  return 1
fi
```

Het controleert met de vlag `-e` of de bron bestaat. Bestaat de bron niet, dan
toont het een foutmelding en stopt de functie met status `1`.

### Controleren of het doel geldig is {#destination-validity-check}

```bash
if [ ! -d "$destination" ]; then
  echo "Destination is not a directory: $destination"
  return 1
fi
```

Het controleert met de vlag `-d` of het doel bestaat en een map is. Is het doel
geen map, dan toont het een foutmelding en stopt de functie met status `1`.

### Verplaatsen en naar de map gaan {#move-and-enter-directory}

```bash
# Move the source
local name
name=$(basename "$source")
mv "$source" "$destination" || return 1

# Enter the moved directory, or the destination directory for a file
if [ -d "$destination/$name" ]; then
  cd "$destination/$name" || return 1
else
  cd "$destination" || return 1
fi
```

Slagen beide controles, dan verplaatst de functie de bron met `mv`. Daarna gaat
ze de verplaatste map in, of de doelmap bij één bestand. Mislukt een stap, dan
geeft ze `1` terug.

## Conclusie {#conclusion}

De functie combineert verplaatsen en van map wisselen in één commando.

[mvg.sh]:
  https://raw.githubusercontent.com/homelab-alpha/shell-script/main/functions/mvg.sh
