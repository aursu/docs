# 30 — Audit against the code: Administration, Server-Side Encryption

Date: 2026-12-14.

The fourth part of the check of the Administration section: the Server-Side
Encryption overview and the SSE-KMS, SSE-S3 and SSE-C pages, checked against
aursu/minio `RELEASE.2026-12-12T17-34-29Z.aursu.15`, aursu/mc
`RELEASE.2026-12-11T18-12-32Z.aursu.8`, KES `2025-03-12T09-35-18Z`
(aursu/minio-kes) and the KES documentation (aursu/minio-kes-docs).

## What

- **Overview**: only SSE-C requires TLS (`cmd/generic-handlers.go:451-471`);
  SSE-KMS and SSE-S3 work without it between clients and MinIO. The SSE-C tab
  no longer says the client key performs SSE-S3, and the SSE-S3 tab no longer
  names SSE-KMS.
- **SSE-KMS and SSE-S3 quickstarts**:
  - the SSE-KMS page no longer downloads the public `root.key` and
    `root.cert` of the retired play server, which do not work with the
    reader's own KES server; it asks for an identity the server's policy
    allows, as the SSE-S3 page already did;
  - both set `KES_SERVER`: without it the `kes` tool connects to
    `127.0.0.1:7373` (KES `internal/cli/env.go`);
  - the KES API paths are `/v1/key/create`, `/v1/key/generate` and
    `/v1/key/list`;
  - the SSE-KMS page sets `MINIO_KMS_KES_KEY_NAME` to the key it created;
  - bucket encryption applies to a bucket, not a prefix;
  - the SSE-S3 variables table describes the API key the sample sets, not
    key and certificate files read from variables the page never set.
- **SSE-C quickstart**:
  - `mc cp --encrypt-key` is refused by mc as deprecated; the samples use
    `--enc-c`;
  - mc refuses `=`-padded base64 keys (`cmd/encryption-methods.go:195-245`);
    the generator strips the padding and the sample key has none;
  - mc does not split `--enc-c` values on commas, so the copy sample repeats
    the flag;
  - the text names SSE-C, not SSE-S3.

## Why this way

- **`root.key` and `root.cert` stay as example file names.** The KES
  documentation still names the admin identity's files that way; the
  problem was downloading published ones, not the names.
- **The legacy `KES_*` variable names stay.** The KES tool still reads
  `KES_SERVER`, `KES_CLIENT_KEY` and `KES_CLIENT_CERT`, and the KES getting
  started guide uses them.
- **"SSE-C encrypted objects that are compressed are not compatible with
  replication" is left.** Nothing in the replication code handles
  compression separately; the statement could not be confirmed or refuted
  from the code.

## Checked

- `build-pages.sh` on the branch and on `main`: see the PR.
