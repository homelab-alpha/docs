---
title: "Een lijst Docker-images in één keer bijwerken (sync_containers.sh)"
linkTitle: "sync_containers.info"
description:
  "Een script dat de Docker-images van een lijst in één keer bijwerkt: het
  controleert de namen, logt naar een bestand en heeft een menu."
url: "shell-script/script-info/sync-containers"
lastmod: "2026-12-26T11:41:34+00:00"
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
  - Docker
  - containerbeheer
  - automatisering
  - systeemonderhoud
  - synchronisatie
keywords:
  - Docker-containers
  - containers synchroniseren
  - docker pull automatiseren
  - systeeminformatie

weight: 10219

toc: true
---

<!-- textlint-disable terminology -->
<!-- The terminology rules are for English; this page is Dutch. -->

{{% alert context="primary" %}} Claude heeft bijgedragen aan dit document. Wees
daarom voorzichtig met de informatie hier en controleer die zo nodig.
{{% /alert %}}

Nieuwe versies van veel Docker-images één voor één ophalen is eentonig werk. Dit
script haalt elke image op uit een lijst die in het script staat, houdt een
logbestand bij en meldt hoeveel er zijn gelukt of mislukt.

Gebruik het om verse images klaar te hebben voordat je je containers bijwerkt.
Pas de lijst aan op je eigen opstelling. Het script herstart of hermaakt geen
containers.

## Scriptgegevens {#script-metadata}

- **Bestandsnaam**: `sync_containers.sh`
- **Auteur**: GJS (homelab-alpha)
- **Datum**: 26 december 2026
- **Versie**: 1.0.2
- **Beschrijving**: synchroniseert Docker-containerimages uit een vaste lijst,
  controleert het formaat van de namen van de images, en logt de acties.
- **RAW-script**: [sync_containers.sh]

## Header van het script {#script-header}

Het script begint met een deel met gegevens: de auteur, de versie, een
beschrijving en gebruiksinstructies. Het noemt ook de antwoorden die je bij de
prompt kunt geven.

## Vereisten {#requirements}

Zorg voordat je het script uitvoert dat dit op je systeem beschikbaar is:

- **Docker**: nodig om containerimages te beheren en op te halen.
- **Schijfruimte**: genoeg vrije ruimte voor de images. Het script controleert
  dit niet; de systeeminformatie in het menu toont de uitvoer van `df -h`.
- **Logmap**: wordt automatisch gemaakt als die nog niet bestaat.

## Gebruik {#usage}

### Gebruik op de opdrachtregel {#command-line-usage}

Start het script zonder argumenten; het heeft geen opties op de opdrachtregel:

```bash
./sync_containers.sh
```

## Hoofdmenu {#main-menu}

Het script toont een interactief menu. Typ een van deze antwoorden bij de
prompt:

- `1` of `--update`: synchroniseert de Docker-containers.
- `2` of `--info`: toont de informatie over het systeem en Docker.
- `h` of `--help`: toont de hulp.
- `q` of `--quit`: sluit het script af.

## Lijst met containers en logging {#container-list-and-logging}

Het script synchroniseert de containerimages in de array `CONTAINERS` en
schrijft de uitvoer naar `$HOME/.bash-script/sync_containers.log`. Het script
maakt de logmap en het logbestand als die niet bestaan.

```bash
log_dir="$HOME/.bash-script"
log_file="$log_dir/sync_containers.log"

mkdir -p "$log_dir"
touch "$log_file"

CONTAINERS=(
  "amir20/dozzle:latest"          # Lightweight Docker log viewer
  "containrrr/watchtower:latest"  # Automated container updates
  "freshrss/freshrss:latest"      # RSS aggregator
  "jellyfin/jellyfin:latest"      # Media server
  "louislam/dockge:latest"        # Docker GUI for managing containers
  "louislam/uptime-kuma:beta"     # Uptime monitoring service
  "mariadb:latest"                # MariaDB database server
  "netbootxyz/netbootxyz:latest"  # Network boot server for PXE
  "netdata/netdata:latest"        # Real-time monitoring and troubleshooting
  "openspeedtest/latest"          # Speed test application
  "plexinc/pms-docker:latest"     # Plex media server
  "portainer/portainer-ee:latest" # Portainer Enterprise Edition for Docker management
  "ronivay/xen-orchestra:latest"  # Xen Orchestra for managing XenServer
)
```

## Het synchroniseren {#synchronization-process}

Het synchroniseren bestaat uit deze stappen:

1. **Controle van het formaat**: controleert elke containerimage met een
   reguliere expressie op het juiste formaat.
2. **Docker-images ophalen**: probeert elke Docker-image uit de lijst op te
   halen. Succes of mislukking wordt gelogd.
3. **Logging**: alle acties, successen en mislukkingen worden in een bestand
   gelogd (`sync_containers.log`).
4. **Samenvatting**: na het synchroniseren toont het script een samenvatting van
   de geslaagde, mislukte en ongeldige downloads.

### Voorbeeld van de uitvoer {#example-output}

```bash
Starting Docker container synchronization...
Pulling amir20/dozzle:latest...
Success: amir20/dozzle:latest pulled successfully.
Pulling containrrr/watchtower:latest...
Error: Failed to pull containrrr/watchtower:latest.
Detailed error for containrrr/watchtower:latest:
<docker pull error log>

Summary:
 - Successful pulls: 10
 - Failed pulls: 2
 - Invalid labels: 0

Synchronization completed!
```

