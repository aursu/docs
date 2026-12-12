# 14 — The Operator v7.1.1-aursu.10: default MinIO image aursu.15

Date: 2026-12-12.

## What

aursu/operator `v7.1.1-aursu.10` is the code of `.9` with a new default MinIO
image, the security release `RELEASE.2026-12-12T17-34-29Z.aursu.15`. The site
names the latest Operator tag at build time, so after `.10` the Operator
upgrade page would have shown `.10` while saying that the new default image is
aursu.14.

- **Operator upgrade page** (`k8s-upgrade-minio-operator-kubernetes.rst`): in
  the first `important` block, the default image of `.10` is aursu.15. A
  Tenant that moves to it from a MinIO release older than aursu.14 needs the
  steps on the Tenant upgrade page, as before.
- **Chart values reference** (`includes/k8s/operator-values.yaml`,
  `tenant-values.yaml`): `sync-minio-operator-crd.sh --values-only` at
  `v7.1.1-aursu.10`. Only the image tags change: the Operator and sidecar
  `v7.1.1-aursu.10`, MinIO aursu.15.

## Why this way

- Each fact comes from aursu/operator `fork/upgrade.md` at the tag, sections
  "From `.9` to `.10`" and "MinIO aursu.15".
- **The `.9` statements stay.** The `ClusterRole`'s `watch` on
  `controllerrevisions` and the removed Service `operator` came with `.9`, and
  they still apply to an upgrade from `.8` or earlier straight to `.10`.
- **The Tenant upgrade pages do not change.** aursu.15 adds no step for a
  Tenant that already runs aursu.14, and rolling back to aursu.14 needs none.
  What aursu.15 changes for the Operator, the wider configuration check and
  the files it reads, is in the fork's Operator guide, which the page links.

## Sources

- aursu/operator `v7.1.1-aursu.10`: `fork/upgrade.md`,
  `helm/*/values.yaml`, note 56.
- aursu/minio `fork/releases/aursu.15.md`.
