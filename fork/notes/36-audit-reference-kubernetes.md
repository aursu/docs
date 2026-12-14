# 36 — Audit against the code: Reference, Kubernetes and minio server

Date: 2026-12-14.

The Kubernetes part of the Reference section, checked against aursu/operator
`v7.1.1-aursu.10`, and the `minio server` command reference, checked against
aursu/minio `RELEASE.2026-12-12T17-34-29Z.aursu.15`. The settings pages were
compared by name with what the released server prints for every
configuration subsystem (`mc admin config set <alias> <subsys> --env`
against a throwaway server on the build host).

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
- **`minio server`**:
  - `--config` (`MINIO_CONFIG`) was not documented. It is a YAML file of
    versions `v1`/`v2` with pools, addresses, the certs directory, root
    credentials and FTP/SFTP options (`internal/config/server.go`,
    `cmd/server-main.go:276-375`). The root credentials apply only when no
    root variables are set (`cmd/common-main.go:875-884`);
  - `--check-config` (fork note 131) was not documented: exit codes 0/2/1
    and one JSON line (`cmd/server-check-config.go`). It checks the
    environment over the defaults, not the configuration stored on the
    drives (`:332-334`);
  - erasure coding starts at 2 drives (`cmd/endpoint-ellipses.go:48`), not 4.
- **Settings**:
  - `MINIO_ILM_EXPIRY_WORKERS` (core) does not exist. The variable is
    `MINIO_ILM_EXPIRATION_WORKERS`, default 100 rather than half the cores
    (`internal/config/ilm/ilm.go:26-37`). The core entry now points to the
    ILM page;
  - ILM: there is no 1-500 range, and `0` means 100
    (`cmd/bucket-lifecycle.go:292-295`). Transition workers were added;
  - Identity plugin: `MINIO_IDENTITY_PLUGIN_TOKEN` / `token` are
    `MINIO_IDENTITY_PLUGIN_AUTH_TOKEN` / `auth_token`
    (`internal/config/identity/plugin/config.go:48,53`).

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

- **Settings the server has but no page documents** (counted by name, 74):
  the whole `api` subsystem, `site` (`name`, `region`), `etcd`, `callhome`,
  `subnet`, the login limits of `identity_builtin` and `identity_ldap`,
  `browser` CSP/HSTS, `drive max_timeout`, `scanner` alerts, batch waits,
  Kafka compression, the audit/logger webhook retry keys and
  `MINIO_IDENTITY_TLS_SKIP_VERIFY` (documented by #36). These are left for a
  decision.

## Checked

- `build-pages.sh` on the build host: see the PR.
