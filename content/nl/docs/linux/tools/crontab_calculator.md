---
title: "Crontab-rekenhulp"
description:
  "Hoe de crontab-rekenhulp werkt, met de crontab-syntaxis, speciale strings
  zoals @daily, voorbeelden en tips voor taken die met cron draaien."
url: "linux/hulpmiddelen/crontab-rekenhulp"
lastmod: "2026-12-08T12:00:00+00:00"
aliases:
  - "/linux/tools/crontab-calculator/"
icon: "history"

params:
  author:
    name: "Homelab-Alpha"
    email: ""

categories:
  - Linux
series:
  - Linux
tags:
  - cron
  - crontab
  - planning
  - systeembeheer
keywords:
  - crontab-rekenhulp
  - cron-expressie
  - cron-schema
  - crontab-syntaxis
  - volgende cron-uitvoering

weight: 8201

toc: true
---

<!-- textlint-disable terminology -->
<!-- The terminology rules are for English; this page is Dutch. -->

{{% alert context="primary" %}}
Claude heeft bijgedragen aan dit document. Wees daarom voorzichtig met de
informatie hier en controleer die zo nodig. {{% /alert %}}

## Rekenhulp

De [crontab-rekenhulp](../../../crontab_calculator.md) legt een cron-expressie
uit in gewone woorden en toont de volgende vijf keren. Deel een schema met de
link in de adresbalk, bijvoorbeeld `/nl/crontab-calculator/#0_22_*_*_1-5`. Deze
pagina legt de syntaxis erachter uit.

## Syntaxis

Een regel in een crontab heeft vijf tijdvelden, gevolgd door het commando:

```text
┌───────────── minuut (0-59)
│ ┌─────────── uur (0-23)
│ │ ┌───────── dag van de maand (1-31)
│ │ │ ┌─────── maand (1-12 of JAN-DEC)
│ │ │ │ ┌───── dag van de week (0-7 of SUN-SAT; 0 en 7 zijn zondag)
│ │ │ │ │
* * * * * uit te voeren commando
```

| Teken | Betekenis                  | Voorbeeld       | Resultaat                            |
| ----- | -------------------------- | --------------- | ------------------------------------ |
| `*`   | Elke waarde                | `* * * * *`     | Elke minuut                          |
| `,`   | Een lijst van waarden      | `0 8,17 * * *`  | Om 08:00 en 17:00                    |
| `-`   | Een bereik van waarden     | `0 9 * * 1-5`   | Om 09:00, maandag tot en met vrijdag |
| `/`   | Een stap binnen een bereik | `*/15 * * * *`  | Elke 15 minuten                      |
| Namen | Maanden en weekdagen       | `0 0 * JAN MON` | Middernacht op maandag in januari    |

Als zowel de dag van de maand als de dag van de week beperkt is, draait cron de
taak als **een van beide** klopt. Zo draait `0 0 1 * 1` op de eerste van de
maand **en** op elke maandag.

## Speciale strings

| String      | Hetzelfde als | Draait                                   |
| ----------- | ------------- | ---------------------------------------- |
| `@reboot`   | (geen)        | Eén keer, bij het opstarten              |
| `@yearly`   | `0 0 1 1 *`   | Eén keer per jaar, middernacht 1 januari |
| `@annually` | `0 0 1 1 *`   | Hetzelfde als `@yearly`                  |
| `@monthly`  | `0 0 1 * *`   | Om middernacht op de eerste dag          |
| `@weekly`   | `0 0 * * 0`   | Om middernacht op zondag                 |
| `@daily`    | `0 0 * * *`   | Elke dag om middernacht                  |
| `@midnight` | `0 0 * * *`   | Hetzelfde als `@daily`                   |
| `@hourly`   | `0 * * * *`   | Aan het begin van elk uur                |

## Voorbeelden

| Expressie        | Draait                                      |
| ---------------- | ------------------------------------------- |
| `*/5 * * * *`    | Elke 5 minuten                              |
| `0 * * * *`      | Aan het begin van elk uur                   |
| `30 2 * * *`     | Elke dag om 02:30                           |
| `0 4 * * 1-5`    | Om 04:00, maandag tot en met vrijdag        |
| `0 0 * * 0`      | Elke zondag om middernacht                  |
| `0 3 1 * *`      | Om 03:00 op de eerste dag van elke maand    |
| `15 14 1 */3 *`  | Om 14:15 op de eerste dag van elke 3e maand |
| `0 22 * * 1,3,5` | Om 22:00 op maandag, woensdag en vrijdag    |

## Tips

- Bewerk je crontab met `crontab -e` en toon hem met `crontab -l`. Systeemtaken
  staan in `/etc/crontab` of `/etc/cron.d/`; daar staat een gebruikersnaam
  tussen de tijdvelden en het commando.
- Cron gebruikt de tijdzone van de server. Controleer die met `timedatectl`.
- Cron draait taken met een minimale omgeving. Gebruik volledige paden naar
  commando's en bestanden, of zet `PATH` bovenaan de crontab.
- Een `%` in het commando is voor cron een nieuwe regel. Schrijf hem als `\%`,
  bijvoorbeeld in `date +\%F`.
- Stuur de uitvoer naar een logbestand om te zien wat een taak deed:
  `0 3 * * * /usr/local/bin/backup.sh >> /var/log/backup.log 2>&1`.
