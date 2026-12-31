<!-- markdownlint-disable MD041 -->

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset=".github/branding/logo_dark.svg" />
    <img src=".github/branding/logo_light.svg" alt="docs" height="100" />
  </picture>
</p>

[![Super Linter](https://github.com/homelab-alpha/docs/raw/badges/super_linter.svg)](https://github.com/homelab-alpha/docs/actions/workflows/lint_repository.yml)
[![CodeQL](https://github.com/homelab-alpha/docs/raw/badges/codeql.svg)](https://github.com/homelab-alpha/docs/actions/workflows/codeql.yml)
[![Build & Deploy](https://github.com/homelab-alpha/docs/raw/badges/hugo.svg)](https://github.com/homelab-alpha/docs/actions/workflows/hugo.yml)
[![Lighthouse](https://github.com/homelab-alpha/docs/raw/badges/lighthouse.svg)](https://github.com/homelab-alpha/docs/actions/workflows/lighthouse.yml)
[![Last commit](https://github.com/homelab-alpha/docs/raw/badges/last_commit.svg)](https://github.com/homelab-alpha/docs/commits/main/)
[![Repo size](https://github.com/homelab-alpha/docs/raw/badges/repo_size.svg)](https://github.com/homelab-alpha/docs/tree/main)
[![Changelog: Keep a Changelog 1.1.0](https://github.com/homelab-alpha/docs/raw/badges/changelog.svg)](https://github.com/homelab-alpha/docs/blob/main/CHANGELOG.md)
[![Contributor Covenant: 3.0](https://github.com/homelab-alpha/docs/raw/badges/contributor_covenant.svg)](https://github.com/homelab-alpha/docs/blob/main/CODE_OF_CONDUCT.md)
[![Conventional Commits: 1.0.0](https://github.com/homelab-alpha/docs/raw/badges/conventional_commits.svg)](https://conventionalcommits.org)
[![Semantic Versioning: 2.0.0](https://github.com/homelab-alpha/docs/raw/badges/semver.svg)](https://semver.org/spec/v2.0.0.html)
[![License](https://github.com/homelab-alpha/docs/raw/badges/license.svg)](https://github.com/homelab-alpha/docs/blob/main/LICENSE)

# Docs

Source repository for the Homelab-Alpha documentation site.

<details>
  <summary>Table of Contents (click to expand)</summary>
  <p>

1. [Docs](#docs)
   1. [Description](#description)
   2. [Features](#features)
   3. [Project Status](#project-status)
   4. [Getting Started](#getting-started)
      1. [Requirements](#requirements)
      2. [Run the site locally](#run-the-site-locally)
   5. [Development](#development)
   6. [Project Structure](#project-structure)
   7. [CI/CD and Automation](#cicd-and-automation)
      1. [Workflows](#workflows)
      2. [Linting](#linting)
      3. [Dependency Management](#dependency-management)
   8. [Policies and Standards](#policies-and-standards)
   9. [Working with Claude](#working-with-claude)
   10. [Known Issues](#known-issues)
       1. [Currently Being Addressed](#currently-being-addressed)
   11. [Contributing](#contributing)
   12. [Support](#support)
   13. [Accessibility](#accessibility)
   14. [Security](#security)
   15. [Roadmap](#roadmap)
   16. [License](#license)

  </p>
</details>

## Description

**docs** is the source of the
[Homelab-Alpha documentation site](https://homelab-alpha.nl), built with
[Hugo](https://gohugo.io). The documentation covers the Homelab-Alpha
repositories (AdGuard Home, Docker, dotfiles, Kairos, OpenSSL, and shell
scripts), Linux basics, and how to contribute.

## Features

- **Documentation** — Pages in `content/en/docs/` about AdGuard Home, back to
  basics, contributing, Docker, dotfiles, help, Kairos, Linux, OpenSSL, and
  shell-script.
- **Tools** — Tools that run in the browser, each on its own page, with their
  documentation in `content/<language>/docs/linux/tools/`: a crontab calculator
  (`/crontab-calculator/`), a chmod calculator (`/chmod-calculator/`), an IPv4
  and IPv6 calculator (`/ip-calculator/`), a case converter
  (`/case-converter/`), a text diff with syntax colors, statistics, and a full
  screen view (`/text-diff/`), and a text converter for Markdown, HTML, JSON,
  YAML, Base64, and URLs (`/text-converter/`), a token generator
  (`/token-generator/`), a UUID generator (`/uuid-generator/`), a ULID generator
  (`/ulid-generator/`), Hash Text (`/hash-text/`), Bcrypt (`/bcrypt/`), and
  Password Strength (`/password-strength/`). `/tools/` lists them all. A result
  can be shared with a link, such as `/ip-calculator/#192.168.1.0/24`; the
  security tools never put a value in a link. The chmod calculator also works in
  the e-reader version, without a script.
- **Hugo site** — Layouts, shortcodes, styles, and configuration for the site.
  The design follows the Apple Human Interface Guidelines in the GitHub Primer
  colors. Code is highlighted at build time. Docs, Tools, and Links share one
  layout and one sidebar standard: collapsible groups for the section (the docs
  topics, the tool categories, or the link groups; the tool and link groups are
  open by default), then the same rows Docs, Tools, Links, E-reader, and GitHub,
  fixed at the bottom of the sidebar (`layouts/_partials/sidebar/`). GitHub
  opens in a new tab; the other rows stay in the same tab. `/tools/` and
  `/links/` have the head of the docs home. The landing page and the 404 page
  have a header with a menu (☰) for Docs, Tools, Links, and E-reader.
- **TypeScript** — Every script of the site is TypeScript in `assets/docs/ts/`.
  Hugo's `js.Build` removes the types and minifies the scripts; there is no
  framework and no other build tool. The tests and the repository scripts are
  TypeScript too. Only the vendored third-party libraries in `assets/docs/js/`
  stay JavaScript.
- **Themes** — The appearance follows the system, or Light or Dark when chosen,
  with the GitHub themes, including high contrast, colorblind, and tritanopia
  variants.
- **Reading and code options** — The reading menu (Aa) sets the font (legible or
  dyslexia-friendly), the text size, the spacing, a narrow column, and less
  motion. The code options (in the reading menu and on every code block) set the
  code size, line numbers, the JetBrains Mono font, wrapped lines, dark code,
  and visible whitespace. The choices are kept in the browser.
- **English and Dutch** — Every page is in English (`/`) and Dutch (`/nl/`).
- **E-reader version** — Every page is also built as a light HTML page under
  `/ereader/` for the browsers of Kindle and Kobo e-readers. It has no scripts,
  web fonts, or CSS variables. It starts at `/ereader/` (`/nl/ereader/` in
  Dutch), linked from the pages menu, the docs sidebar, and every docs page.
  There is no automatic redirect; e-reader users bookmark `/ereader/`.
- **Automatic build and deploy** — The `hugo.yml` workflow builds the site on
  every change and publishes it to GitHub Pages from `main`. It also rebuilds
  the site on January 1, so the copyright year in the footer stays current.
- **IndexNow** — After each deploy, `hugo.yml` reports the new, changed, and
  removed URLs to Bing and the other IndexNow search engines
  (`.github/scripts/indexnow.py`). It compares the built sitemaps with the live
  ones. The key is `INDEXNOW_KEY` in `hugo.yml`, and the key file with the same
  name is in `static/`; keep the two the same.
- **Security** — A Content Security Policy on every page, Subresource Integrity
  for every script and style sheet, a strict Hugo security policy, and
  `/.well-known/security.txt`. Third-party files are checked against
  `.github/vendored_assets.json` on every build. The tools of the Security
  category follow stricter rules of their own (see
  [Security tools](#security-tools)).
- **Crawler rules** — The `dark_visitors_agents.yml` workflow rebuilds
  `static/robots.txt` from the list of known crawlers and bots on a schedule.

## Project Status

> [!NOTE]
>
> **Status:** Maintained
>
> The repository is maintained and updated through pull requests and automated
> dependency updates. Planned work is listed in [ROADMAP.md](./ROADMAP.md).

## Getting Started

### Requirements

- [Hugo](https://gohugo.io/installation/) (extended edition), the version in
  `HUGO_VERSION` in the `hugo.yml` workflow.
- [Dart Sass](https://sass-lang.com/install/), the version in
  `DART_SASS_VERSION` in the `hugo.yml` workflow.
- [Go](https://go.dev/dl/), for the Hugo Modules in `go.mod`.

Node.js is not needed to run the site: Hugo builds the TypeScript itself. It is
only needed for the dev tooling below.

### Run the site locally

```bash
git clone https://github.com/homelab-alpha/docs.git
cd docs
hugo server
```

The site is then available at `http://localhost:1313`.

## Development

Set up the dev tooling on any computer. It needs Node.js 26 (see `engines` in
`package.json`); on Linux, the official binaries also need libatomic, which some
distributions install separately:

```bash
git clone https://github.com/homelab-alpha/docs.git
cd docs
npm ci
npm run lint
npm run test:unit
```

The scripts of the site, the tests, and the repository scripts are TypeScript
(`assets/docs/ts/`, `tests/`, `.github/scripts/*.ts`). Hugo builds the scripts
of the site with `js.Build` (`layouts/_partials/docs/ts.html`), which removes
the types and, outside `hugo server`, minifies them. `npm run typecheck` checks
the types (`tsconfig.json` for the site, `tsconfig.node.json` for the tests and
the repository scripts), and `npm run test:unit` runs the unit tests of the
tools (`tests/unit/`). Values from a template reach a script through the
`params` of `js.Build` (`assets/docs/ts/types/params.d.ts`), not through
JavaScript in a Go template.

| Folder in `assets/docs/ts/` | Contents                                                                                                    |
| :-------------------------- | :---------------------------------------------------------------------------------------------------------- |
| `lib/`                      | Shared helpers: DOM, settings in localStorage, text, workers under Trusted Types                            |
| `site/`                     | Site behavior: menus, sidebar, search, code blocks, Mermaid                                                 |
| `inline/`                   | Scripts that run inline before the first paint (CSP hash)                                                   |
| `tools/`                    | The tools, with their logic in a file without the DOM; shared code in `text-shared/` and `security-shared/` |
| `types/`                    | Types of the vendored libraries and of the `@params` of a page                                              |

Linting has two parts. Every pull request runs `npm run lint` (Prettier,
textlint terminology, the lastmod of changed pages, and merge conflict markers
on the changed files, and the TypeScript type check of the whole project) and
the unit tests, which you can also run locally. `npm run lint:fix` repairs
formatting and terminology for you. Every push to `main` runs the full Super
Linter, which you can run locally with Docker:

```bash
docker run --rm -e RUN_LOCAL=true -e USE_FIND_ALGORITHM=true \
  -e VALIDATE_ALL_CODEBASE=true --env-file .github/super_linter.env \
  -v "$PWD":/tmp/lint ghcr.io/super-linter/super-linter:v9.0.0
```

For quick formatting of a single file, `npx prettier --write <file>` uses the
same `.prettierrc`.

The site has development tests for links, accessibility, screenshots, and
Lighthouse, and a check of the Content Security Policy (`npm test`). They run on
a built site and need Chrome or Chromium; see
[`tests/README.md`](./tests/README.md). In CI, the Build & Deploy workflow runs
the CSP check, the third-party file check, and the accessibility check
(axe-core), and every pull request runs the unit tests. The Lighthouse workflow
(`lighthouse.yml`) runs Lighthouse by hand and shows the scores in its summary.

### Languages

The site is in English at `/` and in Dutch at `/nl/`
(`config/_default/languages.toml`).

- Interface texts: `i18n/en.toml` and `i18n/nl.toml`, with the same keys.
- Data files: `landing.yml` and `links.yml` in `content/en/` and `content/nl/`.
  `config/_default/hugo.toml` mounts them into `data/`, and
  `layouts/_partials/data.html` picks the one of the page language.
- Pages: a Dutch page goes in `content/nl/`, at the same path as the English
  page in `content/en/`, so the language menu links the two.
- URLs: set with `url:` in the front matter. Dutch pages have Dutch URL paths;
  product, command, and script names stay as they are. When a URL changes, add
  the old one to `aliases`, which creates a redirect page.
- Links between pages: a relative path to the Markdown file, for example
  `../license.md`. It works on GitHub, and Hugo turns it into the page URL.

When an English page changes, update the Dutch page as well. This includes the
pages in `script-information/`, which show the text of the scripts.

Search engines cut off a page title of more than about 60 characters and a
description of more than about 160. The `<title>` drops a script name at the end
of the title and adds the site name only when it fits; set `seoTitle` in the
front matter when the title is still too long. Keep `description` within 160
characters.

When the title, description, or text of a page changes, set `lastmod` in its
front matter to the date of the change (`lastmod: "2026-12-02"`). Hugo reads it
before the Git date, and search engines get it through the sitemap and IndexNow.
`npm run lint -- origin/main` reports a changed page without a new date, and
`python3 .github/scripts/content_lastmod.py set <file>` writes the date of the
last commit that changed the page.

### Tools

A tool is a shortcode with a TypeScript script and a page of its own. A tool is
named after what it does: `<name>_calculator`, or for another kind of tool a
name of its own, such as `case_converter` or `text_diff`:

- The calculator: `layouts/_shortcodes/<name>_calculator.html`, its script in
  `assets/docs/ts/tools/<name>-calculator/`, and the shared styles in
  `assets/docs/scss/custom/components/_calculators.scss`. The texts are i18n
  keys, passed to the script as JSON in a data attribute.
- The script has two files: the logic without the DOM (such as `cron.ts`) and
  the part that works on the page (`<name>_calculator.ts`). Shared helpers are
  in `assets/docs/ts/lib/`; the Text Diff and the Text Converter share their
  language detection, colors, and statistics in
  `assets/docs/ts/tools/text-shared/`. The logic has unit tests in
  `tests/unit/`.
- The script loads without `defer`, right after the calculator
  (`layouts/_partials/docs/script.html`, option `sync`), so the calculator is
  filled before the content below it is laid out and nothing shifts.
- The tool page: `content/<language>/<name>_calculator.md` with `layout: "tool"`
  (`layouts/tool.html`). Its URL is the same in both languages, such as
  `/crontab-calculator/` and `/nl/crontab-calculator/`.
- The documentation: a page in `content/<language>/docs/linux/tools/`, named in
  the `docs` front matter of the tool page.
- The list: a link in the `tools` section of `links.yml`, with a `category`: the
  id of one of the `categories` of that section (`linux`, `network`, `text`,
  `security`), which set the order, the icon, and the heading (the i18n key
  `tools_category_<id>`) of each group. It shows the tool on `/tools/`
  (`layouts/tools.html`) and in the tools sidebar, grouped by category, and on
  `/links/` and the landing page.
- A tool page with `wide: true` in its front matter (the Text Diff and the Text
  Converter) uses the whole width of the content area.
- The layout: the tool pages, `/tools/`, and `/links/` share the shell
  `layouts/_partials/section/page.html`: the docs layout with the sidebar of the
  section (`layouts/_partials/tools/sidebar.html`,
  `layouts/_partials/links/sidebar.html`) in place of the docs sidebar.
- The e-reader version: a `<name>_calculator.ereader.html` template. A tool that
  works without a script gets `ereader` in the `outputs` of its page
  (`layouts/tool.ereader.html`); links from e-reader pages to the others go to
  the full page.

### Security tools

The tools of the `security` category (such as the Token Generator) handle
secrets, so they follow stricter rules. The shared code is in
`assets/docs/ts/tools/security-shared/`, and `tests/unit/security_tools.test.ts`
checks the rules that a test can check, in every module that a tool imports.

- Randomness comes only from `crypto.getRandomValues` (`random.ts`), with
  rejection sampling so there is no bias. `Math.random` is not allowed.
- Nothing is saved (no `localStorage`, `sessionStorage`, or IndexedDB), nothing
  goes into the address bar, and nothing is sent: no `fetch` or
  `XMLHttpRequest`. Values go into the page as text, never as HTML, and are
  never logged.
- Every field has `spellcheck="false"`, `autocomplete="off"`,
  `autocapitalize="off"`, and `autocorrect="off"`: an enhanced spell checker
  sends what you type to a server. Browsers ignore `autocomplete="off"` on a
  password field, so a password field also has the opt-outs of the password
  managers (`data-1p-ignore`, `data-lpignore`, `data-bwignore`,
  `data-protonpass-ignore`, `data-form-type="other"`).
- The page has Trusted Types (`trustedTypes: true` in its front matter): no
  script may write HTML or load a script from a string. The one policy,
  `site-worker` (`assets/docs/ts/lib/trusted_worker.ts`), starts only
  `/docs/js/<name>.js` of this site. Slow work (bcrypt, Hash Text) runs in such
  a worker, so the page does not freeze. A worker does not get the policy of the
  page (a meta tag), so it first removes `fetch`, `XMLHttpRequest`, and the
  other ways to reach the network or load code from its own scope
  (`security-shared/worker_lockdown.ts`).
- When the page is left, every field and option goes back to its default.
- `startSecurityTool` (`guard.ts`) starts a tool: not inside a frame of another
  site, with the fields hardened, and with every value cleared on `pagehide`.
- No file uploads, and no third-party code: the algorithms are this site's own
  TypeScript, tested against the official test vectors. Third-party data is
  allowed when it is vendored and checked, such as the SecLists word list of
  Password Strength (`assets/docs/data/seclists/`), which goes into the script
  through the `params` of `js.Build`.
- A tool that handles secrets (the Token Generator, Hash Text, Bcrypt, and
  Password Strength) says on its documentation page what a website cannot
  prevent (the clipboard, memory, browser extensions, the browser's own password
  manager) and gives a command-line alternative.

## Project Structure

```treeview
docs/
├── .claude/                                    # Claude Code project settings
│   └── settings.json                           # Shared permissions for Claude Code
├── .github/                                    # GitHub-specific configuration and automation
│   ├── DISCUSSION_TEMPLATE/                    # GitHub Discussions templates
│   │   ├── announcements.yml                   # Template for announcements
│   │   ├── feature-request.yml                 # Template for feature requests
│   │   ├── feedback.yml                        # Template for feedback
│   │   ├── help-support.yml                    # Template for help and support
│   │   └── q-a.yml                             # Template for Q&A
│   ├── ISSUE_TEMPLATE/                         # GitHub issue templates
│   │   ├── accessibility_report.yml            # Template for accessibility barriers
│   │   ├── bug_report.yml                      # Template for bug reports
│   │   ├── config.yml                          # Issue template configuration
│   │   ├── i18n_issue.yml                      # Template for translation & localization
│   │   └── security_report.yml                 # Template for security issues
│   ├── branding/                               # Brand guide, logo, icons, and social preview
│   │   ├── brand_guide.md                      # Brand guide
│   │   ├── favicon.svg                         # Favicon
│   │   ├── icon_dark.svg                       # App icon (dark tile)
│   │   ├── icon_light.svg                      # App icon (light tile)
│   │   ├── logo_dark.svg                       # Logo (dark backgrounds)
│   │   ├── logo_light.svg                      # Logo (light backgrounds)
│   │   ├── logo_tagline_dark.svg               # Logo with slogan (dark)
│   │   ├── logo_tagline_light.svg              # Logo with slogan (light)
│   │   ├── mark_dark.svg                       # Mark (dark backgrounds)
│   │   ├── mark_light.svg                      # Mark (light backgrounds)
│   │   ├── social_preview.png                  # GitHub social preview (1280x640)
│   │   └── social_preview.svg                  # Source of the social preview
│   ├── docs/                                   # Repository style guide (not site content)
│   │   ├── code_style_and_standards_guides.md  # Coding standards and style guidelines
│   │   ├── conventional_commits_cheatsheet.md  # Quick reference for commit messages
│   │   ├── conventional_commits_flowchart.svg  # Flowchart to choose the commit type
│   │   └── new_site_design_plan.md             # Plan and decisions of the site design
│   ├── linters/                                # Configuration files for Super Linter
│   │   ├── .checkov.yaml                       # Infrastructure-as-code security rules
│   │   ├── .gitleaks.toml                      # Gitleaks secret scanning configuration
│   │   ├── .markdown-lint.yml                  # Markdown linting rules
│   │   ├── .powershell-psscriptanalyzer.psd1   # PowerShell static analysis rules
│   │   ├── .textlintrc                         # Terminology linting rules (textlint)
│   │   ├── .yaml-lint.yml                      # YAML linting rules
│   │   ├── actionlint.yml                      # GitHub Actions workflow linting rules
│   │   └── zizmor.yml                          # GitHub Actions workflow security rules
│   ├── policies/                               # Internal policies and documentation
│   │   ├── ai_contribution_policy.md           # AI contribution policy (ENG-AI-001)
│   │   ├── github_actions.md                   # Workflow standards (ENG-CI-001)
│   │   ├── labels.md                           # Label color strategy and rules
│   │   ├── logs.md                             # Logging policies and practices
│   │   ├── review_process.md                   # Code review process
│   │   ├── security.md                         # Security policy
│   │   └── tests.md                            # Testing policy
│   ├── scripts/                                # Repository tooling (not project code)
│   │   ├── announcement_body.py                # Builds a release announcement from the form
│   │   ├── copyright_year.py                   # Sets the copyright year of the holder to this year
│   │   ├── check_csp.py                        # Checks the Content Security Policy of a built site
│   │   ├── check_vendored_assets.py            # Checks the third-party files against vendored_assets.json
│   │   ├── content_lastmod.py                  # Writes and checks the lastmod of the content pages
│   │   ├── generate_badges.py                  # Renders the README badges as SVG files
│   │   ├── indexnow.py                         # Reports changed URLs to IndexNow after a deploy
│   │   ├── lint.sh                             # Local lint (Prettier, type check, textlint, lastmod, conflict markers)
│   │   ├── pull_request_body.py                # Builds a pull request description from the template
│   │   ├── setup_signing.sh                    # Configures API or GPG signing for Git operations
│   │   ├── update_vendored_assets.ts           # Fetches the third-party files from npm or GitHub
│   │   └── verify_signatures.sh                # Verifies commit and tag signatures
│   ├── workflows/                              # GitHub Actions workflows
│   │   ├── badges.yml                          # Self-hosted README badges
│   │   ├── cleanup_actions.yml                 # Cache and run cleanup
│   │   ├── codeql.yml                          # CodeQL security analysis
│   │   ├── contributors.yml                    # Contributors list generator
│   │   ├── copyright_year.yml                  # Yearly copyright year update
│   │   ├── dark_visitors_agents.yml            # Rebuilds static/robots.txt from the list of known crawlers and bots
│   │   ├── dependency_review.yml               # Dependency review
│   │   ├── hugo.yml                            # Builds and deploys the site, reports changes to IndexNow
│   │   ├── issues.yml                          # Issue automation
│   │   ├── lighthouse.yml                      # Lighthouse scores of the test pages (manual)
│   │   ├── lint_pull_request.yml               # npm linting for pull requests
│   │   ├── lint_repository.yml                 # Super Linter
│   │   ├── manage_workflows.yml                # Switches the other workflows on or off
│   │   ├── merge_conflicts.yml                 # Merge conflict detection
│   │   ├── milestone_manager.yml               # Milestone automation
│   │   ├── pull_request.yml                    # Pull request automation
│   │   ├── release_manager.yml                 # Release automation
│   │   ├── signing_test.yml                    # Test API-based commit and tag signing
│   │   ├── stale_issues_and_pull_requests.yml  # Stale issue management
│   │   ├── sync_labels.yml                     # Label synchronization
│   │   ├── unreproducible_issues.yml           # Unreproducible issue management
│   │   ├── update_changelog.yml                # Changelog entry for merged pull requests
│   │   └── vendor_assets.yml                   # Fetches third-party files for a pull request, or a dry run
│   ├── CODEOWNERS                              # Code ownership definitions
│   ├── labels.yml                              # Repository label definitions
│   ├── pull_request_template.md                # Pull request template
│   ├── renovate.json                           # Renovate dependency automation
│   ├── super_linter.env                        # Super Linter environment configuration
│   └── vendored_assets.json                    # Third-party files from npm or GitHub, with their checksums
├── archetypes/                                 # Templates for new content (1 file)
├── assets/                                     # Images, styles, and TypeScript (222 files)
├── config/                                     # Hugo configuration (5 files)
├── content/                                    # Documentation and tool pages (442 files)
├── i18n/                                       # Translations (2 files)
├── layouts/                                    # Hugo layouts, partials, and shortcodes (119 files)
├── static/                                     # Static files such as fonts, images, and robots.txt (86 files)
├── tests/                                      # Unit tests and development tests for the built site (27 files)
├── .editorconfig                               # Editor settings (indent, line endings)
├── .gitignore                                  # Git ignore rules
├── .gitleaksignore                             # Gitleaks secret scanning allowlist
├── .npmrc                                      # npm supply-chain hardening
├── .pre-commit-config.yaml                     # Local pre-commit hooks (yamllint, markdownlint)
├── .prettierignore                             # Files excluded from Prettier formatting
├── .prettierrc                                 # Prettier configuration file
├── ACCESSIBILITY.md                            # Accessibility statement
├── CHANGELOG.md                                # Project change history
├── CLAUDE.md                                   # Project rules for Claude Code
├── CNAME                                       # Custom domain for GitHub Pages
├── CODE_OF_CONDUCT.md                          # Contributor Covenant Code of Conduct
├── CONTRIBUTING.md                             # Contribution guidelines
├── CONTRIBUTORS.md                             # Auto-generated contributors list
├── go.mod                                      # Hugo Modules definition
├── go.sum                                      # Hugo Modules checksums
├── GOVERNANCE.md                               # Project governance model
├── LICENSE                                     # Creative Commons BY-NC-SA 4.0 license
├── MAINTAINERS.md                              # Project maintainer list and process
├── NOTICE                                      # Attribution and license notice
├── package-lock.json                           # Locked versions of the dev tooling
├── package.json                                # Version of the site, dev tooling, and scripts
├── README.md                                   # Primary repository documentation
├── ROADMAP.md                                  # Planned features and milestones
├── SECURITY.md                                 # Security policy and reporting guidelines
├── SUPPORT.md                                  # Support channels and response times
├── TERMS_OF_SERVICE.md                         # Terms of service
├── tsconfig.json                               # TypeScript type check of the site scripts
└── tsconfig.node.json                          # TypeScript type check of the tests and repository scripts
```

## CI/CD and Automation

The repository includes a set of GitHub Actions workflows that run automatically
on push, pull request, and scheduled triggers.

### Workflows

| Workflow                             | Trigger                                | Purpose                                                                  |
| :----------------------------------- | :------------------------------------- | :----------------------------------------------------------------------- |
| `badges.yml`                         | Workflow run, daily, manual            | Renders the README badges to the `badges` branch                         |
| `cleanup_actions.yml`                | Weekly schedule, manual                | Cleans up old workflow runs and Actions caches                           |
| `codeql.yml`                         | Push, PR, weekly, manual               | CodeQL static analysis for security vulnerabilities                      |
| `contributors.yml`                   | Push to `main`, manual                 | Auto-generates `CONTRIBUTORS.md`                                         |
| `copyright_year.yml`                 | Yearly (1 January), manual             | Sets the copyright year of the holder to the current year                |
| `dark_visitors_agents.yml`           | Every 8 hours, manual                  | Rebuilds `static/robots.txt` from the list of known crawlers             |
| `dependency_review.yml`              | PR, manual                             | Reviews dependency changes for known vulnerabilities                     |
| `hugo.yml`                           | Push to `main`, PR, Jan 1, manual      | Builds and deploys the site; reports changes to IndexNow                 |
| `issues.yml`                         | Issue events, manual                   | Automates issue labeling and triage                                      |
| `lighthouse.yml`                     | Manual                                 | Runs Lighthouse on the test pages and reports the scores                 |
| `lint_pull_request.yml`              | PR, weekly, manual                     | Runs `npm run lint` on the changed files, then the unit tests            |
| `lint_repository.yml`                | Push to `main`, manual                 | Runs Super Linter across the codebase                                    |
| `manage_workflows.yml`               | Manual                                 | Switches the other workflows on or off                                   |
| `merge_conflicts.yml`                | Push, PR                               | Detects merge conflicts in open pull requests                            |
| `milestone_manager.yml`              | Manual                                 | Automates milestone creation and lifecycle                               |
| `pull_request.yml`                   | PR events, reviews, manual             | Pull request automation and validation                                   |
| `release_manager.yml`                | Manual                                 | Tags and publishes releases with the new version                         |
| `signing_test.yml`                   | Manual                                 | Tests API-based commit and tag signing                                   |
| `stale_issues_and_pull_requests.yml` | Daily schedule, manual                 | Marks and closes stale issues and pull requests                          |
| `sync_labels.yml`                    | Push, manual                           | Synchronizes repository labels from `.github/labels.yml`                 |
| `unreproducible_issues.yml`          | Issue events, comments, weekly, manual | Manages issues that cannot be reproduced                                 |
| `update_changelog.yml`               | Every 8 hours, manual                  | Adds an entry to `CHANGELOG.md` for merged pull requests, except of bots |
| `vendor_assets.yml`                  | Manual                                 | Commits third-party files to a PR; a dry run only shows them             |

All workflows follow the standards documented in
[`.github/policies/github_actions.md`](./.github/policies/github_actions.md),
including actions pinned to a commit SHA, concurrency controls, timeout limits,
and structured job summaries.

The version of the site is the `version` in `package.json`. The site footer
shows it, linked to its release on GitHub, and every page has it in a `Version`
meta tag (`layouts/_partials/site-version.html`). For a release (release type
`release`), the Release Manager first makes one commit on
`chore/changelog-<tag>` that updates `CHANGELOG.md` and the version in
`package.json` and `package-lock.json`, and tags that commit, so the tag and the
release have the new version everywhere. A pull request brings the commit to
`main`; merge it after the release, and the next deploy shows the new version. A
prerelease (alpha, beta, or rc) commits only the version in `package.json` and
`package-lock.json`, on the temporary branch `chore/prerelease-<tag>`, and tags
that commit, so the tag of a prerelease has its own version. Do not write the
version anywhere else.

The README badges are not fetched from a third-party service. `badges.yml`
renders them with `.github/scripts/generate_badges.py` (Python standard library
only) and publishes the SVG files to the `badges` branch, which the README links
to through `github.com/<owner>/<repo>/raw/badges/`, which also works in a
private repository for signed-in viewers with access. The Super Linter, CodeQL,
Build & Deploy, and Lighthouse badges show the latest finished run on the
default branch: passing or failing. A failing Lighthouse run shows its lowest
score per category instead (Performance, Accessibility, Best Practices, SEO),
read from the `lighthouse-scores` artifact of that run; once the artifact has
expired (after 28 days), the badge shows failing. A workflow that exists but is
turned off shows disabled. A workflow that does not exist gets an empty badge, a
transparent image, so the README shows nothing and no broken image. Remove its
badge line from this README when you no longer need it. A cancelled or skipped
run is ignored, and a workflow without a finished run shows unknown. The
workflow does not start on a push: it starts when Lint Repository, CodeQL, Build
& Deploy Hugo Site, or Lighthouse finishes, whatever the result (the
`workflow_run` trigger lists their names, so update it when you rename them),
and once a day. It creates the branch on its first run. The badges follow the
colors in [`.github/branding/brand_guide.md`](./.github/branding/brand_guide.md)
and switch to a dark variant with the system theme.

### Linting

Pull requests are linted with `npm run lint` (`.github/scripts/lint.sh`), which
uses Prettier, the TypeScript type check (`tsc`), textlint, the lastmod check of
changed pages (`.github/scripts/content_lastmod.py`), and a merge conflict
marker check with the configuration files below. Pushes to `main` run
[Super Linter](https://github.com/super-linter/super-linter), configured through
`.github/super_linter.env`. The following linters are enabled: Bash, Bash Exec,
Checkov, ENV, GitHub Actions (actionlint and zizmor), Gitleaks, Git merge
conflict markers, JSON (Prettier), Markdown (Prettier), Natural Language
(textlint), Pre-commit, Renovate, TypeScript (Prettier), and YAML (Prettier).

Super Linter reads its configuration files from `.github/linters/`: the rules
for Checkov, Gitleaks, textlint, actionlint, zizmor, and PowerShell. The same
folder holds the rules for markdownlint and yamllint, which only the local
pre-commit hooks use.

### Dependency Management

Dependency updates are managed by [Renovate](https://github.com/apps/renovate).
The configuration in `.github/renovate.json` pins GitHub Actions to commit SHAs
and npm packages to exact versions, pins container images and pre-commit hooks
to digests or commit SHAs, keeps the indirect Go modules of Hugo current, opens
a pull request for the newest release that is at least 3 days old, and
prioritizes security updates. Renovate groups updates by kind, and all non-major
npm updates arrive in one pull request, as do all non-major Docker Compose image
updates. Nothing is automerged; a maintainer reviews every update. Pull Request
Automation does not put the pull requests of Renovate back to draft. Renovate
keeps Node.js and `@types/node` on the current LTS major version (26). Renovate
also keeps a dependency dashboard issue. Every Monday morning, it refreshes the
lockfile, which also updates the indirect dependencies.

## Policies and Standards

The repository includes internal policies that define how the project operates.
These are documented in `.github/policies/` and in root-level files:

| Document                                                                                               | Purpose                                              |
| :----------------------------------------------------------------------------------------------------- | :--------------------------------------------------- |
| [`.github/policies/ai_contribution_policy.md`](./.github/policies/ai_contribution_policy.md)           | Rules for AI-assisted contributions and code agents  |
| [`.github/policies/github_actions.md`](./.github/policies/github_actions.md)                           | Workflow structure, security, and logging standards  |
| [`.github/policies/labels.md`](./.github/policies/labels.md)                                           | Label naming, color strategy, and usage rules        |
| [`.github/policies/logs.md`](./.github/policies/logs.md)                                               | Logging conventions for workflows and scripts        |
| [`.github/policies/review_process.md`](./.github/policies/review_process.md)                           | Code review stages, criteria, and merge strategy     |
| [`.github/policies/security.md`](./.github/policies/security.md)                                       | Security scanning and vulnerability management       |
| [`.github/policies/tests.md`](./.github/policies/tests.md)                                             | Testing standards, structure, and conventions        |
| [`.github/docs/code_style_and_standards_guides.md`](./.github/docs/code_style_and_standards_guides.md) | Coding style guidelines and Prettier configuration   |
| [`.github/docs/conventional_commits_cheatsheet.md`](./.github/docs/conventional_commits_cheatsheet.md) | Quick reference for commit messages and PR titles    |
| [`GOVERNANCE.md`](./GOVERNANCE.md)                                                                     | Project governance model and decision-making process |
| [`MAINTAINERS.md`](./MAINTAINERS.md)                                                                   | Maintainer roles, responsibilities, and current list |
| [`TERMS_OF_SERVICE.md`](./TERMS_OF_SERVICE.md)                                                         | Terms of use for the repository                      |

## Working with Claude

Project rules and conventions for Claude Code live in
[`CLAUDE.md`](./CLAUDE.md). The shared settings are in
[`.claude/settings.json`](./.claude/settings.json). The code style guide is in
[`.github/docs/code_style_and_standards_guides.md`](./.github/docs/code_style_and_standards_guides.md),
so a session on any computer follows the same rules.

## Known Issues

The maintainers strive to provide a seamless experience. Below are any known
bugs, limitations, or issues you might encounter. This section is updated
regularly.

### Currently Being Addressed

No known issues at this time.

If you discover a bug or experience an issue not listed here, please
[open an issue on GitHub](https://github.com/homelab-alpha/docs/issues/new/choose).

## Contributing

Contributions are welcome. See [CONTRIBUTING.md](./CONTRIBUTING.md) for
contribution guidelines, branch naming conventions, commit message format, and
the review process. AI-assisted contributions follow
[ai_contribution_policy.md](./.github/policies/ai_contribution_policy.md).

## Support

For setup questions, troubleshooting, and general help, see
[SUPPORT.md](./SUPPORT.md).

## Accessibility

Our accessibility goals, the known limitations, and how to report a barrier are
described in [ACCESSIBILITY.md](./ACCESSIBILITY.md).

## Security

To report a security vulnerability, please follow the process described in
[SECURITY.md](./SECURITY.md). Do **not** report security issues via public
GitHub issues or discussions.

## Roadmap

Planned features, milestones, and the long-term direction of the project are
documented in [ROADMAP.md](./ROADMAP.md).

## License

This project is licensed under the **Creative Commons
Attribution-NonCommercial-ShareAlike 4.0 International License** (CC BY-NC-SA
4.0). See the [LICENSE](./LICENSE) and [NOTICE](./NOTICE) files for the full
license text and attribution requirements.
