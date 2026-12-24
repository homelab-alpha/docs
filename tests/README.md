# Tests

Unit tests for the logic of the tools (`tests/unit/`), and development tests for
the built site: links, accessibility, screenshots, and Lighthouse. All of them
are TypeScript; Node.js runs them directly.

## Unit tests

`npm run test:unit` runs `tests/unit/*.test.ts` with the test runner of Node.js
(`node --test`). They test the logic of the tools, which has no DOM (for example
`assets/docs/ts/tools/cron-calculator/cron.ts`), with the texts of
`i18n/en.toml` (`tests/helpers/i18n.ts`). They need no built site and no
browser, and they run on every pull request (`lint_pull_request.yml`).

Three of them guard the security tools (see "Security tools" in the root
`README.md`). `security_random.test.ts` tests the shared randomness: the range,
the rejection of biased values, and a rough check that it is uniform.
`security_tools.test.ts` reads every tool of the `security` category in
`content/en/links.yml` and follows every relative import of its scripts and the
shared code. It fails when one of those modules uses `Math.random`, storage, a
network request, logging, HTML from a string, the address bar, or a worker other
than through `lib/trusted_worker.ts`; when the tool does not start through
`startSecurityTool`; when a field of its shortcode lacks `spellcheck="false"`,
`autocomplete="off"`, `autocapitalize="off"`, or `autocorrect="off"`, or a
password field lacks the opt-outs of the password managers; when its pages lack
`trustedTypes: true`; or when a worker of the tool does not first import
`worker_lockdown.ts`. A new security tool is checked without a change to the
test. `trusted_worker.test.ts` checks that the Trusted Types policy starts only
a worker script of this site.

## Site tests

The site tests check the built site. Like the unit tests, they are TypeScript.
They belong to the test plan in
[`.github/docs/new_site_design_plan.md`](../.github/docs/new_site_design_plan.md).
They do not run in CI, except the CSP check (`.github/scripts/check_csp.py`) and
the accessibility check (`npm run test:a11y`), which the Build & Deploy workflow
runs on every build. For the accessibility check it builds the site a second
time with the base URL of the test server and uses the Chrome of the runner.
Lighthouse runs in CI by hand only: the Lighthouse workflow (`lighthouse.yml`)
builds the site the same way, runs `npm run test:lighthouse` with the lowest
passing score as input (`LH_MIN`), and shows the scores in its job summary. The
Lighthouse test starts with a warm-up run on the first page that does not count,
so a cold browser on a fresh runner does not lower the first score.

## Requirements

- The dev tooling: `npm ci`.
- A built site in `public/`, or another folder in `SITE_DIR`.
- Chrome or Chromium for the browser tests. npm does not download browsers
  (`ignore-scripts=true`), so the tests look for an installed Chrome or
  Chromium. Set `CHROMIUM_PATH` if it is somewhere else.

Build the site for the tests with the base URL of the test server:

```bash
hugo --gc --minify --baseURL http://localhost:8765/ -d public
```

A development build (`--environment development`) has the landing page at `/`;
the tests then include it.

## Commands

```bash
npm run test:unit               # unit tests of the tools (no site needed)
npm run test:csp                # every inline script matches its page's CSP
npm run test:links              # every internal link and anchor resolves
npm run test:a11y               # axe-core, WCAG 2.2 A and AA, light and dark
npm run test:screenshots -- before   # screenshots to tests/output/screenshots/before/
npm run test:lighthouse         # Lighthouse, mobile and desktop
npm test                        # CSP, links, accessibility, and Lighthouse
```

## Settings

| Variable        | Default                    | Use                                          |
| --------------- | -------------------------- | -------------------------------------------- |
| `SITE_DIR`      | `public`                   | The built site.                              |
| `BASE_URL`      | `https://homelab-alpha.nl` | Absolute links with this start are internal. |
| `PORT`          | `8765`                     | Port of the local test server.               |
| `CHROMIUM_PATH` | an installed Chrome        | Chrome or Chromium executable.               |
| `LH_MIN`        | `100`                      | Lowest passing Lighthouse score.             |
| `LH_PORT`       | `9222`                     | DevTools port for Lighthouse.                |

The test pages, widths, and modes are in `tests/helpers/config.ts`. Reports and
screenshots go to `tests/output/`, which Git ignores.

## Dependencies

| Package           | Why                                                          |
| ----------------- | ------------------------------------------------------------ |
| `typescript`      | Type check of the tests (`npm run typecheck`).               |
| `@types/node`     | Types of Node.js for the tests and the repository scripts.   |
| `playwright-core` | Drives Chromium for the accessibility tests and screenshots. |
| `axe-core`        | The WCAG 2.2 accessibility rules.                            |
| `lighthouse`      | Performance, accessibility, best practices, and SEO scores.  |
