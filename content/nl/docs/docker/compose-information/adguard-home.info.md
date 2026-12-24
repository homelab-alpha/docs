---
title: "AdGuard Home met Docker Compose"
linkTitle: "adguard-home.info"
description:
  "Rol AdGuard Home uit met Docker Compose, voor het blokkeren van advertenties
  en trackers in je netwerk: netwerk, configuratie en beveiliging."
url: "docker/compose-info/adguard-home"
lastmod: "2026-12-24T07:34:22+00:00"
aliases: ""
icon: "code"

params:
  author:
    name: "Homelab-Alpha"
    email: ""

categories:
  - Docker
series:
  - Docker Compose
tags:
  - Docker
  - AdGuard Home
  - Docker Compose
  - containerbeheer
  - infrastructuurbeheer
keywords:
  - Docker
  - AdGuard Home
  - Docker Compose
  - containerbeheer
  - Docker-netwerk
  - Docker instellen
  - Docker-containers
  - DNS-filtering
  - zelf gehost Docker-beheer

weight: 4101

toc: true
---

<!-- textlint-disable terminology -->
<!-- The terminology rules are for English; this page is Dutch. -->

{{% alert context="primary" %}}
Claude heeft bijgedragen aan dit document. Wees daarom voorzichtig met de
informatie hier en controleer die zo nodig. {{% /alert %}}

AdGuard Home blokkeert advertenties en trackers voor je hele netwerk door
DNS-verzoeken te beantwoorden. Apparaten hebben geen extra software nodig; ze
hoeven het alleen als DNS-server te gebruiken.

Gebruik dit `compose.yml` om het zelf op een Docker-host te draaien. Het
gebruikt het netwerk van de host voor gewone DNS op poort 53, de poorten voor
versleutelde DNS, DHCP en de webinterface, dus controleer of die poorten op de
host vrij zijn.

Hier volgt een uitgebreide uitleg:

## Gegevens van het Compose-bestand {#compose-file-metadata}

- **Bestandsnaam**: `compose.yml`
- **Projectnaam**: `adguard-home`, ingesteld met `name:` op het hoogste niveau
  van het bestand.
- **Auteur**: Homelab-Alpha
- **Datum**: 24 december 2026
- **Beschrijving**: stelt de service AdGuard Home in, om op het hele netwerk
  advertenties en tracking te blokkeren.
- **RAW-compose-bestand**: [compose.yml]

## Configuratie van de services {#services-configuration}

```yaml
---
name: adguard-home

services:
  adguard-home_app:
    deploy:
      resources:
        limits:
          pids: 512 # Limits the number of processes and threads (fork bomb protection).
    restart: always
    logging:
      driver: "json-file"
      options:
        max-size: "1M"
        max-file: "2"
    stop_grace_period: 1m
    container_name: adguard-home
    image: docker.io/adguard/adguardhome:<tag> # The current tag is in the RAW compose.yml.
    pull_policy: if_not_present
    volumes:
      - /docker/adguard-home/production/app/work:/opt/adguardhome/work
      - /docker/adguard-home/production/app/conf:/opt/adguardhome/conf
    environment:
      PUID: "1000"
      PGID: "1000"
      TZ: Europe/Amsterdam # Adjust the timezone to match your local timezone. You can find the full list of timezones here https://en.wikipedia.org/wiki/List_of_tz_database_time_zones.
    domainname: adguard-home.local # Customize this with your own domain, e.g., `adguard-home.local` to `adguard-home.your-fqdn-here.com`.
    hostname: adguard-home
    network_mode: host # The container uses the ports of the host directly, so there is no ports section.
    security_opt:
      - no-new-privileges:true
    labels:
      com.adguard-home.description:
        "is a network-wide software for blocking ads and tracking."
    healthcheck:
      disable: true
```

