---
title:
  "Het lettertype JetBrains Mono op Linux installeren
  (install_latest_jetbrains_mono.sh)"
linkTitle: "install_latest_jetbrains_mono.info"
description:
  "Een script dat het nieuwste lettertype JetBrains Mono van GitHub voor het
  hele systeem installeert en opruimt, met foutafhandeling."
url: "shell-script/script-info/install-latest-jetbrains-mono"
lastmod: "2026-12-26T09:21:00+00:00"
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
  - JetBrains Mono
  - lettertypen installeren
  - Shell Script
  - automatisering
  - GitHub API
  - Linux-lettertypen
keywords:
  - JetBrains Mono
  - installatiescript
  - lettertype downloaden
  - GitHub releases
  - systeemlettertypen
  - shellscript
  - Linux-automatisering
  - lettertypen beheren

weight: 10212

toc: true
---

<!-- textlint-disable terminology -->
<!-- The terminology rules are for English; this page is Dutch. -->

{{% alert context="primary" %}}
Claude heeft bijgedragen aan dit document. Wees daarom voorzichtig met de
informatie hier en controleer die zo nodig. {{% /alert %}}

JetBrains Mono is een lettertype met vaste breedte, gemaakt om code te lezen.
Dit script downloadt de nieuwste release van GitHub, controleert de checksum,
installeert die voor alle gebruikers in `/usr/share/fonts/jetbrains-mono` en
ververst de lettertypecache.

Gebruik het om het lettertype te installeren of bij te werken naar een nieuwere
release. Het vervangt de inhoud van die map, heeft `sudo` nodig en vereist
`curl`, `wget`, `unzip` en `fc-cache`.

## Scriptgegevens {#script-metadata}

- **Bestandsnaam**: `install_latest_jetbrains_mono.sh`
- **Auteur**: GJS (homelab-alpha)
- **Datum**: 26 december 2026
- **Versie**: 1.2.0
- **Beschrijving**: het script haalt de nieuwste versie van JetBrains Mono op
  uit de officiële GitHub-repository, downloadt die, controleert de
  SHA-256-checksum, installeert die in de systeembrede lettertypemap en ruimt de
  gedownloade bestanden op.
- **Gebruik**: `sudo ./install_latest_jetbrains_mono.sh`
- **RAW-script**: [install_latest_jetbrains_mono.sh]

## Logging

Het script toont elke melding in de terminal en voegt die toe aan het logbestand
`$HOME/.bash-script/install_latest_jetbrains_mono.log`. De functie `log` legt
informatieve meldingen vast en de functie `log_error` fouten, allebei met een
tijdstempel. Het script maakt de logmap niet zelf.

```bash
LOG_DIR="$HOME/.bash-script"
LOG_FILE="$LOG_DIR/install_latest_jetbrains_mono.log"

log() {
  local TIMESTAMP
  TIMESTAMP=$(date +"%b %d, %Y %H:%M:%S")
  echo "$TIMESTAMP [INFO] - $1" | tee -a "$LOG_FILE"
}

log_error() {
  local TIMESTAMP
  TIMESTAMP=$(date +"%b %d, %Y %H:%M:%S")
  echo "$TIMESTAMP [ERROR] - $1" | tee -a "$LOG_FILE"
}
```

## De nieuwste versie ophalen {#fetching-the-latest-version}

Het script haalt eerst de nieuwste versie van JetBrains Mono op via de
GitHub-API. Het stuurt met `curl` een verzoek naar het API-endpoint voor de
releases van JetBrains Mono en haalt met `grep` de tagnaam van de nieuwste
release eruit. Die tagnaam, met het versienummer, wordt met `sed` opgeschoond
zodat alleen het versienummer overblijft.

```bash
RELEASE_JSON=$(curl -fsSL https://api.github.com/repos/JetBrains/JetBrainsMono/releases/latest)
LATEST_VERSION=$(grep '"tag_name":' <<<"$RELEASE_JSON" | sed -E 's/.*"v([^"]+)".*/\1/')
```

## Foutafhandeling bij het ophalen van de versie {#error-handling-for-version-fetching}

