# 40 — Audit against the code: server settings the docs did not describe

Date: 2026-12-15.

Every `"MINIO_..."` literal in the aursu/minio `RELEASE.2026-12-12T17-34-29Z.aursu.15`
source (`cmd/`, `internal/`, tests excluded: 353 names) compared with every
`MINIO_` name the docs mention (304 `envvar` entries). 90 names were not
mentioned anywhere. Each was looked up where the server reads it.

## What

Settings the server reads, now documented:

- **`heal`** (new page `settings/heal.rst`): `bitrotscan` (`off`, `on`, `Nm`,
  N ≥ 1, month = 30 days; `internal/config/heal/heal.go:120-150`),
  `max_sleep` 250ms and `max_io` 100 (healing waits while the node serves at
  least `max_io` S3 requests, up to `max_sleep`; `cmd/background-heal-ops.go:62-99`),
  `drive_workers` (unset: a quarter of the cores or of `nr_requests`, the
  smaller, at least 4; `cmd/global-heal.go:189-207`). The subsystem exists only
  with more than one drive (`cmd/config-current.go:241-249`); so does
  `storage_class`, now said on both pages. Linked from the settings
  overview, which also lacked `api`, `etcd` and `ilm`.
- **`MINIO_SCANNER_IDLE_SPEED`** (`core.rst`): `off` removes the scanner's
  pauses whatever the speed (`cmd/xl-storage-disk-id-check.go:246-248`,
  `cmd/data-scanner.go:435,489`). Documented as environment only: see the
  code issue below.
- **`api gzip_objects`**, **`MINIO_API_SECURE_CIPHERS`** (off adds the CBC
  and non-ECDHE TLS 1.2 suites, `internal/crypto/crypto.go:32-73`,
  `cmd/utils.go:984-988`), **`MINIO_API_SELECT_PARQUET`**
  (`internal/s3select/select.go:82,453-455`) in `api.rst`; `mc sql` says that
  Parquet needs it.
- **`storage_class inline_block`** (`internal/config/storageclass/storage-class.go:280-294,414-426`:
  shard ≤ value, an eighth of it in versioned buckets; warning above 128KiB).
- **`MINIO_KMS_AUTO_ENCRYPTION`** (`kes.rst`): SSE-KMS with the default key
  for buckets without their own encryption configuration
  (`internal/bucket/encryption/bucket-sse-config.go:135-153`); no KMS = no
  start (`cmd/config-current.go:549-552`).
- **`MINIO_PROMETHEUS_OPEN_METRICS`** (`cmd/metrics-v3-handler.go:68`),
  **`MINIO_PROMETHEUS_EXTRA_LABELS`** and **`MINIO_CONSOLE_DEBUG_LOGLEVEL`**
  (passed to the Console, `cmd/common-main.go:141-160`).
- In `core.rst`: **`MINIO_PUBLIC_IPS`** (`cmd/common-main.go:808-840`),
  **`MINIO_DNS_WEBHOOK_ENDPOINT`** (`cmd/config-current.go:490-501`,
  `internal/config/dns/operator_dns.go`), **`MINIO_ROOTDRIVE_THRESHOLD_SIZE`**
  (`cmd/xl-storage.go:368-380`), **`MINIO_FS_OSYNC`**, **`MINIO_NTP_SERVER`**
  (`internal/bucket/object/lock/lock.go:138-150`), **`MINIO_UPDATE`**
  (`cmd/admin-handlers.go:96-99`), **`MINIO_SYNC_BOOT`**
  (`cmd/server-main.go:960-962,1064-1071`), **`MINIO_CERT_PASSWD`**
  (`internal/config/certs.go:68-100`); `MINIO_ARGS` under `MINIO_VOLUMES`
  (`cmd/server-main.go:246-270`).
- **`MINIO_NOTIFY_AMQP_IMMEDIATE`** (`amqp.rst`): read from the environment
  only (`internal/config/notify/parse.go:1770,1814`); not a configuration key.
- `minio server --address` / `--console-address` name `MINIO_ADDRESS` /
  `MINIO_CONSOLE_ADDRESS` (`cmd/server-main.go:71,83`).

## Live checks

On the test server and on a temporary four-drive server (aursu.15, mc aursu.8):

- `heal` defaults as documented; `bitrotscan=3m` accepted, `0m` refused
  ("minimum bitrot cycle is 1 month"); `drive_workers=0` refused;
  `heal` and `storage_class` are "unknown subsystem" on the one-drive server.
- `storage_class inline_block=64KiB` accepted.
- `scanner idle_speed=off` refused: "key 'idle_', cannot have empty value".
- `notify_amqp immediate=on` refused as a configuration key.
- `MINIO_KMS_AUTO_ENCRYPTION=on` with a static key: an object in a plain
  bucket got `aws:kms` with the default key; in a bucket with `sse-s3`
  configured, `AES256`. Without a KMS: `FATAL ... requires a valid KMS
  configuration`.
- `MINIO_UPDATE=off`: `mc admin update` "method is not allowed".
- Drives on the container's root file system were refused until they were
  separate volumes, as `MINIO_ROOTDRIVE_THRESHOLD_SIZE` describes.

## Not documented, on purpose

- Hidden `minio server` flags and their variables (`--idle-timeout`,
  `--memlimit`, `--log-dir` and the others, `cmd/server-main.go:74-196`):
  hidden in the release, as for the hidden mc flags.
- Read by nothing: `MINIO_NOTIFY_AMQP_ARGUMENTS`,
  `MINIO_IDENTITY_LDAP_USERNAME_FORMAT`, the old MySQL and PostgreSQL
  host/port/user/password/database variables.
- Internal: `MINIO_CI_CD`, `MINIO_SERVER_DEBUG`, `MINIO_DSYNC_TRACE`,
  `MINIO_OPERATOR_VERSION`, `MINIO_PCF_TILE_VERSION`,
  `MINIO_VSPHERE_PLUGIN_VERSION`.

## Not in this branch

- Old names still read, for the Deprecated Settings page: `MINIO_COMPRESS*`,
  `MINIO_CRAWLER_*`, `MINIO_SCANNER_DELAY|MAX_WAIT|CYCLE`, `MINIO_WORM`,
  `MINIO_REGION`, `MINIO_REGION_NAME`, `MINIO_ENDPOINTS`, `MINIO_IAM_OPA_*`
  and `MINIO_POLICY_OPA_*` (used when no policy plugin is set,
  `cmd/iam.go:473-485`), `MINIO_ROOTDISK_THRESHOLD_SIZE`,
  `MINIO_LOGGER_HTTP_ENDPOINT`, `MINIO_AUDIT_LOGGER_HTTP_ENDPOINT`,
  `MINIO_DELETE_CLEANUP_INTERVAL`, `MINIO_API_DISABLE_ODIRECT`,
  `api transition_workers` (`cmd/bucket-lifecycle.go:460-464`),
  `MINIO_ACCESS_KEY_FILE`, `MINIO_SECRET_KEY_FILE`.

## Code issues, reported to the minio maintainer, not changed here

- `kvFields` (`internal/config/config.go:917-938`) finds keys with
  `strings.Index(input, key+"=")`: a key that ends with another key's name
  is split. `scanner idle_speed=off` becomes `idle_` + `speed=off`.
- The DNS webhook token sets `ExpiresAt: int64(15 * time.Minute)`
  (`internal/config/dns/operator_dns.go:50`): 900000000000 seconds, a date
  some 28,000 years ahead, so the token never expires.

## Checked

- `build-pages.sh` on the build host: see the PR.
