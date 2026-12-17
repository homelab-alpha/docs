# Roadmap

This document outlines the planned direction, current focus areas, and long-term
goals for **docs**. It is a living document and is updated as priorities shift
or new milestones are defined.

> [!IMPORTANT]
>
> This roadmap reflects the current intentions of the maintainers and is subject
> to change based on community feedback, new requirements, and project
> priorities. Items listed here are not guaranteed to be implemented or released
> on any specific timeline.

<details>
  <summary>Table of Contents (click to expand)</summary>
  <p>

1. [Roadmap](#roadmap)
   1. [Project Vision](#project-vision)
   2. [Current Status](#current-status)
   3. [Backlog](#backlog)
   4. [Out of Scope](#out-of-scope)
   5. [Contributing to the Roadmap](#contributing-to-the-roadmap)

  </p>
</details>

## Project Vision

**docs**: Source repository for the Homelab-Alpha documentation site, built with
Hugo.

## Current Status

**Phase:** Maintenance — the repository is maintained through pull requests and
automated dependency updates.

| Area                       | Status        |
| :------------------------- | :------------ |
| Repository content         | ✅ Maintained |
| CI/CD automation           | ✅ Complete   |
| Repository standardization | ✅ Complete   |

## Backlog

The following items are under consideration but not yet scheduled for a specific
milestone. Community feedback on priority is welcome via
[GitHub Discussions](https://github.com/homelab-alpha/docs/discussions/categories/feature-request).

- **Security tools** — The Token Generator is the first tool of the Security
  category. The next five follow, each in its own pull request and under the
  same rules (see "Security tools" in [README.md](./README.md#security-tools)):
  1. UUID Generator: versions 1, 3, 4, 5, 6, and 7, NIL, and Max; up to 500 at
     once as raw text, JSON, or YAML; and a decoder.
  2. ULID Generator: monotonic ULIDs, up to 500 at once as raw text, JSON, or
     YAML; and a decoder.
  3. Hash Text: MD5, SHA-1, SHA-2, SHA-3, RIPEMD-160, BLAKE2, and CRC32 of a
     text, with an optional HMAC key and five digest encodings.
  4. Bcrypt: make, check, and take apart a bcrypt hash, with cost 4 to 15, in a
     Web Worker.
  5. Password Strength: entropy, crack times for four kinds of attack, the
     strength after Grover, and the patterns found, with the 10,000 most common
     passwords of SecLists.

## Out of Scope

The following are explicitly **not** planned for this project:

- Changes that do not serve the purpose of docs.
- File uploads in the tools: the security tools work on typed or pasted text
  only.
- Tools that send what you type to another service, such as a check of a
  password against a list of data breaches.

## Contributing to the Roadmap

We welcome input on the project's direction. To suggest a new feature or change
a priority:

1. Check the
   [existing feature requests](https://github.com/homelab-alpha/docs/discussions/categories/feature-request)
   to avoid duplicates.
2. Open a new discussion in the Feature Request category.
3. Provide a clear problem statement and proposed solution.

Accepted proposals may be added to the backlog or a future milestone at the
maintainers' discretion. See [CONTRIBUTING.md](./CONTRIBUTING.md) for guidelines
on how to contribute an implementation.
