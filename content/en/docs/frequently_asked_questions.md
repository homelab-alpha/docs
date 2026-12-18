---
title: "FAQ"
description:
  "Answers to common questions about Homelab-Alpha: the website, using the
  documentation, support, and more."
url: "faq"
lastmod: "2026-12-18T07:25:00+00:00"
aliases: ""
icon: "quiz"

params:
  author:
    name: "Homelab-Alpha"
    email: ""

categories:
  - Homelab-Alpha
series:
  - Help
tags:
  - faq
  - help
  - documentation
  - support
  - community
  - technology
keywords:
  - frequently asked questions
  - documentation
  - tutorials
  - guides
  - homelab
  - technology
  - community
  - support

weight: 900000102

toc: true
---

Answers to common questions about the site, the documentation, and support.
Select a question to show its answer.

## General Questions

{{< faq question="What is Homelab-Alpha.nl?" >}}
Homelab-Alpha.nl is a website dedicated to exploring and experimenting with
various technology setups and projects within a home laboratory environment.
It's a place for tech enthusiasts to learn, share, and get inspired by different
home lab projects.
{{< /faq >}}

{{< faq question="Who is behind Homelab-Alpha.nl?" >}}
Homelab-Alpha.nl is run by GJS, a tech enthusiast passionate about tinkering
with homelab setups and sharing knowledge with the community. GJS loves
discovering new technologies and helping others make the most of their home
labs.
{{< /faq >}}

## Website Usage

{{< faq question="How do I navigate the website?" >}}
On the documentation pages, the menu on the left lists every topic; on a phone,
open it with the menu button (☰) at the top left. Below the topics are links to
the tools, the links page, and GitHub. On the other pages, such as the home page
and the tools, the menu button (☰) at the top right opens Docs, Tools, and
Links. To find a page fast, use the search field or press Ctrl + /.
{{< /faq >}}

{{< faq question="Which tools are on the site?" >}}
The [tools page](../tools.md) has tools that run in your browser, in four
groups:

- **Linux:** a crontab calculator that explains a cron schedule and shows its
  next runs, and a chmod calculator for Linux file permissions.
- **Network:** an IP calculator for IPv4 and IPv6 networks and subnets.
- **Text:** a case converter, a text diff, and a text converter for Markdown,
  HTML, JSON, YAML, Base64, and URLs.
- **Security:** a token generator for random tokens and passwords, UUID and ULID
  generators, Hash Text for hashes and HMACs, Bcrypt for password hashes, and
  Password Strength to test a password.

Each tool has a page with its documentation under Linux, Tools.
{{< /faq >}}

{{< faq question="Do the tools send what I type anywhere?" >}}
No. The tools work only in your browser: what you type is not sent to a server
and not stored. To share a result, a calculator puts it in the address bar after
the `#`; browsers do not send that part of a link to the server. The security
tools never put a value in the address bar, and they clear their values when you
leave the page.
{{< /faq >}}

{{< faq question="Is the website mobile-friendly?" >}}
Yes, Homelab-Alpha.nl is optimized for mobile devices. Whether you're using a
smartphone or a tablet, you can enjoy a seamless browsing experience.
{{< /faq >}}

## Documentation

{{< faq question="What type of documentation is available on the site?" >}}
The "docs" section contains comprehensive documentation, tutorials, and guides.
You'll find a range of information related to various home lab projects, tools,
and technologies. It's a great resource for both beginners and advanced users.
{{< /faq >}}

{{< faq question="Is the information derived from a language model?" >}}
Yes, some of the documentation is written with the help of Claude, an AI
assistant developed by Anthropic. Whenever Claude has contributed, it is clearly
indicated at the top of the page. Contributions follow the AI contribution
policy of the repository, and the content is reviewed before it is published.
Even so, it is advisable to verify the information before you rely on it.
{{< /faq >}}

{{< faq question="Can I contribute to the documentation?" >}}
Yes. Contributions are welcome in all Homelab-Alpha repositories, including the
source of this site. Kairos is the exception: it does not accept contributions
until release v1.0.0. Read the
[contributing guidelines](contributing/how_to_contribute.md) first. They
describe the branch names, the commit messages, and the review process.
{{< /faq >}}

{{< faq question="Which license applies to the content?" >}}
The content is licensed under the Creative Commons
Attribution-NonCommercial-ShareAlike 4.0 International License (CC BY-NC-SA
4.0). See the [license](license.md) page for the full text. Kairos is the
exception: it is licensed under the Apache License 2.0.
{{< /faq >}}

{{< faq question="Where can I find the source of the scripts and configuration files?" >}}
Every project has its own repository on
[GitHub](https://github.com/homelab-alpha): AdGuard Home, Docker, dotfiles,
Kairos, OpenSSL, and Shell Script. The documentation pages show and explain the
files from those repositories.
{{< /faq >}}

## Support

{{< faq question="How can I receive assistance for a specific project or issue?" >}}
Homelab-Alpha does not offer direct support. Ask your question in the Help &
Support category of the GitHub Discussions of the relevant repository. Use
GitHub Issues for bug reports, not for general questions.
{{< /faq >}}

{{< faq question="Is there a community forum or discussion board available?" >}}
There is no forum on the website. Use the GitHub Discussions of the repository
that your question is about. For problems with the documentation, use the
discussions of the Homelab-Alpha docs repository.
{{< /faq >}}

{{< faq question="How do I report a security vulnerability?" >}}
Do not report it in a public issue. Use the private GitHub Security Advisory of
the repository, as described in its security policy.
{{< /faq >}}

## Miscellaneous

{{< faq question="Can I share content from Homelab-Alpha.nl on social media?" >}}
Absolutely! Feel free to share any content you find interesting or valuable on
your social media profiles. Sharing is caring!
{{< /faq >}}

{{< faq question="How often is the website updated?" >}}
The website is regularly updated with new content, tutorials, and documentation.
It's a good idea to check back frequently to stay up-to-date with the latest
information and projects.
{{< /faq >}}
