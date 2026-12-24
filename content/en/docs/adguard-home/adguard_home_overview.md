---
title: "AdGuard Home Overview"
description:
  "Explore the features and functionalities of AdGuard Home in this
  comprehensive overview."
url: "adguard-home/overview"
lastmod: "2026-12-24T08:14:05+00:00"
aliases: ""
icon: "overview"

params:
  author:
    name: "Homelab-Alpha"
    email: ""

categories:
  - AdGuard Home
series:
  - AdGuard Home
tags:
  - AdGuard Home
keywords:
  - AdGuard Home
  - ad blocker
  - privacy protection
  - internet security
  - DNS filtering
  - network protection
  - home network
  - overview

weight: 1001

toc: true
---

## Introduction

AdGuard Home is a powerful and versatile Ad Blocker and privacy protection
software. The `adguard-home` repository contains filter lists for AdGuard Home
in the `filters/` folder.

## Available filters from Homelab-Alpha

{{% alert context="warning" %}} The filters listed below are my personal filters
for AdGuard Home. Please ensure to review them initially to understand what is
being blocked, allowed, and/or redirected before using any of them.
{{% /alert %}}

- [**Bekende Malafide Handelspartijen:**] Filter consisting of a list of trading
  parties (sellers and traders) known to the Dutch National Police to be
  fraudulent.
- [**Blocklist:**] Filter composed of several other filters and specifically
  simplified to be more compatible with ad blocking at the DNS level.
- [**Blocklist IP Addresses:**] Filter composed of several other filters and
  specifically simplified to be more compatible with ad blocking at the DNS
  level.
- [**Cookies:**] Filter consisting of a list that blocks ads and ad tracking
  using cookie filters.
- [**Cosmetic:**] Filter consisting of a list that hide ads, sponsored content,
  and other unwanted page elements.
- [**DNS type:**] Filter consisting of a list that analyzes what type of DNS
  requests they are and then determines whether they should be blocked using a
  rule in a DNS block list.
- [**Fraudulent Trading Parties**] Filter consisting of a list of trading
  parties (sellers and traders) known to be fraudulent.
- [**IDNs:**] Filter consisting of a list that blocks Internationalized Domain
  Names.
- [**LabHost phishing domains:**] Filter consisting 41,962 phishing domains.
  Domains are associated with LabHost, a phishing-as-a-service (PhaaS) platform
  identified by the FBI.
- [**Malicious IP Addresses:**] Filter consisting of a list of known malicious
  IP addresses. (safeguard your network from potential threats.)
- [**Microsoft Whitelist:**] Filter consisting of specific DNS whitelist for
  Microsoft that allows authorized domain names.
- [**NLconnect Reference List:**] Filter consisting of a list of compliance
  advice for internet access providers on EU sanctions.
- [**Regex:**] Filter consisting of a list that blocks ads and ad tracking using
  regular expression syntax.
- [**SLDs:**] Filter consisting of a list that blocks Second-level domains.
- [**Sociale Media:**] Filter consisting of a list that blocks social media
  websites.
- [**Third Level Domains:**] Filter consisting of a list that blocks Third Level
  Domains.
- [**TLDs:**] Filter consisting of a list that blocks Top Level Domains.
- [**Whitelist:**] Filter consisting of a DNS whitelist that allows authorized
  domain names.
- [**Wildcard:**] Filter consisting of a list that blocks Wildcard DNS records.

The lists are a mix of own rules and rules from lists that others compiled. For
example, the entries in Bekende Malafide Handelspartijen come from the Dutch
National Police.

The Cookies and DNS type lists contain only a header and no rules at the moment.

The Cosmetic list is for a browser extension that supports AdGuard filter rules.
It hides page elements and blocks URL paths, which a DNS server such as AdGuard
Home cannot do.

## Contributions to Homelab-Alpha - AdGuard Home

We value your contribution. We want to make it as easy as possible to submit
your contributions to the Homelab-Alpha - adguard-home repository. Changes to
the adguard-home are handled through pull requests against the `main` branch. To
learn how to contribute, see [contribute].

## License

This project is licensed under the **Creative Commons
Attribution-NonCommercial-ShareAlike 4.0 International License** (CC BY-NC-SA
4.0). See the [license] page for the full license text and the [NOTICE] file for
the attribution requirements.

[license]: ../license.md
[NOTICE]: https://github.com/homelab-alpha/adguard-home/blob/main/NOTICE
[**Bekende Malafide Handelspartijen:**]:
  https://raw.githubusercontent.com/homelab-alpha/adguard-home/main/filters/bekende_malafide_handelspartijen.txt
[**Blocklist:**]:
  https://raw.githubusercontent.com/homelab-alpha/adguard-home/main/filters/blocklist.txt
[**Blocklist IP Addresses:**]:
  https://raw.githubusercontent.com/homelab-alpha/adguard-home/main/filters/blocklist_ip_addresses.txt
[**Cookies:**]:
  https://raw.githubusercontent.com/homelab-alpha/adguard-home/main/filters/cookies.txt
[**Cosmetic:**]:
  https://raw.githubusercontent.com/homelab-alpha/adguard-home/main/filters/cosmetic.txt
[**DNS type:**]:
  https://raw.githubusercontent.com/homelab-alpha/adguard-home/main/filters/dns_type.txt
[**Fraudulent Trading Parties**]:
  https://raw.githubusercontent.com/homelab-alpha/adguard-home/main/filters/fraudulent_trading_parties.txt
[**IDNs:**]:
  https://raw.githubusercontent.com/homelab-alpha/adguard-home/main/filters/idns.txt
[**LabHost phishing domains:**]:
  https://raw.githubusercontent.com/homelab-alpha/adguard-home/refs/heads/main/filters/labhost_phishing_domains.txt
[**Malicious IP Addresses:**]:
  https://raw.githubusercontent.com/homelab-alpha/adguard-home/main/filters/malicious_ip_addresses.txt
[**Microsoft Whitelist:**]:
  https://raw.githubusercontent.com/homelab-alpha/adguard-home/main/filters/microsoft_whitelist.txt
[**NLconnect Reference List:**]:
  https://raw.githubusercontent.com/homelab-alpha/adguard-home/main/filters/nlconnect_reference_list.txt
[**Regex:**]:
  https://raw.githubusercontent.com/homelab-alpha/adguard-home/main/filters/regex.txt
[**SLDs:**]:
  https://raw.githubusercontent.com/homelab-alpha/adguard-home/main/filters/slds.txt
[**Sociale Media:**]:
  https://raw.githubusercontent.com/homelab-alpha/adguard-home/main/filters/sociale_media.txt
[**Third Level Domains:**]:
  https://raw.githubusercontent.com/homelab-alpha/adguard-home/main/filters/third_level_domains.txt
[**TLDs:**]:
  https://raw.githubusercontent.com/homelab-alpha/adguard-home/main/filters/tlds.txt
[**Whitelist:**]:
  https://raw.githubusercontent.com/homelab-alpha/adguard-home/main/filters/whitelist.txt
[**Wildcard:**]:
  https://raw.githubusercontent.com/homelab-alpha/adguard-home/main/filters/wildcard.txt
[contribute]: ../contributing/how_to_contribute.md
