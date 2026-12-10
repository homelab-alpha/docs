---
title: "Wi-Fi Channel Guide for Europe"
description:
  "Comprehensive guide on selecting the optimal Wi-Fi channels in Europe for
  different frequency bands and bandwidths."
url: "back-to-basics/network/wi-fi-channel-guide-for-europe"
lastmod: "2026-12-10T11:32:00+00:00"
aliases: ""
icon: "description"

params:
  author:
    name: "Homelab-Alpha"
    email: ""

categories:
  - Back to Basics
series:
  - Network
tags:
  - Wi-Fi
  - Networking
  - Channels

keywords:
  - Wi-Fi channels
  - 2.4 GHz
  - 5 GHz
  - DFS
  - Europe

weight: 2708

toc: true
katex: true
---

## Introduction

Selecting the optimal Wi-Fi channels is crucial for achieving a stable and
efficient wireless network. In Europe, where regulatory constraints and
environmental factors can affect network performance, choosing the right
channels can make a significant difference. This guide provides a detailed
overview of recommended Wi-Fi channels for the 2.4 GHz, 5 GHz, and 6 GHz bands,
covering various bandwidth options (Wi-Fi 4 to Wi-Fi 7). Whether you’re setting
up a home network or managing a larger commercial network, this guide will help
you navigate channel selection to minimize interference and maximize
performance.

## Regulatory Compliance and Regional Differences

### European Regulations

- **Channel Restrictions:** Ensure that you are aware of the specific
  regulations for Wi-Fi channels in Europe, including any restrictions or usage
  limitations.
- **Country-Specific Variations:** Note that rules and available channels can
  vary by country within Europe. Always check local regulations for precise
  details.
- **5 GHz:** The EU rules are in Commission Implementing Decision (EU) 2022/179.
  - Channels 36-48 (5150-5250 MHz): no DFS, 200 mW EIRP. Indoor use, including
    in road vehicles, trains, and aircraft, and limited outdoor use.
  - Channels 52-64 (5250-5350 MHz): DFS, 200 mW EIRP, inside buildings only.
  - Channels 100-140 (5470-5725 MHz): DFS, up to 1 W EIRP, indoor and outdoor.
    Channel 144 extends past 5725 MHz and is not allowed in the EU.
  - Channels 149-165 (5725-5875 MHz): not a Wi-Fi band in the EU. They fall
    under the short-range device rules, with a limit of 25 mW EIRP, and many
    access points sold in Europe do not offer them.
- **6 GHz:** The lower 6 GHz band (5945-6425 MHz) is license-exempt across the
  EU (Implementing Decision (EU) 2021/1067). The upper 6 GHz band (6425-7125
  MHz) is not open to Wi-Fi in the EU. EU spectrum advisers recommend priority
  for mobile networks in 6585-7125 MHz; the use of 6425-6585 MHz is to be
  decided after the World Radiocommunication Conference of 2027 (WRC-27). The
  United Kingdom, which is not in the EU, opened 6425-6585 MHz to Wi-Fi in
  November 2026.

## 2.4 GHz Band

### Recommended Channels for 20 MHz Bandwidth

- **Channel 1**: 2412 MHz
- **Channel 6**: 2437 MHz
- **Channel 11**: 2462 MHz

{{% alert context="primary" %}}
**Tip:** Use these channels to minimize interference and maximize performance.
{{% /alert %}}

### Other Channels for 20 MHz Bandwidth

- **Channel 12 and 13**: 2467 MHz and 2472 MHz. These channels are allowed in
  Europe, but some devices that are set to a region outside Europe cannot use
  them. If all your devices support channel 13, the plan 1, 5, 9, and 13 gives
  four channels instead of three.
- **Channel 14**: 2484 MHz (not permitted in Europe)

### Recommended Channels for 40 MHz Bandwidth

- **Channel 3**: 2422 MHz (combines channels 1 and 5)
- **Channel 9**: 2452 MHz (combines channels 7 and 11)

{{% alert context="primary" %}}
**Note:** 40 MHz bandwidth is generally not recommended in the 2.4 GHz band due
to limited spectrum availability and increased potential for interference.
{{% /alert %}}

