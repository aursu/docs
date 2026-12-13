# 22 — Material Design 3, step 3: page components and motion

Date: 2026-12-13.

## What

All in `source/_static/scss/includes/_components.scss` (imported last) and
`source/_static/js/md3.js`; icons in `_icons.scss`.

- **Admonitions**: tonal cards with rounded corners and an icon before the
  title (Material Symbols `info` for note, `error` for important,
  `warning` for warning, caution and danger); the theme's colon after the
  title is gone.
- **Tables**: an MD3 data table on a card: rounded border, header on the
  container colour, rows divided by lines (no vertical lines), a hover
  state on rows. The page breaks long words anywhere
  (`word-break: break-word`), which split literals in table cells letter by
  letter; in tables words no longer break, the columns grow to fit them,
  and on screens up to 640px the table keeps a minimum width of 36rem and
  the card scrolls sideways (`main.js` already wraps every table in
  `.table-responsive`).
- **Code blocks**: rounded, outlined. The copy button of
  `sphinx-copybutton` becomes an MD3 icon button (Material Symbols
  `content_copy`, `check` after a copy) that shows on hover and focus
  (always on touch screens). A **snackbar** confirms the copy ("Copied to
  clipboard"): `md3.js` watches the button for the `success` class that
  `sphinx-copybutton` 0.5.2 adds.
- **Tabs** (`sphinx-design`): MD3 primary tabs with a hover state and an
  indicator that slides to the selected tab; the tab content fades in.
  Without the script, an underline marks the selected tab.
- **Definition lists** (plain docutils ones, `dl.simple` and `dl` without a
  class; not object descriptions): the term in medium weight, the
  definition on a guide line.
- **Back-to-top FAB** (Material Symbols `arrow_upward`): appears after the
  first screen, scales in, scrolls to the top (smoothly unless reduced
  motion) and moves focus to the brand.
- **Ripple** from the press point on the app bar's buttons and links, the
  drawer's links, tabs, the copy button and the FAB; primary button only,
  none under reduced motion.
- New tokens for both schemes: `--md-elev-3`, `--md-inverse-surface`,
  `--md-inverse-on-surface` (snackbar).
- **"On This Page"** instead of "Table of Contents" (Alexander, 2026-12-13:
  the block lists the sections of the page, not the site). A small Sphinx
  extension, `sphinxext/pagetoc.py`, renames the title of the
  `.. contents::` block on `doctree-read`; the 383 pages that write
  `.. contents:: Table of Contents` stay as they are, and the block keeps
  its id `table-of-contents`, which `main.js`, `md3.js` and the styles
  select.

## Why this way

- **Over the theme, not in it.** The components restyle the upstream
  partials from one file imported last, so the upstream rules stay
  readable and the overrides are in one place.
- **Watch the copy button, do not replace it.** `sphinx-copybutton` keeps
  copying (prompts, line continuation); the snackbar only reacts to its
  `success` class.
- **The tab indicator above the tabs.** `sphinx-design` gives tab labels
  `z-index: 1`; the indicator has `z-index: 2`, or the labels hide it.
- **Rename in the build, not in 383 files.** Changing every page's
  directive would rewrite upstream sources for one string and change the
  block's id that the scripts and styles depend on.

## Checks

Playwright (Chromium) on the build host, light and dark: a copy with the
snackbar, a tab switch with the indicator's position read back, the FAB
after scrolling, a ripple during a press, tables on desktop and scrolled on
a 412px screen, the troubleshooting page's definition lists, the "On This
Page" dropdown on a 412px screen; no console errors.
