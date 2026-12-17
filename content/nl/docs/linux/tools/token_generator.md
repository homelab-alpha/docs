---
title: "Tokengenerator"
description:
  "Hoe de tokengenerator werkt: waar de willekeur vandaan komt, wat entropie is,
  hoe lang een token moet zijn voor kwantumbestendigheid en hoe hij veilig
  blijft."
url: "linux/hulpmiddelen/tokengenerator"
lastmod: "2026-12-17T13:55:00+00:00"
aliases:
  - "/linux/tools/token-generator/"
icon: "key"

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
  - tokens
keywords:
  - tokengenerator
  - wachtwoordgenerator
  - wachtwoord entropie
  - kwantumbestendig wachtwoord
  - api-sleutel maken

weight: 8207

toc: true
---

<!-- textlint-disable terminology -->
<!-- The terminology rules are for English; this page is Dutch. -->

{{% alert context="primary" %}}
Claude heeft bijgedragen aan dit document. Wees daarom voorzichtig met de
informatie hier en controleer die zo nodig. {{% /alert %}}

## Hulpmiddel

De [tokengenerator](../../../token_generator.md) maakt willekeurige tokens en
wachtwoorden uit de tekens die je kiest: hoofdletters, kleine letters, cijfers
en symbolen, standaard alle vier en zonder verwarrende tekens. Elke wijziging
maakt meteen nieuwe tokens. De tokens zijn standaard verborgen, zodat ze niet op
een gedeeld scherm verschijnen; de kopieerknoppen kopiëren ze wel. Hij toont de
entropie van een token en de lengte die je nodig hebt voor kwantumbestendigheid.

## Hoe het werkt

- **Willekeur**: elk teken komt uit `crypto.getRandomValues`, de cryptografisch
  veilige generator van willekeurige getallen van de browser. Het hulpmiddel
  gebruikt nooit `Math.random`.
- **Geen voorkeur**: een willekeurig getal dat sommige tekens vaker zou laten
  voorkomen dan andere, wordt opnieuw getrokken (rejection sampling). Zo is elk
  teken uit de set even waarschijnlijk.
- **Elke soort minstens één keer**: een token waarin een van de gekozen soorten
  ontbreekt, wordt in zijn geheel opnieuw getrokken. Dan is elk geldig token
  even waarschijnlijk. Dat is niet zo als je van elke soort één teken invult en
  daarna schudt.

## Opties

| Optie                                 | Wat het doet                                                           |
| ------------------------------------- | ---------------------------------------------------------------------- |
| Hoofdletters, Kleine letters, Cijfers | `A` tot `Z`, `a` tot `z` en `0` tot `9`                                |
| Symbolen                              | De symbolen in het veld eronder: standaard `!#$%&*+-=?@^_~`            |
| Lengte                                | 8 tot 512 tekens; standaard 16                                         |
| Zonder verwarrende tekens             | Standaard aan: laat `0 O o 1 l I \|` weg, die op elkaar lijken         |
| Elke gekozen soort minstens één keer  | Voor wachtwoordregels die bijvoorbeeld een cijfer en een symbool eisen |
| Aantal                                | 1 tot 500 tokens tegelijk                                              |
| Tokens verbergen                      | Standaard aan: puntjes in plaats van de tokens; kopiëren werkt nog     |

Het symbolenveld neemt afdrukbare ASCII-tekens die geen letter, cijfer of spatie
zijn, elk symbool één keer en hoogstens 32. De standaardset laat
aanhalingstekens, backslashes en haakjes weg, zodat een token zonder escapen
werkt in de meeste shells en configuratiebestanden.

## Entropie en kwantumbestendigheid

De entropie van een token is het aantal bits dat een aanvaller moet raden: de
lengte maal log2 van het aantal tekens in de set. Een token van 16 letters,
cijfers en de 14 standaardsymbolen (76 tekens) heeft ongeveer 99 bits.

Een kwantumcomputer met het algoritme van Grover halveert in feite het aantal
bits. Een token heet hier daarom kwantumbestendig vanaf 256 bits entropie; dan
blijven er tegen zo'n aanval nog 128 bits over. Dat is het gebruikelijke niveau
voor een sleutel, zoals AES-256.

| Tekens                                          | Set | Lengte voor 256 bits |
| ----------------------------------------------- | --- | -------------------- |
| Cijfers                                         | 10  | 78                   |
| Kleine letters                                  | 26  | 55                   |
| Hoofdletters, kleine letters en cijfers         | 62  | 43                   |
| Hetzelfde met de 14 symbolen                    | 76  | 41                   |
| Hetzelfde zonder verwarrende tekens (standaard) | 70  | 42                   |

"Elke gekozen soort minstens één keer" verlaagt de entropie een beetje, omdat
het sommige tokens uitsluit; het hulpmiddel rekent dat mee.

Een wachtwoord dat je zelf typt, heeft geen 256 bits nodig: een website beperkt
het aantal pogingen. Kwantumbestendigheid telt voor sleutels en tokens die een
aanvaller offline kan testen, zoals een API-sleutel, een JWT-geheim of een
sleutel voor versleutelde back-ups.

## Privacy en veiligheid

- Het hulpmiddel draait in je browser. De tokens worden nergens heen gestuurd,
  niet opgeslagen en niet in de adresbalk gezet.
- Als je de pagina verlaat, wist het hulpmiddel de tokens, zodat ze niet in de
  back/forward-cache van de browser blijven.
- Spellingcontrole, autocorrectie en automatisch aanvullen staan uit in elk
  veld. Een uitgebreide spellingcontrole zou wat je typt naar een server sturen.
- Het hulpmiddel start niet binnen een frame van een andere website.
- Wat een website niet kan voorkomen: een gekopieerd token blijft op het
  klembord en in een klembordgeschiedenis staan; een token blijft in het
  geheugen van de browser tot het wordt opgeruimd; en een browserextensie kan
  elke pagina lezen. Gebruik voor een productiegeheim de terminalopdrachten
  hieronder.

## In een terminal

Dezelfde soort tokens, gemaakt op je eigen machine:

```bash
# 32 random bytes (256 bits) as Base64 or as hex
openssl rand -base64 32
openssl rand -hex 32

# 43 characters of letters and numbers (256 bits)
LC_ALL=C tr -dc 'A-Za-z0-9' </dev/urandom | head -c 43; echo

# A URL-safe token of 32 random bytes with Python
python3 -c 'import secrets; print(secrets.token_urlsafe(32))'
```
