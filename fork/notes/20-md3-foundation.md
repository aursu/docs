# 20 — Material Design 3, step 1: tokens, fonts, top app bar

Date: 2026-12-13.

## What

The first of three steps that move the documentation site to Material
Design 3, in the style of aursu.github.io:

- **Colour tokens** (`source/_static/scss/includes/_md3.scss`): the
  `--md-*` tokens of aursu.github.io (same names and values), with the
  tertiary and error roles added for the admonitions. Light by default; dark
  when the reader chose it (`html.dark-mode`) or, without a choice, when the
  system prefers it (`prefers-color-scheme`, unless `html.light-mode`).
- **Theme roles** (`_theme.scss`): every role of the upstream theme
  (`--link-color`, `--code-bg`, `--alert-note-bg`, ...) points at a token,
  one value per role; upstream kept a light and a dark value per role and
  never switched to dark (its toggle was commented out). Colours written
  directly in `_nav.scss`, `_search.scss`, `_aside.scss`, `_temp.scss`,
  `_header.scss` moved to tokens. Admonitions: note on the primary role,
  important on the tertiary role, warning on the error role.
- **Syntax highlighting** for both schemes over Pygments' classes, in
  `_md3.scss`.
- **Fonts**: Roboto (400, 400 italic, 500, 700) and Roboto Mono (400,
  400 italic, 700), the `.woff2` files of aursu.github.io
  (`@fontsource` 5.2.5, Apache-2.0), in `source/_static/fonts/roboto/`.
  Geist, Geist Mono, Inter and Satoshi removed. Inline code and code blocks
  in Roboto Mono 400 (upstream: bold at a fixed 12px); code in a heading
  takes the heading's size.
- **Top app bar** (`_templates/header.html`, `_appbar.scss`): the brand, a
  `Documentation` label, a search field (MD3 search bar), Notebook, Blog,
  Downloads, GitHub, and a theme toggle that keeps the reader's choice in
  `localStorage` (`docs-theme`). A script in `head.html` applies the choice
  before the page renders. The large "Documentation" title and the
  decorative background image are gone. On narrow screens the search field
  takes a row of its own; below 640px the text links hide.
- `:focus-visible` outline in the primary colour (the base styles removed
  every focus outline).
- **The Operator release in running text** (`default-conf.py`): two new
  substitutions, `|operator-release|` (``` ``vOPERATOR`` ```) and
  `|operator-image|` (``` ``ghcr.io/aursu/minio/operator:vOPERATOR`` ```).
  Seven pages wrote the release as ``` ``v``\ |operator-version-stable| ```
  and the upgrade page the image as
  ``` ``ghcr.io/aursu/minio/operator:v``\ |operator-version-stable| ```: a
  substitution does not expand inside an inline literal, so only `v` (or the
  image name up to `v`) was monospaced and the version followed as plain
  text. The text of a `replace::` directive is parsed as inline markup, so a
  substitution can carry the literal itself; `build-pages.sh` fills
  `OPERATOR` in `conf.py` as before.

## Why this way

- **Same tokens as the blog.** The documentation is a section of
  aursu.github.io; one palette and one type face make the two read as one
  site, and a change of a token value can be copied between them.
- **Roles kept, values replaced.** The upstream SCSS reads its colours
  through the theme roles; pointing the roles at tokens restyles the whole
  theme without rewriting its 3,500 lines, and keeps the structure the next
  steps work on.
- **The app bar stays in the page flow.** The sidebar's height is computed
  in `main.js` from the header's height and the scroll position; a sticky
  bar needs that changed too, which is step 2 (navigation).
- **npm is fine here.** The rule against an npm build is aursu.github.io's;
  this repository already compiles its SCSS with gulp.

## Next

- Step 2: navigation drawer, sticky app bar, the table of contents that
  follows the reading position, the mobile drawer.
- Step 3: page components (admonitions, tables, code blocks and copy, tabs,
  definition lists) and motion.
