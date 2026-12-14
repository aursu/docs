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
- **Access key expiry**, found while checking the edit pages:
  - `--expiry-duration` is read with `time.ParseDuration` (mc `ctx.Duration`,
    minio/cli `flag_generated.go:141-151`), which has no `d` unit and returns
    0 for a value it cannot parse. The LDAP `create`, `create-with-login`,
    `edit` pages (and the OpenID `edit` page copied from them) promised
    `#d#h#s` with `7d` and `5d12h30s`. On the test server `--expiry-duration
    7d` and `1d` created keys **without** an expiration; on `edit` mc says no
    property is edited. The pages now give the Go units, as the `mc admin
    accesskey` pages already did, and say what happens to `7d`;
  - MinIO accepts an expiration between 15 minutes and 365 days from now
    (`cmd/iam-store.go:88-89,3130-3144`); added to the `--expiry` and
    `--expiry-duration` entries of all six create/edit pages. `--expiry`
    lists the five accepted formats (mc `cmd/admin-user-svcacct-add.go:167-172`);
  - `mc admin accesskey edit` said `--expiry-duration` cannot be added to a
    key that has an `--expiry`; on the test server it replaced the date.
- **S3 API compatibility**: the CORS sentence now links the setting and the
  variable (both documented since #38).

## Live checks

On the test server (aursu/minio `RELEASE.2026-12-12T17-34-29Z.aursu.15`,
mc aursu.8 in a client container on the same network), 2026-12-15:

- `mc cors get`: "No bucket CORS configuration found.", rc 0 (`--json`:
  `"status": "not found"`); `set`, `remove`: `NotImplemented`, rc 1.
- `mc quota set --size 1MiB`: a 2 MiB object refused at once ("Bucket quota
  exceeded"); two 600 KiB objects accepted (1.2 MiB, the usage the scanner
  had not yet counted); `info`, `clear` as documented.
- `mc admin user policy`: only the direct policy (`readonly`), not the group
  one (`writeonly`); same output with `--json`; a user with a group policy
  only: "policy not found", rc 1. `mc admin policy entities --user` shows the
  group and the effective policies.
- `mc admin accesskey sts-revoke`: two AssumeRole sessions with
  `TokenRevokeType=app-1` and one with `app-2`; `--token-type app-1` ended
  both app-1 sessions, app-2 kept working; the user's long-term key stayed.
  `--self` alone: mc syntax error. A non-admin naming another user: Access
  Denied; naming themselves `--all`, or `--self --all`: done. A user whose
  policy denies `admin:RemoveServiceAccount`: `--self --all` Access Denied,
  `--self --token-type` done. Temporary credentials with `--self
  --token-type`: done.
- Expiry: see above (`7d`/`1d` no expiry, 9000h and 10m refused, 8759h and a
  date within a year accepted, edit with a date past a year refused, edit
  `--expiry-duration` over an `--expiry` date accepted).

Not checked live: OpenID and LDAP (no identity provider on the test
server). For them the pages rest on the code read above: `AssumeRoleWithWebIdentity`
and `AssumeRoleWithClientGrants` both run `AssumeRoleWithSSO`
(`cmd/sts-handlers.go:661-673`); the OpenID ID claim defaults to `sub`
(`internal/config/identity/openid/openid.go:728-737`); an OpenID session
creating its own access key gets it under its parent user with its claims
(`cmd/admin-handlers-users.go:660-705`).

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
- `--expiry-duration` is a string flag read with `ctx.Duration`: a value it
  cannot parse (`7d`) is dropped silently, and `create` makes a key without
  an expiration. The `idp ldap accesskey edit` help example has
  `---expiry-duration` (`cmd/idp-ldap-accesskey-edit.go:80`).
- Server: an expiration outside 15 minutes – 365 days is answered with
  `InternalError` (500), not a client error.
- Server: `getUserWithProvider` (`cmd/user-provider-utils.go:39-55`)
  dereferences `res` when it is nil, for an LDAP DN not in the directory
  with `validate` false (the LDAP `revoke-tokens` path).

## Not in this branch

- Group commands without a page of their own: `mc admin cluster`,
  `mc admin kms`, `mc admin user sts`, `mc idp`. Their subcommands have
  pages.
- `TokenRevokeType` is not described on the STS API pages.

## Checked

- `build-pages.sh` on the build host: see the PR.
