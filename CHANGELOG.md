# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [1.16.5] - 2026-12-31

### Fixed

- fix(deps): update js-yaml and Renovate config [d4402ba](https://github.com/homelab-alpha/docs/commit/d4402ba98d660c419a32a7de44ff4cb8ec49f9a8) by [@homelab-alpha](https://github.com/homelab-alpha)

## [1.16.4] - 2026-12-26

### Changed

- docs: sync script and compose pages [631d11c](https://github.com/homelab-alpha/docs/commit/631d11c0e5304b17f684006aff3342c8d335ebf3) by [@homelab-alpha](https://github.com/homelab-alpha)
- docs: update PostgreSQL and clearcache pages [54bb8c9](https://github.com/homelab-alpha/docs/commit/54bb8c9a3c2272e4ccc87685ddc1082b4be00a1e) by [@homelab-alpha](https://github.com/homelab-alpha)
- docs: update the GPG and new Docker script pages [6967086](https://github.com/homelab-alpha/docs/commit/6967086fe27a83172735fe8d51ad43dff1186a6b) by [@homelab-alpha](https://github.com/homelab-alpha)
- docs: correct outdated documentation [62f0137](https://github.com/homelab-alpha/docs/commit/62f0137dd09a94cf935c4d9ab80201fca175aa01) by [@homelab-alpha](https://github.com/homelab-alpha)
- docs: correct the remaining references [5320b12](https://github.com/homelab-alpha/docs/commit/5320b129e8ad5b3ca959008adac07b11790af91d) by [@homelab-alpha](https://github.com/homelab-alpha)

### Fixed

- fix(workflows): keep PRs open, check dev branches [3dce25f](https://github.com/homelab-alpha/docs/commit/3dce25f59558c53f29d7fd94cff81d02e4154dc5) by [@homelab-alpha](https://github.com/homelab-alpha)
- fix(workflows): repair workflows and docs [25f65c7](https://github.com/homelab-alpha/docs/commit/25f65c72360a280b71485bfbe118bed6bcabf2ee) by [@homelab-alpha](https://github.com/homelab-alpha)
- fix(workflows): support pull requests from forks [787e8ad](https://github.com/homelab-alpha/docs/commit/787e8ad4c754dd3b44b312944cb555b61e4acea2) by [@homelab-alpha](https://github.com/homelab-alpha)

## [1.16.3] - 2026-12-24

### Changed

- docs: sync documentation with the code [8e19669](https://github.com/homelab-alpha/docs/commit/8e19669b64357f8afb996487f400c04570265e02) by [@homelab-alpha](https://github.com/homelab-alpha)
- docs: match the corrected stacks and scripts [4e278e9](https://github.com/homelab-alpha/docs/commit/4e278e9027cd1c31438e465ca6d28a7babdea979) by [@homelab-alpha](https://github.com/homelab-alpha)

## [1.16.2] - 2026-12-22

### Changed

- docs: sync pages with the repositories [eb62c44](https://github.com/homelab-alpha/docs/commit/eb62c44df34f20b4f9d3e1a840e22c71f8ff73a1) by [@homelab-alpha](https://github.com/homelab-alpha)

## [1.16.1] - 2026-12-22

### Fixed

- fix(renovate): prevent broken npm lockfiles [1c74a1f](https://github.com/homelab-alpha/docs/commit/1c74a1fd8b12143e5dcaba7021adfce569e46f08) by [@homelab-alpha](https://github.com/homelab-alpha)

## [1.16.0] - 2026-12-20

### Changed

- docs(openssl): add dev docs for v1.0.0 [5155856](https://github.com/homelab-alpha/docs/commit/51558567d50e861556fddf632f408b74a0c915b2) by [@homelab-alpha](https://github.com/homelab-alpha)

### Fixed

- fix(openssl): set a past lastmod on the dev docs [72a0391](https://github.com/homelab-alpha/docs/commit/72a03915fc92072b22850ce1016607b549154b05) by [@homelab-alpha](https://github.com/homelab-alpha)

## [1.15.1] - 2026-12-19

### Fixed

- fix(i18n): translate the page footer, drop Day.js [70a5caf](https://github.com/homelab-alpha/docs/commit/70a5caf2ba34557b4815952ea755611f7cf425a2) by [@homelab-alpha](https://github.com/homelab-alpha)
- fix(links): treat full URLs of this site as internal [6b64777](https://github.com/homelab-alpha/docs/commit/6b64777842f968642d2f6c9a7c8b8f34d8275778) by [@homelab-alpha](https://github.com/homelab-alpha)

### Security

- fix(security): follow up on the security audit [0115723](https://github.com/homelab-alpha/docs/commit/011572301e2aad0f2d49216f323fc95cf4ff2693) by [@homelab-alpha](https://github.com/homelab-alpha)

## [1.15.0] - 2026-12-18

### Added

- feat(tools): add the uuid generator [a9f51e3](https://github.com/homelab-alpha/docs/commit/a9f51e37debd9d0f002f41a6978442b204d0584e) by [@homelab-alpha](https://github.com/homelab-alpha)
- feat(tools): add the ulid generator [d4fe52c](https://github.com/homelab-alpha/docs/commit/d4fe52cead8aa52568aa01f9c03fcc2092022749) by [@homelab-alpha](https://github.com/homelab-alpha)
- feat(tools): add hash text [6447ad5](https://github.com/homelab-alpha/docs/commit/6447ad5dd7c9e2d5c043aa8c07d0f655f3047cce) by [@homelab-alpha](https://github.com/homelab-alpha)
- feat(tools): add the bcrypt tool [860dedb](https://github.com/homelab-alpha/docs/commit/860dedbf27d7220d5e5623635524de7f2b24026f) by [@homelab-alpha](https://github.com/homelab-alpha)
- feat(tools): add the password strength checker [f9368de](https://github.com/homelab-alpha/docs/commit/f9368deadcb7ccd5419710cf5daf0caadce75f1c) by [@homelab-alpha](https://github.com/homelab-alpha)
- feat(bcrypt): add htpasswd and compose output [a3581cf](https://github.com/homelab-alpha/docs/commit/a3581cfa43c091869683aa34dcfdf69667760341) by [@homelab-alpha](https://github.com/homelab-alpha)

### Security

- fix(security): address the security audit [47a0a9e](https://github.com/homelab-alpha/docs/commit/47a0a9e36c13e22a5ff3c4bf46436806e971637d) by [@homelab-alpha](https://github.com/homelab-alpha)

## [1.14.0] - 2026-12-17

### Added

- feat(tools): add case converter [246de51](https://github.com/homelab-alpha/docs/commit/246de51ed7fef236b6b4a8387a1cfa3df0b1d4b3) by [@homelab-alpha](https://github.com/homelab-alpha)
- feat(tools): add tools sidebar with categories [8c39853](https://github.com/homelab-alpha/docs/commit/8c39853545f5b16e97fd6e2d886ea1c7f330e806) by [@homelab-alpha](https://github.com/homelab-alpha)
- feat(tools): add text diff tool [c1af3ce](https://github.com/homelab-alpha/docs/commit/c1af3ce686f8a7261579d86fb5292d192b70e252) by [@homelab-alpha](https://github.com/homelab-alpha)
- feat(tools): group the tools sidebar like docs [1495a58](https://github.com/homelab-alpha/docs/commit/1495a58d611b9668836ebea7e8afcf57e73a69f6) by [@homelab-alpha](https://github.com/homelab-alpha)
- feat(site): one sidebar standard for all sections [fb63c59](https://github.com/homelab-alpha/docs/commit/fb63c5933018907550076032521224a446b39884) by [@homelab-alpha](https://github.com/homelab-alpha)
- feat(site): keep sidebar rows fixed at the bottom [396dfd0](https://github.com/homelab-alpha/docs/commit/396dfd0a2f2cfdb5c419467d38085dc4debdf957) by [@homelab-alpha](https://github.com/homelab-alpha)
- feat(tools): split text diff and converter [f084221](https://github.com/homelab-alpha/docs/commit/f084221c185f04d20ee2fdabb31e0bf1b72b00c6) by [@homelab-alpha](https://github.com/homelab-alpha)
- feat(ip): show the IPv4-mapped IPv6 address [c98d683](https://github.com/homelab-alpha/docs/commit/c98d683d511e1c919669db2bb72c9d89a774d545) by [@homelab-alpha](https://github.com/homelab-alpha)
- feat(tools): add the token generator [6f4d6b4](https://github.com/homelab-alpha/docs/commit/6f4d6b49ab7903b36c23c0f0fd4383212b5c50d0) by [@homelab-alpha](https://github.com/homelab-alpha)
- feat(tools): change token generator defaults [ed22132](https://github.com/homelab-alpha/docs/commit/ed221323523bbf2511f472090278d2cc9eee0826) by [@homelab-alpha](https://github.com/homelab-alpha)

### Changed

- docs: describe the security tools and their plan [93fb93b](https://github.com/homelab-alpha/docs/commit/93fb93bd1dd1d9e4a16a22f635f8ebda7523b3d8) by [@homelab-alpha](https://github.com/homelab-alpha)
- docs: bring docs and readmes up to date [1200d04](https://github.com/homelab-alpha/docs/commit/1200d04be27ebed4fa0fc88151d45dc6e3707741) by [@homelab-alpha](https://github.com/homelab-alpha)

## [1.13.0] - 2026-12-17

### Added

- feat(release): post the announcement as a form [fdaf744](https://github.com/homelab-alpha/docs/commit/fdaf74406e3c108c737367bb4cf5fcfa4cf08220) by [@homelab-alpha](https://github.com/homelab-alpha)

### Changed

- docs(kairos): update install and status [fb084db](https://github.com/homelab-alpha/docs/commit/fb084dbb5d1c1a0509ec623a04f64d69f7849057) by [@homelab-alpha](https://github.com/homelab-alpha)
- chore(workflow): sync release and changelog [f70284d](https://github.com/homelab-alpha/docs/commit/f70284ded8fbf7845ee69d75a9a304d71be46a44) by [@homelab-alpha](https://github.com/homelab-alpha)
- docs(kairos): remove ENTSO-E plans for v0.5.0 [07e21dc](https://github.com/homelab-alpha/docs/commit/07e21dc030c01efa9acab128e66f2255683c899c) by [@homelab-alpha](https://github.com/homelab-alpha)
- build(deps): upgrade Dart Sass to v2.1.0 [9434c3d](https://github.com/homelab-alpha/docs/commit/9434c3d9e9e0215fcc218f83a3596b69b7ffacb6) by [@homelab-alpha](https://github.com/homelab-alpha)
- build(deps): upgrade Mermaid to v13.0.0 [e2ff36b](https://github.com/homelab-alpha/docs/commit/e2ff36bd4cd29e9e8cbe52354f9482e7ebcf76b3) by [@homelab-alpha](https://github.com/homelab-alpha)
- docs(markdown): update the Gantt example dates [e0b7e0f](https://github.com/homelab-alpha/docs/commit/e0b7e0f0c97c0982dfd391d4fddd184294bef8c1) by [@homelab-alpha](https://github.com/homelab-alpha)

## [1.12.0] - 2026-12-10

### Added

- feat(badges): add a Lighthouse badge [7dc3dfc](https://github.com/homelab-alpha/docs/commit/7dc3dfcf32ef7aae0032a156e47c5edb8bedf0de) by [@homelab-alpha](https://github.com/homelab-alpha)

### Changed

- ci(lighthouse): add a manual Lighthouse workflow [750eca6](https://github.com/homelab-alpha/docs/commit/750eca6e4919893c8926ef12692b9d457b72f4fb) by [@homelab-alpha](https://github.com/homelab-alpha)
- test(lighthouse): add a warm-up run [890bd5f](https://github.com/homelab-alpha/docs/commit/890bd5f6045b1df456dc75d5579a3d90ba2e3a9e) by [@homelab-alpha](https://github.com/homelab-alpha)
- ci(lighthouse): keep the scores for 28 days [51e86de](https://github.com/homelab-alpha/docs/commit/51e86de61dd0593ba4304e40a317825ef198511d) by [@homelab-alpha](https://github.com/homelab-alpha)

## [1.11.0] - 2026-12-10

### Added

- feat(about): self-host the skill icons and images [fa4f9cb](https://github.com/homelab-alpha/docs/commit/fa4f9cb76deaec478358c02cd3524e328348e865) by [@homelab-alpha](https://github.com/homelab-alpha)

### Changed

- docs(claude): name imageHosts for new image hosts [caf7883](https://github.com/homelab-alpha/docs/commit/caf78835bfed811da354fb42933f9e0bb2d618de) by [@homelab-alpha](https://github.com/homelab-alpha)
- chore(site): remove unused styles, shortcodes, and settings [3112590](https://github.com/homelab-alpha/docs/commit/31125900b5d5435ee7d43138ed24fa3ddbc44261) by [@homelab-alpha](https://github.com/homelab-alpha)
- docs(network): update and publish the Wi-Fi channel guide [3647626](https://github.com/homelab-alpha/docs/commit/36476261152d7e4ff62f839973ea703be28b8acf) by [@homelab-alpha](https://github.com/homelab-alpha)
- chore(site): remove unused icons, shortcodes, and plugins [9560d52](https://github.com/homelab-alpha/docs/commit/9560d52686baff3e45960bbbe6abf55f08f3016a) by [@homelab-alpha](https://github.com/homelab-alpha)

## [1.10.2] - 2026-12-10

### Changed

- ci(vendor): add a dry run to Update Vendored Assets [34b71a8](https://github.com/homelab-alpha/docs/commit/34b71a83568a3e508eb631582315c09976183b1a) by [@homelab-alpha](https://github.com/homelab-alpha)
- docs: update README and repository docs [9f8485b](https://github.com/homelab-alpha/docs/commit/9f8485bc5980c41f9976250d5b03ba5a5f27e14a) by [@homelab-alpha](https://github.com/homelab-alpha)

## [1.10.1] - 2026-12-09

### Changed

- perf(js): minify site scripts with esbuild [2013aa8](https://github.com/homelab-alpha/docs/commit/2013aa89b5af8f3f5f242f5c38a5f2c55a5752b7) by [@homelab-alpha](https://github.com/homelab-alpha)

## [1.10.0] - 2026-12-09

### Changed

- build(node): move dev tooling to Node.js 26 LTS [a7bca26](https://github.com/homelab-alpha/docs/commit/a7bca26e8b4c3b99686a107b24b6f6ff413e89e9) by [@homelab-alpha](https://github.com/homelab-alpha)

## [1.9.0] - 2026-12-09

### Changed

- refactor(ts): migrate site scripts to TypeScript [65485dc](https://github.com/homelab-alpha/docs/commit/65485dcb36ec2187e57a6eb00c30ec1cfb27fbd4) by [@homelab-alpha](https://github.com/homelab-alpha)

## [1.8.0] - 2026-12-09

### Added

- feat(ereader): add entry points, drop redirect [a2dfae9](https://github.com/homelab-alpha/docs/commit/a2dfae94977e27d12961de58ef1ea04d4cd8a26d) by [@homelab-alpha](https://github.com/homelab-alpha)

## [1.7.0] - 2026-12-09

### Added

- feat(sidebar): open tools and links in new tab [1c3a0af](https://github.com/homelab-alpha/docs/commit/1c3a0af5858fe25f6efeb9186409d2e293c83c4b) by [@homelab-alpha](https://github.com/homelab-alpha)

## [1.6.0] - 2026-12-08

### Added

- feat(tools): add cron, chmod, and IP calculators [4bcf236](https://github.com/homelab-alpha/docs/commit/4bcf2364666cd9a328371bfad9a3340b597dbe20) by [@homelab-alpha](https://github.com/homelab-alpha)

### Changed

- docs: update the documentation for the tools [516f656](https://github.com/homelab-alpha/docs/commit/516f6569e4fe82434329ea78457e05acfed99ca1) by [@homelab-alpha](https://github.com/homelab-alpha)

### Fixed

- fix(changelog): use bugfixes term for textlint [47e5dd3](https://github.com/homelab-alpha/docs/commit/47e5dd3a859034666a34fe92bd5418cb822c395c) by [@homelab-alpha](https://github.com/homelab-alpha)

## [1.5.1] - 2026-12-04

### Added

- feat(release): add hotfix, coldfix and breaking [ed42047](https://github.com/homelab-alpha/docs/commit/ed420479794d13a062c5d817568c552677beda57) by [@homelab-alpha](https://github.com/homelab-alpha)

### Changed

- docs: fix spelling and grammar [2c1d083](https://github.com/homelab-alpha/docs/commit/2c1d083742b5e245a46eab1a2082c904e9dd2b9c) by [@homelab-alpha](https://github.com/homelab-alpha)
- docs: sync script excerpts with code comments [e6a0a0a](https://github.com/homelab-alpha/docs/commit/e6a0a0a54efb43a898408ead28883cac3d1f1f4f) by [@homelab-alpha](https://github.com/homelab-alpha)
- docs: improve code comments [2eb1817](https://github.com/homelab-alpha/docs/commit/2eb1817629052075412ed09784fbec1d65c1c8cb) by [@homelab-alpha](https://github.com/homelab-alpha)
- chore: sync code comments [d057855](https://github.com/homelab-alpha/docs/commit/d0578556378bccda7a6d51959a0a461a744f33f7) by [@homelab-alpha](https://github.com/homelab-alpha)
- docs: sync script excerpts with bugfixes [2b585dc](https://github.com/homelab-alpha/docs/commit/2b585dc7917922232acf9e50d2ec540d13e13e08) by [@homelab-alpha](https://github.com/homelab-alpha)

## [1.5.0] - 2026-12-03

### Added

- feat(landing): use gast as NL terminal user [1ec29b4](https://github.com/homelab-alpha/docs/commit/1ec29b4e5f811cd87c6c83e3346c926336ebe86b) by [@homelab-alpha](https://github.com/homelab-alpha)

### Changed

- docs(adguard-home): add logrotate guide [e60089b](https://github.com/homelab-alpha/docs/commit/e60089b4907566da643fb9bb499006703475d7c5) by [@homelab-alpha](https://github.com/homelab-alpha)

### Fixed

- fix(adguard-home): set logrotate lastmod to past [62e10e4](https://github.com/homelab-alpha/docs/commit/62e10e4920f96f499bae82df478df9ff01196b1c) by [@homelab-alpha](https://github.com/homelab-alpha)

## [1.4.1] - 2026-12-02

### Changed

- docs(scripts): sync the sync_containers page [d58f653](https://github.com/homelab-alpha/docs/commit/d58f653567ce99104c7a2dfe4a4fd74fc51a352d) by [@homelab-alpha](https://github.com/homelab-alpha)

## [1.4.0] - 2026-12-02

### Added

- feat(seo): add IndexNow and a home page title [5a96465](https://github.com/homelab-alpha/docs/commit/5a96465bf3ea72f3d1602f539413e4bb6b7054ec) by [@homelab-alpha](https://github.com/homelab-alpha)
- feat(ci): add yearly copyright year update [e600023](https://github.com/homelab-alpha/docs/commit/e60002310d21bd47744b5b5c155e0776a630c794) by [@homelab-alpha](https://github.com/homelab-alpha)

### Changed

- docs: add introductions to the section pages [8c7b37f](https://github.com/homelab-alpha/docs/commit/8c7b37f9b83d2d665f4c6662594833b366630e9e) by [@homelab-alpha](https://github.com/homelab-alpha)
- docs(seo): translate the Dutch keywords and taxonomies [2966e53](https://github.com/homelab-alpha/docs/commit/2966e5392c9e730efd56875535a5082ab9dfe22d) by [@homelab-alpha](https://github.com/homelab-alpha)
- docs(seo): split the script information series [d318b15](https://github.com/homelab-alpha/docs/commit/d318b15accc63dc916724cfff14a51481d61d432) by [@homelab-alpha](https://github.com/homelab-alpha)
- docs(seo): expand short descriptions [0b3d62f](https://github.com/homelab-alpha/docs/commit/0b3d62fc4d1d630b054c8bffee7214910b5040c6) by [@homelab-alpha](https://github.com/homelab-alpha)
- docs: bring the repository docs up to date [9ec7723](https://github.com/homelab-alpha/docs/commit/9ec77232b85263a9c4f628981d80b60c2bf1325d) by [@homelab-alpha](https://github.com/homelab-alpha)
- ci(hugo): rebuild the site on January 1 [735192d](https://github.com/homelab-alpha/docs/commit/735192d8fff1ab62ad30cabc3f042ab967866c82) by [@homelab-alpha](https://github.com/homelab-alpha)
- docs(basics): make the Apollo 11 example timeless [55a7b66](https://github.com/homelab-alpha/docs/commit/55a7b66f0f94cbd1b26d9c235ab4fa677a365544) by [@homelab-alpha](https://github.com/homelab-alpha)
- docs(scripts): document NO_COLOR support [d1044ad](https://github.com/homelab-alpha/docs/commit/d1044adde1a47464ff9f6f20533f6db2abeb68de) by [@homelab-alpha](https://github.com/homelab-alpha)

### Fixed

- fix(seo): match H1 to title and fix lastmod [9371e5c](https://github.com/homelab-alpha/docs/commit/9371e5c2fc5cd18d5654afdb430cda8a6740ac74) by [@homelab-alpha](https://github.com/homelab-alpha)
- fix(seo): resolve the low-priority SEO findings [166ec84](https://github.com/homelab-alpha/docs/commit/166ec84f8d2a2d76938bc1e31e32f56605ea4de5) by [@homelab-alpha](https://github.com/homelab-alpha)
- fix(seo): restore og:see_also and og:site_name [24a7251](https://github.com/homelab-alpha/docs/commit/24a725100df2afadb7c6b1b719f82384f05382ad) by [@homelab-alpha](https://github.com/homelab-alpha)
- fix(ci): publish the .well-known folder [6def3a0](https://github.com/homelab-alpha/docs/commit/6def3a05eb6bec676ff46a427b7f67e3a0949384) by [@homelab-alpha](https://github.com/homelab-alpha)
- fix(seo): shorten long titles and descriptions [c76abd6](https://github.com/homelab-alpha/docs/commit/c76abd6900f99a97d2645d7f85c259233683a0f9) by [@homelab-alpha](https://github.com/homelab-alpha)
- fix(robots): allow AI search and preview bots [9fcb69a](https://github.com/homelab-alpha/docs/commit/9fcb69a6d17d33d075532f4cb5df5fbeeae2f1a8) by [@homelab-alpha](https://github.com/homelab-alpha)

## [1.3.0] - 2026-12-01

### Added

- feat(seo): add canonical and link preview bots [13ad46c](https://github.com/homelab-alpha/docs/commit/13ad46c9db36365ce356598e8435f529768d8b39) by [@homelab-alpha](https://github.com/homelab-alpha)
- feat(seo): add JSON-LD structured data [1b88d65](https://github.com/homelab-alpha/docs/commit/1b88d65c931ab6ab4df7e1388e097aa272fe9ea2) by [@homelab-alpha](https://github.com/homelab-alpha)
- feat(seo): add social cards in brand style [c4fa2ef](https://github.com/homelab-alpha/docs/commit/c4fa2efc8f0ae95bb6c4bfeed19efbe7e2b29e5e) by [@homelab-alpha](https://github.com/homelab-alpha)
- feat(seo): translate the Dutch URL paths [d6d71fd](https://github.com/homelab-alpha/docs/commit/d6d71fd2f0dfcc43a354e6885a98c0930a1be83a) by [@homelab-alpha](https://github.com/homelab-alpha)

### Changed

- refactor(content): group content by language [9e16794](https://github.com/homelab-alpha/docs/commit/9e16794f5ff69fa34fbad879a5c434a7ee03757e) by [@homelab-alpha](https://github.com/homelab-alpha)
- docs(scripts): sync the throttling check page [a4a442d](https://github.com/homelab-alpha/docs/commit/a4a442d4eaacecc24bee54863a7e1daa7fc12ba0) by [@homelab-alpha](https://github.com/homelab-alpha)
- docs(seo): describe the info pages [59b3665](https://github.com/homelab-alpha/docs/commit/59b366571bb0c02daa7a79399d0f6af07f1f7a24) by [@homelab-alpha](https://github.com/homelab-alpha)
- docs(scripts): sync the pages with script fixes [de2b07c](https://github.com/homelab-alpha/docs/commit/de2b07c61d86071f79ee5eb0837e143db562f862) by [@homelab-alpha](https://github.com/homelab-alpha)
- docs: use relative links to Markdown files [d9353c8](https://github.com/homelab-alpha/docs/commit/d9353c8b24f6f2135494bc24a4d2b2ddc4b95166) by [@homelab-alpha](https://github.com/homelab-alpha)

### Fixed

- fix: repair two English network guide URLs [731ecdd](https://github.com/homelab-alpha/docs/commit/731ecdd2162d1a70e7c31b704608b9bcfe389b57) by [@homelab-alpha](https://github.com/homelab-alpha)
- fix(seo): drop unbuilt pages, allow Applebot [7948822](https://github.com/homelab-alpha/docs/commit/7948822e8cfa71f781a13cdbf8174583fb335d70) by [@homelab-alpha](https://github.com/homelab-alpha)
- fix(seo): follow Hugo layouts and tidy metadata [f5a70c9](https://github.com/homelab-alpha/docs/commit/f5a70c917c67a0b9be7d55ebc0cca92056f9c740) by [@homelab-alpha](https://github.com/homelab-alpha)

## [1.2.0] - 2026-12-01

### Changed

- docs: record the Kairos card checks [87ff4d6](https://github.com/homelab-alpha/docs/commit/87ff4d64552b083cda9de9349586f890afce40b7) by [@homelab-alpha](https://github.com/homelab-alpha)

### Fixed

- fix(deps): sync the lockfile with glob 15 [907ad10](https://github.com/homelab-alpha/docs/commit/907ad1090943c9d38bb49bde0ee5c77e91a317c7) by [@homelab-alpha](https://github.com/homelab-alpha)
- fix(site): fix accessibility audit findings [32b8d4a](https://github.com/homelab-alpha/docs/commit/32b8d4af95960b12e4508b5d12c884b4fa4621ab) by [@homelab-alpha](https://github.com/homelab-alpha)

## [1.1.0] - 2026-11-28

### Added

- feat(github): add accessibility checks [250f4f3](https://github.com/homelab-alpha/docs/commit/250f4f38fec1a54c8443f7d9890db6b372e71189) by [@homelab-alpha](https://github.com/homelab-alpha)

### Changed

- ci(changelog): escape `@mentions` in titles [ae8bb70](https://github.com/homelab-alpha/docs/commit/ae8bb70faa3b794be8e05895f0d49ceb93987366) by [@homelab-alpha](https://github.com/homelab-alpha)
- docs(readme): add values to badge alt text [b9cc9b3](https://github.com/homelab-alpha/docs/commit/b9cc9b3d93e2cdcc17728dd51517a81a56b316b6) by [@homelab-alpha](https://github.com/homelab-alpha)
- docs: add accessibility statement [08000da](https://github.com/homelab-alpha/docs/commit/08000dac3d483ba82f3149a5980c73e17b9b703e) by [@homelab-alpha](https://github.com/homelab-alpha)
- docs: link the accessibility statement [aac39b7](https://github.com/homelab-alpha/docs/commit/aac39b7feb92fd21165f5d1acdcd0d39b4d10123) by [@homelab-alpha](https://github.com/homelab-alpha)
- docs: document NO_COLOR support [4ec922e](https://github.com/homelab-alpha/docs/commit/4ec922e781ad82ceb71b86f7b0bdae98920d613e) by [@homelab-alpha](https://github.com/homelab-alpha)
- docs: update the accessibility statement [b17ec1a](https://github.com/homelab-alpha/docs/commit/b17ec1aa49be51165eafebc6c9850fe8a38edd8a) by [@homelab-alpha](https://github.com/homelab-alpha)
- ci: add workflow to update vendored assets [744eea2](https://github.com/homelab-alpha/docs/commit/744eea28357580c947af603da867c18f63a46d4d) by [@homelab-alpha](https://github.com/homelab-alpha)
- chore(renovate): ignore bot and owner commits [eba88b5](https://github.com/homelab-alpha/docs/commit/eba88b5a6e573901b98d9746596a703f0169e44a) by [@homelab-alpha](https://github.com/homelab-alpha)

### Fixed

- fix(content-nl): restore code block line breaks [1a5e4b5](https://github.com/homelab-alpha/docs/commit/1a5e4b54798b728e26974930d0770d2e8d368929) by [@homelab-alpha](https://github.com/homelab-alpha)
- fix(mermaid): make diagrams readable and complete [6b3456c](https://github.com/homelab-alpha/docs/commit/6b3456ceaa71fa7b93fe45df0eb0f3e8a7b81622) by [@homelab-alpha](https://github.com/homelab-alpha)
- fix(github): add vendor toggle, fix indent [b359ac2](https://github.com/homelab-alpha/docs/commit/b359ac2005440d10654fba49d5be44638359be51) by [@homelab-alpha](https://github.com/homelab-alpha)

## [1.0.0] - 2026-11-26

### Added

- Add a brand guide and branding files in `.github/branding/` (logo, icons,
  favicon, and social preview), and show the logo at the top of `README.md`
- Add the `badges.yml` workflow and `.github/scripts/generate_badges.py` to render the
  README badges, including Super Linter and CodeQL, as SVG files on the `badges`
  branch
- feat(workflows): add dark visitors agents update workflow [253800d](https://github.com/homelab-alpha/docs/commit/253800d6a89cd4e13fe74bcb125fe7d46b9edcb2) by [@homelab-alpha](https://github.com/homelab-alpha)
- feat(fonts): self-host Inter and JetBrains Mono [e0d6d51](https://github.com/homelab-alpha/docs/commit/e0d6d51d692d593efa4f7060661821ee5342028f) by [@homelab-alpha](https://github.com/homelab-alpha)
- feat(badges): add the Hugo deploy badge [e7cb258](https://github.com/homelab-alpha/docs/commit/e7cb2589f4d93f7661435c92beb4e286d2a76bd5) by [@homelab-alpha](https://github.com/homelab-alpha)
- feat(site): add lightweight e-reader version [bc91ed4](https://github.com/homelab-alpha/docs/commit/bc91ed44c3a615af56f8157a0a949963efc88eb0) by [@homelab-alpha](https://github.com/homelab-alpha)
- feat(ui): refresh the typography, theme, and materials [ae55799](https://github.com/homelab-alpha/docs/commit/ae55799897ab32fbda692d056e406be45ec551ea) by [@homelab-alpha](https://github.com/homelab-alpha)
- feat(ui): improve the layout on large screens [192b0a0](https://github.com/homelab-alpha/docs/commit/192b0a001b1ce9d40c3a8649cc51c16466d3175c) by [@homelab-alpha](https://github.com/homelab-alpha)
- feat(ui): place the TOC next to the centered text [c03a3db](https://github.com/homelab-alpha/docs/commit/c03a3db3731ea1d37a52886ccd92cf9ef20b9758) by [@homelab-alpha](https://github.com/homelab-alpha)
- feat(layout): add an icon to the e-reader link [3b863a2](https://github.com/homelab-alpha/docs/commit/3b863a28d792fad26dc3effcec2ca5bcc3936359) by [@homelab-alpha](https://github.com/homelab-alpha)
- feat(links): add a links page and header icons [44fabee](https://github.com/homelab-alpha/docs/commit/44fabee0a9ab58d2883738ec38f58bf042ebca72) by [@homelab-alpha](https://github.com/homelab-alpha)
- feat(markup): render GitHub alerts natively [c29fda8](https://github.com/homelab-alpha/docs/commit/c29fda86097f929dfed3b4056a50337aac3fac42) by [@homelab-alpha](https://github.com/homelab-alpha)
- feat(landing): add a new landing page design [779d9e5](https://github.com/homelab-alpha/docs/commit/779d9e509d6f89fcfdbc2e222f090566b7729499) by [@homelab-alpha](https://github.com/homelab-alpha)
- feat(landing): use dozzle in the terminal example [fe492d8](https://github.com/homelab-alpha/docs/commit/fe492d815b31dd1ec5d33b2bdbe6f123c22a2677) by [@homelab-alpha](https://github.com/homelab-alpha)
- feat(site): new site design for v1.0.0 [a133bb7](https://github.com/homelab-alpha/docs/commit/a133bb76201618cb8c5e5b25b47ab4c9fd792d62) by [@homelab-alpha](https://github.com/homelab-alpha)
- feat(landing): enable the landing page [4e0fc9e](https://github.com/homelab-alpha/docs/commit/4e0fc9e5b301b4d0aaac817a56eeebdfb4558200) by [@homelab-alpha](https://github.com/homelab-alpha)
- feat(i18n): add the Dutch site [f666c0c](https://github.com/homelab-alpha/docs/commit/f666c0c8533676ee078d2325b6d42b026c7aa164) by [@homelab-alpha](https://github.com/homelab-alpha)
- feat(code): add code block options [6853294](https://github.com/homelab-alpha/docs/commit/6853294ca8dd0489c80d85e795615ad3b770e999) by [@homelab-alpha](https://github.com/homelab-alpha)
- feat(site): show the version and clean up for 1.0.0 [6fe22b9](https://github.com/homelab-alpha/docs/commit/6fe22b9b6b74e18832282b156ffc360e98490ed8) by [@homelab-alpha](https://github.com/homelab-alpha)

### Changed

- Move the repository tooling (`lint.sh`, `generate_badges.py`, `setup_gpg.sh`,
  and `verify_signatures.sh`) from `scripts/` to `.github/scripts/`, the
  branding from `assets/branding/` to `.github/branding/`, and the code style
  guide from `docs/` to `.github/docs/`, and update the links to the code style
  guide on the site
- Add a 20 px protective border to the logo SVGs and show the logo in
  `README.md` at a fixed height of 100 px
- Update the badges only after Lint Repository and CodeQL ran and passed for the
  same commit: remove the `push` trigger from `badges.yml` and add the
  `check-workflows` job
- Update the `ssl_dotfiles_installer.info` page to version 2.7.0 of the script,
  which no longer lists the `docs` and `assets` folders and the badge script,
  because they now live in `.github`
- Replace the `img.shields.io` badges in `README.md` with the self-hosted
  badges
- Explain in `.github/super_linter.env` when to enable PowerShell validation
- Explain in `codeql.yml` when to add a language
- Ignore `notes.md`, `super_linter.log`, and Python cache files in `.gitignore`
- Update Dart Sass to 1.107.1 in the Hugo workflow
- Track the Dart Sass version with Renovate
- Run the Dark Visitors agents workflow every 8 hours instead of every 3 hours
- Update the FAQ with the current contribution, license, support, and security
  answers
- Replace ChatGPT with Claude in the AI notice of all pages and in the FAQ
- Update the About Us page with the current repositories, notes, and documents
- Update the contribution statements to match the repositories
- Update the How to Contribute, Code Style and Standards Guides, and Terms pages
  to match the current repository files
- Update the Docker image tags in the Dozzle, Portainer, Portainer Edge Agent,
  and Watchtower pages
- Replace the deprecated `deny-licenses` option in `dependency_review.yml` with
  an `allow-licenses` list of permissive licenses and CC BY-NC-SA 4.0, so GPL
  and LGPL stay blocked
- Check development dependencies too in `dependency_review.yml`, by setting
  `fail-on-scopes` to `runtime, development`
- docs: sync documentation with source repositories [41253c7](https://github.com/homelab-alpha/docs/commit/41253c79777ce16814e9b9c25001ee6224a2d33c) by [@homelab-alpha](https://github.com/homelab-alpha)
- docs(back-to-basics): update guides to current information [d9087b6](https://github.com/homelab-alpha/docs/commit/d9087b6b57e8bdc4a2348c2c2b24e5fa96304ec2) by [@homelab-alpha](https://github.com/homelab-alpha)
- docs(linux): update guides to current information [fef3a2b](https://github.com/homelab-alpha/docs/commit/fef3a2b4028f93ab8674abfcb2b21b0b914b6dd7) by [@homelab-alpha](https://github.com/homelab-alpha)
- docs: sync documentation with the fixed source repositories [68e69ff](https://github.com/homelab-alpha/docs/commit/68e69ffa52356fbe7546bb33970fd38c1a4169a2) by [@homelab-alpha](https://github.com/homelab-alpha)
- chore: harden workflows, dependencies, and secret scanning [d4a643a](https://github.com/homelab-alpha/docs/commit/d4a643ad54e891293cfe1082281c01650b74e677) by [@homelab-alpha](https://github.com/homelab-alpha)
- chore(layouts): switch the Sass transpiler to Dart Sass [3e11e0e](https://github.com/homelab-alpha/docs/commit/3e11e0eedb55beb5c8a4268a52d6b97a177ac9ed) by [@homelab-alpha](https://github.com/homelab-alpha)
- chore(deps): update Prism fix, Day.js, and Bootstrap module [38c24ce](https://github.com/homelab-alpha/docs/commit/38c24cecf77ea1b94bee964f4fe7712f87893723) by [@homelab-alpha](https://github.com/homelab-alpha)
- chore(ci): run the Hugo build check on pull requests that change site files [82aca9c](https://github.com/homelab-alpha/docs/commit/82aca9cf8641b7deb6a68575f6daed62e19c6fb1) by [@homelab-alpha](https://github.com/homelab-alpha)
- chore(deps): update FlexSearch to 0.8.212 [3fd2834](https://github.com/homelab-alpha/docs/commit/3fd2834eca5491f1deeea491be2e8c4095fce136) by [@homelab-alpha](https://github.com/homelab-alpha)
- chore(scss): use @use for the KaTeX styles heet [f6fba5d](https://github.com/homelab-alpha/docs/commit/f6fba5d840ea0697dafed6726cfb450fddaaa6f2) by [@homelab-alpha](https://github.com/homelab-alpha)
- chore(layouts): silence unfixable Dart Sass deprecation warnings [89b77f0](https://github.com/homelab-alpha/docs/commit/89b77f068f99ebf13d6cd1b71071fc33568d176d) by [@homelab-alpha](https://github.com/homelab-alpha)
- chore(ci): pin Dart Sass, add timeouts, and stop persisting checkout credentials [1310d54](https://github.com/homelab-alpha/docs/commit/1310d549d941630ff1a4eb54c793f3915d779fa9) by [@homelab-alpha](https://github.com/homelab-alpha)
- chore: remove the unused DocSearch integration [3b22d46](https://github.com/homelab-alpha/docs/commit/3b22d464ba7e02d44654a3e0f34b73fdf334fb8d) by [@homelab-alpha](https://github.com/homelab-alpha)
- chore: adopt the shared template as the repository standard [bb50cf3](https://github.com/homelab-alpha/docs/commit/bb50cf33b00a151371cced2319f725f66dc857eb) by [@homelab-alpha](https://github.com/homelab-alpha)
- chore(deps): comment on the pull request only when the dependency review fails [cbc9e0e](https://github.com/homelab-alpha/docs/commit/cbc9e0e8a0d9ee19cd95bd4ec9c5defe4ed55622) by [@homelab-alpha](https://github.com/homelab-alpha)
- docs: add CLAUDE.md with the project rules for Claude Code [864fc83](https://github.com/homelab-alpha/docs/commit/864fc83b80d50334a51e7b0c0ee321663a8c7c27) by [@homelab-alpha](https://github.com/homelab-alpha)
- docs(docker): sync image tags with compose files [b65b1dd](https://github.com/homelab-alpha/docs/commit/b65b1dda18325a5a12752465a44fdec5503345a4) by [@homelab-alpha](https://github.com/homelab-alpha)
- docs(contributing): sync pages with repository files [d198a45](https://github.com/homelab-alpha/docs/commit/d198a455c035c93e465c8d5662ed169cc85cfc4b) by [@homelab-alpha](https://github.com/homelab-alpha)
- docs(overview): fix license section and link [8a5ae1d](https://github.com/homelab-alpha/docs/commit/8a5ae1d797dafe7925640a3c7a6d39fd8bbf8f96) by [@homelab-alpha](https://github.com/homelab-alpha)
- docs(quickstart): clone to the expected locations [c10e822](https://github.com/homelab-alpha/docs/commit/c10e822aad27ac8b7db14aa1631f4c158cb37cfc) by [@homelab-alpha](https://github.com/homelab-alpha)
- docs: remove the notice and update the about page [bc81203](https://github.com/homelab-alpha/docs/commit/bc81203bfdac92e4f3dca07392a030b85d9981a2) by [@homelab-alpha](https://github.com/homelab-alpha)
- docs(faq): update the FAQ and name Claude as the AI [af741bb](https://github.com/homelab-alpha/docs/commit/af741bbf3e78b39f14c323e3dbcc01159679c60c) by [@homelab-alpha](https://github.com/homelab-alpha)
- chore(workflows): run the agents update every 8h [24c1425](https://github.com/homelab-alpha/docs/commit/24c14254a7f039ff34810821a615ad97b440babd) by [@homelab-alpha](https://github.com/homelab-alpha)
- chore(deps): update dart sass to 1.107.1 [0db87ad](https://github.com/homelab-alpha/docs/commit/0db87ad72fcfa390da0dec93dd286038be4889ba) by [@homelab-alpha](https://github.com/homelab-alpha)
- chore(repo): adopt the current repository standard [3712af6](https://github.com/homelab-alpha/docs/commit/3712af6efa728e8928768c3c19ccdb4a2fea5012) by [@homelab-alpha](https://github.com/homelab-alpha)
- docs(openssl): update the installer page [c6505fd](https://github.com/homelab-alpha/docs/commit/c6505fd2d0833f83cc5e73fcbfd38652a2a7c372) by [@homelab-alpha](https://github.com/homelab-alpha)
- chore(repo): sync the latest shared updates [42cfdde](https://github.com/homelab-alpha/docs/commit/42cfdde71cc396bceb3319e271d8c3d39fee5c2f) by [@homelab-alpha](https://github.com/homelab-alpha)
- docs(openssl): update the installer page to 2.7.0 [eec7562](https://github.com/homelab-alpha/docs/commit/eec7562959d631bd72751d9edbf45d7d81852098) by [@homelab-alpha](https://github.com/homelab-alpha)
- chore(workflows): replace deny-licenses with allow-licenses [ec2ced3](https://github.com/homelab-alpha/docs/commit/ec2ced328ca41b2a365fd08e951e4820db74a964) by [@homelab-alpha](https://github.com/homelab-alpha)
- chore(repo): sync with the shared standard [13e8215](https://github.com/homelab-alpha/docs/commit/13e82153c39432669feaf45f38ccccc61f51ac9d) by [@homelab-alpha](https://github.com/homelab-alpha)
- ci(workflows): use pull_request_body.py [05061a8](https://github.com/homelab-alpha/docs/commit/05061a85263aa5651ba2d96461c3e44f68cc5516) by [@homelab-alpha](https://github.com/homelab-alpha)
- ci(workflows): request a reviewer on bot PRs [811d200](https://github.com/homelab-alpha/docs/commit/811d200cff1eb5e5eed2057d730a7dc35f27b16f) by [@homelab-alpha](https://github.com/homelab-alpha)
- docs(policy): describe the Hugo and Dart Sass checks [55f13a4](https://github.com/homelab-alpha/docs/commit/55f13a405e8afd81cd87c8cfdce4286a92b44cc4) by [@homelab-alpha](https://github.com/homelab-alpha)
- chore(github): sync runners, Renovate, and linters [02c92ec](https://github.com/homelab-alpha/docs/commit/02c92ecde0e67fd775204f23bbf4e551cc1e6bab) by [@homelab-alpha](https://github.com/homelab-alpha)
- docs: sync pages with the repositories [9e5ae7d](https://github.com/homelab-alpha/docs/commit/9e5ae7d6143543281b27c67a82ce60b9cf03d337) by [@homelab-alpha](https://github.com/homelab-alpha)
- docs(kairos): add draft Kairos pages [1c71f4f](https://github.com/homelab-alpha/docs/commit/1c71f4f9bbc2b21a4929a9df85797297e45feeaa) by [@homelab-alpha](https://github.com/homelab-alpha)
- ci(workflows): run workflows for bots [cdaaa25](https://github.com/homelab-alpha/docs/commit/cdaaa25381733f22c826fc058fc4feab52388070) by [@homelab-alpha](https://github.com/homelab-alpha)
- ci(workflows): allow BlueOak-1.0.0 license [98b8b99](https://github.com/homelab-alpha/docs/commit/98b8b9960687f1aeeef8770c667ce6067d5f0bbf) by [@homelab-alpha](https://github.com/homelab-alpha)
- ci(hugo): read Dart Sass digest from release [24a5f03](https://github.com/homelab-alpha/docs/commit/24a5f0326148375bfc89fd03348536a0e25aec1f) by [@homelab-alpha](https://github.com/homelab-alpha)
- refactor(site): trim e-reader header, footer [5199062](https://github.com/homelab-alpha/docs/commit/519906285c914aabc7374ca403792d8fd49417eb) by [@homelab-alpha](https://github.com/homelab-alpha)
- docs(readme): sync counts and workflow table [4741484](https://github.com/homelab-alpha/docs/commit/4741484e458d0353ceb05036d8931a4ef62cea7a) by [@homelab-alpha](https://github.com/homelab-alpha)
- chore(labels): add dependency update labels [0b02d11](https://github.com/homelab-alpha/docs/commit/0b02d11267a8caaf03b43c781b03cb5b424b4dc5) by [@homelab-alpha](https://github.com/homelab-alpha)
- docs(openssl): sync script pages with 2.5.4 [2c9875b](https://github.com/homelab-alpha/docs/commit/2c9875be1d30f2db9ed937a8c253a332d34d8f33) by [@homelab-alpha](https://github.com/homelab-alpha)
- docs(openssl): sync and add script pages [197140e](https://github.com/homelab-alpha/docs/commit/197140eb697efda65a6e62a95a68e1b3ec397693) by [@homelab-alpha](https://github.com/homelab-alpha)
- docs(openssl): add revoke script page [3bfa2b6](https://github.com/homelab-alpha/docs/commit/3bfa2b621709a2f75a9ff83a6a2333db2cc5e9f9) by [@homelab-alpha](https://github.com/homelab-alpha)
- docs(openssl): rename ssl script pages to tls [70010e4](https://github.com/homelab-alpha/docs/commit/70010e4421ed68c2308945268da656d5e74cd6c3) by [@homelab-alpha](https://github.com/homelab-alpha)
- docs(openssl): update the overview and quickstart [16b0a26](https://github.com/homelab-alpha/docs/commit/16b0a266eb958f70b3fa8ca548887645f01c3a3e) by [@homelab-alpha](https://github.com/homelab-alpha)
- docs(openssl): use example.test in the examples [d8008bc](https://github.com/homelab-alpha/docs/commit/d8008bc12473e5597dc7a52c837eed1075e6703a) by [@homelab-alpha](https://github.com/homelab-alpha)
- docs(openssl): remove the OpenSSL 4.x note [ec44be7](https://github.com/homelab-alpha/docs/commit/ec44be7125a195023bce429cb8a58fe79c691dd6) by [@homelab-alpha](https://github.com/homelab-alpha)
- docs(openssl): document multiple server IPs [604eeaf](https://github.com/homelab-alpha/docs/commit/604eeaff972f420f4520a2ed990d49c5d878c15b) by [@homelab-alpha](https://github.com/homelab-alpha)
- docs(openssl): update server and renew pages [a8ae776](https://github.com/homelab-alpha/docs/commit/a8ae776ae6b3d43b7af4ce5df412dc56ef55bf0d) by [@homelab-alpha](https://github.com/homelab-alpha)
- chore(renovate): remove default assignees [4a43805](https://github.com/homelab-alpha/docs/commit/4a438052e037219970713db00f52f8ad184d79de) by [@homelab-alpha](https://github.com/homelab-alpha)
- chore(renovate): group and automerge updates [eec8b5d](https://github.com/homelab-alpha/docs/commit/eec8b5dd9832e250807f2725eaf024eb396dae8f) by [@homelab-alpha](https://github.com/homelab-alpha)
- docs(openssl): update the script pages to v0.2.0 [c8b9295](https://github.com/homelab-alpha/docs/commit/c8b9295671652b0672a8f15bf91aa7b09425c339) by [@homelab-alpha](https://github.com/homelab-alpha)
- chore: sync shared repository files [48e29be](https://github.com/homelab-alpha/docs/commit/48e29be4088b0d20d0b3e332a6e8834743aea7f5) by [@homelab-alpha](https://github.com/homelab-alpha)
- docs: move and update AI contribution policy [d5684a1](https://github.com/homelab-alpha/docs/commit/d5684a14822e4099d12bd6e08b05b86223b2019d) by [@homelab-alpha](https://github.com/homelab-alpha)
- chore: sync files with the shared standard [fc5342f](https://github.com/homelab-alpha/docs/commit/fc5342f1c4bb71a2eafaa3241dd655673f2c9811) by [@homelab-alpha](https://github.com/homelab-alpha)
- chore(workflows): allow the PSF-2.0 license [6914a3f](https://github.com/homelab-alpha/docs/commit/6914a3f62851cf770a93fe0ea064f8cfbaa588cf) by [@homelab-alpha](https://github.com/homelab-alpha)
- chore(workflows): allow more MIT-like licenses [76e7fc3](https://github.com/homelab-alpha/docs/commit/76e7fc3372fd1b50377dc4cb2c4ac5a2277fc2f3) by [@homelab-alpha](https://github.com/homelab-alpha)
- chore(renovate): group npm updates in one pr [4a48133](https://github.com/homelab-alpha/docs/commit/4a481339eb7772b9a10cd54aec9416c41d40b8a2) by [@homelab-alpha](https://github.com/homelab-alpha)
- docs(contributing): sync site pages with the repo [1e47119](https://github.com/homelab-alpha/docs/commit/1e471190c1f026493d5b1416dd02abede26a1f26) by [@homelab-alpha](https://github.com/homelab-alpha)
- chore(renovate): group docker compose images [a4a5ce5](https://github.com/homelab-alpha/docs/commit/a4a5ce59a481fecf15969dbb8281a14cb8d7749b) by [@homelab-alpha](https://github.com/homelab-alpha)
- docs(docker): update for the Compose Specification [7ffa6fb](https://github.com/homelab-alpha/docs/commit/7ffa6fb05af345cc55fc4e7abf5c46dc7e0d7fcf) by [@homelab-alpha](https://github.com/homelab-alpha)
- docs(docker): sync the stack pages with the stacks [08fd023](https://github.com/homelab-alpha/docs/commit/08fd023b7329b082eac2d42255aafca1f11b849a) by [@homelab-alpha](https://github.com/homelab-alpha)
- docs(docker): rewrite the network guides [44c18c9](https://github.com/homelab-alpha/docs/commit/44c18c944d8cc9d522c088497e5fcd0db9f63414) by [@homelab-alpha](https://github.com/homelab-alpha)
- docs(docker): sync stack pages with hardening [2152f5f](https://github.com/homelab-alpha/docs/commit/2152f5f21baf739682fe10e021af71dffd4f13a0) by [@homelab-alpha](https://github.com/homelab-alpha)
- chore(labels): add renovate dependency labels [c2c1a12](https://github.com/homelab-alpha/docs/commit/c2c1a12854afee6c59ff5e83ebf8506d5028901c) by [@homelab-alpha](https://github.com/homelab-alpha)
- docs: add conventional commits cheatsheet [961b831](https://github.com/homelab-alpha/docs/commit/961b831cf2238382fbd70aceee8ae2c9d2750427) by [@homelab-alpha](https://github.com/homelab-alpha)
- docs: update the docs to the repositories [75089cf](https://github.com/homelab-alpha/docs/commit/75089cf9e8f0ffda8bc2f35cdd7244e4c419a5cf) by [@homelab-alpha](https://github.com/homelab-alpha)
- refactor(icons): use inline svg icons [4e0e76c](https://github.com/homelab-alpha/docs/commit/4e0e76ca33659d477ef69bdbf0ad415f6b381748) by [@homelab-alpha](https://github.com/homelab-alpha)
- docs(linux): add logs and logrotate guide [4b43442](https://github.com/homelab-alpha/docs/commit/4b43442a624978b6513b6d8004bc6d5cdeea7306) by [@homelab-alpha](https://github.com/homelab-alpha)
- docs(docker): finish the HAProxy conclusion [7630007](https://github.com/homelab-alpha/docs/commit/763000761ac582ed9abbd3a66009e86392ab8a13) by [@homelab-alpha](https://github.com/homelab-alpha)
- docs(landing): update the Made to read features [7fda9f9](https://github.com/homelab-alpha/docs/commit/7fda9f95616095610270941c1967103143f2eedc) by [@homelab-alpha](https://github.com/homelab-alpha)
- ci(release): tag the release on the version commit [aebf80a](https://github.com/homelab-alpha/docs/commit/aebf80a49d329ee41fbbb7519c46721aa51862ec) by [@homelab-alpha](https://github.com/homelab-alpha)
- docs(readme): update features and release version [35f03da](https://github.com/homelab-alpha/docs/commit/35f03da6931f10b34a7e19e29ac4e81bb31136e3) by [@homelab-alpha](https://github.com/homelab-alpha)
- style(content): format three section descriptions [1a26269](https://github.com/homelab-alpha/docs/commit/1a262693ed00acdaa8e8c2da8bbe78de55ca09af) by [@homelab-alpha](https://github.com/homelab-alpha)

### Removed

- Remove the Notice page

### Fixed

- Fix the GitHub link in `NOTICE`, which pointed to `github.com/docs`
  instead of `github.com/homelab-alpha`
- Fix the contribute links in the overview pages
- Fix the table of contents link of `CONTRIBUTING.md` to its first heading
- Clone the dotfiles and OpenSSL repositories to `~/dotfiles` and `~/openssl` in
  the quickstart guides, and remove the reference to a script that does not
  exist
- Fix the broken license link and the outdated copyright year in the AdGuard
  Home, Docker, dotfiles, OpenSSL, and shell script overview pages
- Rename three page files that did not follow the file naming convention
- fix(layouts): replace deprecated .Params lookups and add dry run to Hugo workflow [1d55279](https://github.com/homelab-alpha/docs/commit/1d55279b4a0cf1c6e05d49ba15064b2ca7c48943) by [@homelab-alpha](https://github.com/homelab-alpha)
- fix(renovate): fix invalid automergeType and vulnerability rule [8411f0a](https://github.com/homelab-alpha/docs/commit/8411f0a9b79a08535934ae0c5babd2fc4f1e6914) by [@homelab-alpha](https://github.com/homelab-alpha)
- fix(katex): replace all backslashes and asterisks in string escaping [773ed20](https://github.com/homelab-alpha/docs/commit/773ed20884092d917f60dd6b110d080043b40555) by [@homelab-alpha](https://github.com/homelab-alpha)
- fix(workflows): match the new agent-name markup on Known Agents [46964fb](https://github.com/homelab-alpha/docs/commit/46964fbebb0b11cc2ebd2f46b0885eef98b5209e) by [@homelab-alpha](https://github.com/homelab-alpha)
- fix(gitleaks): restore the allowlists for the documentation examples [77ffb28](https://github.com/homelab-alpha/docs/commit/77ffb28cb6af6d53b9dcf428b913f04350556615) by [@homelab-alpha](https://github.com/homelab-alpha)
- fix(labels): skip unchanged labels and retry failed writes [91809ee](https://github.com/homelab-alpha/docs/commit/91809eef8c68b2de9e11a6656d406e05276a6b1b) by [@homelab-alpha](https://github.com/homelab-alpha)
- fix(docs): rename page files to the naming convention [f390280](https://github.com/homelab-alpha/docs/commit/f390280a5adcd734ce107e15edb4b6c2c8bfd2f4) by [@homelab-alpha](https://github.com/homelab-alpha)
- fix(docs): fix the TOC link to the first heading [8e346f8](https://github.com/homelab-alpha/docs/commit/8e346f89b3916e5d6d7ac75703bbba970e8a6b04) by [@homelab-alpha](https://github.com/homelab-alpha)
- fix(changelog): remove the date from Unreleased [0ee84fc](https://github.com/homelab-alpha/docs/commit/0ee84fc1c30264553ec73aa3ca557b307fdcb23d) by [@homelab-alpha](https://github.com/homelab-alpha)
- fix(changelog): remove the Unreleased link [75fc4a1](https://github.com/homelab-alpha/docs/commit/75fc4a18aaea0b19845eab3910446aba124a48f0) by [@homelab-alpha](https://github.com/homelab-alpha)
- fix(changelog): natural language from `stylesheet` to style sheet [d9297f8](https://github.com/homelab-alpha/docs/commit/d9297f88f5f8721f786a101ee51ca99b4ab3dc25) by [@homelab-alpha](https://github.com/homelab-alpha)
- fix(changelog): use the correct term in an entry [abf6928](https://github.com/homelab-alpha/docs/commit/abf6928b1c323456b7b76662a6335c5a2e586d94) by [@homelab-alpha](https://github.com/homelab-alpha)
- fix(site): show last updated on documents only [57f16d0](https://github.com/homelab-alpha/docs/commit/57f16d01708b9aa6188d737796819259bc184f67) by [@homelab-alpha](https://github.com/homelab-alpha)
- fix(site): remove double rule above e-reader footer [7cdd9f8](https://github.com/homelab-alpha/docs/commit/7cdd9f8fed3f49eaa5a41fd707e5d613e81fe3cf) by [@homelab-alpha](https://github.com/homelab-alpha)
- fix(layout): keep the sidebar state between pages [e175032](https://github.com/homelab-alpha/docs/commit/e1750327d139843423e5b7f77f4f58b32816749a) by [@homelab-alpha](https://github.com/homelab-alpha)
- fix(layout): close the sidebar on small windows [7c64024](https://github.com/homelab-alpha/docs/commit/7c6402484b73e236e6763a94a54b52dfe33d4aff) by [@homelab-alpha](https://github.com/homelab-alpha)
- fix(workflow): do not draft Renovate PRs [6f07d0a](https://github.com/homelab-alpha/docs/commit/6f07d0aa1f9e53b363b3c924cb67a732fd6afbe9) by [@homelab-alpha](https://github.com/homelab-alpha)
- fix(deps): track bootstrap in go.mod for renovate [aac9d16](https://github.com/homelab-alpha/docs/commit/aac9d1672430822d53f9804cbdda42e1d8bdee2c) by [@homelab-alpha](https://github.com/homelab-alpha)
- fix(renovate): remove invalid security rule that disabled grouping [16b683d](https://github.com/homelab-alpha/docs/commit/16b683d1f0ae66eee78b13bae73aea91824346e6) by [@homelab-alpha](https://github.com/homelab-alpha)
- fix(renovate): label all updates in a group [a0bd537](https://github.com/homelab-alpha/docs/commit/a0bd53781202d721a1961d846ed9384b47e50948) by [@homelab-alpha](https://github.com/homelab-alpha)
- fix(docker): join Uptime Kuma Beta to the network [6133b63](https://github.com/homelab-alpha/docs/commit/6133b63d9d60fd59276f4a9498101703a49dc3eb) by [@homelab-alpha](https://github.com/homelab-alpha)
- fix(docker): join Speedtest Beta to the network [b1cef46](https://github.com/homelab-alpha/docs/commit/b1cef4618f6944dc7da7525c88aa793f031f89e2) by [@homelab-alpha](https://github.com/homelab-alpha)
- fix(layout): keep the footer beside the sidebar [00f83d9](https://github.com/homelab-alpha/docs/commit/00f83d936b896b9303340cb525e5334af8c81fa4) by [@homelab-alpha](https://github.com/homelab-alpha)
- fix(layout): align the footer with the content [7930260](https://github.com/homelab-alpha/docs/commit/7930260b88aff0507b5db8183ddfc4439e68fc4e) by [@homelab-alpha](https://github.com/homelab-alpha)
- fix(perf): reach lighthouse 100 on most pages [6076f7f](https://github.com/homelab-alpha/docs/commit/6076f7f236b801f47894684a6ba29dc01c378d6d) by [@homelab-alpha](https://github.com/homelab-alpha)

### Security

- Override the transitive dev dependencies `glob` (14.0.3) and `minimatch`
  (11.0.3) to fix Dependabot alerts, which textlint pulls in