Het script controleert of het ophalen van de versie is gelukt, door na te gaan
of de variabele `LATEST_VERSION` niet leeg is. Is die leeg, dan toont het een
foutmelding en stopt het met status 1.

```bash
if [ -z "$LATEST_VERSION" ]; then
  log_error "Failed to fetch the latest version of JetBrains Mono. Exiting."
  exit 1
fi
```

## De download-URL opbouwen {#constructing-the-download-url}

Met het opgehaalde versienummer bouwt het script de URL op om het nieuwste
zip-bestand van JetBrains Mono te downloaden.

```bash
DOWNLOAD_URL="https://github.com/JetBrains/JetBrainsMono/releases/download/v${LATEST_VERSION}/JetBrainsMono-${LATEST_VERSION}.zip"
```

## De downloadmap bepalen {#defining-the-download-directory}

Het script bepaalt de map waarin het gedownloade bestand wordt bewaard. Hier is
dat de map `Downloads` in de thuismap van de gebruiker.

```bash
DOWNLOAD_DIR="$HOME/Downloads"
```

## De downloadmap controleren en maken {#checking-and-creating-the-download-directory}

Het script controleert of de downloadmap bestaat en maakt die als dat niet zo
is.

```bash
log "Ensuring download directory exists: $DOWNLOAD_DIR"
mkdir -p "$DOWNLOAD_DIR"
```

## De nieuwste versie downloaden {#downloading-the-latest-version}

Het script downloadt het zip-bestand van JetBrains Mono met `wget` naar de
opgegeven downloadmap.

```bash
if ! wget -v "$DOWNLOAD_URL" -O "$DOWNLOAD_DIR/JetBrainsMono-${LATEST_VERSION}.zip"; then
  log_error "Failed to download JetBrains Mono version ${LATEST_VERSION}. Exiting."
  exit 1
fi
```

## Foutafhandeling bij het downloaden {#error-handling-for-downloading}

Het controleert of `wget` het bestand heeft gedownload door na te gaan of het
bestaat. Mislukt de download, dan toont het een foutmelding en stopt het met
status 1.

```bash
log "Successfully downloaded JetBrains Mono to $DOWNLOAD_DIR."
```

## De checksum controleren {#verifying-the-checksum}

GitHub publiceert de SHA-256-digest van elk releasebestand in het antwoord van
de API. Het script leest de digest van het bestand dat het downloadt. Versie
2.304 is ouder dan deze digests, dus de checksum van die versie staat vast in
het script.

```bash
# GitHub publishes the SHA-256 digest of every release file in the same response
CHECKSUM=$(awk -F'"' -v asset="JetBrainsMono-${LATEST_VERSION}.zip" '
  $2 == "name" { name = $4 }
  $2 == "digest" && name == asset { sub(/^sha256:/, "", $4); print $4; exit }
' <<<"$RELEASE_JSON")

# Version 2.304 is older than these digests (June 2025) and JetBrains publishes no
# checksum for it, so the checksum of that version is fixed here.
if [[ -z "$CHECKSUM" && "$LATEST_VERSION" == "2.304" ]]; then
  CHECKSUM="6f6376c6ed2960ea8a963cd7387ec9d76e3f629125bc33d1fdcd7eb7012f7bbf"
fi
```

De functie `verify_checksum` vergelijkt de checksum met de download. Ontbreekt
de checksum of wijkt die af, dan verwijdert de functie de download.

```bash
verify_checksum() {
  local FILE="$1"
  local EXPECTED="$2"

  if [[ ! "$EXPECTED" =~ ^[0-9a-f]{64}$ ]]; then
    log_error "No SHA-256 checksum found for $(basename "$FILE")."
    rm -f "$FILE"
    return 1
  fi

  if ! echo "$EXPECTED  $FILE" | sha256sum --check --status; then
    log_error "The SHA-256 checksum of $(basename "$FILE") does not match the published checksum."
    rm -f "$FILE"
    return 1
  fi

  log "SHA-256 checksum verified: $EXPECTED"
}
```

