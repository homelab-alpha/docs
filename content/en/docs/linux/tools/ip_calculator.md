---
title: "IP Calculator"
description:
  "How the IP Calculator works: CIDR prefixes and netmasks, special IPv4 ranges,
  IPv6 address types and notation, and tips for subnetting."
url: "linux/tools/ip-calculator"
lastmod: "2026-12-17T12:40:00+00:00"
aliases: ""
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
  - Subnetting
  - Networking
keywords:
  - IP calculator
  - subnet calculator
  - CIDR calculator
  - IPv6 calculator
  - netmask

weight: 8203

toc: true
---

{{% alert context="primary" %}}
Claude has contributed to this document. Therefore, it's advisable to treat the
information here with caution and verify it if necessary. {{% /alert %}}

## Calculator

The [IP Calculator](../../../ip_calculator.md) takes an IPv4 or IPv6 address
with a prefix length (`192.168.1.10/24`) or a netmask
(`192.168.1.10 255.255.255.0`). It shows the network, the first and last
address, the number of hosts, the type of the address, the reverse DNS zone, and
for IPv4 the IPv4-mapped IPv6 address, and it splits the network into smaller
subnets. Share a result with the link in the address bar, for example
`/ip-calculator/#10.0.0.0/8`.

This page explains the terms behind it. For more tables, see the
[IP Subnet Cheat Sheet](../../back-to-basics/network/ip_subnet_cheat_sheet.md).

## CIDR and Prefix Length

An address has a network part and a host part. The prefix length after the `/`
says how many bits, from the left, belong to the network. The netmask writes the
same thing as an address: a `1` for every network bit.

| Prefix | Netmask         | Addresses  | Usable hosts | Typical use                |
| ------ | --------------- | ---------- | ------------ | -------------------------- |
| `/8`   | 255.0.0.0       | 16,777,216 | 16,777,214   | A large private network    |
| `/16`  | 255.255.0.0     | 65,536     | 65,534       | A site with many subnets   |
| `/22`  | 255.255.252.0   | 1,024      | 1,022        | A large VLAN               |
| `/24`  | 255.255.255.0   | 256        | 254          | A home network or a VLAN   |
| `/27`  | 255.255.255.224 | 32         | 30           | A small VLAN               |
| `/30`  | 255.255.255.252 | 4          | 2            | A link between two routers |
| `/31`  | 255.255.255.254 | 2          | 2            | A point-to-point link      |
| `/32`  | 255.255.255.255 | 1          | 1            | One host, such as a route  |

In IPv4, the first address of a network is the network address and the last one
is the broadcast address, so a network has two hosts fewer than addresses. A
`/31` is the exception (RFC 3021): both addresses are hosts on a point-to-point
link.

The wildcard mask is the netmask inverted (`0.0.0.255` for a `/24`). Access
lists on routers and firewalls often use it.

## Special IPv4 Ranges

| Range            | Type                                 | RFC  |
| ---------------- | ------------------------------------ | ---- |
| `10.0.0.0/8`     | Private network                      | 1918 |
| `172.16.0.0/12`  | Private network                      | 1918 |
| `192.168.0.0/16` | Private network                      | 1918 |
| `100.64.0.0/10`  | Shared address space (carrier NAT)   | 6598 |
| `127.0.0.0/8`    | Loopback                             | 1122 |
| `169.254.0.0/16` | Link-local (no DHCP server found)    | 3927 |
| `192.0.2.0/24`   | Documentation (also 198.51.100.0/24) | 5737 |
| `224.0.0.0/4`    | Multicast                            | 5771 |
| `240.0.0.0/4`    | Reserved                             | 1112 |

Every other address is a public address. The calculator also knows the smaller
special ranges, such as `198.18.0.0/15` for benchmark testing.

## IPv6

An IPv6 address has 128 bits, written as eight groups of four hex digits. The
short form (RFC 5952) leaves out leading zeros and replaces the longest run of
zero groups with `::`, once:

```text
2001:0db8:0000:0000:0000:ff00:0042:8329   full form
2001:db8::ff00:42:8329                    short form
```

| Range           | Type                           | RFC  |
| --------------- | ------------------------------ | ---- |
| `2000::/3`      | Global unicast (public)        | 4291 |
| `fc00::/7`      | Unique local address (private) | 4193 |
| `fe80::/10`     | Link-local                     | 4291 |
| `ff00::/8`      | Multicast                      | 4291 |
| `::1/128`       | Loopback                       | 4291 |
| `::ffff:0:0/96` | IPv4-mapped address            | 4291 |
| `2001:db8::/32` | Documentation                  | 3849 |

IPv6 has no broadcast address, so every address in a network can be a host. A
LAN is almost always a `/64`: SLAAC needs it. A provider usually gives a home a
`/56` or a `/48`, which is 256 or 65,536 networks of `/64`.

### IPv4 in IPv6

For an IPv4 address the calculator also shows its IPv4-mapped IPv6 address
(RFC 4291) in a group of its own: `::ffff:` followed by the 32 bits of the IPv4
address as two hex groups. The mapped network has a prefix 96 bits longer, so
`192.168.10.0/24` becomes `::ffff:c0a8:a00/120`. A dual-stack program sees an
IPv4 client in this form on an IPv6 socket.

```text
192.168.10.15                             IPv4
::ffff:c0a8:a0f                           IPv6, short form
0000:0000:0000:0000:0000:ffff:c0a8:0a0f   IPv6, full form
::ffff:192.168.10.15                      IPv6, mixed notation
```

The calculator also reads the mapped address as an IPv6 address, in either
notation.

## Tips

- Plan VLANs on prefix boundaries, so each one fits a single route, such as
  `10.0.10.0/24` for VLAN 10 and `10.0.20.0/24` for VLAN 20.
- Pick a private range that is not common at home or in a VPN. `192.168.0.0/24`
  and `192.168.1.0/24` often clash with the network at the other end of a VPN.
- For a private IPv6 network, choose a random `/48` in `fd00::/8`, as RFC 4193
  describes, so it does not clash when you join two networks.
- Check an address and its network on Linux with `ip -br address` and
  `ip route`.
