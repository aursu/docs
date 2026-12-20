# 55 — The glossary and the integration pages

Date: 2026-12-20. Docs audit, Reference step R7: `glossary.rst` (74 terms)
and the six pages under `integrations/` (Karl's register D198-D205).

## How it was checked

Each claim was read against the code at `RELEASE.2026-12-18T14-49-06Z.aursu.18`
(aursu/minio), mc `RELEASE.2026-12-15T01-27-25Z.aursu.9`, KES
`2025-03-12T09-35-18Z.aursu.1`, Operator `v7.1.1-aursu.16` and minio-pkg
`v3.1.3-aursu.2`. The pages were also run against a throwaway single-drive
aursu.18 server on the build host:

- **AWS CLI 2.44.5.** The page's commands (`configure set`, `mb`, `cp`,
  `ls`, `rm`, `rb`) and a 40 MiB multipart upload pass, with an access key
  made by `mc admin accesskey create`.
- **NGINX 1.31.11.** The "Dedicated DNS" configuration, as printed (one
  upstream, `http`), carries S3 requests and multipart uploads. The Console
  answers under `/minio/ui/` with `<base href="/minio/ui/">` and its assets.
  A browser request to `/` gets 307 to `MINIO_BROWSER_REDIRECT_URL`.
  `mc admin trace` showed the NGINX address as the client of every request.
  After `api trusted_proxies` was set to that address, it showed the client's.
- **minio-js 8.0.7 (Node 24.24).** `presignedPutObject` still calls a
  callback, and returns a promise. A `fetch` PUT with `Content-Type` to the
  URL stores the object (200).
- **Object lock.** `mc mb -l` succeeds on one drive, the bucket gets
  versioning, and a default GOVERNANCE retention can be set on it.

Let's Encrypt facts are from letsencrypt.org: OCSP Must-Staple requests fail
from 2025-01-30, the OCSP responders were shut down on 2025-08-06, and the
default validity of 90 days falls to 64 days on 2027-02-10 and to 45 days by
2028-02-16.

## What

- **NGINX** (D198). A "Trust the Proxy" section: MinIO takes the client
  address from `X-Forwarded-For` only from the addresses in
  `MINIO_API_TRUSTED_PROXIES` (aursu/minio note 26). Without it the NGINX
  host is the client in `aws:SourceIp`, the audit log, bucket notifications
  and the login limits. The Dedicated DNS text named the `/minio` subpath
  where its configuration uses `/minio/ui`. Its `MINIO_BROWSER_REDIRECT_URL`
  example dropped the `minio.` host.
- **Certbot** (D199). `--staple-ocsp` is gone from the command: Let's Encrypt
  no longer runs OCSP. The standalone mode needs port 80 (HTTP-01), not 443.
  A new step 8 adds renewal: a script in
  `/etc/letsencrypt/renewal-hooks/deploy/` copies the files. MinIO reloads
  them when they change (`certs.Manager` watches the files) or on `SIGHUP`
  (`cmd/common-main.go`). Two typos.
- **Presigned upload** (D200). `presignedPutObject` linked to minio-go's
  API; it links to the minio-js API on this site now. The hand-written
  table of contents linked to anchors that do not exist
  (`#upload-files-using-pre-signed-urls-`, `#1-create-the-server`); it is
  removed, the page's own table of contents lists the sections.
- **AWS CLI** (D201). The page called `minioadmin` the credentials of a
  public test service. They are the default root credentials of a local
  server. The page now says to use an access key. Signature V4 is the
  default of AWS CLI version 2; the `configure set` command stays, as
  harmless.
- **Veeam** (D202). "Object locking requires erasure coding" implied that
  some deployments lack it. Every deployment is erasure coded, one drive
  included, and an object lock bucket gets versioning.
- **Spark and Hive** (D203).
  - No Kerberos in MinIO.
  - Objects are encrypted only with server-side encryption.
  - The Spark `fs.s3a.impl` class name was mangled
    (`org.apache.hadoop.spark.hadoop.fs.s3a...`).
  - `--master yarn-client` is replaced by `--master yarn --deploy-mode client`
    (deprecated since Spark 2.0).
  - `copyFromLocal` lacked its line continuation, and its heading said
    HDFS for an upload to MinIO.
  - `` `_s3a_` `` showed the underscores.
- **Glossary** (D204).
  - An erasure set has 2 to 16 drives (`setSizes`,
    `cmd/endpoint-ellipses.go`), not 4 to 16. Shards are placed in an order
    from the object name (`hashOrder`), not at random.
  - Bit rot: a GET that reads a corrupt shard queues the object for healing
    in the background (`globalMRFState.addPartialOp`). It is not healed on
    the fly. A HEAD reads metadata only.
  - Self-signed certificates do expire.
  - SSE-S3 encrypts each object with its own key, sealed by the deployment's
    one KMS key.
  - The KES server has no enclaves: they belong to a stateful server such
    as MinIO KMS (`MINIO_KMS_ENCLAVE`, the `kes --enclave` flag, the KES
    keystore's `enclave`).
  - The Operator Console was removed in Operator 6.0 (`web-app/` is in
    v5.0.15 and not in v6.0.0). The term no longer exists.
  - A single drive stores objects in MinIO's own format, not as plain files.
  - Access keys are defined by their user's policies.
  - Typos in four terms.

## Not changed

- **Operator Console** (D205). 33 mentions remain in 15 files, among them
  the OpenID steps for Kubernetes. They belong to the Operator pages (step
  O1).
- The nginx configurations keep `real_ip_header X-Real-IP` with its comment,
  and the `https`/`http` difference between the two tabs. Neither affects
  MinIO, and the printed configuration was measured as it stands.
- S3 Select, which the Spark page names, is still served
  (`SelectObjectContent` in `cmd/api-router.go`).
- The Hortonworks, Veeam and Hadoop links are live; HDP itself is end of
  life, and the page says what it was written for.
