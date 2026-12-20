# 56 — KES calls on the encryption pages

Date: 2026-12-20. Docs audit, KES step K1d: the KES commands, variables and
policy wording on the pages that render KES text. This covers the SSE-KMS and
SSE-S3 pages and "Server-Side Object Encryption with KES", with its Linux and
Kubernetes steps. Karl's register D206-D210.

## How it was checked

Each claim was read against the following code:

- KES `2025-03-12T09-35-18Z.aursu.1`;
- aursu/minio `RELEASE.2026-12-18T14-49-06Z.aursu.18`;
- mc `RELEASE.2026-12-15T01-27-25Z.aursu.9`.

The KES pages of aursu/minio-kes-docs were rewritten against aursu.1 in
kes-docs #7-#10 (notes 07-10), and those pages are the reference here.

**Which include sections render.** Every `.. include::` with its
`:start-after:` marker was listed. The following are included from nowhere,
so they reach no page:

- the container includes (`includes/container/common-minio-kes.rst`,
  `steps-configure-minio-kes-hashicorp.rst`);
- `includes/common/common-minio-kes-hashicorp.rst`;
- `includes/linux/common-minio-kes.rst`;
- the `conf-*`, `start-server` and `generate-certs` sections of
  `includes/common/common-minio-kes.rst`.

They hold the same errors as the old KES pages (`--auth`, `root`, `keys`,
`/v1/key/bulk/decrypt`, `tool identity of`). They were left alone; see
"Not changed".

**Live checks:**

- The live page renders `MINIO_KMS_KES_CAPATH=|kescertpath|/kes-server.cert`
  literally. No substitution named `kescertpath` is defined.
- `kubectl port forward ...` (kubectl v1.33.1) fails with `error: unknown
  command "port" for "kubectl"`.
- `mc alias add ...` (mc aursu.9) fails with "`add` is not a recognized
  command".

## What changed

- **D206, the MinIO environment file**
  (`includes/common/common-minio-kes.rst`, rendered by the Linux steps):
  - The CA path is now `/path/to/kes-server.cert`, and the comment says the
    file is the KES server certificate or its CA on the MinIO host.
  - The block no longer uses substitutions.
  - A stray `)` in a comment is removed.
- **D207, Linux "Start MinIO".** The page restarted MinIO with
  `mc admin service restart` to apply the new KES variables. That restart
  re-executes the process with `restartEnviron()`, which is `os.Environ()`
  (`cmd/console-keys.go:138`, `cmd/service.go:77`). The documented systemd
  unit reads `/etc/default/minio` with `EnvironmentFile=`, and only when the
  service starts. So the new variables never take effect. The step now says
  `systemctl restart minio` on every host, and why not `mc admin service
  restart`.
- **D208, Kubernetes "Generate a New Encryption Key"**:
  - `kubectl port-forward`;
  - `mc alias set`;
  - the comment names the key the command creates.
- **D209, SSE-KMS and SSE-S3, step 1.** "The `root` identity of a KES
  server" is now the admin identity (`admin.identity`). KES has had no
  `root` field since the `admin` section replaced it (kes-docs note 08).

## Not changed

- **D210, the unrendered KES includes listed above.** Delete them, or fix
  them if a page is to include them again. Either is a separate step on
  Alexander's word.
- **The `KES_SERVER`, `KES_CLIENT_KEY` and `KES_CLIENT_CERT` names on the
  SSE pages.** They still work: the CLI reads them after the `MINIO_KES_*`
  names (`internal/cli/env.go`).
- **D101-D108** (the SSE pages) were fixed in docs #31 (note 30). Only the
  register still showed them as open.
