# 41 — Audit against the code: deprecated server settings

Date: 2026-12-15.

The Deprecated Settings page and the old variable names that docs note 40
left for it, checked against aursu/minio `RELEASE.2026-12-12T17-34-29Z.aursu.15`
and aursu/operator `v7.1.1-aursu.10`.

## What

- **No longer read**: `MINIO_ACCESS_KEY_OLD`, `MINIO_SECRET_KEY_OLD` (no
  occurrence in the server source) and `MINIO_OPERATOR_DEPLOYMENT_NAME` (none in
  the operator source). The entries now say so.
- **`MINIO_SERVER_URL` is not deprecated in the code.** The server reads it
  (`cmd/common-main.go:757-770`) and uses it:
  - as the Console's server address (`cmd/common-main.go:125-126`);
  - as the API endpoint in the startup message (`cmd/net.go:194-197`);
  - as `x-minio-origin-endpoint` in notification events (`cmd/event-notification.go:175-180`);
  - as the host of the presigned URLs sent to Object Lambda (`cmd/object-lambda-handlers.go:44-49`).

  The entry moves from the deprecated page to `core.rst`, without the
  deprecation note, and the value is described as a URL (`ParseHTTPURL`).
- **Old names still read**, a new section of the deprecated page, each
  with its replacement and which name wins:
  - `MINIO_COMPRESS`, `MINIO_COMPRESS_ENABLE`, `MINIO_COMPRESS_ALLOW_ENCRYPTION`
    (the new names win), `MINIO_COMPRESS_MIMETYPES`, `MINIO_COMPRESS_MIME_TYPES`
    (the old names win: assigned after the new one,
    `internal/config/compress/compress.go:146-168`), `MINIO_COMPRESS_EXTENSIONS`
    (its value is not applied, see below);
  - the scanner `delay`/`max_wait`/`cycle` names (no effect, see below);
  - `MINIO_REGION` (wins over `MINIO_SITE_REGION`), `MINIO_REGION_NAME`
    (ignored, see below; `internal/config/config.go:586-596`);
  - `MINIO_ENDPOINTS` (after `MINIO_ARGS` and `MINIO_VOLUMES`, `cmd/server-main.go:246-270`);
  - `MINIO_POLICY_OPA_*`, `policy_opa`, `MINIO_IAM_OPA_*` (only without a
    policy plugin URL, `cmd/iam.go:466-485`; `internal/config/policy/opa/config.go:120-136`);
  - `MINIO_ROOTDISK_THRESHOLD_SIZE` (`cmd/common-main.go:777-780`);
  - `MINIO_LOGGER_HTTP_ENDPOINT`, `MINIO_AUDIT_LOGGER_HTTP_ENDPOINT` (a legacy
    target wins over the webhook settings of the same target,
    `internal/logger/config.go:315-372,448-452`);
  - `MINIO_DELETE_CLEANUP_INTERVAL` (`internal/config/api/api.go:317-320`);
  - `MINIO_API_TRANSITION_WORKERS` / `api transition_workers` (only without
    `ilm transition_workers`, `cmd/bucket-lifecycle.go:460-464`).
- **`api odirect`** (my text in #38 was wrong): `EnableODirect: enableODirect ||
  !disableODirect` (`internal/config/api/api.go:227-234`). O_DIRECT stops only
  with `odirect` off **and** `MINIO_API_DISABLE_ODIRECT` on. `disable_odirect`
  cannot be set with `mc admin config set` (the `kvFields` issue of note 40).

## Live checks

On temporary four-drive servers (aursu.15, mc aursu.8):

- started with only `MINIO_ENDPOINTS=/d{1...4}` and no arguments;
- `MINIO_SERVER_URL=http://minio.example.net:9000`: startup message
  `API: http://minio.example.net:9000`;
- `MINIO_REGION_NAME=eu-name`: new bucket in `us-east-1`;
- `MINIO_REGION=eu-old` with `MINIO_SITE_REGION=eu-new`: bucket in `eu-old`;
- `mc admin config set a api disable_odirect=on`: "key 'disable_', cannot
  have empty value".

Not checked live: compression precedence, the scanner names, O_DIRECT,
the logger names (code only).

## Not in this branch

- `MINIO_ACCESS_KEY_FILE`, `MINIO_SECRET_KEY_FILE`: aursu.16 (#240) changes
  credential files; documented after its release.
- `MINIO_WORM` (read by nothing: `LookupWorm` has no caller),
  `MINIO_API_REQUESTS_DEADLINE` and the other deprecated `api` keys (ignored).

## Code issues, reported to the minio maintainer, not changed here

- `MINIO_REGION_NAME` is read and discarded: `env.Get(EnvRegionName, "")`
  without assignment (`internal/config/config.go:591-593`).
- `MINIO_COMPRESS_EXTENSIONS`: when set, MinIO parses `compressExtensions`
  (the new variable's value) again instead of the legacy value
  (`internal/config/compress/compress.go:138-144`).
- Deprecated scanner settings never apply: `lookupDeprecatedScannerConfig`
  fills `cfg`, then the unconditional `switch speed` overwrites `Delay`,
  `MaxWait`, `Cycle` (`internal/config/scanner/scanner.go:148-173`).
- `api odirect=off` alone does not disable O_DIRECT (`||` where `&&` was
  probably meant, `internal/config/api/api.go:233`).

## Checked

- `build-pages.sh` on the build host: see the PR.
