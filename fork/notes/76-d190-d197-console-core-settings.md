# 76 — Console and core settings: D190–D197

Date: 2026-12-21. These are the last open findings of the first settings
audit (register D190–D197, found 2026-12-16 against aursu.16). Each was checked
again against MinIO `RELEASE.2026-12-20T17-23-16Z.aursu.19` and console
`master`.

## Already fixed

Batch B4a of the second audit (docs #70, note 68) fixed some of them and left
the register behind:

- D190: `on`/`off`, default `on`;
- D191: in large part;
- D193: the bearer token;
- D196: the empty "Batch Replication" section;
- D197: the `comment` directive.

## What changed

- **D190** (`MINIO_BROWSER_REDIRECT`): its two lines sat one space left of the
  directive's body. They are now inside it.
- **D191** (`MINIO_BROWSER_REDIRECT_URL`): the URL is also the `WebUI:` address
  of the startup message and the base of the OpenID Connect callback
  `<URL>/oauth_callback` (`cmd/net.go` `getConsoleEndpoints`,
  `cmd/common-main.go`). MinIO does not start with an invalid value.
- **D192** (`MINIO_LOG_QUERY_URL`): this is not a PostgreSQL service that
  MinIO writes to. It is a log search service that the Console queries with
  `GET <URL>/api/query?token=<TOKEN>&q=reqinfo` (console
  `api/user_log_search.go`). `MINIO_LOG_QUERY_AUTH_TOKEN`, which MinIO passes
  on (`cmd/common-main.go`), is now documented.
- **D193** (`MINIO_PROMETHEUS_AUTH_TOKEN`): it takes effect only with
  `MINIO_PROMETHEUS_URL`.
- **D194** (`referrer_policy`): the eight valid values; any other is refused
  (`internal/config/browser/browser.go`).
- **D195** (`MINIO_DOMAIN`): a comma-separated list. MinIO does not start with
  an invalid domain name or with one domain under another (`cmd/common-main.go`).
- **D197** (compression): the rule from `excludeForCompression`
  (`cmd/object-api-utils.go`):
  - extension **or** MIME type;
  - both lists empty means every object;
  - excluded types never;
  - encrypted objects only with `allow_encryption`.

  `comment` is the generic key of every subsystem.
