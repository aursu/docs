# 13 — The Operator v7.1.1-aursu.9: upgrade page and chart values

Date: 2026-12-12.

## What

aursu/operator `v7.1.1-aursu.9` patches new images into the running pods
instead of re-creating them. Its default MinIO image is the security release
`RELEASE.2026-12-11T23-52-10Z.aursu.14`. The Operator upgrade page and the
chart values reference still described `.6`, and parts of that text are now
wrong for an upgrade from `.8`.

- **Operator upgrade page** (`k8s-upgrade-minio-operator-kubernetes.rst`):
  - the first `important` block said that an Operator upgrade replaces
    every Tenant pod once. It now says what each starting release costs:
    - from `.8`, the sidecar is patched in place, one pod at a time, and no
      MinIO server restarts for it;
    - from upstream or from a fork release up to `.7`, every server restarts
      once and the Tenant refuses writes for a while.

    It also says that a Tenant without `spec.image` moves to the new default
    image in the same upgrade. For `.9` that is aursu.14, which links to the
    Tenant upgrade page and its steps.
  - a second `important` block: the `ClusterRole` gains `watch` on
    `controllerrevisions`, which RBAC managed apart from the chart and
    `resources/` must get before the upgrade;
  - the Kustomize procedure: the Service `operator` is gone from `.9`, and
    Kustomize does not delete it, so the step deletes it
    (`--ignore-not-found`).
- **Chart values reference** (`includes/k8s/operator-values.yaml`,
  `tenant-values.yaml`): `sync-minio-operator-crd.sh --values-only` at
  `v7.1.1-aursu.9`. Only the image tags change: the Operator and sidecar
  `v7.1.1-aursu.9`, MinIO aursu.14.

## Why this way

- Each fact comes from aursu/operator `fork/upgrade.md` at the tag, section
  "From `.8` to `.9`". The page keeps its upstream form, an `important` block
  at the top and the commands per installation method, and links the fork's
  guide for the full procedure, as in note 08.
- A Helm user needs no step for the Service: `helm upgrade` deletes it.
- **The Tenant CRD reference is not synced.** aursu/operator's
  `docs/tenant_crd.adoc` has not changed since `.6`, while the CRD gained
  status fields (`restart`, `configuration`). A full sync would copy the
  same stale text. The reference of the fork's status fields, annotations
  and events is a page of its own (plan of 2026-12-09, page 5).

## Sources

- aursu/operator `v7.1.1-aursu.9`: `fork/upgrade.md`,
  `helm/*/values.yaml`, notes 32, 33 and 45.