Het script stopt dan voordat er iets wordt uitgepakt of geïnstalleerd.

```bash
if ! verify_checksum "$DOWNLOAD_DIR/JetBrainsMono-${LATEST_VERSION}.zip" "$CHECKSUM"; then
  log_error "JetBrains Mono was not installed. Exiting."
  exit 1
fi
```

De checksum beschermt tegen een beschadigde of gewijzigde download. De checksum
komt van dezelfde bron als de release en beschermt dus niet tegen een release
die bij de bron is gewijzigd.

## Het gedownloade bestand uitpakken {#extracting-the-downloaded-file}

Het script pakt de inhoud van het gedownloade zip-bestand met `unzip` uit in de
downloadmap.

```bash
unzip "$DOWNLOAD_DIR/JetBrainsMono-${LATEST_VERSION}.zip" -d "$DOWNLOAD_DIR/JetBrainsMono-${LATEST_VERSION}"
```

## De installatiemap voorbereiden {#preparing-the-installation-directory}

Het script maakt de doelmap `/usr/share/fonts/jetbrains-mono` als die nog niet
bestaat.

```bash
JETBRAINS_MONO_DIR="/usr/share/fonts/jetbrains-mono"
sudo mkdir -p "$JETBRAINS_MONO_DIR"
```

## Eerdere installaties verwijderen {#removing-previous-installations}

Om conflicten te voorkomen, verwijdert het script eerdere installaties van
JetBrains Mono uit de doelmap.

```bash
sudo rm -rf "$JETBRAINS_MONO_DIR"/*
```

## Bestanden naar de installatiemap verplaatsen {#moving-files-to-the-installation-directory}

Het script verplaatst de lettertypebestanden naar de systeembrede lettertypemap.

```bash
sudo mv "$DOWNLOAD_DIR/JetBrainsMono-${LATEST_VERSION}/fonts/"* "$JETBRAINS_MONO_DIR"
```

## De installatie controleren {#verifying-the-installation}

Het controleert of de lettertypebestanden in de doelmap staan. Worden ze niet
gevonden, dan toont het een foutmelding en stopt het met status 1.

```bash
if [ ! -f "$JETBRAINS_MONO_DIR/ttf/JetBrainsMono-Regular.ttf" ]; then
  log_error "Failed to move JetBrains Mono fonts to $JETBRAINS_MONO_DIR. Exiting."
  exit 1
fi
```

## De lettertypecache bijwerken {#updating-the-font-cache}

Het script werkt de lettertypecache bij, zodat de nieuwe lettertypen in het hele
systeem beschikbaar zijn.

```bash
sudo fc-cache -f -v
```

## Opruimen {#cleaning-up}

Het script verwijdert het gedownloade zip-bestand en de uitgepakte map, om
overbodige bestanden op te ruimen.

```bash
rm "$DOWNLOAD_DIR/JetBrainsMono-${LATEST_VERSION}.zip"
rm -r "$DOWNLOAD_DIR/JetBrainsMono-${LATEST_VERSION}"
```

## De installatie controleren met de lijst van lettertypen {#verifying-the-installation-by-listing-installed-fonts}

Tot slot controleert het script of JetBrains Mono is geïnstalleerd, door de
geïnstalleerde lettertypen op te vragen en het lettertype daarin te zoeken.
Wordt het niet gevonden, dan toont het een foutmelding; anders een melding dat
het is gelukt.

```bash
if ! fc-list | grep -q "JetBrains Mono"; then
  log_error "JetBrains Mono font not found. Installation may have failed."
  exit 1
fi
log "JetBrains Mono font installed successfully."
```

## Conclusie {#conclusion}

Dit script automatiseert het downloaden en installeren van de nieuwste versie
van JetBrains Mono, zodat je altijd de nieuwste versie hebt met zo min mogelijk
handwerk. Het handelt fouten uitgebreid af en legt duidelijk uit hoe je de
installatie zo nodig afrondt.

[install_latest_jetbrains_mono.sh]:
  https://raw.githubusercontent.com/homelab-alpha/shell-script/main/scripts/install_latest_jetbrains_mono.sh
