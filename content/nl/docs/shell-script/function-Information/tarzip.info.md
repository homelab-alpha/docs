---
title: "Een zip-archief met wachtwoord maken (tarzip.sh)"
linkTitle: "tarzip.info"
description:
  "De shellfunctie tarzip.sh combineert tar en zip tot een met een wachtwoord
  beveiligd .zip-archief van een map, en controleert het."
url: "shell-script/functie-info/tarzip"
lastmod: "2026-12-26T09:21:00+00:00"
aliases:
  - "/shell-script/function-info/tarzip/"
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
  - Bash
  - archiveren
  - compressie
  - back-up
  - shellscripting
  - tar
  - zip
keywords:
  - tarzip.sh
  - Bash-script
  - bestanden comprimeren
  - mappen archiveren
  - back-upscript
  - shellfunctie
  - Homelab-Alpha
  - tar-commando
  - zip-commando
  - automatische back-up

weight: 10109

toc: true
---

<!-- textlint-disable terminology -->
<!-- The terminology rules are for English; this page is Dutch. -->

{{% alert context="primary" %}}
Claude heeft bijgedragen aan dit document. Wees daarom voorzichtig met de
informatie hier en controleer die zo nodig. {{% /alert %}}

Sommige ontvangers verwachten een zip-bestand in plaats van een tar.gz-archief.
De functie `tarzip` pakt een map in met `tar`, zet dat bestand met een
wachtwoord in een zip-archief dat met AES-256 is versleuteld, en test het
daarna.

Gebruik haar om een map te delen met iemand die zip-bestanden met
AES-versleuteling kan openen, bijvoorbeeld met 7-Zip. Het commando `unzip` kan
dat niet. De naam van het bestand in het archief blijft leesbaar, en de
beveiliging is zo sterk als het wachtwoord. De functie heeft 7-Zip nodig: `7z`,
`7zz` of `7za`.

## Scriptgegevens {#script-metadata}

- **Bestandsnaam**: `tarzip.sh`
- **Auteur**: GJS (homelab-alpha)
- **Datum**: 26 december 2026
- **Versie**: 1.1
- **Beschrijving**: het script biedt de functie `tarzip`, die een tar-archief
  van een opgegeven map maakt en dat met 7-Zip comprimeert tot een .zip-bestand
  dat met AES-256 is versleuteld, met een tijdstempel in de bestandsnaam. Het
  controleert ook het gecomprimeerde bestand.
- **RAW-script**: [tarzip.sh]

Het script is geschreven in Bash en definieert één functie: `tarzip`. Laten we
die stap voor stap bekijken.

## Definitie van de functie en controle van de invoer {#function-definition-and-input-validation}

```bash
function tarzip() {
  local input_folder
  input_folder="$1"

  if [ $# -ne 1 ]; then
    echo "Usage: tarzip <folder>"
    return 1
  fi

  if [ ! -d "$input_folder" ]; then
    echo "Error: '$input_folder' is not a valid directory."
    return 1
  fi

  local cmd
  cmd="$(command -v 7z || command -v 7zz || command -v 7za)"
  if [ -z "$cmd" ]; then
    echo "Error: 7-Zip (7z) is not installed."
    return 1
  fi
```

De functie `tarzip` begint met de lokale variabele `input_folder`, met het
eerste argument van de functie. Ze controleert of er precies één argument is. Zo
niet, dan toont ze een gebruiksmelding en stopt ze met returncode 1. Daarna
controleert ze of het argument een geldige map is. Zo niet, dan toont ze een
foutmelding en stopt ze met returncode 1. Ze stopt ook als 7-Zip niet is
geïnstalleerd.

## Een tijdstempel en bestandsnamen maken {#generating-a-timestamp-and-filenames}

```bash
  local timestamp
  timestamp="$(date +'%b %d, %Y - %H%M%S')"

  local tmp_file
  tmp_file="${input_folder%/} [$timestamp].tar"

  local zip_file
  zip_file="${input_folder%/} [$timestamp].tar.zip"
```

Het script maakt met het commando `date` een tijdstempel in het formaat "Month
Day, Year - HHMMSS". Daarna maakt het de naam van het tijdelijke tar-bestand en
van het uiteindelijke zip-bestand, door de tijdstempel achter de naam van de
invoermap te zetten.

