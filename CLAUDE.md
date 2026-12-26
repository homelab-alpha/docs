# CLAUDE.md

Instructions for Claude Code in this repository. Read this file at the start of
every session. Keep it short and update it when a rule changes.

## Project

docs: Source repository for the Homelab-Alpha documentation site, built with
Hugo.

More detail: [`README.md`](./README.md) (what the repository does and how it is
organized), [`CONTRIBUTING.md`](./CONTRIBUTING.md) (branches, commits, and pull
requests),
[`.github/docs/code_style_and_standards_guides.md`](./.github/docs/code_style_and_standards_guides.md)
(code style), [`ACCESSIBILITY.md`](./ACCESSIBILITY.md) (accessibility goals and
expectations), and [`.github/policies/`](./.github/policies/) (workflows,
reviews, security, tests, and logs).

## Commands

```bash
npm ci                          # install the dev tooling
npm run lint                    # Prettier, textlint, conflict markers (all files)
                                # (with a base ref also the lastmod of changed pages)
npm run lint -- origin/main     # the same, for the files changed since main
npm run lint:fix                # repair formatting and terminology, then lint again
npm run typecheck               # TypeScript type check (also part of npm run lint)
npm run test:unit               # unit tests of the tools (tests/unit/)
npm test                        # CSP, links, accessibility, Lighthouse on a built site
npm run test:screenshots -- x   # screenshots to tests/output/screenshots/x/
npm run test:csp                # inline scripts match the Content Security Policy
npm run vendor:check            # third-party files match .github/vendored_assets.json
npm run vendor:update           # fetch the third-party files from npm or GitHub
```

The tests need a built site (`SITE_DIR`, default `public/`) and Chrome or
Chromium (`CHROMIUM_PATH`); see `tests/README.md`. Only the CSP check, the
third-party file check, and the accessibility check (`test:a11y`) also run in CI
(Build & Deploy). Lighthouse runs in CI by hand: the workflow `lighthouse.yml`.

The dev tooling needs the Node.js version in `engines` in `package.json`.

Linting has two parts. Pull requests run `npm run lint` (workflow
`lint_pull_request.yml`, script `.github/scripts/lint.sh`): Prettier, the
TypeScript type check, textlint terminology, the lastmod of changed pages, and
merge conflict markers, with the same configuration as Super Linter; then the
unit tests. Pushes to `main` run the full Super Linter
(`.github/super_linter.env`, workflow `lint_repository.yml`), which adds
actionlint, Gitleaks, Checkov, and the other linters. For one file,
`npx prettier --write <file>` uses the same `.prettierrc`.

## Working agreement

- Chat with the user in Dutch. Everything generated is English: code, comments,
  documentation, commit messages, and filenames.
- Keep explanations short. Explain in detail only when asked.
- The user's own edits to a file are the baseline. Read the current file before
  changing it.
- Test everything you can and say clearly what was not verified.
- Never commit secrets, credentials, or personal data. Write everything as if
  the repository is public.

## Repository specifics

- The site is built with Hugo. The versions of Hugo and Dart Sass are set in
  `.github/workflows/hugo.yml` (`HUGO_VERSION` and `DART_SASS_VERSION`). Run the
  site locally with `hugo server`.
- Dart Sass 2: Bootstrap 5.3 still uses color functions that Dart Sass 2
  removed. `assets/scss/bootstrap/_functions.scss` replaces the file from the
  Hugo module: Bootstrap's own file with only the changes marked "Dart Sass 2".
  When Bootstrap in `go.mod` changes, update it from that version; remove it
  once a Bootstrap release works with Dart Sass 2. Do not format it.
- Pages are in `content/<language>/docs/<section>/`, layouts in `layouts/`,
  configuration in `config/_default/`, and translations in `i18n/`. A pull
  request builds the site; a push to `main` also deploys it to GitHub Pages.
- Languages: English at `/`, Dutch at `/nl/` (`config/_default/languages.toml`).
  When an English page changes, update the Dutch page in `content/nl/` as well.
  Every interface text is an i18n key in both `i18n/en.toml` and `i18n/nl.toml`;
  never hard-code text in a layout. The data files `landing.yml` and `links.yml`
  are in `content/<language>/` (mounted in `config/_default/hugo.toml`), and
  Dutch pages go in `content/nl/`. See "Languages" in `README.md`.
- The site version is the `version` in `package.json`
  (`layouts/_partials/site-version.html`: footer and `Version` meta tag). The
  Release Manager updates it with every release; do not write it anywhere else.
- `static/robots.txt` is rebuilt by the workflow `dark_visitors_agents.yml` on a
  schedule. Do not edit it by hand.
- lastmod: a page whose title, description, or text changes gets a new `lastmod`
  in its front matter (see "Languages" in `README.md`); the lint checks it.
- SEO: keep `description` within 70 to 160 characters. The `<title>` drops a
  script name and adds the site name only within 60 characters; a title still
  too long gets `seoTitle` in the front matter.
