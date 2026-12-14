# 39 — Audit against the code: Reference, mc commands without a page

Date: 2026-12-15.

The commands of aursu/mc `RELEASE.2026-12-11T18-12-32Z.aursu.8` that note 38
found without a reference page. Text from the release binary's `--help` on
the build host; behaviour from the mc source and from aursu/minio
`RELEASE.2026-12-12T17-34-29Z.aursu.15`.

## What

- **`mc quota` is current, not deprecated.** The four pages lived in
  `reference/deprecated/` with "deprecated in RELEASE.2024-07-31T15-58-33Z".
  The released mc has `mc quota set|info|clear` as a visible command
  (`cmd/quota-main.go:28-36`, `cmd/main.go:511`), and the server checks the
  hard quota on every write (`cmd/bucket-quota.go:103-140`, called from
  `cmd/object-handlers.go:1967`, `cmd/object-multipart-handlers.go:738` and
  others). The pages move to `reference/minio-mc/` without the deprecation
  notes; the four rows leave the deprecated table; `mc quota` joins the mc
  command table. `default-conf.py` redirects the four old URLs (the
  `sphinx_reredirects` rule the site already uses for `mc admin top`).
- **`mc cors set|get|remove`**: new pages. MinIO keeps no CORS
  configuration per bucket: `PutBucketCors` and `DeleteBucketCors` answer
  `NotImplemented`, `GetBucketCors` answers `NoSuchCORSConfiguration`
  (`cmd/dummy-handlers.go:170-245`). CORS follows `api cors_allow_origin`
  (`cmd/handler-api.go:121-125`). The pages say so in an `important` box:
  the commands are for other S3 services.
- **`mc idp openid accesskey`** and `ls`, `info`, `edit`, `enable`,
  `disable`, `rm`: new pages. `info`, `edit`, `enable`, `disable` and `rm`
  run the same code as the LDAP commands (`commonAccesskeyInfo`,
  `commonAccesskeyEdit`, `enableDisableAccesskey`, `commonAccesskeyRemove`),
  so their pages follow the LDAP pages. `ls` differs: `ALIAS[:CFGNAME]`,
  `--all-configs`, users given by ID claim or internal name
  (mc `cmd/idp-ldap-accesskey-list.go:123-170`; server
  `cmd/admin-handlers-idp-openid.go:34-240`, default configuration only
  unless `allConfigs`). Linked from `mc idp openid`, the mc command table,
  and `mc admin accesskey` (which sent OpenID users to the Console only).
- **`mc admin accesskey sts-revoke`** and **`mc idp ldap accesskey
  sts-revoke`**: new pages. Server: `cmd/admin-handlers-users.go:2009-2091`
  and `cmd/iam-store.go:2049-2087` (only temporary accounts of the parent
  user, all or those whose `tokenRevokeType` claim matches). The token type
  is the `TokenRevokeType` parameter of any STS call
  (`cmd/sts-handlers.go:60`, set in `AssumeRole`, `AssumeRoleWithSSO`,
  `AssumeRoleWithLDAPIdentity`, `AssumeRoleWithCertificate`,
  `AssumeRoleWithCustomToken`). mc requires exactly one of `--all` or
  `--token-type`, also with `--self` (`cmd/admin-accesskey-sts-revoke.go:103-118`),
  so the examples use `--self --all`.
- **`mc admin user policy`**: new page. It merges the policies attached to
  the user directly (`GetUserInfo().PolicyName`) and prints one JSON
  document; group policies are not included; no direct policy is an error
  (`cmd/admin-user-policy.go:74-100`).
- **LDAP access key pages**, wrong text found while copying them:
  - `edit`: the syntax block said `accesskey rm`; `KEY` was "the access key
    to delete"; the example had `---expiry-duration`; `--policy` said
    "if not specified, the account uses the same policy as the authenticated
    user", but without `--policy` the key keeps its policy
    (`cmd/idp-ldap-accesskey-edit.go:133-143`);
  - `info`: `KEY` was "the access key to delete".
- **S3 API compatibility**: the CORS sentence now links the setting and the
  variable (both documented since #38).

## Code issues, reported to the mc maintainer, not changed here

- `mc idp ldap accesskey sts-revoke` calls `RevokeTokens` (builtin
  provider), not `RevokeTokensLDAP` (`cmd/idp-ldap-accesskey-sts-revoke.go:77`;
  madmin `user-commands.go:926-933`). The user is not looked up in LDAP: a
  short username, as in the command's own example, matches no token and the
  command still reports success. The page says to give the DN as MinIO
  stores it.
- The `--help` examples `sts-revoke ALIAS --self` (without `--all` or
  `--token-type`) fail the command's own syntax check.
- `mc idp openid accesskey enable|disable` help says "LDAP access key"
  (`cmd/idp-openid-accesskey-enable.go:41`, `-disable.go:41`).

## Not in this branch

- Group commands without a page of their own: `mc admin cluster`,
  `mc admin kms`, `mc admin user sts`, `mc idp`. Their subcommands have
  pages.
- `TokenRevokeType` is not described on the STS API pages.

## Checked

- `build-pages.sh` on the build host: see the PR.
