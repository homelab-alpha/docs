---
title: "Logrotate voor AdGuard Home"
description:
  "Houd het logbestand van AdGuard Home klein met logrotate of de ingebouwde
  rotatie, en lees hoe je de configuratie test, uitschakelt en verwijdert."
url: "adguard-home/logrotate"
lastmod: "2026-12-03T08:29:46+00:00"
aliases: ""
icon: "history"

params:
  author:
    name: "Homelab-Alpha"
    email: ""

categories:
  - AdGuard Home
series:
  - AdGuard Home
tags:
  - AdGuard Home
  - Logging
  - Logrotate
  - systeembeheer
keywords:
  - AdGuard Home
  - AdGuard Home-log
  - logrotate
  - copytruncate
  - logrotatie
  - var log

weight: 1005

toc: true
katex: true
---

<!-- textlint-disable terminology -->
<!-- The terminology rules are for English; this page is Dutch. -->

## Inleiding

AdGuard Home kan zijn log naar een bestand schrijven. Zonder rotatie blijft dat
bestand groeien tot de schijf vol is. Deze handleiding laat twee manieren zien
om het klein te houden:

- Met logrotate.
- Met de ingebouwde rotatie van AdGuard Home.

Gebruik een van de twee, niet allebei. Meer over logrotate in het algemeen lees
je in [Logs en logrotate](../linux/logs_and_logrotate.md).

## Locatie van het log

Deze handleiding gebruikt het volgende logbestand:

```text
/var/log/AdGuardHome.log
```

Het pad moet overeenkomen met `log.file` in `AdGuardHome.yaml`. Is `log.file`
leeg, dan logt AdGuard Home naar het systeemlog en is er geen bestand om te
roteren.

## Logrotate

### De configuratie maken

```bash
sudo nano /etc/logrotate.d/adguard-home
```

```text
/var/log/AdGuardHome.log {
    daily
    rotate 7
    maxsize 100M
    missingok
    notifempty
    compress
    delaycompress
    copytruncate
}
```

`copytruncate` kopieert het log en maakt daarna het origineel leeg. AdGuard Home
houdt het bestand open en opent het niet opnieuw op een signaal, dus een
`postrotate`-blok is niet nodig. Een paar regels die tijdens het kopiëren worden
geschreven, kunnen verloren gaan.

{{% alert context="warning" %}}
Stuur geen `SIGHUP` naar AdGuard Home om het log opnieuw te laten openen.
Afhankelijk van de versie stopt AdGuard Home bij `SIGHUP`.
{{% /alert %}}

`create`, `su` en `sharedscripts` zijn met deze configuratie niet nodig.

{{% alert context="info" %}}
`maxsize` wordt alleen gecontroleerd als logrotate draait. Standaard is dat één
keer per dag via `logrotate.timer`.
{{% /alert %}}

### De configuratie testen

```bash
# Proefrun: laat zien wat er zou gebeuren, verandert niets
sudo logrotate -d /etc/logrotate.d/adguard-home

# Nu een rotatie forceren, met uitgebreide uitvoer
sudo logrotate -vf /etc/logrotate.d/adguard-home
```

### Uitschakelen

Hernoem het bestand, zodat logrotate het overslaat. Bestanden in
`/etc/logrotate.d/` die eindigen op `.disabled` worden standaard genegeerd
(`tabooext`).

```bash
sudo mv /etc/logrotate.d/adguard-home /etc/logrotate.d/adguard-home.disabled
```

Weer inschakelen:

```bash
sudo mv /etc/logrotate.d/adguard-home.disabled /etc/logrotate.d/adguard-home
```

### Verwijderen

Verwijder de configuratie:

```bash
sudo rm /etc/logrotate.d/adguard-home
```

Optioneel: verwijder ook de geroteerde logs. Het huidige log blijft staan, en
`-i` vraagt per bestand om bevestiging.

```bash
sudo rm -i /var/log/AdGuardHome.log.*
```

Controleer of de regel niet meer actief is:

```bash
sudo logrotate -d /etc/logrotate.conf 2>&1 | grep -i adguard
```

Geen uitvoer betekent dat de regel weg is.

## Ingebouwde rotatie

AdGuard Home kan zijn log ook zelf roteren. Stop de service voordat je
`AdGuardHome.yaml` aanpast; anders kan AdGuard Home je wijzigingen
overschrijven.

```bash
sudo systemctl stop AdGuardHome.service
```

```yaml
log:
  enabled: true
  file: /var/log/AdGuardHome.log
  max_backups: 7
  max_size: 100
  max_age: 7
  compress: true
  local_time: true
  verbose: false
```

| Instelling    | Betekenis                                               |
| ------------- | ------------------------------------------------------- |
| `max_backups` | Aantal oude logbestanden dat bewaard blijft             |
| `max_size`    | Maximale grootte van het logbestand in megabyte         |
| `max_age`     | Maximale leeftijd van oude logbestanden in dagen        |
| `compress`    | Oude logbestanden comprimeren met gzip                  |
| `local_time`  | De lokale tijd gebruiken in de namen van oude bestanden |

```bash
sudo systemctl start AdGuardHome.service
```

## Conclusie

Met logrotate of de ingebouwde rotatie blijft het log van AdGuard Home binnen
een vaste grootte. Test een nieuwe configuratie eerst, en gebruik maar een van
de twee methoden.