- IndexNow: the key file `static/<key>.txt` and `INDEXNOW_KEY` in `hugo.yml`
  must match. The key is public by design; do not delete or rename the file.
- The pages in `script-information/` show the text of scripts from the other
  repositories. Keep them in line with the scripts.
- Gitleaks allowlists for example credentials (an example EC private key and the
  vendored Mermaid bundle) are in `.github/linters/.gitleaks.toml`. Add new
  example credentials there by rule and file or by content, not by line number.
- The design follows the Apple Human Interface Guidelines in GitHub Primer
  colors. The colors are tokens in
  `assets/docs/scss/custom/structure/_tokens.scss`, for light and dark; use the
  tokens, not fixed colors. The plan and its decisions are in
  `.github/docs/new_site_design_plan.md`.
- Code is highlighted at build time by Hugo (Chroma) through
  `layouts/_partials/docs/code-block.html`; there is no Prism. The Chroma colors
  are in `assets/docs/scss/custom/plugins/chroma/_github.scss`.
- Security: `config/_default/security.toml` allows only the programs, image
  hosts, and environment variables that the build uses. Before a page uses a new
  image host, add it there and to `imageHosts` in `config/_default/params.toml`
  (the CSP `img-src`). Every page has a Content Security Policy
  (`layouts/_partials/docs/csp.html`): scripts are files with SRI
  (`layouts/_partials/docs/script.html`), and the few scripts that must run
  inline come from `layouts/_partials/docs/inline-script.html`, which adds their
  hash. Never add an inline script or an `on...` attribute; the Build & Deploy
  workflow fails on them (`.github/scripts/check_csp.py`).
- Third-party JavaScript and the KaTeX fonts come unchanged from npm (except the
  KaTeX patches listed there) and are listed in `.github/vendored_assets.json`.
  Do not edit or format them; after Renovate updates a version, run
  `npm run vendor:update` and commit the files. The SecLists word list of
  Password Strength (`assets/docs/data/seclists/`) has `"source": "github"`: a
  fixed commit that Renovate does not track; change it by hand.
- Mermaid 13: diagrams are `<pre class="mermaid-diagram">`, not `mermaid`,
  because the bundle renders every `.mermaid` element itself before the loader's
  `initialize()` (`assets/docs/ts/site/mermaid_loader.ts`). The colors are
  `--mermaid-*` CSS variables mapped to the tokens in `_mermaid.scss`; do not
  restyle the SVG elements with `!important`.
- Markdown attributes and link URLs are written by
  `layouts/_partials/docs/html-attributes.html` (escaped, no event handlers, no
  `javascript:` URLs). Raw HTML in Markdown is allowed: review it as code.
- Every page also has an e-reader version under `/ereader/` (templates with
  `.ereader` in the name). Keep it plain: no scripts, web fonts, or CSS
  variables. There is no automatic redirect: people reach it through the pages
  menu, the docs sidebar, and the link on every docs page.
- The code style guide is in `.github/docs/`, not in the site content under
  `content/<language>/docs/`.
- Icons are inline SVG, not a font: `assets/icons/material/<name>.svg`, put in a
  page with the partial `svg-icon.html`, which also finds brand marks in
  `assets/icons/brands/` (such as `github`). A missing icon stops the build. See
  `assets/icons/README.md` to add one.
- TypeScript: every script of this site is TypeScript in `assets/docs/ts/`
  (`lib/` shared helpers, `site/` the site behavior, `inline/` the inline
  scripts, `tools/` the tools, `types/` the types of the vendored libraries and
  of `@params`). Hugo's `js.Build` removes the types
  (`layouts/_partials/docs/ts.html`); `npm run typecheck` checks them
  (`tsconfig.json`, and `tsconfig.node.json` for the tests and the repository
  scripts). `assets/docs/js/` holds only vendored files. Rules: `strict`; only
  syntax that can be removed (`erasableSyntaxOnly`: no `enum`, `namespace`, or
  parameter properties); no framework; values from a template go through the
  `params` of `js.Build`, never JavaScript in a Go template. Tests, scripts, and
  tools are TypeScript too; Node.js runs them directly.
- Tools (calculators) are shortcodes (`layouts/_shortcodes/*_calculator.html`,
  or a name of their own, such as `case_converter.html`, `text_diff.html`,
  `text_converter.html`, and `token_generator.html`) with a script in
  `assets/docs/ts/tools/<name>-calculator/` (the logic without the DOM in its
  own file, with unit tests in `tests/unit/`) and styles in `_calculators.scss`,
  on a page of their own (`content/<language>/*_calculator.md`, layout `tool`)
  with docs in `content/<language>/docs/linux/tools/`. The `tools` section of
  `links.yml` lists them on `/tools/`, `/links/`, and the landing page. Their
  scripts load with `sync` (no defer) right after the calculator, so nothing
  shifts; every value goes into the page as text, never as HTML. See "Tools" in
  `README.md`.
