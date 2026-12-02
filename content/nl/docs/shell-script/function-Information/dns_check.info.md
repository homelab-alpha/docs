---
title: "DNS- en netwerkproblemen onderzoeken (dns_check.sh)"
linkTitle: "dns_check.info"
description:
  "De shellfunctie dns_check test de netwerkverbinding en de bereikbaarheid van
  DNS-servers, om de oorzaak van netwerkproblemen te vinden."
url: "shell-script/functie-info/dns-check"
lastmod: "2026-12-02T15:38:42+00:00"
aliases:
  - "/shell-script/function-info/dns-check/"
icon: "code"

params:
  author:
    name: "Homelab-Alpha"
    email: ""

categories:
  - Shell Script
series:
  - Functie-informatie
tags:
  - Shell Script
  - netwerkdiagnose
  - DNS-server
  - netwerkverbinding
  - probleemoplossing
  - pingtest
  - netwerkinterface
keywords:
  - dns_check.info
  - shellscript
  - netwerkdiagnose
  - DNS-server
  - netwerkverbinding
  - probleemoplossing
  - pingtest
  - netwerkinterface

weight: 10102

toc: true
katex: true
---

<!-- textlint-disable terminology -->
<!-- The terminology rules are for English; this page is Dutch. -->

{{% alert context="primary" %}}
Claude heeft bijgedragen aan dit document. Wees daarom voorzichtig met de
informatie hier en controleer die zo nodig. {{% /alert %}}

Als een website niet laadt, kan dat aan je DNS-server, je internetverbinding of
de site zelf liggen. De functie `dns-checker` pingt je eigen DNS-servers en
google.com, en gebruikt daarna de adressen van Quad9 om een DNS-storing van een
netwerkstoring te onderscheiden.

Gebruik haar wanneer het omzetten van namen in je homelab lijkt te mislukken.
Vul eerst de IP-adressen van je eigen DNS-servers in de functie in.

## Scriptgegevens {#script-metadata}

- **Bestandsnaam**: `dns_check.sh`
- **Auteur**: GJS (homelab-alpha)
- **Datum**: 26 mei 2024
- **Versie**: 1.0
- **Beschrijving**: het script controleert de netwerkverbinding en de
  bereikbaarheid van DNS-servers, als hulp bij het oplossen van
  netwerkproblemen.
- **RAW-script**: [dns_check.sh]

## Functie: dns-checker {#function-dns-checker}

Het script gebruikt de functie `dns-checker()` voor de netwerkcontroles. Laten
we de onderdelen bekijken:

## ANSI-kleurcodes {#ansi-color-codes}

```bash
green="\e[32m" # ANSI color code for green
red="\e[31m"   # ANSI color code for red
end="\e[0m"    # ANSI color code to reset text formatting

# Respect NO_COLOR (https://no-color.org)
if [[ -n "${NO_COLOR:-}" ]]; then
  green=""
  red=""
  end=""
fi
```

Deze variabelen bevatten ANSI-kleurcodes voor groen, rood en het herstellen van
de tekstopmaak, zodat de logmeldingen beter leesbaar zijn. Als `NO_COLOR` een
waarde heeft, zijn de codes leeg en heeft de uitvoer geen kleur (zie
[no-color.org](https://no-color.org)).

## Tijdstempel {#timestamp}

```bash
stamp="$(date +'[%b %d, %Y - %H%M%S]')" # Timestamp for log messages
```

Deze regel maakt een tijdstempel voor de logmeldingen, zodat je ziet wanneer
elke netwerkgebeurtenis plaatsvond.

## Logfunctie {#logging-function}

```bash
function log_message() {
  local message="$1"
  echo -e "$stamp $message"
}
```

De functie `log_message()` zet een tijdstempel voor de meldingen en toont ze in
de console.

## Pingfunctie {#ping-checking-function}

```bash
function check_ping() {
  local host="$1"
  if ping -c 1 "$host" >/dev/null; then
    return 0
  else
    return 1
  fi
}
```

De functie `check_ping()` test met één ping of een opgegeven host bereikbaar is.
Ze geeft 0 terug als dat lukt en 1 als het mislukt.

## Controle van de DNS-servers {#dns-server-checks}

Het script controleert of de primaire en secundaire lokale (interne)
DNS-servers, zoals Pi-hole of AdGuard Home, bereikbaar zijn, en of er een
internetverbinding is.

Eerst pingt het de primaire lokale DNS-server en logt het de status. Is die niet
bereikbaar, dan pingt het de secundaire lokale DNS-server.

Daarna test het script de netwerkverbinding door `google.com` te bereiken. Lukt
dat niet, dan meldt het een mogelijk netwerkprobleem.

Lijkt het netwerk niet te werken, dan pingt het script externe DNS-servers
(`9.9.9.9` en `149.112.112.112`). Zo zie je of het probleem bij DNS ligt of bij
het netwerk in het algemeen.

## Netwerkinterfaces loggen {#network-interface-logging}

```bash
ifconfig >>"DNS_failure_interface_${stamp}.txt"
```

Bij netwerkproblemen schrijft het script de gegevens van de netwerkinterfaces
naar een logbestand met een tijdstempel, als hulp bij het verder oplossen.

## Conclusie {#conclusion}

Kortom: `dns_check.sh` is een uitgebreid hulpmiddel voor netwerkdiagnose. Het
controleert de bereikbaarheid van DNS-servers en de netwerkverbinding, en logt
de gegevens die je nodig hebt om problemen op te lossen.

[dns_check.sh]:
  https://raw.githubusercontent.com/homelab-alpha/shell-script/main/functions/dns_check.sh
