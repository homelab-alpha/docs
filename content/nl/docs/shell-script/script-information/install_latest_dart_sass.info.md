---
title:
  "De nieuwste Dart Sass op Linux installeren (install_latest_dart_sass.sh)"
linkTitle: "install_latest_dart_sass.info"
description:
  "Automatiseer met dit shellscript het ophalen, downloaden, installeren en
  opruimen van de nieuwste versie van Dart Sass uit de officiële
  GitHub-repository."
url: "shell-script/script-info/install-latest-dart-sass"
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
  - Shell Script
  - Dart Sass
  - GitHub
  - automatisering
  - installatie
keywords:
  - Dart Sass installeren
  - shellscript
  - GitHub API
  - automatische uitrol
  - foutafhandeling

weight: 10209

toc: true
---

<!-- textlint-disable terminology -->
<!-- The terminology rules are for English; this page is Dutch. -->

{{% alert context="primary" %}}
Claude heeft bijgedragen aan dit document. Wees daarom voorzichtig met de
informatie hier en controleer die zo nodig. {{% /alert %}}

Pakketten voor Sass in distributies zijn vaak oud of ontbreken. Dit script zoekt
de nieuwste Dart Sass-release op GitHub, downloadt die, controleert de checksum
en installeert hem in `/usr/local/dart-sass`.

Gebruik het op een 64-bit x86-Linuxmachine om Sass te installeren of bij te
werken, bijvoorbeeld voor een Hugo-site. Het verwijdert de vorige installatie in
die map en heeft `sudo` nodig.

## Scriptgegevens {#script-metadata}

- **Bestandsnaam**: `install_latest_dart_sass.sh`
- **Auteur**: GJS (homelab-alpha)
- **Datum**: 26 december 2026
- **Versie**: 1.2.0
- **Beschrijving**: dit script haalt de nieuwste versie van Dart Sass op uit de
  officiële GitHub-repository, downloadt die, controleert de SHA-256-checksum,
  installeert die in `/usr/local/dart-sass` en ruimt de gedownloade bestanden
  op.
- **RAW-script**: [install_latest_dart_sass.sh]

## Logging

Het script toont elke melding in de terminal en voegt die toe aan het logbestand
`$HOME/.bash-script/install_latest_dart_sass.log`. De functie `log` legt
informatieve meldingen vast en de functie `log_error` fouten, allebei met een
tijdstempel. Het script maakt de logmap niet zelf.