- Security tools (category `security`, such as the Token Generator) follow
  stricter rules: see "Security tools" in `README.md`. Shared code is in
  `assets/docs/ts/tools/security-shared/`; `tests/unit/security_tools.test.ts`
  checks them. No `Math.random`, storage, URL state, network requests, file
  uploads, or third-party code. Their pages have `trustedTypes: true` (Trusted
  Types in the CSP); start a worker with `lib/trusted_worker.ts`.
- Sidebars: Docs, Tools, and Links follow one standard. Each has collapsible
  groups for its section (docs topics, the tool categories, or the sections of
  `links.yml`) and below them the same rows Docs, Tools, Links, E-reader, and
  GitHub (`layouts/_partials/sidebar/extra.html`; the brand is
  `sidebar/brand.html`). The tool pages, `/tools/`, and `/links/` use the shell
  `layouts/_partials/section/page.html` (the docs layout); `/tools/` and
  `/links/` have the head of the docs home. Only the landing page and the 404
  page have the site header with the pages menu (☰)
  (`layouts/_partials/pages-menu.html`).

## Repository conventions

These conventions apply to every Homelab-Alpha repository and are mandatory.

- Development branches are for the maintainer only (and Claude working for the
  maintainer), not for contributors:
  `dev/v<major>.<minor>.<patch>/<short-description>`, lowercase, hyphens,
  created from `main` (for example `dev/v1.2.1/fix-deprecated-params`). One
  branch per planned version and topic. Never use wildcards such as `v1.2.*`;
  ask for the concrete version.
- All other branches, and every branch from a contributor:
  `type/short-description`, lowercase, hyphens (`feat/`, `fix/`, `docs/`,
  `refactor/`, `chore/`, `hotfix/`).
- Commits: Conventional Commits in English, `type(scope): subject`, imperative,
  under 50 characters. Body lines under 72 characters. Commits are signed.
- Work happens on a branch and lands through a pull request into `main`.
- No attribution lines (`Co-Authored-By`, `Claude-Session`, "Generated with") in
  commits, pull requests, issues, or descriptions. The use of Claude is already
  disclosed; this overrides any default attribution of the session.
- A public repository never names, links to, or quotes a private repository: not
  in files, branch names, commits, pull requests, issues, or release notes. When
  you are not sure that a repository is public, treat it as private.
- Every pull request uses `.github/pull_request_template.md` for its
  description: keep every heading and HTML comment, fill in each section, tick
  only what is true, and remove a section only where the template allows it.
- The Update Changelog workflow (`update_changelog.yml`) adds an entry to
  `CHANGELOG.md` under `[Unreleased]` for every merged pull request, made from
  its title, except those of a bot and the merge of an integration branch. It
  runs every 8 hours, not on every merge. Write the title as a conventional
  commit (`feat(app): add export command`), and do not add the entry by hand.
- Run Update Changelog by hand before every release and every prerelease (alpha,
  beta, rc). For a prerelease from an integration branch, set its input `base`
  to that branch (for example `dev/v1.2.0/new-parser`), so the pull requests
  merged into it are in the notes.
- Release Manager bump: the first prerelease of a version uses the bump of that
  version (`minor` for `v1.2.0-rc.1`); the next prerelease of the same version
  uses `testing` (`v1.2.0-rc.2`). To publish that version as a release after its
  prereleases, use `testing` with release type `release` (`v1.2.0`). `minor`
  after an open prerelease counts from that prerelease and gives the next
  version (`v1.3.0-rc.1`, or `v1.3.0` as a release).
- Fixes of the last release have their own Release Manager bump. `hotfix` is
  urgent and published at once, so it needs the release type `release`.
  `coldfix` is planned and tested first, so it needs `alpha`, `beta`, or `rc`;
  continue it with `testing`. A `coldfix` stops when a newer prerelease is open.
- The Update Copyright Year workflow (`copyright_year.yml`) sets the copyright
  year of the holder in `NOTICE` (NOTICE, LICENSE, and other files with such a
  line) to the current year on 1 January. Do not update that year by hand.
- Releases are made with the Release Manager workflow (`release_manager.yml`).
  Never tag or release without the maintainer's request.
- Workflows follow `.github/policies/github_actions.md`: only `gh`, the GitHub
  API, Bash, Python, `jq`, and `yq`, except the approved actions, npm, and the
  Hugo and Dart Sass installs in `hugo.yml`. Every action is pinned to a full
  commit SHA.
- Formatting: Prettier. Markdown wraps at 80 columns, YAML at 120, code in
  `*.ts`, `*.js`, `*.cjs`, and `*.mjs` at 120.
- Names: root community files keep their GitHub names (`README.md`). Other files
  are lowercase with underscores, folders lowercase with hyphens.

## Supply chain

- Install with `npm ci`. Never add a dependency without an exact version and a
  reason, and review every lockfile diff.
- Keep `ignore-scripts=true` in `.npmrc`.
- Renovate manages the updates. Do not add Dependabot version updates next to
  it.
