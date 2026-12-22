# 77 — Third audit: accuracy report

Date: 2026-12-22. The third audit is a report of 23 findings, written against
docs `6f67d35` and today's `master` of minio, mc, operator and console. Each
finding was checked against docs `main` at `804c352`. Disputed points were
also checked on the published site and on the aursu.19 image.

## Verdicts

- 15 confirmed and fixed here.
- 2 confirmed in part and fixed here:
  - the container page opened the Console on `:9000`, which works through the
    browser redirect; it is now `:9001`, as the run command publishes;
  - the SFTP target `[minio@localhost]` was an explained placeholder and is
    now `minio.example.net`.
- 1 cosmetic: the truncated `:end-before:` marker of the OpenID comment matched
  as a substring and rendered correctly. It is completed here.
- 5 refuted:
  - **`/bin/bash` in the ubi-micro image:** the image has it.
  - **`|SUBNET|` undefined:** docutils falls back to a case-insensitive
    substitution, and the site shows "MinIO SUBNET".
  - **`mc alias set myminio/` fails:** `cleanAlias` strips the slash first.
  - **`MINIO_KMS_AUTO_ENCRYPTION` is SSE-S3:** the code sets `aws:kms`
    (`internal/bucket/encryption/bucket-sse-config.go`), as the page says;
    only a code comment says SSE-S3.
  - **the "Binary Compression" section is outdated:** the server does
    compress the binary (zstd) before it sends it to the other servers.

## What changed

- **Prometheus:** the eleven node-drive queries select `job="minio-job-node"`,
  the job the text names.
- **Upgrade pages (bare metal and Kubernetes Tenant):** both now have the
  aursu.18 and aursu.19 upgrade notes:
  - Console sign-in again; the aursu.17 `mc admin update` limit;
  - OpenID session policies; replication targets and their clocks.
- **`MC_WEB_IDENTITY_TOKEN_FILE`:** the example uses the projected token with
  the audience `sts.min.io`; the Operator refuses the default token.
- **Server settings:**
  - the compression defaults are shown without spaces, as in the code, which
    does not trim them;
  - the MQTT `reconnect_interval` refuses `d`;
  - the NATS credentials link and the `tls` delimiter are fixed;
  - a broken inline literal is fixed.
- **`mc admin update`:** one server reads the checksum file and downloads the
  binary, then sends a compressed copy to the others. Each server checks the
  checksum and fetches and checks the signature itself (`cmd/admin-handlers.go`,
  `cmd/update.go` `verifyBinary`).
- **Smaller fixes:**
  - cert-manager: `issuerRef` and the DNS name without a trailing dot;
  - decommission: "four pools", and reST emphasis instead of Markdown;
  - `dd`: the read table without `count`;
  - MQTT and NSQ: lower-case ARNs and the MQTT step numbers;
  - `ßevent`, a stray backtick, and the `copyable` class;
  - NGINX subdomain example: `https` upstreams, as its text and the other tab.
