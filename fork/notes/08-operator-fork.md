# 08 — The Operator pages install and upgrade the fork's Operator

Date: 2026-12-05.

## What

The Kubernetes pages installed upstream's MinIO Operator: `build-pages.sh`
took the version from `minio/operator`'s latest release (v7.1.1), Helm
used `helm repo add minio-operator https://operator.min.io` or the
`helm-releases/*.tgz` packages (upstream's old charts), Kustomize applied
`github.com/minio/operator`, and the chart values reference showed
`quay.io/minio/operator` and `quay.io/minio/minio` (the latter answers 401).
They now install the fork, [`aursu/operator`](https://github.com/aursu/operator):

- **Version** (`build-pages.sh`): the highest `v*-aursu.*` tag of
  aursu/operator (`git ls-remote`, `sort -V`). The fork tags its releases
  without GitHub Release objects, so the `releases/latest` redirect used for
  KES does not see them. The Kubernetes floor is read from the fork's
  `testing/kind-config-floor.yaml` at that tag.
- **Helm** (Operator and Tenant deployment pages, Operator and Tenant
  upgrade, Tenant expand/modify): the fork does not publish its charts to a
  Helm repository, so the pages clone aursu/operator at the release tag and
  use `./operator/helm/operator` and `./operator/helm/tenant`. `helm upgrade`
  passes the user's `values.yaml`. `helm uninstall` (Tenant deletion) no
  longer passes a chart name, which it does not take.
- **Kustomize** (Operator installation, Operator upgrade, cert-manager
  page): `github.com/aursu/operator/resources?ref=v<version>` with
  `--server-side`.
- **Fork guides**: the Operator installation and upgrade pages link to the
  fork's [install guide](https://github.com/aursu/operator/blob/master/fork/install.md)
  (Argo CD, requirements, restarts) and
  [upgrade guide](https://github.com/aursu/operator/blob/master/fork/upgrade.md)
  (from an upstream Operator v6.0.x–v7.1.x or an earlier fork release)
  instead of repeating them. The upgrade page no longer says an Operator
  upgrade does not affect Tenants: every Tenant pod is replaced once, and a
  change of configuration makes the Tenant refuse writes for a while.
- **Checks**: after install and upgrade, the Operator's `Sidecar image` log
  line, which must name the fork's sidecar of the same release.
- **Chart values reference** (`includes/k8s/operator-values.yaml`,
  `tenant-values.yaml`): the fork's `helm/*/values.yaml` at
  `v7.1.1-aursu.5`, copied by `sync-minio-operator-crd.sh --values-only`.
  The script now reads aursu/operator's latest fork tag and points links to
  `min.io/docs` / `docs.min.io` (both redirect to MinIO's commercial
  product) at the same pages of this site, and links to the Operator's
  `docs/` at the fork's copy. `|helm-charts|` and the chart substitutions
  link to aursu/operator.
- **Components** (`includes/k8s/deploy-operator.rst`): a note that the
  fork's Operator uses the sidecar of its own release (aursu/operator note
  11, from `v7.1.1-aursu.3`).

## Legacy pages

`k8s-upgrade-minio-operator-4.5.7-earlier.rst` (orphan; upstream's paths
up to Operator 5.0.15 with the `kubectl minio` plugin) is kept as history:
a note says so and points at the fork's upgrade guide, and its versions are
upstream's last release, 7.1.1, instead of the fork's version, which that
page's procedures never reached. The `kubectl minio init` reference
(orphan) and the plugin installation include (used only by that page) are
not changed.

## Checks

See the pull request: `build-pages.sh` on the build server, warnings
compared with `main`, the changed pages read in the HTML.

## Not changed

- `includes/k8s/ext-tenant-crd.md` (Tenant CRD reference): the fork's
  `docs/tenant_crd.adoc` is upstream v7.1.1's, so a new copy would only
  differ in links. Run `sync-minio-operator-crd.sh` without
  `--values-only` (needs asciidoc and pandoc) when the fork changes it.
- `Makefile`: its `mindocs` target is upstream's local build; the published
  build is `build-pages.sh`.
- The chart values are a copy: after the next Operator release, run
  `sync-minio-operator-crd.sh --values-only` and commit.
