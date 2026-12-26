---
title: "De nieuwste Hugo Extended op Linux installeren (install_latest_hugo.sh)"
linkTitle: "install_latest_hugo.info"
description:
  "Automatiseer met dit shellscript het ophalen, downloaden, installeren en
  opruimen van de nieuwste versie van Hugo uit de officiële GitHub-repository."
url: "shell-script/script-info/install-latest-hugo"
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
  - Hugo
  - GitHub
  - automatisering
  - installatie
keywords:
  - Hugo installeren
  - shellscript
  - GitHub API
  - automatische uitrol
  - foutafhandeling

weight: 10211

toc: true
---

<!-- textlint-disable terminology -->
<!-- The terminology rules are for English; this page is Dutch. -->

{{% alert context="primary" %}}
Claude heeft bijgedragen aan dit document. Wees daarom voorzichtig met de
informatie hier en controleer die zo nodig. {{% /alert %}}

Veel Hugo-thema's hebben een recente extended-release nodig, die pakketten in
distributies vaak niet bieden. Dit script zoekt de nieuwste release op GitHub,
downloadt de extended-editie, controleert de checksum en installeert die in
`/usr/local/hugo-extended`.

Gebruik het op een 64-bit x86-Linuxmachine om Hugo te installeren of bij te
werken. Het verwijdert de vorige installatie in die map en heeft `sudo` nodig.
Legt je site een Hugo-versie vast, installeer dan die versie.

## Scriptgegevens {#script-metadata}

- **Bestandsnaam**: `install_latest_hugo.sh`
- **Auteur**: GJS (homelab-alpha)
- **Datum**: 26 december 2026
- **Versie**: 1.2.0
- **Beschrijving**: dit script haalt de nieuwste versie van Hugo op uit de
  officiële GitHub-repository, downloadt die, controleert de SHA-256-checksum,
  installeert die in `/usr/local/hugo-extended` en ruimt de gedownloade
  bestanden op.
- **RAW-script**: [install_latest_hugo.sh]

## Logging

Het script toont elke melding in de terminal en voegt die toe aan het logbestand
`$HOME/.bash-script/install_latest_hugo.log`. De functie `log` legt informatieve
meldingen vast en de functie `log_error` fouten, allebei met een tijdstempel.
Het script maakt de logmap niet zelf.

```bash
LOG_DIR="$HOME/.bash-script"
LOG_FILE="$LOG_DIR/install_latest_hugo.log"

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

## De huidige versie controleren {#checking-the-current-version}

Voordat het de nieuwste versie ophaalt, controleert het script of Hugo al
beschikbaar is en logt het de geïnstalleerde versie.

```bash
if command -v hugo &>/dev/null; then
  log "Hugo version: $(hugo version)"
else
  log "Hugo is not currently installed."
