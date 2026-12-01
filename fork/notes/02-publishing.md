# 02 — Published at aursu.github.io/minio: templates, search, build

Date: 2026-12-01. The documentation is published as part of
`https://aursu.github.io/` (repository `aursu/aursu.github.io`), under
`/minio/`. That repository's workflow builds this one with
`build-pages.sh` and deploys it with the rest of the site.

## What

- **Header** (`_templates/header.html`): a text title `aursu/minio` and
  links to the site, the downloads and GitHub, instead of MinIO's logo and
  link to `min.io`. The product navigation of `min.io`
  (`top-navigation.html`) and the unused `platform-navigation.html` are
  removed.
- **Search**: Sphinx's own search (`searchindex.js`, the theme's search
  page) instead of Algolia. The Algolia client searched MinIO Inc.'s index,
  so results led to `docs.min.io`, which redirects to AIStor. The header
  and the table-of-contents aside link to the search page;
  `instantSearch.js`, the custom `search.html` and the Algolia scripts in
  `html_js_files` are removed.
- **Tracking**: the Google Tag Manager snippet (`gtm-noscript.html`) and
  the cookie banner (`cookie.html`, pointing at MinIO's privacy policy)
  are removed, together with the banner's code in `main.js`: without the
  banner element that code threw and stopped the rest of the script.
- **Footer**: names the fork, the source (`minio/docs` by MinIO, Inc.) and
  that it was modified, as CC BY 4.0 asks; `copyright` keeps MinIO, Inc.
  and adds the fork's changes.
- **`default-conf.py`**: `html_baseurl` is `https://aursu.github.io/minio/`
  (canonical links, `sitemap.xml`); project and title name the fork;
  `fork.css` styles the header title, links and search box.
- **`build-pages.sh`**: the build as published, following the Makefile's
  `mindocs` target: `conf.py`; KES and Operator versions; metrics lists;
  SDK API pages; `npx gulp` for the theme's CSS and JS; `sphinx-build -b
  html`. `sync-minio-server-docs.sh` takes the metrics lists from
  `aursu/minio` (the pinned v3 commit `3a0cc6c8` is in its history).
- **Workflows**: upstream's `makefile.yml` and `pr-ci-cd.yml` deployed with
  rsync to MinIO's servers using secrets this repository does not have.
  They are replaced by `build.yml`, which runs `build-pages.sh` on every
  pull request and push to `main` (Python 3.11.14, Node 24.22.3, actions
  pinned to exact tags).

## Checks

`build-pages.sh` on media-gw (Python 3.11.14, Node 18): 410 pages; the
include errors of an HTML build without the sync steps (SDK API pages,
metrics lists) are gone. Left: three `Duplicate substitution definition`
errors from upstream's Keycloak include. Screenshots of the start page and
of a search ("decommission": 18 pages found) were checked.

## Not changed

- KES and Operator versions still come from `minio/kes` and
  `minio/operator` releases: the forks have no releases of their own.
- The SDK API pages come from the SDK repositories upstream, which are
  alive.
- The theme's decorative artwork and the "Recommended Videos" list.
- Installation and download pages, and `play.min.io` examples: a separate
  change.
