# 05 — The search link in the table-of-contents aside: narrow screens only

Date: 2026-12-01.

## What

`source/_static/fork.css`: the rule for `.content__toc .search-link` (the
link to the search page that note 02 added to the TOC aside) now applies
only below 992px, as `inline-grid` centred. The old rule (`inline-flex`, a
gap, no underline) is gone.

## Why

Alexander found a square box with a clipped magnifier (it looked like a
"C") above "Table of Contents" on desktop. The link has the theme's `icon`
class. The theme hides `.content__toc .icon` from 992px (`_toc.scss`,
`breakpoint-min(lg)`), and below that shows those icons as 2.5rem bordered
buttons with `font-size: 0`. `fork.css` comes after the theme's
stylesheet, and its `display: inline-flex` on the same specificity showed
the link at every width. With `font-size: 0`, only the cropped icon
remained. Below 992px the flex layout clipped the icon the same way.

Found and diagnosed by the parallel session (note 02 is its). It was
folded into this branch because the rule sits right above note 04's
lines.

## Alternatives rejected

- **`display: none` from 992px in `fork.css`**: it repeats the theme's own
  rule. Limiting ours to the width where the theme shows its icons leaves
  the theme in charge.

## Tests

In headless Chrome (`zenika/alpine-chrome:124`) on the build server, the
live `index.html`, first with the published `fork.css`, then with this one:

- 1440px: before, a bordered box with a clipped "C" right of the content;
  after, nothing there.
- 800px: before, a bordered box with a clipped icon next to the menu
  button; after, a whole magnifier centred in its button, like the theme's
  own TOC buttons.
