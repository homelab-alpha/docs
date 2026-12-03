---
title: "AdGuard Home Logrotate"
description:
  "Keep the AdGuard Home log file under control with logrotate or the built-in
  rotation, and learn how to test, disable, and remove the configuration."
url: "adguard-home/logrotate"
lastmod: "2026-12-03T09:30:00+00:00"
aliases: ""
icon: "history"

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
  - Logging
  - Logrotate
  - System Administration
keywords:
  - AdGuard Home
  - AdGuard Home log
  - logrotate
  - copytruncate
  - log rotation
  - var log

weight: 1005

toc: true
katex: true
---

## Introduction

AdGuard Home can write its log to a file. Without rotation, that file keeps
growing until it fills the disk. This guide shows two ways to keep it small:

- With logrotate.
- With the built-in rotation of AdGuard Home.

Use one of the two, not both. For more about logrotate in general, see
[Logs and Logrotate](../linux/logs_and_logrotate.md).

## Log Location

This guide uses the following log file:

```text
/var/log/AdGuardHome.log
```

The path must match `log.file` in `AdGuardHome.yaml`. When `log.file` is empty,
AdGuard Home logs to the system log and there is no file to rotate.

## Logrotate

### Create the Configuration

This configuration rotates the log every day and keeps 7 days.

```bash
sudo nano /etc/logrotate.d/adguard-home
```

```text
/var/log/AdGuardHome.log {
    daily
    rotate 7
    missingok
    notifempty
    compress
    delaycompress
    copytruncate
}
```

`copytruncate` copies the log and then empties the original. AdGuard Home keeps
the file open and does not reopen it on a signal, so no `postrotate` block is
needed. A few lines written during the copy can be lost.

{{% alert context="warning" %}}
Do not send `SIGHUP` to AdGuard Home to make it reopen its log. Depending on the
version, AdGuard Home shuts down on `SIGHUP`.
{{% /alert %}}

`create`, `su`, and `sharedscripts` are not needed with this configuration.

### Test the Configuration

```bash
# Dry run: show what would happen, change nothing
sudo logrotate -d /etc/logrotate.d/adguard-home

# Force a rotation now, with verbose output
sudo logrotate -vf /etc/logrotate.d/adguard-home
```

### Disable

Rename the file so logrotate skips it. Files that end in `.disabled` in
`/etc/logrotate.d/` are ignored by default (`tabooext`).

```bash
sudo mv /etc/logrotate.d/adguard-home /etc/logrotate.d/adguard-home.disabled
```

Enable it again:

```bash
sudo mv /etc/logrotate.d/adguard-home.disabled /etc/logrotate.d/adguard-home
```

### Remove

Remove the configuration:

```bash
sudo rm /etc/logrotate.d/adguard-home
```

Optional: remove the rotated logs as well. The current log is kept, and `-i`
asks before each file.

```bash
sudo rm -i /var/log/AdGuardHome.log.*
```

Check that the rule is no longer active:

```bash
sudo logrotate -d /etc/logrotate.conf 2>&1 | grep -i adguard
```

No output means the rule is gone.

## Built-in Rotation

AdGuard Home can also rotate its own log. It rotates by size only, not per day;
`max_age` removes old files after the given number of days. Stop the service
before you edit `AdGuardHome.yaml`; otherwise AdGuard Home can overwrite your
changes.

```bash
sudo systemctl stop AdGuardHome.service
```

```yaml
log:
  enabled: true
  file: /var/log/AdGuardHome.log
  max_backups: 0
  max_size: 100
  max_age: 7
  compress: true
  local_time: true
  verbose: false
```

| Setting       | Meaning                                        |
| ------------- | ---------------------------------------------- |
| `max_backups` | Number of old log files to keep; `0` keeps all |
| `max_size`    | Maximum size of the log file in megabytes      |
| `max_age`     | Maximum age of old log files in days           |
| `compress`    | Compress old log files with gzip               |
| `local_time`  | Use the local time in the names of old files   |

```bash
sudo systemctl start AdGuardHome.service
```

{{% alert context="info" %}}
**Notes**

- `max_backups: 0` sets no limit on the number of old files. Only `max_age`
  decides how long they are kept: here, 7 days.
- With `max_backups` above `0`, old files can be removed before they are 7 days
  old, for example when the log rotates several times on a busy day.
- A new file starts only when the log reaches `max_size`. On a quiet day,
  nothing rotates, and one file can hold several days.
- The built-in rotation cannot rotate per day. For a new file every day, use
  [logrotate](#logrotate).
{{% /alert %}}

## Conclusion

With either logrotate or the built-in rotation, the AdGuard Home log stays
within a fixed size. Test a new configuration first, and use only one of the two
methods.