## 5 GHz Band

### Recommended Channels for 20 MHz Bandwidth

- **Channel 36**: 5180 MHz
- **Channel 40**: 5200 MHz
- **Channel 44**: 5220 MHz
- **Channel 48**: 5240 MHz

{{% alert context="primary" %}}
**Tip:** These channels do not need DFS, so a radar cannot force the access
point to switch. Channels 149-165 are left out: in the EU they are limited to 25
mW. {{% /alert %}}

### DFS Channels for 20 MHz Bandwidth

- **Channel 52**: 5260 MHz
- **Channel 56**: 5280 MHz
- **Channel 60**: 5300 MHz
- **Channel 64**: 5320 MHz
- **Channel 100**: 5500 MHz
- **Channel 104**: 5520 MHz
- **Channel 108**: 5540 MHz
- **Channel 112**: 5560 MHz
- **Channel 116**: 5580 MHz
- **Channel 120**: 5600 MHz
- **Channel 124**: 5620 MHz
- **Channel 128**: 5640 MHz
- **Channel 132**: 5660 MHz
- **Channel 136**: 5680 MHz
- **Channel 140**: 5700 MHz

{{% alert context="primary" %}}
**Note:** On DFS channels the access point listens for radar first and must
leave the channel when it detects one. Channels 120, 124, and 128 (5600-5650
MHz) are shared with weather radars: the access point listens for 10 minutes
before it uses them, so many devices skip these channels.
{{% /alert %}}

### Recommended Channels for 40 MHz Bandwidth

- **Channel 38**: 5190 MHz (combines channels 36 and 40)
- **Channel 46**: 5230 MHz (combines channels 44 and 48)

{{% alert context="primary" %}}
**Tip:** For stable connections, use these channels outside of the DFS range.
{{% /alert %}}

### DFS Channels for 40 MHz Bandwidth

- **Channel 54**: 5270 MHz (combines channels 52 and 56)
- **Channel 62**: 5310 MHz (combines channels 60 and 64)
- **Channel 102**: 5510 MHz (combines channels 100 and 104)
- **Channel 110**: 5550 MHz (combines channels 108 and 112)
- **Channel 118**: 5590 MHz (combines channels 116 and 120)
- **Channel 126**: 5630 MHz (combines channels 124 and 128)
- **Channel 134**: 5670 MHz (combines channels 132 and 136)

### Recommended Channels for 80 MHz Bandwidth

- **Channel 42**: 5210 MHz (combines channels 36, 40, 44, and 48)

{{% alert context="primary" %}}
**Tip:** Choose this channel for a balance between speed and stability.
{{% /alert %}}

### DFS Channels for 80 MHz Bandwidth

- **Channel 58**: 5290 MHz (combines channels 52, 56, 60, and 64)
- **Channel 106**: 5530 MHz (combines channels 100, 104, 108, and 112)
- **Channel 122**: 5610 MHz (combines channels 116, 120, 124, and 128)

Channel 138 (channels 132-144) is not available in the EU, because channel 144
is not allowed.

### Recommended Channel for 160 MHz Bandwidth

- **Channel 114**: 5570 MHz (combines channels 100, 104, 108, 112, 116, 120,
  124, and 128)

{{% alert context="primary" %}}
**Tip:** Use this channel if maximum speed is required and DFS support is
available. It includes the weather radar channels 120-128.
{{% /alert %}}

### Channel for 160 MHz Bandwidth (Lower 5 GHz)

- **Channel 50**: 5250 MHz (combines channels 36, 40, 44, 48, 52, 56, 60,
  and 64)

{{% alert context="primary" %}}
**Note:** This channel includes DFS channels (52-64), so it requires DFS
support. Wi-Fi 7 also defines a non-contiguous 240 MHz mode (160 MHz + 80 MHz),
which is rarely used. {{% /alert %}}

## 6 GHz Band (Wi-Fi 6E and Wi-Fi 7)

The lower 6 GHz band (5945-6425 MHz) offers 480 MHz of spectrum without DFS.
Only devices that support Wi-Fi 6E or Wi-Fi 7 can use it, and WPA3 is mandatory.
The EU allows two kinds of devices:

