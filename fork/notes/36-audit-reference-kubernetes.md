# 36 — Audit against the code: Reference, Kubernetes

Date: 2026-12-14.

The Kubernetes part of the Reference section, checked against aursu/operator
`v7.1.1-aursu.10`.

## What

- **Operator environment variables**:
  - `MINIO_OPERATOR_RUNTIME`, `MINIO_CONSOLE_DEPLOYMENT_NAME`,
    `MINIO_CONSOLE_TLS_ENABLE` and `MINIO_OPERATOR_IMAGE` are read nowhere in
    `pkg/`, `cmd/` or `sidecar/`, so they are removed. The EKS signer is
    chosen from the nodes (`pkg/controller/certificates/csr.go:101-133`);
  - without `MINIO_OPERATOR_CERTIFICATES_VERSION` the Operator prefers
    `v1beta1` when the cluster serves it (`:68-97`);
  - added the variables the Operator reads but no page listed:
    - `OPERATOR_STS_AUTO_TLS_ENABLED` (`pkg/controller/sts.go:53,412-418`,
      `main-controller.go:468-477`);
    - `TENANT_MINIO_IMAGE`, `TENANT_KES_IMAGE`, `CLUSTER_DOMAIN`,
      `MONITORING_INTERVAL` (minutes, default 5), `PROMETHEUS_NAMESPACE`,
      `PROMETHEUS_NAME` (`pkg/apis/minio.min.io/v2/constants.go:230-257`,
      `helper.go:815-1005`, `pkg/controller/prometheus.go:41-63`).
- **Deploy Operator, TLS API list**: the Console item is dropped, and the
  STS item names `OPERATOR_STS_AUTO_TLS_ENABLED`.

## Checked as current

- Chart values: `source/includes/k8s/{operator,tenant}-values.yaml` equal
  `helm/{operator,tenant}/values.yaml` at the tag.
- Annotations, status and events: every name on the page occurs in the
  code. Events of the code that are not on the page are upstream events
  (Services, certificates, users, buckets, StatefulSets), which the page
  excludes by scope.

## Not changed

- **The Tenant CRD reference is stale.** `ext-tenant-crd.md` predates
  upstream 7.1.0. It lacks `prometheusOperatorScrapeMetricsPaths` and
  `terminationGracePeriodSeconds`, among others. Its source, the fork's
  `docs/tenant_crd.adoc`, is itself upstream 7.1.0's. Regenerating that file
  in aursu/operator, then running `sync-minio-operator-crd.sh`, is the open
  item in the fork backlog.
- `resources/base/deployment.yaml` still sets `MINIO_CONSOLE_TLS_ENABLE`,
  which nothing reads. That is a dead line in aursu/operator, reported
  separately.

## Checked

- `build-pages.sh` on the build host: see the PR.
