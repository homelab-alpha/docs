---
title: "Veelgestelde vragen"
description:
  "Antwoorden op veelgestelde vragen over Homelab-Alpha: de website, het gebruik
  van de documentatie, ondersteuning en meer."
url: "veelgestelde-vragen"
lastmod: "2026-12-18T07:25:00+00:00"
aliases:
  - "/faq/"
icon: "quiz"

params:
  author:
    name: "Homelab-Alpha"
    email: ""

categories:
  - Homelab-Alpha
series:
  - Hulp
tags:
  - veelgestelde vragen
  - hulp
  - documentatie
  - ondersteuning
  - community
  - technologie
keywords:
  - veelgestelde vragen
  - documentatie
  - handleidingen
  - homelab
  - technologie
  - community
  - ondersteuning

weight: 900000102

toc: true
---

<!-- textlint-disable terminology -->
<!-- The terminology rules are for English; this page is Dutch. -->

Antwoorden op veelgestelde vragen over de site, de documentatie en
ondersteuning. Kies een vraag om het antwoord te tonen.

## Algemene vragen

{{< faq question="Wat is Homelab-Alpha.nl?" >}}
Homelab-Alpha.nl is een website over het ontdekken van en experimenteren met
allerlei technische opstellingen en projecten in een homelab. Het is een plek
voor techliefhebbers om te leren, kennis te delen en inspiratie op te doen bij
verschillende homelabprojecten.
{{< /faq >}}

{{< faq question="Wie zit er achter Homelab-Alpha.nl?" >}}
Homelab-Alpha.nl wordt gemaakt door GJS, een techliefhebber die graag aan
homelabopstellingen sleutelt en kennis deelt met de community. GJS ontdekt graag
nieuwe technologie en helpt anderen het beste uit hun homelab te halen.
{{< /faq >}}

## De website gebruiken

{{< faq question="Hoe navigeer ik door de website?" >}}
Op de documentatiepagina's staat links een menu met alle onderwerpen; op een
telefoon open je dat met de menuknop (☰) linksboven. Onder de onderwerpen staan
links naar de hulpmiddelen, de linkspagina en GitHub. Op de andere pagina's,
zoals de startpagina en de hulpmiddelen, opent de menuknop (☰) rechtsboven
Docs, Hulpmiddelen en Links. Zoek je snel een pagina, gebruik dan het zoekveld
of druk op Ctrl + /.
{{< /faq >}}

{{< faq question="Welke hulpmiddelen staan er op de site?" >}}
Op de [pagina met hulpmiddelen](../tools.md) staan hulpmiddelen die in je
browser werken, in vier groepen:

- **Linux:** een crontab-rekenhulp die een cron-schema uitlegt en de volgende
  keren toont, en een chmod-rekenhulp voor Linux-bestandsrechten.
- **Netwerk:** een IP-rekenhulp voor IPv4- en IPv6-netwerken en subnetten.
- **Tekst:** een case-converter, een tekstvergelijker en een tekstconverter voor
  Markdown, HTML, JSON, YAML, Base64 en URL's.
- **Beveiliging:** een tokengenerator voor willekeurige tokens en wachtwoorden,
  een UUID- en ULID-generator, Tekst hashen voor hashes en HMAC's, Bcrypt voor
  wachtwoordhashes en Password Strength om een wachtwoord te testen.

Elk hulpmiddel heeft een pagina met uitleg onder Linux, Hulpmiddelen.
{{< /faq >}}

{{< faq question="Sturen de hulpmiddelen door wat ik typ?" >}}
Nee. De hulpmiddelen werken alleen in je browser: wat je typt, gaat niet naar
een server en wordt niet bewaard. Om een resultaat te delen, zet een rekenhulp
het in de adresbalk na de `#`; browsers sturen dat deel van een link niet naar
de server. De beveiligingshulpmiddelen zetten nooit een waarde in de adresbalk,
en ze wissen hun waarden als je de pagina verlaat.
{{< /faq >}}

