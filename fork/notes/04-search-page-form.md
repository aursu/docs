# 04 — The search page's form is styled

Date: 2026-12-01.

## What

`source/_static/fork.css`: rules for the form of the search page
(`search.html`, Sphinx's own template rendered in our `layout.html`). The
text field gets the look of the header's search box (border, radius,
padding). The submit button is outlined in the link color and filled on
hover. Both stand on one line, and the field takes the remaining width up to
32rem. The selector is `.content__body form[action=""]`: the search page's
form has no action, the header's has `search.html`.

## Why

Alexander reported the search page as broken. The field had no border or
background, and the button was bare text, so the field could not be seen to
the left of the button. The theme's stylesheet (`main.min.css`, Tailwind
base) resets form controls. `fork.css` styled only the header's search box
(note 02), not the page's own form.

## Alternatives rejected

- **A custom `search.html` template.** It would copy Sphinx's template,
  with its script hooks, to change only the look.
- **A filled button in the link color.** The dark theme's link color is
  light, and white text on it is hard to read. The outlined button reads in
  both themes.

## Tests

In headless Chrome (`zenika/alpine-chrome:124`) on the build server: the
live `aursu.github.io/minio/search.html` with its stylesheets, first as
published, then with only `fork.css` replaced by this one:

- before: field invisible, button bare, as reported;
- after: bordered field and outlined button side by side.
