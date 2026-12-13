# 23 — Audit against the code: Operations, Kubernetes pages

Date: 2026-12-13.

The first part of a page-by-page check of the site against the released code:
the 16 Kubernetes pages under Operations (the Operator, the Tenants and their
procedures), checked against aursu/operator `v7.1.1-aursu.10` and aursu/minio
`RELEASE.2026-12-12T17-34-29Z.aursu.15`. Each claim that names a field, a
default, a resource or a behaviour was traced to the code at those tags.

## What

- **Deploy MinIO on Kubernetes** (`kubernetes.rst`): the two sentences that
  offer the Operator Console as a way to manage Tenants removed; the page's own
  `important` already says the Console was removed in 6.0.0, and the fork's
  Operator has no UI.
- **MinIO Kubernetes Operator** (`k8s-minio-operator.rst`):
  - the Operator namespace runs one Deployment, `minio-operator`, with two
    Operator pods and leader election, not an Operator pod and a Console pod
    (`resources/base/deployment.yaml`, `pkg/controller/main-controller.go`);
  - the TLS Certificate API is used for autoCert (MinIO and KES) and for the
    STS service. The Console bullet (`MINIO_CONSOLE_TLS_ENABLE`, set in the
    Deployment but read by no code) and the "health of the cluster" bullet
    (no CSR for it) removed; STS is on unless `OPERATOR_STS_ENABLED` is set to
    something other than `on` (`pkg/controller/sts.go`);
  - the Operator trusts the CAs in `operator-ca-tls*` secrets of its own
    namespace; it does not copy them to the tenant namespaces
    (`pkg/controller/operator.go`).
- **Deploy Operator With Kustomize** (new page
  `k8s-deploy-minio-on-kubernetes.rst`): the toctree of the Operator page has
  named this page since upstream's single-platform rework (`571f188`), but the
  file was never there, so the Kustomize install procedure, including the
  fork's text, was not on the site. The page carries the fork's `important`
  and includes `includes/common/common-install-operator-kustomize.rst`. In that
  include: the `service/operator` line (port 4221, the update server removed
  in `v7.1.1-aursu.9`) and the sentence on upgrading Operator 5.0.14 or earlier
  with Kustomize (the fork's guide covers 6.0.x and later) removed.
- **Deploy Operator With Helm**: the `service/operator` line removed from the
  sample output; the chart creates only `sts`.
- **MinIO Tenants on Kubernetes** (`k8s-minio-tenants.rst`): the init
  container copies the configuration the Operator rendered for the pod's
  revision (fork note 27 of aursu/operator); the sidecar serves the readiness
  check and the bucket DNS endpoint and no longer watches or rewrites the
  configuration; the Operator does not render a configuration without root
  credentials.
- **Deploy a MinIO Tenant** (Kustomize): the Tenant object's field paths
  (`spec.pools[n].affinity.*`, `spec.requestAutoCert`, `spec.certConfig`,
  `spec.externalCertSecret`, `spec.externalCaCertSecret`,
  `spec.configuration`) instead of the Helm values paths and the misspelt
  `externalCACertSecret`; `config.env` is plain text under `stringData`, as in
  the `base` template, and base64 only under `data`; the services are named
  after the Tenant (`TENANT-NAME-console`, `TENANT-NAME-hl`), not the
  namespace.
- **Deploy a MinIO Tenant with Helm Charts**: the chart's paths
  (`tenant.pools[n].nodeSelector`, `tenant.pools[n].affinity`,
  `tenant.certificate.externalCaCertSecret`); `tenant.configSecret` instead of
  `tenant.configuration` and of a `storage-configuration` Secret the chart does
  not create; the Helm release (`RELEASE-NAME`) and the Tenant name
  (`tenant.name`) told apart; `--insecure` explained by the cluster CA, not by
  a "non-TLS" service.
- **Modify a MinIO Tenant**: "Add Trusted Certificate Authorities" describes
  `spec.externalCaCertSecret` instead of the Console's switch, and what MinIO
  uses the CAs for (its own TLS connections; a client certificate is requested
  only with `MINIO_IDENTITY_TLS_ENABLE`); "Specify Runtime Class" names
  `spec.pools[n].runtimeClassName` instead of a Console version.
- **Expand, Delete**: the clause that assumes a local "installation of the
  MinIO Kubernetes Operator" (the removed `kubectl minio` plugin) removed, as
  on the Tenants page; the Helm commands use the release name; the expand
  page links the migration steps where they are (the Upgrade page). On the
  delete page, PVCs survive the deletion of the Tenant (the Operator sets no
  PVC retention policy, so the StatefulSet default keeps them) and go with
  the namespace; the reclaim policy then decides the PVs.

## Why this way

- **Edit the statement, keep the page.** Each fix changes only what the code
  contradicts, in the upstream wording around it; no page is restructured.
- **A new page rather than the orphaned include.** `includes/k8s/deploy-operator.rst`
  would have been the obvious page, but it repeats the prerequisites and TLS
  sections of the Operator page with the same labels, and names a Helm page
  that no longer exists. The new page reuses the labels already on the site
  and adds only the procedure.
- **Paths of the object being edited.** The Kustomize procedure edits the
  Tenant object and the Helm procedure edits `values.yaml`; each table now
  names the paths of what the reader edits.

## Checked

- `build-pages.sh` on the branch and on `main`: see the PR.
- The new page builds, the Operator page's toctree resolves, and no label is
  duplicated.