{{< faq question="Werkt de website goed op een mobiel apparaat?" >}}
Ja, Homelab-Alpha.nl is geschikt gemaakt voor mobiele apparaten. Of je nu een
smartphone of een tablet gebruikt, de site werkt soepel.
{{< /faq >}}

## Documentatie

{{< faq question="Welke documentatie staat er op de site?" >}}
De sectie "docs" bevat uitgebreide documentatie, tutorials en handleidingen. Je
vindt er informatie over allerlei homelabprojecten, tools en technologieën. Het
is een handige bron voor zowel beginners als gevorderden.
{{< /faq >}}

{{< faq question="Komt de informatie van een taalmodel?" >}}
Ja, een deel van de documentatie is geschreven met hulp van Claude, een
AI-assistent van Anthropic. Als Claude heeft bijgedragen, staat dat duidelijk
bovenaan de pagina. Bijdragen volgen het AI-beleid voor bijdragen van de
repository, en de inhoud wordt nagekeken voordat die wordt gepubliceerd. Toch is
het verstandig om de informatie te controleren voordat je erop vertrouwt. De
Nederlandse vertaling is ook gemaakt met hulp van Claude.
{{< /faq >}}

{{< faq question="Kan ik bijdragen aan de documentatie?" >}}
Ja. Bijdragen zijn welkom in alle repository's van Homelab-Alpha, ook in de bron
van deze site. Kairos is de uitzondering: dat neemt pas bijdragen aan vanaf
release v1.0.0. Lees eerst de
[richtlijnen voor bijdragen](contributing/how_to_contribute.md). Daarin staan de
namen van branches, de commitberichten en het reviewproces.
{{< /faq >}}

{{< faq question="Welke licentie geldt voor de inhoud?" >}}
De inhoud valt onder de Creative Commons
Naamsvermelding-NietCommercieel-GelijkDelen 4.0 Internationaal-licentie (CC
BY-NC-SA 4.0). Zie de pagina [licentie](license.md) voor de volledige tekst.
Kairos is de uitzondering: dat valt onder de Apache License 2.0.
{{< /faq >}}

{{< faq question="Waar vind ik de bron van de scripts en configuratiebestanden?" >}}
Elk project heeft een eigen repository op
[GitHub](https://github.com/homelab-alpha): AdGuard Home, Docker, dotfiles,
Kairos, OpenSSL en Shell Script. De documentatiepagina's tonen en leggen de
bestanden uit die repository's uit.
{{< /faq >}}

## Ondersteuning

{{< faq question="Hoe krijg ik hulp bij een project of probleem?" >}}
Homelab-Alpha biedt geen directe ondersteuning. Stel je vraag in de categorie
Help & Support van de GitHub Discussions van de betreffende repository. Gebruik
GitHub Issues voor bugmeldingen, niet voor algemene vragen.
{{< /faq >}}

{{< faq question="Is er een forum of discussieplatform?" >}}
Er is geen forum op de website. Gebruik de GitHub Discussions van de repository
waar je vraag over gaat. Voor problemen met de documentatie gebruik je de
discussies van de docs-repository van Homelab-Alpha.
{{< /faq >}}

{{< faq question="Hoe meld ik een beveiligingslek?" >}}
Meld het niet in een openbaar issue. Gebruik de privé GitHub Security Advisory
van de repository, zoals beschreven in het beveiligingsbeleid.
{{< /faq >}}

## Overig

{{< faq question="Mag ik inhoud van Homelab-Alpha.nl delen op sociale media?" >}}
Zeker! Deel gerust alles wat je interessant of waardevol vindt op je sociale
media. Delen is lief!
{{< /faq >}}

{{< faq question="Hoe vaak wordt de website bijgewerkt?" >}}
De website wordt regelmatig bijgewerkt met nieuwe inhoud, tutorials en
documentatie. Kom dus geregeld terug om op de hoogte te blijven van de nieuwste
informatie en projecten.
{{< /faq >}}
