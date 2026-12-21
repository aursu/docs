# 63 — Second audit, batch B1b: critical server, settings and operations findings

Date: 2026-12-21. The second half of the second audit's 82 critical findings on
rendered pages (B1a, note 62, held the `mc` pages): 44 findings on the
operations, administration, settings, integrations and Kubernetes pages.

## How each finding was checked

Against docs `main` at `69ba740`, MinIO `RELEASE.2026-12-20T17-23-16Z.aursu.19`,
mc `RELEASE.2026-12-21T10-46-56Z.aursu.10`, minio-pkg `v3.1.3-aursu.2`,
minio-go v7.0.90 and aursu/operator `master`. Where a setting or command could be
run, it was run on the build host: `mc admin config set` and `mc idp ldap add`
against a MinIO aursu.19 server, the container start of `minio-dev.yaml` and of
the multi-drive container example in the aursu.19 image, the policy condition
keys, `--rewind`, `mc admin bucket remote add`.

- 35 confirmed and fixed here.
- 8 already fixed by earlier PRs: the container credentials comment, `kubectl
  port-forward` and `mc alias set` (D208), the generated CRD reference (two
  findings), `systemctl restart minio` for the KES variables (D207), the sandbox
  credentials on the start page, the Spark S3A class name.
- 1 fixed at the source: the tenant chart comment on `existingSecret`
  (operator #92). The site copies `helm/tenant/values.yaml` from the Operator
  release it names, so it shows with the next Operator release.

## What changed

- **Unsafe advice.** `network-encryption.rst` called the CA of a self-signed
  certificate "the private key"; it now says to put the certificate in `CAs`
  and never a key.
- **Settings the server refuses or ignores.** `enable` (not `enabled`) for
  AD/LDAP, and `enable=off` to disable it; `lookup_bind_password`; `server_addr`
  as `host:port`; `identity_plugin` has no enable key (it is on when `url` is
  set); `api root_access`; `audit_kafka tls_client_auth` is an integer 0-4;
  broker, NSQ, AMQP and Elasticsearch addresses in the form the parser accepts
  (`host:port`, `amqp://user:password@host`, `https://user:password@host`);
  Elasticsearch needs `index`; NATS `ping_interval` takes an integer and is not
  applied (said so).
- **Commands.** Every `mc admin config set` example on the settings pages names
  the alias; their line continuations work (trailing spaces after `\`, missing
  and stray `\`, an unclosed quote). `mc replicate add` gets `--priority`, needed
  for a second rule on a bucket; the resync page names
  `s3:ResetBucketReplicationState`; `mc idp ldap policy attach` takes policies
  separated by spaces; `mc replicate add` replaces the removed `mc admin bucket
  remote add` in the site-recovery steps; `--rewind 1d2h3m4s`; `kubectl apply
  -f`; `chown /mnt/drives-{1..16}` (bash expands two dots, not three).
- **Containers.** The multi-drive container example gives the drives as paths
  (in a container `http://localhost:9000/...` makes MinIO wait for `localhost`
  forever, seen on aursu.19) and mounts the directories it creates;
  `minio-dev.yaml` and the certbot example pass root credentials, without which
  the image does not start; `minio-user-management.rst` says so.
- **Names.** `accessKey` in batch replication credentials; the
  `X-Amz-Copy-Source-Server-Side-Encryption-Customer-*` headers;
  `s3:object-lock-*` condition keys; Keycloak's token request
  (`client_credentials`, `/realms/REALM/...`) and `Authorization` header; the
  Python STS example (`Minio`, the missing comma); the Keycloak `mc idp openid
  add` line continuation.

## Not changed here

- MinIO: NATS `ping_interval` is parsed but never passed to the NATS client.
- Operator: a stray `#   existingSecret: false` line is left in the tenant chart
  comment.
