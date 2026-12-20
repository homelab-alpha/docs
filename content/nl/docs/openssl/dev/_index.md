---
title: "OpenSSL-ontwikkelversie (v1.0.0)"
linkTitle: "Ontwikkeling (v1.0.0)"
description:
  "De nog niet uitgebrachte v1.0.0 van de OpenSSL-scripts van Homelab-Alpha:
  post-quantum ML-DSA-sleutels, OpenSSL 3.5 of nieuwer en alleen de naam tls."
url: "openssl/dev"
lastmod: "2026-12-20T10:00:00+01:00"
icon: "deployed_code"

weight: 9500
---

<!-- textlint-disable terminology -->
<!-- The terminology rules are for English; this page is Dutch. -->

{{% alert context="warning" %}}
**Ontwikkelversie, niet uitgebracht.** Deze sectie beschrijft de branch
`dev/v1.0.0/ml-dsa-migration`: elke sleutel is een ML-DSA-sleutel (FIPS 204),
waarvoor OpenSSL 3.5 of nieuwer nodig is. Apparaten en browsers van Apple,
Google en Microsoft ondersteunen ML-DSA-certificaten nog niet volledig; brede
ondersteuning wordt in 2027 verwacht. Gebruik tot die tijd de
[stabiele OpenSSL-docs](../_index.md) en scripts. {{% /alert %}}

Deze pagina's beschrijven de volgende hoofdversie van de OpenSSL-scripts van
Homelab-Alpha, zolang die nog op de ontwikkelbranch staat. Begin met de
[snelstart](openssl_quickstart_guide.md); de pagina's van
[Scriptinformatie](script-information/_index.md) beschrijven elk script.

## Wat verandert er in v1.0.0

- **Post-quantum sleutels**: de vertrouwde identiteit, de root-CA en de
  tussenliggende CA gebruiken ML-DSA-87-sleutels (NIST-beveiligingscategorie 5).
  Server-, client- en localhost-certificaten gebruiken ML-DSA-65-sleutels
  (NIST-beveiligingscategorie 3).
- **OpenSSL 3.5 of nieuwer**: de scripts stoppen met een duidelijke melding als
  OpenSSL geen ML-DSA-sleutels kan maken.
- **Nieuwe certificaatscripts**: `cert_server.sh`, `cert_client.sh` en
  `cert_localhost.sh`. De ECDSA- en RSA-scripts, de aliassen
  `new-cert-rsa-server` en `new-cert-rsa-client` en de optie `--algo` zijn
  verwijderd. De aliassen `new-cert-server`, `new-cert-client` en
  `new-cert-localhost` houden hun naam.
- **Vernieuwen migreert**: `openssl-renew` vernieuwt een ECDSA- of
  RSA-certificaat als ML-DSA-65-certificaat met een nieuwe sleutel.
  `--reuse-key` werkt alleen voor een certificaat dat al een ML-DSA-65-sleutel
  heeft.
- **Alleen de naam tls**: de oude `ssl`-scriptnamen, de terugval op `~/ssl` en
  het migratiescript `tls_directory_migrate.sh` zijn verwijderd.
- **Naam van de tussenliggende CA**: de standaardnaam is `HA M1` (was `HA E1`).

## Ondersteuning door clients

Een client moet ML-DSA-handtekeningen ondersteunen om deze certificaten te
accepteren. Controleer de apparaten en browsers die je gebruikt voordat je een
service naar ML-DSA overzet: een client zonder ondersteuning weigert de
verbinding. De certificaten beveiligen de authenticatie; stel in de server een
post-quantum sleuteluitwisseling in, zoals de hybride groep `X25519MLKEM768`.