fi
```

## De nieuwste versie ophalen {#fetching-the-latest-version}

Het script haalt de nieuwste versie van Hugo op via de GitHub-API. Het stuurt
met `curl` een verzoek naar het API-endpoint voor de releases van Hugo en haalt
het versienummer eruit en schoont het op met `grep` en `sed`.

```bash
LATEST_VERSION=$(curl -s https://api.github.com/repos/gohugoio/hugo/releases/latest | grep '"tag_name":' | sed -E 's/.*"v([^"]+)".*/\1/')
```

## Foutafhandeling bij het ophalen van de versie {#error-handling-for-version-fetching}

Lukt het niet om de nieuwste versie van Hugo op te halen, dan is de variabele
`LATEST_VERSION` leeg. Het script controleert dat; is die leeg, dan logt het een
fout en stopt het met status 1.

```bash
if [ -z "$LATEST_VERSION" ]; then
  log_error "Failed to fetch the latest version of Hugo. Exiting."
  exit 1
fi
```

## De download-URL opbouwen {#constructing-the-download-url}

Het script bouwt met het opgehaalde versienummer de download-URL voor het
binaire bestand van Hugo op.

```bash
DOWNLOAD_URL="https://github.com/gohugoio/hugo/releases/download/v${LATEST_VERSION}/hugo_extended_${LATEST_VERSION}_linux-amd64.tar.gz"
```

## De downloadmap bepalen {#defining-the-download-directory}

Het script bewaart het gedownloade bestand in de map `Downloads` in de thuismap
van de gebruiker.

```bash
DOWNLOAD_DIR="$HOME/Downloads"
```

## De nieuwste versie downloaden {#downloading-the-latest-version}

Het script downloadt met `wget` het tar.gz-bestand van de nieuwste versie van
Hugo.

```bash
wget "$DOWNLOAD_URL" -O "$DOWNLOAD_DIR/hugo_extended_${LATEST_VERSION}_linux-amd64.tar.gz"
```

## Foutafhandeling bij het downloaden {#error-handling-for-downloading}

Mislukt de download, dan logt het script een fout en stopt het.

```bash
if ! wget "$DOWNLOAD_URL" -O "$DOWNLOAD_DIR/hugo_extended_${LATEST_VERSION}_linux-amd64.tar.gz"; then
  log_error "Failed to download Hugo version ${LATEST_VERSION}. Exiting."
  exit 1
fi
```

## De checksum controleren {#verifying-the-checksum}

Elke Hugo-release heeft een bestand met de SHA-256-checksums van de downloads.
Het script leest de checksum van het bestand dat het downloadt.

```bash
# Every Hugo release has a file with the SHA-256 checksums of its downloads
CHECKSUM=$(curl -fsSL "https://github.com/gohugoio/hugo/releases/download/v${LATEST_VERSION}/hugo_${LATEST_VERSION}_checksums.txt" |
  awk -v file="hugo_extended_${LATEST_VERSION}_linux-amd64.tar.gz" '$2 == file { print $1 }')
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
if ! verify_checksum "$DOWNLOAD_DIR/hugo_extended_${LATEST_VERSION}_linux-amd64.tar.gz" "$CHECKSUM"; then
  log_error "Hugo was not installed. Exiting."
  exit 1
fi
```

De checksum beschermt tegen een beschadigde of gewijzigde download. De checksum
komt van dezelfde bron als de release en beschermt dus niet tegen een release
die bij de bron is gewijzigd.

## Het gedownloade bestand uitpakken {#extracting-the-downloaded-file}

Het script pakt het gedownloade tar.gz-bestand uit in de downloadmap.

```bash
tar -xzf "$DOWNLOAD_DIR/hugo_extended_${LATEST_VERSION}_linux-amd64.tar.gz" -C "$DOWNLOAD_DIR"
```

## De installatiemap voorbereiden {#preparing-the-installation-directory}

Het script zorgt dat de doelmap `/usr/local/hugo-extended` bestaat en ruimt een
bestaande installatie van Hugo op.

```bash
sudo mkdir -p /usr/local/hugo-extended
sudo rm -rf /usr/local/hugo-extended/*
```

## Bestanden naar de installatiemap verplaatsen {#moving-files-to-the-installation-directory}

Het binaire bestand van Hugo en de bijbehorende bestanden worden naar de
installatiemap verplaatst.

```bash
sudo mv "$DOWNLOAD_DIR/hugo" /usr/local/hugo-extended/
sudo mv "$DOWNLOAD_DIR/LICENSE" /usr/local/hugo-extended/
sudo mv "$DOWNLOAD_DIR/README.md" /usr/local/hugo-extended/
```

## De installatie controleren {#verifying-the-installation}

Staat het binaire bestand van Hugo niet in de doelmap, dan logt het script een
fout en stopt het met een foutstatus.

```bash
if [ ! -f "/usr/local/hugo-extended/hugo" ]; then
  log_error "Failed to move Hugo binary to /usr/local/hugo-extended. Exiting."
  exit 1
fi
```

## Opruimen {#cleaning-up}

Het script ruimt het gedownloade tar.gz-bestand op uit de map `Downloads`.

```bash
rm "$DOWNLOAD_DIR/hugo_extended_${LATEST_VERSION}_linux-amd64.tar.gz"
log "Cleanup complete."
```

## Controleren of het commando hugo beschikbaar is {#checking-for-hugo-command-availability}

Tot slot controleert het script of het commando `hugo` in de `PATH` van de
gebruiker staat. Zo niet, dan stelt het voor om het aan de `PATH` toe te voegen
en legt het uit hoe dat moet.

```bash
if ! command -v hugo &>/dev/null; then
  log_error "Hugo command not found. You may need to add Hugo to your PATH."
  log_error "To do this, add the following line to your ~/.bashrc or ~/.bash_profile:"
  log_error "export PATH=\$PATH:/usr/local/hugo-extended"
  exit 1
else
  log "Verification: Hugo is installed and available."
  log "Hugo version: $(hugo version)"
fi
```

## Conclusie {#conclusion}

Dit script automatiseert het downloaden en installeren van de nieuwste versie
van Hugo, zodat je altijd de nieuwste versie hebt. Het handelt fouten uitgebreid
af en legt duidelijk uit hoe je de installatie zo nodig afrondt.

[install_latest_hugo.sh]:
  https://raw.githubusercontent.com/homelab-alpha/shell-script/main/scripts/install_latest_hugo.sh
