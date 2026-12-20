# 58 — What aursu.19 changes, on the pages that document it

Date: 2026-12-20. Step 4 of the aursu.19 move: `versionchanged::
RELEASE.2026-12-20T17-23-16Z.aursu.19` entries where the release changes
documented behaviour. The sources are the release text
(aursu/minio `fork/releases/aursu.19.md`) and the merged code of
aursu/minio #258-#272.

## Where

- **Policy conditions** (`policy-based-access-control.rst`, after the list of
  global condition keys), #264. A condition sees the value the server acts on:
  lock mode and legal hold in upper case, remaining retention days for header
  retention, canonical version ID (also in DeleteObjects), `AES256`, the KMS key
  as ID and ARN, `s3:x-amz-content-sha256` for every V4 request but POST. OpenID
  claims no longer replace values or `aws:username`.
- **COMPLIANCE and legal hold** (`object-retention.rst`), #261 and #270.
  Replica writes are refused unless they copy the version onto itself; that
  copy is metadata-only and refused with SSE-C.
- **Replication permissions** (`includes/common-replication.rst`, remote user
  tab), #260. The `x-minio-source-*` and timestamp headers need the replicate
  rights. Times beyond the target's clock plus 15 minutes (`globalMaxSkewTime`)
  or before 1970 are refused. Targets are upgraded too.
- **Replication of encrypted objects** (same include), #270. Replicated
  retention, legal hold and tag changes are metadata-only. Earlier SSE-KMS data
  stored in plain text stays so until replicated again in full.
- **OpenID JWT claim flow** (`oidc-access-management.rst`), #267. A session
  keeps the policies it was issued with (`sessionPolicies` in `cmd/iam.go`).
  Access keys still follow the latest login.
- **OpenID `config_url`** (`settings/iam/openid.rst`), #262. The JWKS is
  replaced on each fetch, refreshed when older than 5 minutes, and a bad set
  keeps the last good one.
- **`mc admin accesskey sts-revoke` and `mc idp ldap accesskey sts-revoke`**,
  #265 and #271. These are the mc commands for the admin API
  `/revoke-tokens`: there is no `mc admin user revoke-tokens`
  (mc aursu.9 says "`revoke-tokens` is not a recognized command"). The changes:
  - 403 for another user from a caller limited to their own sessions;
  - every server drops the sessions;
  - sessions are read from storage.
- **`mc admin accesskey create --expiry-duration`**, #265. An expiry out of
  range is 400 (`XMinioAdminInvalidArgument`), not 500.
- **Request signing** (`s3-api-compatibility.rst`), #258. The V2 row now
  covers V2 in the `Authorization` header, with the unsigned subresources
  listed from `unsignedSubresources` in `cmd/signature-v2.go`. The entry says
  which mc and SDK calls fail on V2.

## Not changed

- Mentions of aursu.18 and earlier releases. These are history.
- #259 (the Azure tier secret in `mc admin tier ls`). No page claims tier
  listings show or hide it.
- #263 (`mc admin config set` help). The settings pages already document the
  keys.
