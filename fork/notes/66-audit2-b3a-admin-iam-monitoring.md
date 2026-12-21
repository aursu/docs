# 66 — Second audit, batch B3a: IAM, bucket notifications, external identity includes

Date: 2026-12-21. The second audit's non-critical findings on the
administration section are worked through in two halves. B3a holds 54: the
IAM pages, the monitoring pages (bucket notifications and the ten
`publish-events-to-*` pages), and the shared external identity includes.

## How each finding was checked

Against docs `main` at `14f1e35`, MinIO `RELEASE.2026-12-20T17-23-16Z.aursu.19`,
minio-pkg `v3.1.3-aursu.2` and mc `RELEASE.2026-12-21T10-46-56Z.aursu.10`. Live
on the build host against MinIO aursu.19:

- policies created with each disputed condition key and action:
  `s3:ExistingObjectTag/<key>` on `s3:DeleteObjectVersion` and
  `aws:PrincipalType` are refused, `aws:principaltype`, `aws:UserAgent`,
  `s3:versionid` on `s3:DeleteObject`, tags on `s3:GetObjectAttributes`, the KMS
  key ID on `s3:GetObject` and the CORS actions are accepted;
  `admin:ForceUnlock` and `admin:InspectData` are refused ("unsupported
  action");
- a webhook target configured as `PRIMARY` is found as
  `arn:minio:sqs::PRIMARY:webhook` and not as `...::primary:...`; the
  environment variable suffix is kept as written (`internal/config/config.go`
  `Merge`);
- `mc admin config get` prints a set `auth_token` as empty;
- `--event "s3:Scanner:*"` is refused.

All 54 findings were confirmed.

## What changed

- **Commands and settings that fail.** Every `publish-events-to-*` page said
  "an identifier of `PRIMARY`" and then used `arn:minio:sqs::primary:...`: the
  identifier is now `primary` and the pages say it is case-sensitive.
  `mc admin config get` names the alias. The MySQL table `minio-events` is not a
  valid unquoted name (`minio_events`). The PostgreSQL connection string used
  the NATS port. `s3:Scanner:*` does not exist. Policy keys and actions as the
  server accepts them (`aws:principaltype`, `aws:Referer`, `aws:UserAgent`,
  `mc replicate resync`); `admin:ForceUnlock` and `admin:InspectData` are
  marked as not accepted in a policy.
- **Requirements stated wrongly.** `format` is optional (defaults to
  `namespace`) on the Elasticsearch, MySQL, PostgreSQL and Redis pages; the
  `_ENABLE` variable is required for environment-configured NATS, NSQ and
  PostgreSQL targets; `api.sync_events` applies without a restart; secrets are
  not printed by `mc admin config get`; the identity plugin's token travels as
  a query parameter, and `maxValiditySeconds` is 900 to 31536000; the
  authorization plugin's request carries `X-Amz-*` headers only and
  `originalAction`.
- **Missing or stale reference.** Condition keys the server accepts (on
  `s3:DeleteObject`, the attributes actions, and the KMS key ID), the bucket
  CORS actions, three NATS variables, the webhook `comment`, the LDAP
  `user_dn_attributes` variable and the login limits, `mc idp ldap accesskey
  create` with the login name, `MINIO_ACCESS_KEY_OLD` and
  `MINIO_IDENTITY_PLUGIN_COMMENT` (read by nothing), `redirect_uri` and
  `claim_prefix` (deprecated, not removed), Lookup-Bind as the only LDAP mode,
  the LDAP port default `636`, the issuer error text, the policy claim
  (refused, not "no permissions").
- **Dead text.** The include section on `jwks_url` (removed from MinIO, and
  included by no page).

## Not changed here

- MinIO: `ForceUnlockHandler` and `InspectDataHandler` check
  `admin:ForceUnlock` and `admin:InspectData`, but minio-pkg's list of
  supported admin actions lacks both, so no policy can grant them.
