---
title: "IP-rekenhulp"
description:
  "Hoe de IP-rekenhulp werkt: CIDR-prefixen en netmaskers, speciale
  IPv4-bereiken, IPv6-adressoorten en -notatie, en tips voor subnetten."
url: "linux/hulpmiddelen/ip-rekenhulp"
lastmod: "2026-12-17T13:00:00+00:00"
aliases:
  - "/linux/tools/ip-calculator/"
icon: "public"

params:
  author:
    name: "Homelab-Alpha"
    email: ""

categories:
  - Linux
series:
  - Linux
tags:
  - IPv4
  - IPv6
  - subnetten
  - netwerken
keywords:
  - IP-rekenhulp
  - subnetcalculator
  - CIDR-calculator
  - IPv6-calculator
  - netmasker

weight: 8203

toc: true
---

<!-- textlint-disable terminology -->
<!-- The terminology rules are for English; this page is Dutch. -->

{{% alert context="primary" %}}
Claude heeft bijgedragen aan dit document. Wees daarom voorzichtig met de
informatie hier en controleer die zo nodig. {{% /alert %}}

## Rekenhulp

De [IP-rekenhulp](../../../ip_calculator.md) neemt een IPv4- of IPv6-adres met
een prefixlengte (`192.168.1.10/24`) of een netmasker
(`192.168.1.10 255.255.255.0`). Hij toont het netwerk, het eerste en laatste
adres, het aantal hosts, de soort adres, de reverse-DNS-zone en bij IPv4 het
IPv4-gekoppelde IPv6-adres, en hij splitst het netwerk in kleinere subnetten.
Deel een resultaat met de link in de adresbalk, bijvoorbeeld
`/nl/ip-calculator/#10.0.0.0/8`.

Deze pagina legt de begrippen erachter uit. Meer tabellen staan in het
[spiekbriefje voor IP-subnetten](../../back-to-basics/network/ip_subnet_cheat_sheet.md).

## CIDR en prefixlengte

Een adres heeft een netwerkdeel en een hostdeel. De prefixlengte na de `/` zegt
hoeveel bits, van links, bij het netwerk horen. Het netmasker schrijft hetzelfde
als een adres: een `1` voor elke netwerkbit.

| Prefix | Netmasker       | Adressen   | Bruikbare hosts | Gebruikelijk voor              |
| ------ | --------------- | ---------- | --------------- | ------------------------------ |
| `/8`   | 255.0.0.0       | 16.777.216 | 16.777.214      | Een groot privénetwerk         |
| `/16`  | 255.255.0.0     | 65.536     | 65.534          | Een locatie met veel subnetten |
| `/22`  | 255.255.252.0   | 1.024      | 1.022           | Een groot VLAN                 |
| `/24`  | 255.255.255.0   | 256        | 254             | Een thuisnetwerk of een VLAN   |
| `/27`  | 255.255.255.224 | 32         | 30              | Een klein VLAN                 |
| `/30`  | 255.255.255.252 | 4          | 2               | Een verbinding tussen routers  |
| `/31`  | 255.255.255.254 | 2          | 2               | Een punt-tot-puntverbinding    |
| `/32`  | 255.255.255.255 | 1          | 1               | Eén host, zoals in een route   |

In IPv4 is het eerste adres van een netwerk het netwerkadres en het laatste het
broadcastadres. Een netwerk heeft dus twee hosts minder dan adressen. Een `/31`
is de uitzondering (RFC 3021): beide adressen zijn hosts op een
punt-tot-puntverbinding.

Het wildcardmasker is het omgekeerde netmasker (`0.0.0.255` bij een `/24`).
Toegangslijsten op routers en firewalls gebruiken het vaak.

## Speciale IPv4-bereiken

| Bereik           | Soort                                  | RFC  |
| ---------------- | -------------------------------------- | ---- |
| `10.0.0.0/8`     | Privénetwerk                           | 1918 |
| `172.16.0.0/12`  | Privénetwerk                           | 1918 |
| `192.168.0.0/16` | Privénetwerk                           | 1918 |
| `100.64.0.0/10`  | Gedeelde adresruimte (carrier-NAT)     | 6598 |
| `127.0.0.0/8`    | Loopback                               | 1122 |
| `169.254.0.0/16` | Link-local (geen DHCP-server gevonden) | 3927 |
| `192.0.2.0/24`   | Documentatie (ook 198.51.100.0/24)     | 5737 |
| `224.0.0.0/4`    | Multicast                              | 5771 |
| `240.0.0.0/4`    | Gereserveerd                           | 1112 |

Elk ander adres is een publiek adres. De rekenhulp kent ook de kleinere speciale
bereiken, zoals `198.18.0.0/15` voor benchmarktests.

## IPv6

Een IPv6-adres heeft 128 bits, geschreven als acht groepen van vier hexadecimale
cijfers. De korte vorm (RFC 5952) laat voorloopnullen weg en vervangt de langste
reeks nulgroepen één keer door `::`:

```text
2001:0db8:0000:0000:0000:ff00:0042:8329   volledige vorm
2001:db8::ff00:42:8329                    korte vorm
```

| Bereik          | Soort                        | RFC  |
| --------------- | ---------------------------- | ---- |
| `2000::/3`      | Global unicast (publiek)     | 4291 |
| `fc00::/7`      | Unique local address (privé) | 4193 |
| `fe80::/10`     | Link-local                   | 4291 |
| `ff00::/8`      | Multicast                    | 4291 |
| `::1/128`       | Loopback                     | 4291 |
| `::ffff:0:0/96` | IPv4-gekoppeld adres         | 4291 |
| `2001:db8::/32` | Documentatie                 | 3849 |

IPv6 heeft geen broadcastadres, dus elk adres in een netwerk kan een host zijn.
Een LAN is bijna altijd een `/64`: SLAAC heeft dat nodig. Een provider geeft een
huis meestal een `/56` of een `/48`, oftewel 256 of 65.536 netwerken van `/64`.

### IPv4 in IPv6

Bij een IPv4-adres toont de rekenhulp ook het IPv4-gekoppelde IPv6-adres
(IPv4-mapped, RFC 4291) in een eigen groep: `::ffff:` gevolgd door de 32 bits
van het IPv4-adres als twee hexadecimale groepen. Het gekoppelde netwerk heeft
een prefix die 96 bits langer is, dus `192.168.10.0/24` wordt
`::ffff:c0a8:a00/120`. Een dual-stackprogramma ziet een IPv4-client in deze vorm
op een IPv6-socket.

```text
192.168.10.15                             IPv4
::ffff:c0a8:a0f                           IPv6, korte vorm
0000:0000:0000:0000:0000:ffff:c0a8:0a0f   IPv6, volledige vorm
::ffff:192.168.10.15                      IPv6, gemengde notatie
```

De rekenhulp leest het gekoppelde adres ook als IPv6-adres, in beide notaties.

## Tips

- Plan VLAN's op prefixgrenzen, zodat elk VLAN in één route past, zoals
  `10.0.10.0/24` voor VLAN 10 en `10.0.20.0/24` voor VLAN 20.
- Kies een privébereik dat thuis of in een VPN niet veel voorkomt.
  `192.168.0.0/24` en `192.168.1.0/24` botsen vaak met het netwerk aan de andere
  kant van een VPN.
- Kies voor een privé-IPv6-netwerk een willekeurige `/48` in `fd00::/8`, zoals
  RFC 4193 beschrijft, zodat het niet botst als je twee netwerken koppelt.
- Controleer een adres en het netwerk op Linux met `ip -br address` en
  `ip route`.
