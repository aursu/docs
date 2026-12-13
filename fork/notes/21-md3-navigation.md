# 21 — Material Design 3, step 2: navigation

Date: 2026-12-13.

## What

- **Sticky app bar** (`_drawer.scss`). The sidebar and the table of contents
  stick below it and fill the rest of the viewport; anchors land below it
  (`scroll-padding-top`, plus the sticky table of contents row on narrow
  screens). `js/md3.js` keeps the bar's measured height in `--appbar-h`
  (it grows when the search field wraps on narrow screens).
- **Navigation drawer** (the left sidebar): MD3 items, pill-shaped, with a
  hover state; the page being read on the primary container (the active
  indicator); its ancestors in medium weight; nested levels on a guide line;
  the section labels (Administration, Developers, Reference) in the MD3
  label style.
- **Menu button** in the app bar (official Material Symbols `menu`):
  - wide screens (from 992px, the theme's `lg` breakpoint): collapses and
    restores the drawer; the choice is kept in `localStorage`
    (`docs-drawer`) and applied in `head.html` before the page renders;
  - narrow screens: opens the drawer as a modal drawer that slides in over a
    scrim; the scrim, the theme's close button and `Escape` close it; it
    always starts closed and the choice is never kept (the blog's rule);
  - `aria-expanded` and the label follow the state.
- **Table of contents that follows the reading position**: the link of the
  section being read is marked (`is-active`, `aria-current="location"`),
  and on wide screens an indicator slides along the guide line to it. The
  last section is marked at the end of the page, where it cannot reach the
  top. Smooth scrolling to anchors unless the reader prefers reduced motion.
- The theme's narrow-layout menu and search buttons (in the table of
  contents row) are hidden: the app bar has both. `fork.css` loses the rule
  that showed the search button.
- `main.js`: `setSidebarHeight` no longer computes heights from the scroll
  position; CSS sizes the sidebar and the table of contents from
  `--appbar-h`.

## Why this way

- **A small script of its own.** `js/md3.js` carries the new behaviour, so
  the upstream `main.js` changes in one function only. Both are deferred;
  `main.js` moves the table of contents into the aside on
  `DOMContentLoaded`, and the scroll-spy starts after that.
- **The theme's breakpoint, not the blog's.** The theme switches its whole
  layout at 992px; the drawer follows it instead of the blog's 960px, so no
  width has a desktop drawer in a mobile layout.
- **The drawer on the page surface.** The content is centred with a maximum
  width; a drawer with a surface and a border of its own started at the
  container edge and looked detached. On the page surface, the active
  indicator carries the state.
- **One indicator that slides.** It is positioned from the active link's
  box, so it works at every nesting level of the table of contents.

## Checks

Playwright (Chromium) on the build host, light and dark: the marked section
after scrolling to two anchors, the collapsed drawer, the modal drawer on a
412px screen, `Escape`; `aria-expanded` read back in each state; no console
errors.
