# 84 — Operator `v7.1.1-aursu.21`: sidecar exit, `--hosts-template` removed

Date: 2026-12-24. Operator `v7.1.1-aursu.21` (aursu/operator release PR #113,
tag on `d88309ae`) is the code of `.20` with two changes: the sidecar exits 0
on SIGTERM (#112, Operator note 87) and the `--hosts-template` flag is removed
(#111, Operator note 86). The default MinIO and KES images, the CRDs and the
ClusterRole do not change.

The site build takes the latest Operator tag for `|operator-release|`, the
chart values and the CRD reference, so this goes in after the tag.

## What changed

- **Upgrade the Operator** (`k8s-upgrade-minio-operator-kubernetes.rst`):
  aursu.20 is the default MinIO image of `.20` and `.21`; a paragraph says
  that `.21` keeps the CRDs and images of `.20`, what its two changes do, and
  points to "From `.20` to `.21`" in the fork's upgrade guide.
- **`includes/k8s/operator-values.yaml`**: regenerated with
  `sync-minio-operator-crd.sh` and `OPERATOR_TAG=v7.1.1-aursu.21`; the three
  image tags move to `.21`. `tenant-values.yaml` and the two CRD references
  come out of the same run unchanged.

## Why not the obvious alternative

The removed flag is not documented on this site, and the sidecar's exit is
not a step of the upgrade, so neither gets a page or a `versionchanged`: the
paragraph on the upgrade page is enough to say what an upgrade to `.21`
changes.