## Verwerking van de invoer {#handling-user-input}

Als je het script start, krijg je deze opties:

- **Optie 1**: Docker-containers synchroniseren (`--update`).
- **Optie 2**: informatie over het systeem en Docker bekijken (`--info`).
- **Optie 3**: het script afsluiten (`--quit`).

Kies je een ongeldige optie, dan vraagt het script je opnieuw te kiezen.

## Functies {#functions}

### De hulp tonen {#display-help-message}

De functie `display_help()` geeft een uitgebreide uitleg van de opties en het
gebruik van het script.

```bash
display_help() {
  clear
  echo "================================================================================"
  echo "                   Docker Container Sync Tool - Help                            "
  echo "================================================================================"
  echo
  echo "Usage:"
  echo "  ./sync_containers.sh"
  echo
  echo "Answers at the prompt:"
  echo "  1, --update   : Synchronize Docker containers."
  echo "  2, --info     : Show current user's system and Docker information."
  echo "  h, --help     : Display this help message."
  echo "  q, --quit     : Exit the script."
  echo
  echo "Description:"
  echo "  This script helps you synchronize Docker container images from a"
  echo "  predefined list. It validates the format of the image names, pulls"
  echo "  the images, and writes the results to a log file."
  echo
  echo "================================================================================"
  echo
}
```

### Informatie over het systeem en Docker tonen {#display-system-and-docker-information}

De functie `display_info()` toont gegevens over het systeem, de status van
Docker en de gebruikte en vrije schijfruimte.

```bash
display_info() {
  clear
  echo "================================================================================"
  echo "                  Docker User and System Information                            "
  echo "================================================================================"
  echo
  echo "Current User Information:"
  echo "User  ID (PUID): $(id -u)"
  echo "Group ID (PGID): $(id -g)"
  echo

  echo "Install Check List:"
  if command -v docker &>/dev/null; then
    docker_version=$(docker --version)
    echo "$docker_version"
  else
    echo "Docker: Not installed"
  fi

  if command -v docker compose &>/dev/null; then
    docker_compose_version=$(docker compose version)
    echo "$docker_compose_version"
  else
    echo "Docker Compose: Not installed"
  fi

  echo
  echo "System Disk Space:"
  df -h | grep -E '^/dev/|^Filesystem'
  echo
  echo "================================================================================"
}
```

### Docker-containers synchroniseren {#synchronize-docker-containers}

De functie `sync_containers()` synchroniseert: ze controleert de formaten en
haalt de images op.

```bash
sync_containers() {
  if [[ -z "${CONTAINERS+x}" || -z "$log_file" ]]; then
    echo "Error: CONTAINERS array or log file path is not defined."
    return 1
  fi

  echo "Starting Docker container synchronization..."
  success_count=0
  fail_count=0
  invalid_count=0

  for container in "${CONTAINERS[@]}"; do
    if [[ "$container" =~ ^[a-zA-Z0-9_.-]+(/?[a-zA-Z0-9_.-]+)+(:[a-zA-Z0-9_.-]+)?$ ]]; then
      echo "Pulling $container..."
      if docker pull "$container" &>>"$log_file"; then
        ((success_count++))
        echo "Success: $container pulled successfully."
      else
        ((fail_count++))
        echo "Error: Failed to pull $container."
        echo "Detailed error for $container:" >> "$log_file"
        docker pull "$container" 2>> "$log_file"
      fi
    else
      ((invalid_count++))
      echo "Invalid container format: $container"
    fi
  done

  echo
  echo "Summary:"
  echo " - Successful pulls: $success_count"
  echo " - Failed pulls: $fail_count"
  echo " - Invalid labels: $invalid_count"
  echo
  echo "Synchronization completed!"
}
```

### Opties op de opdrachtregel verwerken {#command-line-option-parsing}

De hoofdlus verwerkt de invoer en voert de juiste actie uit (containers
synchroniseren, systeeminformatie tonen of afsluiten).

```bash
while true; do
  clear
  echo "================================================================================"
  echo "                           Docker Container Sync Tool                           "
  echo "================================================================================"
  echo
  echo "Please choose an option:"
  echo
  echo "   1. Synchronize Docker containers"
  echo "   2. Display Docker and system information"
  echo
  echo "   q: quit   h: help"
  echo "================================================================================"
  echo
  read -r -p "Please select an option (1, 2, h, or q to exit): " choice

  case $choice in
  1 | --update)
    echo "Starting synchronization of Docker containers..."
    sync_containers
    break
    ;;
  2 | --info)
    display_info
    echo
    read -n 1 -s -r -p "Press any key to continue..."
    continue
    ;;
  h | --help)
    display_help
    echo
    read -n 1 -s -r -p "Press any key to continue..."
    continue
    ;;
  q | --quit)
    echo
    echo "Exiting the script. Goodbye!"
    echo
    echo "Thank you for using the Docker Container Sync Tool."
    exit 0
    ;;
  *)
    echo "Error: Invalid option. Please try again."
    ;;
  esac
done
```

## Conclusie {#conclusion}

Het script `sync_containers.sh` maakt het synchroniseren van Docker-containers
eenvoudiger, met controle van het formaat en logging van fouten. Het is een
handig hulpmiddel om het beheer van Docker-containers te automatiseren, ideaal
voor Docker-beheerders en iedereen die toepassingen in containers beheert.

[sync_containers.sh]:
  https://raw.githubusercontent.com/homelab-alpha/shell-script/main/scripts/sync_containers.sh
