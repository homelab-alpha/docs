---
title: "Audiobestanden omzetten naar MP3 (audio_converter.sh)"
linkTitle: "audio_converter.info"
description:
  "Een shellscript dat audiobestanden in verschillende formaten (m4a, mp3, wma)
  omzet naar MP3, met een vaste bitrate, samplefrequentie en kanaalindeling."
url: "shell-script/script-info/audio-converter"
lastmod: "2026-12-01T14:58:35+01:00"
aliases: ""
icon: "code"

params:
  author:
    name: "Homelab-Alpha"
    email: ""

categories:
  - Shell Script
series:
  - Shellscript-informatie
tags:
  - audioconversie
  - shellscript
  - mp3-conversie
  - ffmpeg
  - audiotools
  - linux
  - opdrachtregel
  - scripting
keywords:
  - audioconverter
  - m4a omzetten naar mp3
  - wma omzetten naar mp3
  - audioconversie met een shellscript
  - mp3-conversie met ffmpeg
  - audiotools voor Linux
  - audioconverter voor de opdrachtregel
  - audioconversie automatiseren

weight: 10201

toc: true
katex: true
---

<!-- textlint-disable terminology -->
<!-- The terminology rules are for English; this page is Dutch. -->

{{% alert context="primary" %}}
Claude heeft bijgedragen aan dit document. Wees daarom voorzichtig met de
informatie hier en controleer die zo nodig. {{% /alert %}}

Niet elke speler, autoradio of telefoon kan met elk audioformaat overweg. Dit
script zet de M4A-, MP3- en WMA-bestanden in de huidige map om naar MP3 met
vaste instellingen en plaatst het resultaat in de map `mp3_converted`, zodat je
originelen blijven zoals ze zijn.

Gebruik het wanneer je een map met gemengde audiobestanden hebt die allemaal op
hetzelfde apparaat moeten afspelen. Het heeft alleen `ffmpeg` nodig, laat
bestaande bestanden in de uitvoermap staan en eindigt met een foutstatus als een
omzetting mislukt.

## Scriptgegevens {#script-metadata}

- **Bestandsnaam**: `audio_converter.sh`
- **Auteur**: GJS (homelab-alpha)
- **Datum**: 1 december 2026
- **Versie**: 1.1
- **Beschrijving**: dit script zet audiobestanden in formaten zoals m4a, mp3 en
  wma om naar MP3 met een bitrate van 128k, een samplefrequentie van 44,1 kHz en
  2 kanalen.
- **Afhankelijkheden**: `ffmpeg`
- **RAW-script**: [audio_converter.sh]

## Voorbereiding {#setup}

Het script stopt eerst met een fout als `ffmpeg` niet is geïnstalleerd. Daarna
vergelijkt het extensies zonder op hoofdletters te letten en maakt het de
uitvoermap `mp3_converted`:

```bash
# Stop early when ffmpeg is missing
if ! command -v ffmpeg &>/dev/null; then
  echo "ERROR: ffmpeg is not installed."
  exit 1
fi

shopt -s nocasematch
working_directory="./mp3_converted"

# Check if the directory exists, if not, create it
if [ ! -d "$working_directory" ]; then
  echo "Convert directory does not exist: $working_directory"
  mkdir -p "$working_directory" || exit 1
  echo "Convert directory created: $working_directory"
fi
```

## Bestanden omzetten {#file-conversion}

Elk MP3-, M4A- en WMA-bestand in de huidige map wordt met dezelfde instellingen
omgezet: een bitrate van 128k, 44,1 kHz, twee kanalen en de oorspronkelijke
metadata. Een bestand dat al in de uitvoermap staat, wordt overgeslagen.

```bash
failed=0

# Loop through each file in the current directory
for i in *; do
  case $i in
  *.mp3 | *.m4a | *.wma)
    # Strip the extension, whatever its case
    output="$working_directory/${i%.*}.mp3"

    if [ -e "$output" ]; then
      echo "Skipping $i: $output already exists"
    elif ffmpeg -nostdin -n -i "./$i" -map_metadata 0 -vn -acodec libmp3lame -ac 2 -ab 128k -ar 44100 "$output"; then
      echo "$i converted to MP3"
    else
      echo "ERROR: failed to convert $i"
      failed=1
    fi
    ;;
  *)
    echo "Skipping unrecognized file: $i"
    ;;
  esac
done
```

## Opruimen {#cleanup}

Het script zet het letten op hoofdletters weer aan. De afsluitstatus is `1` als
een of meer bestanden niet konden worden omgezet.

```bash
shopt -u nocasematch

exit "$failed"
```

## Conclusie {#conclusion}

Het script geeft een map met gemengde audiobestanden één formaat, zonder de
originelen te veranderen.

[audio_converter.sh]:
  https://raw.githubusercontent.com/homelab-alpha/shell-script/main/scripts/audio_converter.sh