## Het tar-archief maken {#creating-the-tar-archive}

```bash
  echo "Creating .tar archive for $input_folder..."
  tar --create --file="$tmp_file" --verbose "$input_folder" || return 1
```

Het meldt dat het een tar-archief van de invoermap maakt. Het commando `tar`
maakt een tar-archief (`--create`) met de opgegeven bestandsnaam
(`--file="$tmp_file"`) en uitgebreide uitvoer (`--verbose`).

## De grootte van het tar-bestand controleren {#checking-the-tar-file-size}

```bash
  local size
  size=$(stat -c "%s" "$tmp_file" 2>/dev/null)
  [ -z "$size" ] && size=$(stat -f "%z" "$tmp_file" 2>/dev/null)

  echo ""
  echo "Size of $tmp_file: $size bytes"
```

Het haalt de grootte van het tar-bestand op met het commando `stat`, om te
controleren of het bestand goed is gemaakt. Het probeert twee vormen van `stat`
(`-c` en `-f`), zodat het op verschillende systemen werkt.

## Het tar-archief comprimeren en versleutelen {#compressing-and-encrypting-the-tar-archive}

```bash
  # -p without a value lets 7-Zip ask for the password, so it is not in the
  # process list or in the shell history
  echo ""
  echo "Compressing and encrypting .tar using $cmd..."
  if ! "$cmd" a -tzip -mem=AES256 -mx=9 -p -- "$zip_file" "$tmp_file"; then
    command rm -f "$tmp_file" "$zip_file"
    return 1
  fi
  command rm -f "$tmp_file"
```

1. 7-Zip zet het tar-bestand (`$tmp_file`) in een zip-bestand (`$zip_file`), met
   deze opties:
   - `-tzip` om een zip-archief te maken.
   - `-mem=AES256` om met AES-256 te versleutelen in plaats van met de zwakke
     klassieke versleuteling van zip.
   - `-mx=9` voor de hoogste compressie.
   - `-p` zonder waarde, zodat 7-Zip om het wachtwoord vraagt.

2. Het tar-bestand is niet versleuteld, dus de functie verwijdert het, ook als
   7-Zip mislukt. `command rm` slaat een alias van `rm` over die bestanden naar
   de prullenbak verplaatst.

## Een leeg wachtwoord weigeren {#refusing-an-empty-password}

```bash
  # An archive that opens with an empty password is not protected
  if printf '\n' | "$cmd" t -- "$zip_file" >/dev/null 2>&1; then
    echo "Error: the password is empty, so the archive is not protected."
    command rm -f "$zip_file"
    return 1
  fi
```

7-Zip accepteert een leeg wachtwoord. De functie probeert het archief met een
leeg wachtwoord te openen en verwijdert het archief als dat lukt.

## Het zip-archief controleren {#verifying-the-zip-archive}

```bash
  # 7-Zip asks for the password only once above, so this also finds a typo
  echo ""
  echo "Verifying $zip_file using $cmd. Enter the same password again..."
  if ! "$cmd" t -- "$zip_file"; then
    echo "Error: the verification failed. Remove $zip_file and try again."
    return 1
  fi
```

7-Zip vraagt opnieuw om het wachtwoord en test of het zip-bestand in orde is.
Met een verkeerd wachtwoord mislukt de test, dus een typefout in het eerste
wachtwoord blijkt hier ook. De oorspronkelijke map verandert nooit.

## Afronden {#finalizing}

```bash
  echo ""
  echo "$zip_file has been successfully created and verified."
  chmod 644 "$zip_file"
}
```

Het meldt dat het zip-bestand is gemaakt en gecontroleerd. Het zet de rechten
van het zip-bestand met `chmod` op `644`, zodat iedereen het kan lezen en alleen
de eigenaar erin kan schrijven.

## Conclusie {#conclusion}

Het script `tarzip.sh` is een handig hulpmiddel om gecomprimeerde archieven van
mappen te maken. Het controleert de invoer grondig, maakt bestandsnamen met een
tijdstempel, versleutelt het archief met AES-256 en controleert het. De
duidelijke meldingen en de uitgebreide uitvoer helpen om elke stap van het
proces te begrijpen.

[tarzip.sh]:
  https://raw.githubusercontent.com/homelab-alpha/shell-script/main/functions/tarzip.sh