- **services**: definieert de services die worden uitgerold.
- **adguard-home_app**: de naam van de service voor de container van AdGuard
  Home.
  - **deploy.resources.limits.pids: 512**: beperkt het aantal processen en
    threads in de container, wat de host beschermt tegen fork bombs.
  - **restart: always**: zorgt dat de container automatisch opnieuw start als
    die stopt.
  - **logging**: stelt de logging van de container in.
    - **driver: "json-file"**: gebruikt het logstuurprogramma voor
      JSON-bestanden.
    - **max-size: "1M"**: beperkt de grootte van een logbestand tot 1 MB.
    - **max-file: "2"**: bewaart maximaal 2 logbestanden.
  - **stop_grace_period: 1m**: wacht 1 minuut voordat de container geforceerd
    wordt gestopt.
  - **container_name: adguard-home**: geeft de container de naam "adguard-home".
  - **image: docker.io/adguard/adguardhome**: gebruikt de image van AdGuard
    Home.
  - **pull_policy: if_not_present**: haalt de image alleen op als die nog niet
    lokaal aanwezig is.
  - **volumes**: koppelt mappen of bestanden van de host in de container.
    - **/docker/adguard-home/production/app/work:/opt/adguardhome/work**:
      koppelt de werkmap.
    - **/docker/adguard-home/production/app/conf:/opt/adguardhome/conf**:
      koppelt de configuratiemap.
  - **environment**: stelt omgevingsvariabelen in.
    - **PUID: "1000"**: stelt de gebruikers-ID in.
    - **PGID: "1000"**: stelt de groeps-ID in.
    - **TZ: Europe/Amsterdam**: zet de tijdzone op Amsterdam.
  - **domainname: adguard-home.local**: stelt de domeinnaam van de container in.
  - **hostname: adguard-home**: stelt de hostnaam van de container in.
  - **network_mode: host**: gebruikt het netwerk van de host. AdGuard Home
    luistert direct op de poorten van de host, dus het bestand heeft geen
    netwerk, geen vast IP-adres en geen onderdeel `ports`. AdGuard Home ziet de
    IP-adressen van je apparaten, en de DHCP-server kan ze bereiken.
  - **security_opt**: beveiligingsopties voor de container.
    - **no-new-privileges:true**: zorgt dat de container geen nieuwe rechten
      krijgt.
  - **labels**: metadata van de container.
    - **com.adguard-home.description**: label met een beschrijving van AdGuard
      Home.
  - **healthcheck**: configuratie van de health check.
    - **disable: true**: zet de health check uit.

## Snel aan de slag {#quick-start}

{{% alert context="info" %}}
Vereist Docker Compose 2.24.0 of nieuwer.
{{% /alert %}}

1. Zorg dat de poorten 53, 80 en 3000 op de host vrij zijn. Op veel
   Linux-distributies gebruikt `systemd-resolved` poort 53. Gebruikt een andere
   service poort 80, kies dan een andere poort in de installatiewizard.

2. Start de stack:

   ```bash
   docker compose up -d
   ```

## Bijwerken vanaf een oudere versie {#upgrade-from-an-older-version}

{{% alert context="danger" %}}
Oudere versies van deze stack koppelden de volumes aan de verkeerde paden in de
container. De instellingen van AdGuard Home staan dan alleen in de container en
gaan verloren als de container opnieuw wordt aangemaakt. Kopieer ze naar de host
voordat je de nieuwe `compose.yml` start.
{{% /alert %}}

Stop de container en kopieer de instellingen naar de host:

```bash
docker stop adguard-home
sudo mkdir -p /docker/adguard-home/production/app/{conf,work}
sudo docker cp adguard-home:/opt/adguardhome/conf/. /docker/adguard-home/production/app/conf/
sudo docker cp adguard-home:/opt/adguardhome/work/. /docker/adguard-home/production/app/work/
```

Controleer of het configuratiebestand op de host staat:

```bash
sudo ls -l /docker/adguard-home/production/app/conf/AdGuardHome.yaml
```

Start daarna de stack met de nieuwe `compose.yml`:

```bash
docker compose up -d
```

## Standaard webtoegang {#default-web-access}

Open de webinterface van AdGuard Home via deze URL:

**Installatiewizard (alleen bij de eerste start)**:

```bash
http://your-ip-address:3000
```

**Dashboard (na de installatie, op de poort die je in de wizard kiest)**:

```bash
http://your-ip-address:80
```

## Standaard inloggegevens {#default-login-credentials}

**Gebruikersnaam**: gemaakt tijdens de installatie

**Wachtwoord**: gemaakt tijdens de installatie

De installatiewizard heeft geen standaard inloggegevens: je maakt er het
beheerdersaccount in.

{{% alert context="warning" %}}
**Om veiligheidsredenen raden we sterk aan om tijdens de installatie een sterke
gebruikersnaam en een sterk wachtwoord te maken.**
{{% /alert %}}

## Conclusie {#conclusion}

Dit bestand `compose.yml` zet een Docker-omgeving op voor AdGuard Home, software
die op het hele netwerk advertenties en tracking blokkeert. De service gebruikt
het netwerk van de host en draait continu, met blijvende opslag voor de gegevens
van de toepassing. De opzet zorgt dat AdGuard Home efficiënt en veilig draait,
met passende logging en een passend herstartbeleid, en is zo een uitstekend
hulpmiddel om op het hele netwerk advertenties te blokkeren.

[compose.yml]:
  https://raw.githubusercontent.com/homelab-alpha/docker/main/compose-files/adguard-home/compose.yml
