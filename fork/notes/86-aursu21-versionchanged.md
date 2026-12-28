# 86 — What aursu.21 changes, on the pages that document it

Date: 2026-12-28. `versionchanged:: RELEASE.2026-12-27T10-15-53Z.aursu.21`
entries, and the text of the pages whose description of aursu.20 the release
makes wrong ([release
text](https://github.com/aursu/minio/blob/master/fork/releases/aursu.21.md)).
The pins and the upgrade pages are note 85.

## Text that aursu.21 changes

- **`api odirect`** (`settings/api.rst`): `off` (also `false`, `0`,
  `disabled`), or `api disable_odirect=on`, turns O_DIRECT off; any other
  value keeps it on (aursu/minio #307, #316; read from `boolOr` and
  `config.ParseBool` in `internal/config/api/api.go` at the tag). The entry
  says what earlier releases needed.
- **NATS `ping_interval`** (`notifications/nats.rst`): a duration of at least
  one second or a number of seconds; 0 or nothing keeps the client's
  2-minute default (#306; `parseNATSPingInterval` at the tag).
- **Deprecated scanner, compression and region variables**
  (`settings/deprecated.rst`): named in a warning at start; an invalid value
  no longer fails the configuration, since none of them is read (#307;
  `cmd/config-ignored-settings.go` at the tag).
- **Force delete** (`object-delete.rst`): 503 `SlowDownWrite` without write
  quorum (#302).
- **`mc replicate backlog`**: reading it no longer discards the node's retries
  (#302).
- **The MinIO tier's region** (`transition-objects-to-minio.rst`) now names
  aursu.21: still stored and not used (the change that used it was reverted
  before the tag).

## New entries

- tier on the deployment itself refused, probe without the lock
  (`transition-objects-to-minio.rst`, #305);
- JWKS keys of unsupported types left out (`settings/iam/openid.rst`, #312);
- DeleteObjects 403 before the body, and the coming Signature V2 default
  (`s3-api-compatibility.rst`, #301, #275);
- `mc admin config set` keys only at the start or after white space
  (`mc-admin-config.rst`, #307);
- full drives count as offline ones (`erasure-coding.rst`, #304, #319);
- `FULL_OBJECT` multipart and FTP/SFTP uploads, and pre-2023-04 multipart
  objects, replicate (`bucket-replication.rst`, #303);
- buckets after a pool expansion (`baremetal-expand-minio-deployment.rst`,
  #304);
- FTP with LDAP keeps its temporary credentials (`file-transfer-protocol.rst`,
  #308);
- Console sessions renewable only with an `id_token` on refresh, and sessions
  from before the upgrade (`minio-console.rst`, console notes 38–40).

## Not documented

- The 503 of a bucket delete without one pool's write quorum (#314): no page
  documents bucket deletion's answers; the upgrade pages of note 85 carry it.
- Fixes that restore documented behaviour without changing it: bucket events
  after a failed read at startup (#313), the checksum of a copy into a
  compressed key (#302), the memory of requests to buckets that do not exist
  (#317), the FTP lockout timing (#301), revocation listings (#301), the
  Console refresh cookie (console note 38).
