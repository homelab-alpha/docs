---
title: "Diagnose DNS and Network Problems (dns_check.sh)"
linkTitle: "dns_check.info"
description:
  "The dns_check shell function tests network connectivity and DNS server
  availability, to find the cause of network problems."
url: "shell-script/function-info/dns-check"
lastmod: "2026-12-02T15:38:42+00:00"
aliases: ""
icon: "code"

params:
  author:
    name: "Homelab-Alpha"
    email: ""

categories:
  - Shell Script
series:
  - Function Information
tags:
  - Shell Script
  - Network Diagnostics
  - DNS Server
  - Network Connectivity
  - Troubleshooting
  - Ping Test
  - Network Interface
keywords:
  - dns_check.info
  - shell script
  - network diagnostics
  - DNS server
  - network connectivity
  - troubleshooting
  - ping test
  - network interface

weight: 10102

toc: true
katex: true
---

{{% alert context="primary" %}}
Claude has contributed to this document. Therefore, it's advisable to treat the
information here with caution and verify it if necessary. {{% /alert %}}

When a website does not load, the cause can be your DNS server, your internet
connection, or the site itself. The `dns-checker` function pings your own DNS
servers and google.com, and falls back to the Quad9 addresses to tell a DNS
failure apart from a network failure.

Use it when name resolution seems to fail in your homelab. Enter the IP
addresses of your own DNS servers in the function first.

## Script Metadata

- **Filename**: `dns_check.sh`
- **Author**: GJS (homelab-alpha)
- **Date**: May 26, 2024
- **Version**: 1.0
- **Description**: The script checks network connectivity and DNS server
  availability, aiding in troubleshooting network problems.
- **RAW Script**: [dns_check.sh]

## Function: dns-checker

The script employs a function named `dns-checker()` to carry out the network
checks. Let's dissect its components:

## ANSI Color Codes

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

These variables store ANSI color codes for green, red, and resetting text
formatting, enhancing the readability of log messages. When `NO_COLOR` is set to
any value, the codes are empty and the output has no color (see
[no-color.org](https://no-color.org)).

## Timestamp

```bash
stamp="$(date +'[%b %d, %Y - %H%M%S]')" # Timestamp for log messages
```

This line generates a timestamp to append to log messages, providing a
chronological context for network events.

## Logging Function

```bash
function log_message() {
  local message="$1"
  echo -e "$stamp $message"
}
```

The `log_message()` function facilitates logging by adding timestamps to
provided messages and echoing them to the console.

## Ping Checking Function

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

This function, `check_ping()`, tests the reachability of a specified host via a
single ping. It returns 0 if successful and 1 if unsuccessful.

## DNS Server Checks

The script checks the availability of primary and secondary local (internal) DNS
servers, such as PiHole or AdGuard Home, as well as overall internet
connectivity.

First, it pings the primary local DNS server and logs its status. If the primary
DNS server is unreachable, it pings the secondary local DNS server to check its
availability.

Next, the script tests overall network connectivity by attempting to reach
`google.com`. If `google.com` is unreachable, the script indicates a potential
network issue.

If the network appears to be down, the script performs further diagnostics by
pinging external DNS servers (`9.9.9.9` and `149.112.112.112`). This helps
determine if the problem lies with DNS failures or broader network issues.

## Network Interface Logging

```bash
ifconfig >>"DNS_failure_interface_${stamp}.txt"
```

In case of network failures, the script appends network interface information to
a timestamped log file, aiding in subsequent troubleshooting.

## Conclusion

In essence, `dns_check.sh` provides a comprehensive network diagnostic tool,
assessing DNS server availability and network connectivity, and logging relevant
information for troubleshooting purposes.

[dns_check.sh]:
  https://raw.githubusercontent.com/homelab-alpha/shell-script/main/functions/dns_check.sh
