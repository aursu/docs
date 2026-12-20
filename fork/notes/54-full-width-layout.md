# 54 — The page spans the window

Date: 2026-12-20. Theme: the width of the main column.

## Problem

The page was at most 1300 px wide (`$container-width`), centred, and the top
bar at most 1420 px. Inside it, the sidebar (19.75rem) and the table of
contents (14rem) left the main column about 700 px, whatever the window. On a
1792 px wide window that is 704 px, with some 250 px unused on either side.
Tables such as the CRD reference and the settings pages wrapped every cell.

## What

- `_layout.scss`: the container has no maximum width. The sidebar and the
  table of contents keep their widths and the main column takes the rest.
- `_appbar.scss`: the top bar has no maximum width either, so the brand sits
  above the sidebar and the theme toggle above the table of contents.
- `_variables.scss`: `$container-width` goes; nothing else used it.

On a 1792 px window the main column is 1196 px (Playwright, `content__main`,
`index.html` and `reference/operator-crd.html`).

## Why not the obvious alternatives

- **A larger cap (1600 or 1920 px).** It keeps empty margins on wide screens,
  which is what Alexander asked to remove; a cap can be added back if long
  lines turn out to be a problem.
- **A maximum line length for prose only.** It would keep the margins inside
  the column for text while tables and code use the width. Not asked for;
  possible later, with the layout work of the redesign.

## Not changed

- Widths of the sidebar and the table of contents, and the breakpoints at
  which they collapse (`lg` 992 px, `xl` 1280 px).
- The read mode, which already had no maximum width.

## Tests

On the build host (`node:24.22.3-bookworm`): 438 HTML pages and the same 10
warnings as `main`. Screenshots of `main` and this branch with Playwright
1.65.1 (Chromium, 1792 × 1000, dark theme).
