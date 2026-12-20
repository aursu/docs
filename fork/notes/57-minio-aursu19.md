# 57 — MinIO aursu.19 and Operator v7.1.1-aursu.17

Date: 2026-12-20. Step 3 of the aursu.19 move.
`RELEASE.2026-12-20T17-23-16Z.aursu.19` is released (aursu/minio
`edbdc038b`). Operator `v7.1.1-aursu.17` makes it the default MinIO image
(aursu/operator #89, #90).

## What changed

- **The startup output `Version: ...`** on the single-node pages (container
  and Linux, single and multi drive) and the Red Hat and Ubuntu baremetal
  pages. It is taken from the aursu.19 image on the build host:
  `Version: RELEASE.2026-12-20T17-23-16Z.aursu.19 (go1.27.5 linux/amd64)`.
- **`includes/k8s/tenant-values.yaml`** (2 places), as in the tenant chart of
  the Operator's master (the `.17` release commit).
- **`includes/k8s/ext-tenant-crd.md`.** The `image` default is now aursu.19.
  `build-pages.sh` regenerates this file from the latest Operator tag, and the
  default comes from that tag's `DefaultMinIOImage`. The committed copy now
  reads as a build from `v7.1.1-aursu.17` will.
- **The Operator upgrade page.** The default image of `v7.1.1-aursu.17` is
  aursu.19. Read "MinIO aursu.19" before the upgrade, and "MinIO aursu.18" as
  well from aursu.17 or earlier.

## Not changed

- Mentions of aursu.18 that record what a release changed. These are history.
- The `versionchanged` entries for the behaviour aursu.19 changes. They are
  step 4, a separate PR.
- The site names the Operator release through the latest tag
  (`build-pages.sh`). Until `v7.1.1-aursu.17` is tagged, a Pages build still
  names `.16`, and its CRD reference says aursu.18.
