---
title: "Password Strength"
description:
  "Hoe de Password Strength-tool werkt: de patronen die hij vindt, entropie na
  patronen en na Grover, de vier aanvallen en de SecLists-woordenlijst."
url: "linux/hulpmiddelen/password-strength"
lastmod: "2026-12-18T09:15:00+00:00"
aliases:
  - "/linux/tools/password-strength/"
icon: "password"

params:
  author:
    name: "Homelab-Alpha"
    email: ""

categories:
  - Linux
series:
  - Linux
tags:
  - beveiliging
  - wachtwoorden
keywords:
  - wachtwoord sterkte testen
  - wachtwoord entropie
  - kraaktijd wachtwoord
  - veelgebruikte wachtwoorden
  - seclists

weight: 8212

toc: true
---

<!-- textlint-disable terminology -->
<!-- The terminology rules are for English; this page is Dutch. -->

{{% alert context="primary" %}}
Claude heeft bijgedragen aan dit document. Wees daarom voorzichtig met de
informatie hier en controleer die zo nodig. {{% /alert %}}

## Hulpmiddel

De [Password Strength](../../../password_strength.md)-tool schat hoeveel gokken
een aanvaller nodig heeft voor een wachtwoord, en laat zien waarom: de gevonden
patronen, de entropie, de tijd voor vier soorten aanvallen, de tekensets en
tips. Gebruik voor een sterk wachtwoord de
[Token Generator](../../../token_generator.md).

## Hoe de schatting werkt

Een aanvaller probeert niet elke combinatie van tekens: eerst veelgebruikte
wachtwoorden, dan woorden met hoofdletters en cijfers, jaartallen, reeksen en
toetsenbordrijen. De tool zoekt deze patronen en geeft elk een aantal gokken.
Daarna neemt hij de goedkoopste manier om het hele wachtwoord uit patronen en
willekeurige tekens op te bouwen. De logaritme met grondtal 2 van dat aantal
gokken is de **entropie na patronen**; het oordeel gebruikt die.

| Patroon                 | Voorbeeld                | Gokken                                         |
| ----------------------- | ------------------------ | ---------------------------------------------- |
| Veelgebruikt wachtwoord | `password`, `P@ssw0rd`   | de plaats in de lijst, meer met hoofdletters   |
| Jaartal                 | `1987`, `2024`           | ongeveer 120                                   |
| Herhaling               | `aaaa`, `abcabc`         | het deel één keer, maal het aantal herhalingen |
| Reeks                   | `abcd`, `9876`           | het begin en de lengte                         |
| Toetsenbordrij          | `qwerty`, `asdf`, `azer` | het begin en de lengte                         |
| Willekeurig             | `K#q7`                   | de tekensets, per teken                        |

Het idee komt van zxcvbn (Dropbox), in een kleinere vorm. **Als willekeurige
tekens** is de entropie zonder patronen: het aantal tekens van de gebruikte
sets, per positie. De schatting na patronen is nooit hoger.

| Entropie na patronen | Oordeel    |
| -------------------- | ---------- |
| onder 28 bits        | Zeer zwak  |
| 28 tot 35 bits       | Zwak       |
| 36 tot 59 bits       | Redelijk   |
| 60 tot 79 bits       | Sterk      |
| 80 bits of meer      | Zeer sterk |

## Vier aanvallen

| Aanval          | Gokken per seconde | Voorbeeld                                      |
| --------------- | ------------------ | ---------------------------------------------- |
| Online, beperkt | 100 per uur        | Een login met een blokkade of vertraging       |
| Online          | 10                 | Een login zonder grenzen                       |
| Offline, traag  | 10.000             | Een gestolen database met bcrypt-hashes        |
| Offline, snel   | 10 miljard         | Een gestolen database met MD5- of SHA-1-hashes |

De tijd is de tijd om elke gok te proberen; gemiddeld heeft een aanvaller de
helft nodig. De offline tijden zijn de reden dat een server wachtwoorden met een
trage hash moet opslaan, zoals [bcrypt](bcrypt.md) of Argon2id.

## Kwantumcomputers

Het algoritme van Grover zoekt met ongeveer de wortel van het aantal gokken, dus
een kwantumcomputer halveert de entropie. De tool toont de entropie na Grover en
noemt een wachtwoord kwantumbestendig vanaf 256 bits na patronen, dezelfde regel
als de Token Generator.

## De woordenlijst

De veelgebruikte wachtwoorden zijn de 10.000 meest gebruikte wachtwoorden van
[SecLists](https://github.com/danielmiessler/SecLists) (MIT-licentie), op een
vaste commit, vermeld in `.github/vendored_assets.json`. De lijst zit in het
script, dus de pagina haalt niets op. Een woord dat niet in de lijst staat, telt
als willekeurige tekens: een wachtwoord van andere woorden, zoals een wachtzin,
kan zwakker zijn dan de tool toont.

## Privacy en veiligheid

De tool volgt de regels van de beveiligingstools: hij draait in je browser,
verstuurt niets, slaat niets op, zet niets in de adresbalk, wist het wachtwoord
als je de pagina verlaat en start niet in een frame van een andere website. Hij
controleert niet online of een wachtwoord is gelekt. Het wachtwoord is een
wachtwoordveld; de gemarkeerde tekens verschijnen pas na **Wachtwoord tonen**.

Typ toch geen wachtwoord dat je voor iets belangrijks gebruikt in een website.
Test in plaats daarvan een wachtwoord van dezelfde soort.

Wat een website niet kan voorkomen: een waarde die je kopieert, blijft op het
klembord en in een klembordgeschiedenis staan; een waarde blijft in het geheugen
van de browser tot het wordt opgeruimd; en een browserextensie kan elke pagina
lezen. Wachtwoordmanagers wordt gevraagd de wachtwoordvelden niet in te vullen
of op te slaan, maar het eigen wachtwoordbeheer van de browser kan het toch
aanbieden: weiger dat.

## In een terminal

```bash
# Staat het wachtwoord in de SecLists-lijst? (toont het regelnummer)
grep -nxF 'your password' 10k-most-common.txt

# Een willekeurig wachtwoord van 24 tekens
openssl rand -base64 18
```
