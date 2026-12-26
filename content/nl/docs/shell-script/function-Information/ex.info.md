---
title: "Elk archief met één commando uitpakken (ex.sh)"
linkTitle: "ex.info"
description:
  "De shellfunctie ex pakt elk gangbaar archiefformaat uit: ze herkent het
  bestandstype en kiest het juiste commando."
url: "shell-script/functie-info/ex"
lastmod: "2026-12-26T09:21:00+00:00"
aliases:
  - "/shell-script/function-info/ex/"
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
  - shell
  - script
  - uitpakken
  - archief
  - automatisering
  - opdrachtregel
  - linux
  - unix
keywords:
  - shellscript
  - archieven uitpakken
  - bestanden uitpakken
  - tar
  - zip
  - gzip
  - bzip2
  - rar
  - automatiseringstools
  - opdrachtregeltools

weight: 10104

toc: true
---

<!-- textlint-disable terminology -->
<!-- The terminology rules are for English; this page is Dutch. -->

{{% alert context="primary" %}}
Claude heeft bijgedragen aan dit document. Wees daarom voorzichtig met de
informatie hier en controleer die zo nodig. {{% /alert %}}

Elk archiefformaat heeft zijn eigen commando en opties. De functie `ex` kijkt
naar de bestandsextensie en start het bijbehorende programma, voor formaten
zoals tar, gzip, bzip2, zip en rar.

Gebruik haar als je niet wilt onthouden hoe je elk formaat uitpakt. Het
programma voor dat formaat, zoals `unzip` of `unrar`, moet geïnstalleerd zijn.
Wees voorzichtig met archieven uit onbekende bron.

## Scriptgegevens {#script-metadata}

- **Bestandsnaam**: `ex.sh`
- **Auteur**: GJS (homelab-alpha)
- **Datum**: 26 december 2026
- **Versie**: 1.1
- **Beschrijving**: dit script biedt een handige manier om allerlei
  archiefformaten uit te pakken, zoals tar, zip, gzip, bzip2 en rar. Het herkent
  het formaat zelf en kiest de juiste manier van uitpakken.
- **RAW-script**: [ex.sh]

## Declaratie van de functie {#function-declaration}

```bash
# Function: ex
function ex() {
```

Het script definieert de functie `ex`. Deze functie pakt de verschillende
archiefformaten uit.

## Controleren of het bestand bestaat {#file-existence-check}

```bash
  if [ -f "$1" ]; then
```

De functie controleert eerst met de vlag `-f` of het invoerbestand (het eerste
argument `$1`) bestaat.

## Case-statement om het bestandstype te herkennen {#case-statement-for-file-type-detection}

```bash
    # The first pattern that matches wins, so the double extensions (.tar.bz2,
    # .tar.gz, .tar.zip, .pax.Z) come before the single ones (.bz2, .gz, .zip, .Z).
    case "$1" in
```

Het script gebruikt een `case`-statement om het bestandstype te bepalen aan de
hand van de extensie van het invoerbestand.

## De verschillende bestandstypen {#handling-different-file-types}

Elk geval in het `case`-statement behandelt één extensie:

- **`.tar.bz2`**: uitpakken met `tar -jxvf`

  ```bash
    *.tar.bz2) tar -jxvf "$1" ;;
  ```

- **`.tar.gz`**: uitpakken met `tar -zxvf`

  ```bash
    *.tar.gz) tar -zxvf "$1" ;;
  ```

- **`.bz2`**: uitpakken met `bunzip2`

  ```bash
    *.bz2) bunzip2 "$1" ;;
  ```

- **`.dmg`**: de schijfkopie koppelen met `hdiutil`

  ```bash
    *.dmg) hdiutil mount "$1" ;; # macOS disk image: mounted, not extracted
  ```

- **`.gz`**: uitpakken met `gunzip`

  ```bash
    *.gz) gunzip "$1" ;;
  ```

- **`.tar`**: uitpakken met `tar -xvf`

  ```bash
    *.tar) tar -xvf "$1" ;;
  ```

- **`.tbz2`**: uitpakken met `tar -jxvf`

  ```bash
    *.tbz2) tar -jxvf "$1" ;;
  ```

- **`.tgz`**: uitpakken met `tar -zxvf`

  ```bash
    *.tgz) tar -zxvf "$1" ;;
  ```

- **`.tar.zip`**: uitpakken met 7-Zip (`7z`, `7zz` of `7za`), omdat `unzip` de
  AES-versleuteling van `tarzip` niet kan openen

  ```bash
    *.tar.zip) "$(command -v 7z || command -v 7zz || command -v 7za || echo 7z)" x -- "$1" ;; # From tarzip: unzip does not support AES
  ```

- **`.zip` of `.ZIP`**: uitpakken met `unzip`

  ```bash
    *.zip | *.ZIP) unzip "$1" ;;
  ```

- **`.pax`**: uitpakken met `pax`

  ```bash
    *.pax) pax -r <"$1" ;;
  ```

- **`.pax.Z`**: decomprimeren en uitpakken met `uncompress`, doorgegeven aan
  `pax`

  ```bash
    *.pax.Z) uncompress "$1" --stdout | pax -r ;;
  ```

- **`.rar`**: uitpakken met `unrar`

  ```bash
    *.rar) unrar x "$1" ;;
  ```

- **`.Z`**: uitpakken met `uncompress`

  ```bash
    *.Z) uncompress "$1" ;;
  ```

## Niet-ondersteund formaat {#unsupported-file-format}

```bash
    *) echo "$1 cannot be extracted/mounted via ex()" ;;
```

Past de extensie bij geen van de ondersteunde formaten, dan meldt het script dat
het bestand niet kan worden uitgepakt.

## Bestand bestaat niet {#non-existent-file-handling}

```bash
  else
    echo "$1 is not a valid file"
  fi
```

Bestaat het invoerbestand niet, dan meldt het script dat het bestand niet geldig
is.

## Conclusie {#conclusion}

Dit script pakt allerlei archiefformaten goed uit en is zo een handig hulpmiddel
om met gecomprimeerde bestanden te werken.

[ex.sh]:
  https://raw.githubusercontent.com/homelab-alpha/shell-script/main/functions/ex.sh
