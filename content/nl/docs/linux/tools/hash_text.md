---
title: "Tekst hashen"
description:
  "Hoe Tekst hashen werkt: de hash-algoritmes, HMAC, de coderingen, wat de
  kwantumkolom betekent en waarom een gewone hash niet voor wachtwoorden is."
url: "linux/hulpmiddelen/tekst-hashen"
lastmod: "2026-12-18T09:15:00+00:00"
aliases:
  - "/linux/tools/hash-text/"
icon: "tag"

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
  - hashen
  - checksums
keywords:
  - hash generator
  - sha256 online
  - sha3 hash
  - hmac maken
  - md5 hash

weight: 8210

toc: true
---

<!-- textlint-disable terminology -->
<!-- The terminology rules are for English; this page is Dutch. -->

{{% alert context="primary" %}}
Claude heeft bijgedragen aan dit document. Wees daarom voorzichtig met de
informatie hier en controleer die zo nodig. {{% /alert %}}

## Hulpmiddel

[Tekst hashen](../../../hash_text.md) hasht een tekst met alle algoritmes
tegelijk en toont de hashes in een tabel, elk met een kopieerknop en de sterkte
tegen een kwantumcomputer. De tekst wordt als UTF-8-bytes gehasht, telkens kort
na een wijziging. Het hulpmiddel werkt alleen op getypte of geplakte tekst; het
heeft geen upload van bestanden.

## Algoritmes

| Algoritme                | Uitvoer  | Kwantum (Grover) | Opmerking                                  |
| ------------------------ | -------- | ---------------- | ------------------------------------------ |
| MD5                      | 128 bits | Nu al gebroken   | Botsingen zijn makkelijk; alleen checksums |
| SHA-1                    | 160 bits | Nu al gebroken   | Er zijn botsingen gemaakt (2017)           |
| SHA-224, SHA-256         | 224, 256 | 112, 128 bits    | SHA-2, de gangbare keuze                   |
| SHA-384, SHA-512         | 384, 512 | 192, 256 bits    | SHA-2 met 64-bitswoorden                   |
| SHA3-224 tot SHA3-512    | 224–512  | 112–256 bits     | SHA-3 (Keccak), een ander ontwerp          |
| RIPEMD-160               | 160 bits | 80 bits          | Gebruikt in Bitcoin-adressen               |
| BLAKE2b-512, BLAKE2s-256 | 512, 256 | 256, 128 bits    | Snel; gebruikt door Argon2 en WireGuard    |
| CRC-32                   | 32 bits  | Geen beveiliging | Een checksum tegen toevallige wijzigingen  |

SHA-1, SHA-256, SHA-384 en SHA-512 komen uit WebCrypto, de cryptografie van de
browser. De andere zijn eigen code van de site, getest tegen de officiële
voorbeelden (RFC 1321, FIPS 180-4, FIPS 202, RFC 7693 en het RIPEMD-160-artikel)
en tegen OpenSSL.

## HMAC

Met een sleutel wordt elke hash een HMAC (RFC 2104): een hash die alleen iemand
met dezelfde sleutel kan maken, gebruikt om webhooks en API-verzoeken te
ondertekenen. De sleutel is een wachtwoordveld; **Sleutel tonen** toont hem.
CRC-32 heeft geen HMAC en valt weg. MD5 en SHA-1 zijn gebroken voor botsingen,
maar HMAC-MD5 en HMAC-SHA1 zijn nog steeds veilig, dus met een sleutel toont de
kwantumkolom hun bits in plaats van "gebroken".

## Coderingen

| Codering  | Voorbeeld (de eerste bytes) | Gebruik                                         |
| --------- | --------------------------- | ----------------------------------------------- |
| Hex       | `fbff003e`                  | De meeste checksums en programma's              |
| HEX       | `FBFF003E`                  | Programma's die hoofdletters tonen              |
| Base64    | `+/8APg==`                  | HTTP-headers, Kubernetes, Subresource Integrity |
| Base64URL | `-_8APg`                    | URL's en JWT's, zonder opvulling                |
| Binair    | `11111011 11111111 …`       | Leren hoe een hash er als bits uitziet          |

## De kwantumkolom

Een kwantumcomputer met het algoritme van Grover kan een invoer met een gegeven
hash (een preimage) zoeken in ongeveer de wortel van het gewone werk. De sterkte
die overblijft is de helft van de bits van de hash: 128 bits voor SHA-256, 256
bits voor SHA-512. De kolom is groen vanaf 128 bits, het gebruikelijke niveau
voor beveiliging op lange termijn, en geel daaronder. MD5 en SHA-1 zijn rood,
omdat ze ook zonder kwantumcomputer gebroken zijn; CRC-32 is rood, omdat het
nooit een beveiligingshash was.

## Wachtwoorden

Een gewone hash is niet geschikt om wachtwoorden op te slaan: SHA-256 is
ontworpen om snel te zijn, dus een videokaart probeert miljarden pogingen per
seconde. Sla wachtwoorden op met een trage wachtwoordhash, zoals bcrypt of
Argon2, die ook een salt toevoegt.

## Privacy en veiligheid

Het hulpmiddel volgt de regels van de beveiligingshulpmiddelen: het draait in je
browser, verstuurt niets, slaat niets op, zet niets in de adresbalk, wist de
tekst en de sleutel als je de pagina verlaat en start niet binnen een frame van
een andere website. De tekst en de sleutel zijn elk beperkt tot 1 MiB, en het
hashen draait in een achtergrondproces (een bestand van deze site), zodat een
lange tekst de pagina niet laat vastlopen.

Wat een website niet kan voorkomen: een waarde die je kopieert, blijft op het
klembord en in een klembordgeschiedenis staan; een waarde blijft in het geheugen
van de browser tot het wordt opgeruimd; en een browserextensie kan elke pagina
lezen. Wachtwoordmanagers wordt gevraagd de wachtwoordvelden niet in te vullen
of op te slaan, maar het eigen wachtwoordbeheer van de browser kan het toch
aanbieden: weiger dat. Gebruik voor een productiegeheim de terminalopdrachten
hieronder.

## In een terminal

```bash
# Hash a text (no newline at the end)
printf '%s' 'homelab-alpha' | sha256sum
printf '%s' 'homelab-alpha' | openssl dgst -sha3-256

# HMAC-SHA256 with a key
printf '%s' 'message' | openssl dgst -sha256 -hmac 'secret key'

# Base64 instead of hex
printf '%s' 'homelab-alpha' | openssl dgst -sha256 -binary | base64
```
