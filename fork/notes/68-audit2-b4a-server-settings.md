# 68 — Second audit, batch B4a: server settings reference

Date: 2026-12-21. The second audit's non-critical findings on the reference
section are worked through in two halves. B4a holds the 45 on the `minio server`
page and the server settings reference (`reference/minio-server/settings/`).

## How each finding was checked

Against docs `main` at `d9f18d8`, MinIO `RELEASE.2026-12-20T17-23-16Z.aursu.19`,
mc `RELEASE.2026-12-21T10-46-56Z.aursu.10` and aursu/console `master`. Live on
the build host: `mc admin config set ... compression comment=` and
`storage_class comment=` (both accepted as configuration keys).

- 43 confirmed and 1 confirmed in part, fixed here. In part: the NATS examples
  already named the alias (docs #65); the environment example still lacked the
  subject, which is required.
- 1 already fixed (the NSQ examples, docs #65).

B1b normalized the `mc admin config set` examples on six notification settings
pages; MQTT, MySQL, PostgreSQL and Redis were not among them and are now.

## What changed

- **Settings the server reads differently.** `identity_ldap enable` and
  `identity_openid enable` (not `enabled`), with their environment variables;
  `MINIO_BROWSER_REDIRECT` takes `on`/`off` (`true` turns the redirect off);
  `MINIO_BROWSER_REDIRECT_URL` is a full URL, not a listen hostname;
  `compression comment` and `storage_class comment` are configuration keys, and
  `MINIO_STORAGE_CLASS_COMMENT` is read by nothing; the NATS `user_credentials`,
  `nkey_seed` and `tls_handshake_first` are environment variables only;
  `REDUCED_REDUNDANCY`; the Console sends the Prometheus token as a bearer
  token; `MINIO_OPTS` works only through the service unit's command line.
- **Constraints the server enforces.** Elasticsearch `format` is optional and
  username/password come as a pair; Kafka `batch_size` counts events and needs
  `queue_dir`, and a zero commit timeout means 30 s; MQTT `queue_dir` needs QoS 1
  or 2 and its intervals take no `d`; webhook `auth_token` is optional, one word
  becomes `Bearer TOKEN`, `queue_dir` is absolute, client cert and key come as a
  pair; NATS needs a subject; one of `MINIO_ACCESS_KEY`/`MINIO_SECRET_KEY`
  without the other stops the server; `identity_ldap` changes need a restart
  (`identity_builtin` ones do not).
- **Examples that failed.** `mc admin config set` without the alias on the
  console, identity and access plugin, OpenID, MQTT, MySQL, PostgreSQL and Redis
  pages; `host=https://...` in a PostgreSQL connection string; a PRIMARY audit
  webhook given the SECONDARY certificate variables.
- **Descriptions.** The `access` format of MySQL, PostgreSQL and Redis (rows /
  a list, no generated ID); Redis `namespace` is a hash; NATS `streaming` is STAN,
  not async publishing; `claim_prefix` and `redirect_uri` are deprecated, not
  removed; the container image does not fall back to `minioadmin`.
- **Page structure.** An empty "Batch Replication" section, a duplicated LDAP
  server address include, `identity_ldap identity_ldap comment`, a wrong label
  for the access plugin, "audit webhook" on the Kafka audit page.
