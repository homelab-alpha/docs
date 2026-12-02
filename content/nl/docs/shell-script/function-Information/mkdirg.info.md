---
title: "Een map maken en er direct in gaan (mkdirg.sh)"
linkTitle: "mkdirg.info"
description:
  "Een shellfunctie die een map maakt als die nog niet bestaat en erin gaat. Het
  script controleert het aantal argumenten en of de map al bestaat, en handelt
  fouten netjes af. Daarnaast controleert en vult het de gegevens in de
  commentaarregels van het script aan."
url: "shell-script/functie-info/mkdirg"
lastmod: "2026-12-01T14:58:35+01:00"
aliases:
  - "/shell-script/function-info/mkdirg/"
icon: "code"

params:
  author:
    name: "Homelab-Alpha"
    email: ""

categories:
  - Shell Script
series:
  - Function Information
tags:
  - Shell Scripting
  - Bash Function
  - Directory Management
  - Script Documentation
  - Automation
keywords:
  - mkdirg
  - bash script
  - shell function
  - directory creation
  - scripting
  - automation
  - metadata verification

weight: 10106

toc: true
katex: true
---

<!-- textlint-disable terminology -->
<!-- The terminology rules are for English; this page is Dutch. -->

{{% alert context="primary" %}}
Claude heeft bijgedragen aan dit document. Wees daarom voorzichtig met de
informatie hier en controleer die zo nodig. {{% /alert %}}

Een map maken en er daarna in gaan kost twee commando's. De functie `mkdirg`
doet beide, inclusief ontbrekende bovenliggende mappen.

Gebruik haar wanneer je een nieuw project of een nieuwe werkmap begint. Bestaat
de map al, dan meldt de functie dat en doet ze niets.

## Scriptgegevens {#script-metadata}

- **Bestandsnaam**: `mkdirg.sh`
- **Auteur**: GJS (homelab-alpha)
- **Datum**: 1 december 2026
- **Versie**: 1.1
- **Beschrijving**: dit script maakt een map als die nog niet bestaat en gaat
  erin.
- **RAW-script**: [mkdirg.sh]

## Definitie van de functie {#function-definition}

Het script definieert de functie `mkdirg`:

```bash
function mkdirg() {
```

## Controle van de argumenten {#argument-check}

De functie controleert eerst of er precies één argument is opgegeven, de naam
van de map die moet worden gemaakt:

```bash
  # Check if the correct number of arguments is provided
  if [ $# -ne 1 ]; then
    echo "Usage: mkdirg directory_name"
    return 1
  fi
```

Is het aantal argumenten niet precies één, dan toont ze een gebruiksmelding en
geeft ze status 1 terug, wat een fout aangeeft.

## De mapnaam bewaren {#directory-name-storage}

De opgegeven mapnaam wordt in een lokale variabele bewaard:

```bash
  # Store the directory name provided as an argument
  local directory_name="$1"
```

## Controleren of de map bestaat {#directory-existence-check}

Het script controleert of de map al bestaat:

```bash
  # Check if the directory already exists
  if [ -d "$directory_name" ]; then
    echo "Directory already exists: $directory_name"
    return 1
  fi
```

Bestaat de map al, dan toont het een melding en geeft het status 1 terug.

## De map maken en erin gaan {#directory-creation-and-navigation}

Bestaat de map nog niet, dan maakt het de map en gaat het erin:

```bash
  # Create the directory and navigate into it
  mkdir -p "$directory_name" && cd "$directory_name" || return 1
}
```

Het commando `mkdir -p` maakt ook ontbrekende bovenliggende mappen. De functie
wisselt alleen van map als dat lukt. Mislukt een stap, dan geeft ze `1` terug en
blijft je shell open.

## Conclusie {#conclusion}

De functie maakt een map en gaat erin met één commando.

[mkdirg.sh]:
  https://raw.githubusercontent.com/homelab-alpha/shell-script/main/functions/mkdirg.sh