- **Low Power Indoor (LPI):** up to 200 mW EIRP (23 dBm), indoors only,
  including in trains and aircraft. This covers most access points.
- **Very Low Power (VLP):** up to 25 mW EIRP (14 dBm), indoors and outdoors, for
  portable devices that connect directly over a short distance.

### Channels per Bandwidth

- **20 MHz**: Channels 1, 5, 9, ..., 93 (24 channels, 5955-6415 MHz)
- **40 MHz**: Channels 3, 11, 19, ..., 91 (12 channels)
- **80 MHz**: Channels 7, 23, 39, 55, 71, and 87 (6 channels)
- **160 MHz**: Channels 15, 47, and 79 (3 channels)
- **320 MHz** (Wi-Fi 7): Channel 31 (6105 MHz, 5945-6265 MHz)

{{% alert context="primary" %}}
**Tip:** With 80 MHz channels, you have six non-overlapping channels, which
makes the 6 GHz band well suited for dense environments. Use 160 MHz or 320 MHz
only if your clients support it and neighboring networks do not overlap.
{{% /alert %}}

## Channel Bonding

### Understanding Channel Bonding

- **Definition:** Channel bonding combines multiple channels to increase
  bandwidth and improve performance. This can be used for 40 MHz, 80 MHz, and
  160 MHz configurations.
- **Performance Impact:** While channel bonding can enhance throughput, it may
  also increase interference and overlap with neighboring networks.

## Interference and Network Optimization

### Minimizing Interference

- **Interference Sources:** Identify common sources of Wi-Fi interference, such
  as other wireless devices, microwaves, and dense building materials.
- **Mitigation Strategies:** Use tools to analyze and minimize interference.
  Adjusting channel settings and optimizing placement of access points can help.

### Network Planning

- **Coverage:** Plan your network layout to ensure optimal coverage and
  performance. Consider using multiple access points and proper placement to
  avoid dead zones.
- **Optimization:** Regularly monitor network performance and make adjustments
  as needed to maintain a stable and efficient network.

## WLAN Security

### Securing Your Network

- **Encryption:** Use the latest security protocols, such as WPA3, to protect
  your Wi-Fi network from unauthorized access and vulnerabilities. WPA3 (or
  Enhanced Open) is required on the 6 GHz band.
- **Security Practices:** Regularly update your router’s firmware and use
  strong, unique passwords for network security.

## Troubleshooting

### Common Issues

- **Interference Problems:** Check for and resolve issues related to
  interference from other devices or networks.
- **Performance Issues:** Troubleshoot slow speeds or connectivity problems by
  examining channel settings and network configuration.

## Hardware and Software Support

### Compatibility

- **Hardware:** Ensure that your router or access point supports the channels
  and bandwidths you plan to use.
- **Software:** Check for firmware updates and software compatibility to ensure
  optimal performance and feature support.

## Updates and Future Considerations

### Staying Informed

- **Regulatory Changes:** Keep up to date with changes in Wi-Fi regulations and
  standards that may affect channel usage and network performance. The upper 6
  GHz band is the main open question in the EU.
- **Technological Advances:** Stay informed about new technologies and
  improvements that can enhance your Wi-Fi network.

## Summary

- **2.4 GHz:** Use channels 1, 6, and 11 for 20 MHz bandwidth (or 1, 5, 9, and
  13 if all devices support channel 13). Avoid 40 MHz unless absolutely
  necessary.
- **5 GHz:** Prioritize the non-DFS channels 36-48 for reliable performance, and
  use DFS channels when you need more channels or wider bandwidth. Channels 144
  and 149-165 are not Wi-Fi channels in the EU.
- **DFS Channels:** DFS channels offer additional spectrum but may be less
  stable due to radar interference. Use them only if your equipment supports
  DFS.
- **6 GHz:** Use it for Wi-Fi 6E and Wi-Fi 7 clients. In the EU only the lower
  band (5945-6425 MHz) is available; it has no DFS, six 80 MHz channels, and
  requires WPA3.

This guide will help you select the optimal Wi-Fi channels for a stable and
efficient network in your European environment.
