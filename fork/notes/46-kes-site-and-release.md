# 46 — KES links to the published KES site; KES version and image from aursu/minio-kes

Date: 2026-12-18.

## What

**`:kes-docs:` role.** It pointed at the Markdown sources in
`aursu/minio-kes-docs` on GitHub (`blob/main/content/<path>.md`, note 01),
because the KES site had no home of its own. The fork's KES documentation is
now published at <https://aursu.github.io/minio/kes/> (aursu/minio-kes-docs,
built by the aursu.github.io Pages workflow). The role's base is that URL, and
the 101 targets are the site paths:

- `<path>.md` → `<path>/`;
- `<section>/_index.md` → `<section>/`, the top `_index.md` → the site root
  (`<>`);
- anchors are kept (`_index.md#supported-kms-targets` → `#supported-kms-targets`).

Every target page and anchor was checked in a build of the KES site.

**`KESLATEST`.** `build-pages.sh` took the version from `minio/kes` releases.
It now takes the latest release of `aursu/minio-kes`, the fork, whose release
tags are `<upstream tag>.aursu.<N>` (first: `2025-03-12T09-35-18Z.aursu.1`).
`|kes-tag|` links to the aursu/minio-kes release.

`latest_tag` now fails when `releases/latest` does not lead to a release tag.
A repository without releases redirects to its releases page, and the old
`sed` passed that URL on as the version.

**Container images.** The KES examples in `includes/container/` ran
`quay.io/minio/kes`, or the short name `kes:<tag>` without a registry. They now
run `ghcr.io/aursu/kes:|kes-stable|`, the image the aursu/minio-kes release
builds.

No published page includes `includes/container/*-kes*` today: the KES
procedure has Kubernetes and Linux tabs only. `|kes-stable|` is used only
there and `|kes-tag|` nowhere, so the version and the image do not show on the
site yet. They are kept right for the day the container tab returns, as the
MinIO image in the same include (note 10).

**`latest_operator_tag` comment.** It said the Operator fork has no GitHub
Releases; since 2026-12-17 every release has one. The function still reads
the highest tag from git: the tag exists from the push, the Release only once
the release workflow has run.

## Not changed

- The Kubernetes KES step quotes the Operator's Kustomize example
  (`image: "" # minio/kes:2025-03-12T09-35-18Z`). It changes with the
  Operator release that switches its default KES image.
- `Makefile` (upstream's `mindocs` path) still reads `minio/kes`; the
  published build uses `build-pages.sh`.
- The KES CLI calls in the container examples are upstream's; see
  "Known issues".

## Known issues

With the current KES CLI three container examples (unpublished, see above)
fail:

- `kes tool identity of` — the command is `kes identity of`;
- `kes identity new kes_server … kes-server` and
  `kes identity new minio_server … minio-server` — two subjects; the CLI
  takes at most one (`too many arguments`).

## Merge order

The aursu/minio-kes release must exist first: until then `releases/latest`
has no tag, and `build-pages.sh` stops with "no release in aursu/minio-kes".
