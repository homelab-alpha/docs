---
title: "Crontab Calculator"
description:
  "How the Crontab Calculator works, with the crontab syntax, the special
  strings such as @daily, examples, and tips for jobs that run with cron."
url: "linux/tools/crontab-calculator"
lastmod: "2026-12-08T12:00:00+00:00"
aliases: ""
icon: "history"

params:
  author:
    name: "Homelab-Alpha"
    email: ""

categories:
  - Linux
series:
  - Linux
tags:
  - cron
  - crontab
  - Scheduling
  - System Administration
keywords:
  - crontab calculator
  - cron expression
  - cron schedule
  - crontab syntax
  - cron next run

weight: 8201

toc: true
---

{{% alert context="primary" %}}
Claude has contributed to this document. Therefore, it's advisable to treat the
information here with caution and verify it if necessary. {{% /alert %}}

## Calculator

The [Crontab Calculator](../../../crontab_calculator.md) explains a cron
expression in plain words and lists its next five runs. Share a schedule with
the link in the address bar, for example `/crontab-calculator/#0_22_*_*_1-5`.
This page explains the syntax behind it.

## Syntax

A line in a crontab has five time fields, followed by the command:

```text
┌───────────── minute (0-59)
│ ┌─────────── hour (0-23)
│ │ ┌───────── day of the month (1-31)
│ │ │ ┌─────── month (1-12 or JAN-DEC)
│ │ │ │ ┌───── day of the week (0-7 or SUN-SAT; 0 and 7 are Sunday)
│ │ │ │ │
* * * * * command to run
```

| Character | Meaning               | Example         | Result                         |
| --------- | --------------------- | --------------- | ------------------------------ |
| `*`       | Every value           | `* * * * *`     | Every minute                   |
| `,`       | A list of values      | `0 8,17 * * *`  | At 08:00 and 17:00             |
| `-`       | A range of values     | `0 9 * * 1-5`   | At 09:00, Monday to Friday     |
| `/`       | A step within a range | `*/15 * * * *`  | Every 15 minutes               |
| Names     | Months and weekdays   | `0 0 * JAN MON` | Midnight on Mondays in January |

When both the day of the month and the day of the week are restricted, cron runs
the job when **either** one matches. For example, `0 0 1 * 1` runs on the first
of the month **and** on every Monday.

## Special Strings

| String      | Same as     | Runs                            |
| ----------- | ----------- | ------------------------------- |
| `@reboot`   | (none)      | Once, when the system starts    |
| `@yearly`   | `0 0 1 1 *` | Once a year, at midnight, 1 Jan |
| `@annually` | `0 0 1 1 *` | The same as `@yearly`           |
| `@monthly`  | `0 0 1 * *` | At midnight on the first day    |
| `@weekly`   | `0 0 * * 0` | At midnight on Sunday           |
| `@daily`    | `0 0 * * *` | Every day at midnight           |
| `@midnight` | `0 0 * * *` | The same as `@daily`            |
| `@hourly`   | `0 * * * *` | At the start of every hour      |

## Examples

| Expression       | Runs                                         |
| ---------------- | -------------------------------------------- |
| `*/5 * * * *`    | Every 5 minutes                              |
| `0 * * * *`      | At the start of every hour                   |
| `30 2 * * *`     | Every day at 02:30                           |
| `0 4 * * 1-5`    | At 04:00, Monday to Friday                   |
| `0 0 * * 0`      | Every Sunday at midnight                     |
| `0 3 1 * *`      | At 03:00 on the first day of every month     |
| `15 14 1 */3 *`  | At 14:15 on the first day of every 3rd month |
| `0 22 * * 1,3,5` | At 22:00 on Monday, Wednesday, and Friday    |

## Tips

- Edit your crontab with `crontab -e` and list it with `crontab -l`. System jobs
  go in `/etc/crontab` or `/etc/cron.d/`; those lines have a username between
  the time fields and the command.
- Cron uses the time zone of the server. Check it with `timedatectl`.
- Cron runs jobs with a minimal environment. Use full paths to commands and
  files, or set `PATH` at the top of the crontab.
- A `%` in the command is a newline for cron. Escape it as `\%`, for example in
  `date +\%F`.
- Send the output to a log file to see what a job did:
  `0 3 * * * /usr/local/bin/backup.sh >> /var/log/backup.log 2>&1`.
