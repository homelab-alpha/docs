---
title: "Bcrypt"
description:
  "Hoe de Bcrypt-tool werkt: wat een bcrypt-hash bevat, hoe je de cost kiest, de
  grens van 72 bytes, de versies $2a$, $2b$ en $2y$, en hoe je controleert."
url: "linux/hulpmiddelen/bcrypt"
lastmod: "2026-12-18T09:15:00+00:00"
aliases:
  - "/linux/tools/bcrypt/"
icon: "lock"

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
  - hashen
keywords:
  - bcrypt generator
  - bcrypt hash controleren
  - bcrypt cost
  - wachtwoord hashen
  - htpasswd bcrypt

weight: 8211

toc: true
---

<!-- textlint-disable terminology -->
<!-- The terminology rules are for English; this page is Dutch. -->

{{% alert context="primary" %}}
Claude heeft bijgedragen aan dit document. Wees daarom voorzichtig met de
informatie hier en controleer die zo nodig. {{% /alert %}}

## Hulpmiddel

De [Bcrypt](../../../bcrypt.md)-tool maakt een bcrypt-hash van een wachtwoord,
controleert een wachtwoord tegen een bcrypt-hash en ontleedt een hash. bcrypt is
met opzet traag, dus het werk draait in een achtergrondproces (worker): de
pagina blijft reageren, **Annuleren** stopt het, en de tool toont hoe lang het
duurde. De tool kan de hash ook geven als htpasswd-regel of voor Docker Compose.

## Wat een bcrypt-hash bevat

```text
$2b$10$be3YLMS6EbOfX2bzqN4FO.0CQFuGWOmSHtrKiui1/7ekHLQcLxYLK
 |  |  |                     |
 |  |  |                     hash (31 characters)
 |  |  salt (22 characters, 128 bits)
 |  cost: 2^10 = 1,024 rounds
 version
```

De salt is willekeurig voor elke hash, dus hetzelfde wachtwoord geeft elke keer
een andere hash; de controle leest de salt en de cost uit de hash zelf. De
tekens zijn de eigen Base64 van bcrypt (`./A-Za-z0-9`).

## Cost

Elke stap van de cost verdubbelt de tijd. Een server controleert het wachtwoord
bij elke aanmelding, dus kies de hoogste cost die je server aankan: een controle
van een paar honderd milliseconden is gebruikelijk.

| Cost | Rondes | In een browser (ongeveer) | Gebruik                                 |
| ---- | ------ | ------------------------- | --------------------------------------- |
| 4–9  | 16–512 | onder 50 ms               | Alleen tests: te snel voor wachtwoorden |
| 10   | 1.024  | 90 ms                     | De standaard van veel frameworks        |
| 12   | 4.096  | 300 ms                    | Een goede keuze voor een server nu      |
| 14   | 16.384 | 1,4 s                     | Traag; de tool waarschuwt vanaf hier    |
| 15   | 32.768 | 2,8 s                     | De hoogste in deze tool                 |

De tijden zijn op één computer gemeten; die van jou kunnen verschillen, en de
tool toont hoe lang het op jouw apparaat duurde.

## De grens van 72 bytes

bcrypt gebruikt alleen de eerste 72 bytes van een wachtwoord (als UTF-8): twee
wachtwoorden die pas na byte 72 verschillen, geven dezelfde hash. Een teken
buiten ASCII, zoals `é` of `✓`, kost 2 tot 4 bytes. De tool waarschuwt als een
wachtwoord langer is dan 72 bytes. Kies voor langere wachtzinnen een
wachtwoordhash zonder deze grens, zoals Argon2id.

## Versies

| Versie | Betekenis                                                                             |
| ------ | ------------------------------------------------------------------------------------- |
| `$2a$` | Het origineel; oudere bibliotheken                                                    |
| `$2b$` | De fix van OpenBSD voor wachtwoorden boven 255 bytes (2014); de standaard van de tool |
| `$2y$` | De naam van PHP voor een correcte `$2a$` (crypt_blowfish, 2011); ook in de tool       |

Voor wachtwoorden tot 72 bytes geven de drie dezelfde hash, dus de tool
controleert alle drie.

## htpasswd en Docker Compose

**Uitvoer** toont dezelfde hash in drie vormen; wisselen maakt geen nieuwe hash.

| Uitvoer        | Voorbeeld             | Voor                                                     |
| -------------- | --------------------- | -------------------------------------------------------- |
| Alleen de hash | `$2b$10$...`          | Een configuratiebestand of een database                  |
| htpasswd-regel | `admin:$2b$10$...`    | Een `.htpasswd`-bestand (Apache, Nginx, Traefik)         |
| Docker Compose | `admin:$$2b$$10$$...` | Een Compose-bestand, zoals `basicauth.users` van Traefik |

De htpasswd-vormen hebben een **gebruikersnaam** nodig zonder dubbele punt of
spaties. Compose leest `$` als het begin van een variabele, dus in een
Compose-bestand is elke `$` geschreven als `$$`.

`htpasswd -nbB admin 'wachtwoord'` geeft dezelfde regel met `$2y$` en cost 5.
Kies **Versie** `$2y$` voor Apache; Nginx en Traefik accepteren beide. Voor een
wachtwoord tot 72 bytes geven de twee versies dezelfde hash.

## Privacy en veiligheid

Het hulpmiddel volgt de regels van de beveiligingshulpmiddelen: het draait in je
browser, verstuurt niets, slaat niets op, zet niets in de adresbalk, wist de
wachtwoorden en hashes als je de pagina verlaat en start niet binnen een frame
van een andere website. De wachtwoorden zijn wachtwoordvelden; **Tonen** toont
ze. Het achtergrondproces is een bestand van deze site, en het content security
policy staat geen ander toe.

bcrypt en Blowfish zijn eigen code van de site, getest tegen de testvectoren van
OpenBSD en OpenWall en tegen hashes van het Python-pakket `bcrypt`.

Wat een website niet kan voorkomen: een waarde die je kopieert, blijft op het
klembord en in een klembordgeschiedenis staan; een waarde blijft in het geheugen
van de browser tot het wordt opgeruimd; en een browserextensie kan elke pagina
lezen. Wachtwoordmanagers wordt gevraagd de wachtwoordvelden niet in te vullen
of op te slaan, maar het eigen wachtwoordbeheer van de browser kan het toch
aanbieden: weiger dat. Gebruik voor een productiegeheim de terminalopdrachten
hieronder.

## In een terminal

```bash
# A bcrypt hash for an htpasswd file (Apache, Nginx, Traefik), cost 12
htpasswd -nbBC 12 admin 'your password'

# With Python and the bcrypt package
python3 -c 'import bcrypt; print(bcrypt.hashpw(b"your password", bcrypt.gensalt(12)).decode())'

# Check a password against a hash
python3 -c 'import bcrypt, sys; print(bcrypt.checkpw(sys.argv[1].encode(), sys.argv[2].encode()))' 'your password' '$2b$12$...'
```
