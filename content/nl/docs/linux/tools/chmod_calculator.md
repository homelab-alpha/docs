---
title: "chmod-rekenhulp"
description:
  "Hoe de chmod-rekenhulp werkt: wat de cijfers en letters van
  Linux-bestandsrechten betekenen, de speciale bits, veelgebruikte rechten en
  tips."
url: "linux/hulpmiddelen/chmod-rekenhulp"
lastmod: "2026-12-08T14:41:49+00:00"
aliases:
  - "/linux/tools/chmod-calculator/"
icon: "shield_locked"

params:
  author:
    name: "Homelab-Alpha"
    email: ""

categories:
  - Linux
series:
  - Linux
tags:
  - chmod
  - rechten
  - bestandssysteem
  - systeembeheer
keywords:
  - chmod-rekenhulp
  - Linux-bestandsrechten
  - octale rechten
  - symbolische rechten
  - setuid setgid sticky bit

weight: 8202

toc: true
---

<!-- textlint-disable terminology -->
<!-- The terminology rules are for English; this page is Dutch. -->

{{% alert context="primary" %}}
Claude heeft bijgedragen aan dit document. Wees daarom voorzichtig met de
informatie hier en controleer die zo nodig. {{% /alert %}}

## Rekenhulp

De [chmod-rekenhulp](../../../chmod_calculator.md) zet rechten om tussen
vinkjes, een numerieke notatie zoals `755` en een symbolische notatie zoals
`rwxr-xr-x`, en geeft de `chmod`-commando's. Deel rechten met de link in de
adresbalk, bijvoorbeeld `/nl/chmod-calculator/#2775`. Deze pagina legt de
cijfers en letters erachter uit.

## Hoe de cijfers werken

Elke klasse gebruikers krijgt één cijfer. Het cijfer is de som van de rechten:

| Recht        | Letter | Waarde | Op een bestand        | Op een map                      |
| ------------ | ------ | ------ | --------------------- | ------------------------------- |
| Lezen        | `r`    | 4      | De inhoud lezen       | De namen erin tonen             |
| Schrijven    | `w`    | 2      | De inhoud wijzigen    | Maken, verwijderen en hernoemen |
| Uitvoeren    | `x`    | 1      | Als programma draaien | Openen met `cd`                 |
| Geen toegang | `-`    | 0      |                       |                                 |

De drie cijfers zijn voor de eigenaar, de groep en anderen, in die volgorde. Zo
is `750` een `7` (4 + 2 + 1, `rwx`) voor de eigenaar, een `5` (4 + 1, `r-x`)
voor de groep en een `0` (`---`) voor anderen.

## Speciale bits

Een optioneel vierde cijfer komt vooraan en bevat de speciale bits:

| Bit          | Waarde | Getoond als      | Betekenis                                                         |
| ------------ | ------ | ---------------- | ----------------------------------------------------------------- |
| Set user ID  | 4      | `s` bij eigenaar | Een programma draait met de rechten van de eigenaar               |
| Set group ID | 2      | `s` bij groep    | Draait als de groep; nieuwe bestanden in een map krijgen de groep |
| Sticky bit   | 1      | `t` bij anderen  | In een map kan alleen de eigenaar een bestand verwijderen         |

Een hoofdletter `S` of `T` betekent dat de speciale bit aan staat zonder de
uitvoerbit.

## Veelgebruikte rechten

| Rechten | Symbolisch  | Gebruik                                                 |
| ------- | ----------- | ------------------------------------------------------- |
| `644`   | `rw-r--r--` | Gewone bestanden                                        |
| `600`   | `rw-------` | Privébestanden, zoals SSH-sleutels                      |
| `755`   | `rwxr-xr-x` | Mappen en programma's                                   |
| `700`   | `rwx------` | Privémappen, zoals `~/.ssh`                             |
| `775`   | `rwxrwxr-x` | Gedeelde mappen voor een groep                          |
| `2775`  | `rwxrwsr-x` | Gedeelde mappen waarin nieuwe bestanden de groep houden |
| `1777`  | `rwxrwxrwt` | Mappen voor iedereen, zoals `/tmp`                      |

## Tips

- Toon de rechten van een bestand met `ls -l bestand` of
  `stat -c '%a %A' bestand`.
- Wijzig een map met alles erin met `chmod -R`. Gebruik `find` om bestanden en
  mappen verschillende rechten te geven: `find map -type d -exec chmod 755 {} +`
  en `find map -type f -exec chmod 644 {} +`.
- Vermijd `777`: dan kan iedereen op het systeem het bestand wijzigen.
- `chmod u+x script.sh` voegt één recht toe en houdt de andere.
