# Icons

The site shows its icons as inline SVG. There is no icon font and no third-party
icon CSS.

## Material Symbols

`material/<name>.svg` holds the Material Symbols Outlined icons that the site
uses (Apache License 2.0, by Google). The partial
`layouts/_partials/svg-icon.html` puts one in the page:

```go-html-template
{{ partial "svg-icon.html" (dict "name" "link" "class" "align-middle") }}
```

The icon sits in an `<i>` (or, with `"tag" "span"`, a `<span>`) with the class
`material-icons`, so the size classes (`size-20` and so on), the colors, and the
layout rules of the theme still apply. The SVG is `1em` square in the text
color.

The `icon` of a page (front matter), of a link in
`content/<language>/links.yml`, and of an item in
`content/<language>/landing.yml` is the name of a file in `material/`. The build
stops with an error when the file does not exist.

The chevrons of the sidebar groups and the breadcrumbs are the same icon, as a
CSS mask in `assets/docs/scss/_variables.scss` (`--chevron-right`).

## Add an icon

1. Find the icon on <https://fonts.google.com/icons> with the style **Material
   Symbols**, **Outlined**, fill off, weight 400, grade 0, optical size 24.
2. Download the SVG and save it as `material/<name>.svg`, with the name of the
   icon in lowercase and with underscores (for example `rocket_launch.svg`).
3. Keep `viewBox="0 -960 960 960"`. Set
   `width="1em" height="1em" fill="currentColor"` on the `<svg>` element, as in
   the other files.

## Brand icons

`brands/<name>.svg` holds brand marks that the site shows next to the Material
icons, such as `github.svg` (the GitHub mark, the same drawing as
`../images/social/github_icon.svg`). The partial `svg-icon.html` looks in
`material/` first and then in `brands/`, so `icon: github` works in the front
matter, in `links.yml`, and in `landing.yml`. Keep
`width="1em" height="1em" fill="currentColor"` on the `<svg>` element.

The other brand marks are the skill icons of the About page (shortcode
`skill-icons`). They come from two sets, with the colors removed so that they
take the text color:

- [Simple Icons](https://simpleicons.org/) 16.40.0 (CC0 1.0): `bash` (GNU Bash),
  `bitbucket`, `debian`, `docker`, `git`, `github_actions`, `gitlab`, `linux`,
  `markdown`, `raspberry_pi`, `red_hat`, and `ubuntu`.
- [Devicon](https://devicon.dev/) 2.18.0 (MIT, see
  `brands/devicon_license.txt`): `visual_studio` and `vscode`, the "plain"
  versions. Simple Icons does not have the Microsoft marks.

To add a brand mark, take the SVG from Simple Icons (`icons/<name>.svg` in the
npm package `simple-icons`), remove the `<title>` and any `fill`, and set
`width="1em" height="1em" fill="currentColor"` on the `<svg>` element. The marks
are trademarks of their owners; use them only to name the product.

The icons in `../images/social/` (GitHub, GitLab, Bitbucket) are separate SVG
files for the "Edit on" link of a page (`layouts/_partials/docs/gitinfo.html`).