```bash
LOG_DIR="$HOME/.bash-script"
LOG_FILE="$LOG_DIR/install_latest_dart_sass.log"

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

Het script haalt eerst de nieuwste versie van Dart Sass op via de GitHub-API.
Het stuurt met `curl` een verzoek naar het API-endpoint voor de releases van
Dart Sass en haalt met `grep` de tagnaam van de nieuwste release eruit. Die
tagnaam, met het versienummer, wordt met `sed` opgeschoond zodat alleen het
versienummer overblijft.

```bash
RELEASE_JSON=$(curl -fsSL https://api.github.com/repos/sass/dart-sass/releases/latest)
LATEST_VERSION=$(grep '"tag_name":' <<<"$RELEASE_JSON" | sed -E 's/.*"([^"]+)".*/\1/')
```

## Foutafhandeling bij het ophalen van de versie {#error-handling-for-version-fetching}

Het script controleert of het ophalen van de versie is gelukt, door na te gaan
of de variabele `LATEST_VERSION` niet leeg is. Is die leeg, dan toont het een
foutmelding en stopt het met status 1.

```bash
if [ -z "$LATEST_VERSION" ]; then
  log_error "Unable to fetch the latest version of Dart Sass. Exiting."
  exit 1
fi
```

## De download-URL opbouwen {#constructing-the-download-url}

Met het opgehaalde versienummer bouwt het script de URL op om het nieuwste
binaire bestand van Dart Sass te downloaden.

```bash
DOWNLOAD_URL="https://github.com/sass/dart-sass/releases/download/${LATEST_VERSION}/dart-sass-${LATEST_VERSION}-linux-x64.tar.gz"
```

## De downloadmap bepalen {#defining-the-download-directory}

Het script bepaalt de map waarin het gedownloade bestand wordt bewaard. Hier is
dat de map `Downloads` in de thuismap van de gebruiker.

```bash
DOWNLOAD_DIR="$HOME/Downloads"
```

## De nieuwste versie downloaden {#downloading-the-latest-version}

Het script downloadt het tar.gz-bestand van Dart Sass met `wget` naar de
opgegeven downloadmap en controleert of de download is gelukt.

```bash
if ! wget "$DOWNLOAD_URL" -O "$DOWNLOAD_DIR/dart-sass-${LATEST_VERSION}-linux-x64.tar.gz"; then
  log_error "Failed to download Dart Sass version ${LATEST_VERSION}. Exiting."
  exit 1
fi
log "Successfully downloaded Dart Sass version ${LATEST_VERSION} to $DOWNLOAD_DIR."
```

## De checksum controleren {#verifying-the-checksum}

GitHub publiceert de SHA-256-digest van elk releasebestand in het antwoord van
de API. Het script leest de digest van het bestand dat het downloadt.

```bash
# GitHub publishes the SHA-256 digest of every release file in the same response
CHECKSUM=$(awk -F'"' -v asset="dart-sass-${LATEST_VERSION}-linux-x64.tar.gz" '
  $2 == "name" { name = $4 }
  $2 == "digest" && name == asset { sub(/^sha256:/, "", $4); print $4; exit }
' <<<"$RELEASE_JSON")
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
if ! verify_checksum "$DOWNLOAD_DIR/dart-sass-${LATEST_VERSION}-linux-x64.tar.gz" "$CHECKSUM"; then
  log_error "Dart Sass was not installed. Exiting."
  exit 1
fi
```

De checksum beschermt tegen een beschadigde of gewijzigde download. De checksum
komt van dezelfde bron als de release en beschermt dus niet tegen een release
die bij de bron is gewijzigd.

## Het gedownloade bestand uitpakken {#extracting-the-downloaded-file}

Het script pakt de inhoud van het gedownloade tar.gz-bestand met `tar` uit in de
downloadmap.

```bash
tar -xzf "$DOWNLOAD_DIR/dart-sass-${LATEST_VERSION}-linux-x64.tar.gz" -C "$DOWNLOAD_DIR"
```

## De installatiemap voorbereiden {#preparing-the-installation-directory}

Het script maakt de doelmap `/usr/local/dart-sass` als die nog niet bestaat.
Daarna verwijdert het eerdere installaties in die map, voor een schone
installatie.

```bash
sudo mkdir -p /usr/local/dart-sass
sudo rm -rf /usr/local/dart-sass/*
```

## Bestanden naar de installatiemap verplaatsen {#moving-files-to-the-installation-directory}

Het script verplaatst de uitgepakte bestanden naar de doelmap en controleert of
dat is gelukt.

```bash
if ! sudo mv "$DOWNLOAD_DIR/dart-sass"/* /usr/local/dart-sass/; then
  log_error "Failed to move Dart Sass files to /usr/local/dart-sass. Exiting."
  exit 1
fi
log "Dart Sass version ${LATEST_VERSION} installed successfully."
```

## Opruimen {#cleaning-up}

Het script verwijdert het gedownloade tar.gz-bestand en de uitgepakte map uit de
downloadmap, om overbodige bestanden op te ruimen.

```bash
rm -r "$DOWNLOAD_DIR/dart-sass-${LATEST_VERSION}-linux-x64.tar.gz"
rm -rf "$DOWNLOAD_DIR/dart-sass"
log "Cleanup complete."
```

## Controleren of het commando sass beschikbaar is {#checking-for-sass-command-availability}

Tot slot controleert het script of het commando `sass` in de PATH van de
gebruiker staat. Wordt het niet gevonden, dan legt het uit hoe je Dart Sass aan
de PATH toevoegt.

```bash
if ! command -v sass &>/dev/null; then
  log_error "Sass command not found. You may need to add Dart Sass to your PATH."
  log_error "To do this, add the following line to your ~/.bashrc or ~/.bash_profile:"
  log_error "export PATH=\$PATH:/usr/local/dart-sass"
  exit 1
else
  log "Sass version: $(sass --version)"
fi
```

## Conclusie {#conclusion}

Dit script automatiseert het downloaden en installeren van de nieuwste versie
van Dart Sass, zodat je altijd de nieuwste versie hebt met zo min mogelijk
handwerk. Het handelt fouten uitgebreid af en legt duidelijk uit hoe je de
installatie zo nodig afrondt.

[install_latest_dart_sass.sh]:
  https://raw.githubusercontent.com/homelab-alpha/shell-script/main/scripts/install_latest_dart_sass.sh
