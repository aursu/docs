# 37 — Server settings that no page documented

Date: 2026-12-14.

Note 36 compared the settings pages by name with what aursu/minio
`RELEASE.2026-12-12T17-34-29Z.aursu.15` prints for each configuration
subsystem. This branch documents the settings found missing. Each
environment variable name was checked against the constant the code reads,
not against the `--env` output (see "Why this way").

## What

- **API Settings** (new page): the `api` subsystem (`internal/config/api/api.go`,
  `cmd/handler-api.go:197-290`):
  - `requests_max` is divided by the node count, `auto` comes from memory,
    and a request over the limit fails at once with 429 (`:340-371`);
  - `cluster_deadline`, `cors_allow_origin`, `remote_transport_deadline`,
    `list_quorum`, `replication_priority`/`_max_workers`/`_max_lrg_workers`
    (128 MiB, `cmd/bucket-replication.go:2176`), stale uploads, delete
    cleanup, `odirect`;
  - `trusted_proxies`/`trusted_proxy_header`, as the fork's
    `docs/config/README.md` describes them.
- **Login Limit Settings** (new page): the fork's limits on failed logins
  (`internal/loginlimit/config.go`):
  - `identity_builtin` covers SFTP/FTP password logins only
    (`cmd/builtin-login-limits.go:33-36`, call sites in `cmd/sftp-server.go`
    and `cmd/ftp-server-driver.go`);
  - `identity_ldap` covers every LDAP bind (`internal/config/identity/ldap/ldap.go:308`)
    and adds `login_failure_delay`, `login_max_waiting` and `login_max_wait`;
  - the nodes share failures (`cmd/login-limit-share.go`).
- **etcd Settings** (new page), from the `etcd` subsystem help and the
  README's note on `path_prefix`.
- **Core**:
  - `site name`/`region`;
  - `drive max_timeout` (`internal/config/drive/drive.go:30-90`);
  - `scanner alert_excess_versions`/`_folders`, which send the
    `s3:Scanner:ManyVersions`/`BigPrefix` events (`cmd/data-scanner.go:551-554,976`);
  - the three batch worker waits;
  - `callhome`, which uploads health reports to SUBNET (`cmd/callhome.go:172`);
  - `subnet`.
- **Logging**: `http_timeout` (5s), `max_retry` (0 = retry without limit)
  and `retry_interval` (3s, at most 1m) for the logger and audit webhooks
  (`internal/logger/config.go:160-217,505-509`,
  `internal/logger/target/http/http.go:404-455`).
- **Notifications**:
  - Kafka `batch_commit_timeout`;
  - AMQP `publisher_confirms`, whose variable is
    `MINIO_NOTIFY_AMQP_PUBLISHING_CONFIRMS` (`internal/event/target/amqp.go:94`);
  - NATS `nkey_seed` (a seed file, `nats.go:184-190`) and
    `tls_handshake_first`.
- **Root credentials**: `MINIO_ROOT_USER_FILE`/`MINIO_ROOT_PASSWORD_FILE`,
  with a path relative to `/run/secrets/` also accepted
  (`cmd/common-main.go:600-672`). A missing file is ignored, and with no
  other credentials the server starts with `minioadmin`
  (`cmd/server-main.go:829-838`). The page warns about this.

## Why this way

- **Names come from the constants.** `mc admin config set <alias> <subsys>
  --env` derives the variable names from the keys. For four settings that
  gives names the server does not read:
  - `MINIO_BROWSER_CSP_POLICY` (read: `..._CONTENT_SECURITY_POLICY`);
  - `MINIO_BROWSER_HSTS_INCLUDE_SUBDOMAINS` (read: `..._INCLUDE_SUB_DOMAINS`);
  - `MINIO_NOTIFY_KAFKA_COMPRESSION_CODEC`/`_LEVEL` (read: `..._PRODUCER_...`);
  - `MINIO_NOTIFY_AMQP_PUBLISHER_CONFIRMS` (read: `..._PUBLISHING_CONFIRMS`).

  The pages use what the code reads. The `--env` output is reported
  separately.
- **Login limits get their own page.** The LDAP page is long, and the two
  subsystems share the keys.

## Not in this branch

- Settings read only from the environment:
  - `MINIO_STS_DURATION`, `MINIO_KMS_AUTO_ENCRYPTION`,
    `MINIO_KMS_REPLICATE_KEYID`, `MINIO_STORAGE_CLASS_INLINE_BLOCK`;
  - `MINIO_PROMETHEUS_EXTRA_LABELS`, `MINIO_PROMETHEUS_OPEN_METRICS`;
  - `MINIO_PUBLIC_IPS`, `MINIO_DNS_WEBHOOK_ENDPOINT`;
  - the `heal` subsystem, the `scanner` delay keys;
  - the flag variables (`MINIO_ADDRESS`, `MINIO_CONSOLE_ADDRESS`, ...).
- Defaults and descriptions of the settings already documented.

## Checked

- `build-pages.sh` on the build host: see the PR.
