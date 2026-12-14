# 29 — Audit against the code: Administration, Identity and Access Management

Date: 2026-12-14.

The third part of the check of the Administration section: the Identity and
Access Management index and its eight pages, checked against aursu/minio
`RELEASE.2026-12-12T17-34-29Z.aursu.15`, the minio-pkg it builds with
(aursu/minio-pkg `v3.1.3-aursu.1`) and aursu/mc
`RELEASE.2026-12-11T18-12-32Z.aursu.8`.

## What

- **AD/LDAP** (index and AD/LDAP page): MinIO does not look for a policy
  named after the DN. It assigns the policies attached to the user DN and the
  group DNs with `mc idp ldap policy attach`, and refuses the login when none
  is attached, unless an access management plugin is configured. A line
  continuation followed by a space in a sample is fixed.
- **MinIO Identity Management**: AD/LDAP and OIDC are not mutually
  exclusive; the server accepts both and each serves its own STS API.
- **User Management**: only AD/LDAP disables the internal IDP, not OIDC; STS
  credentials last up to 365 days, not 7.
- **Identity plugin**: the token setting is `auth_token`
  (`MINIO_IDENTITY_PLUGIN_AUTH_TOKEN`); the `mc admin config set` sample names
  the alias and no longer has a comment inside the continued command;
  `roleArn` is also a reserved claim.
- **Access management plugin**: the same sample fix.
- **Policy-Based Access Control**:
  - `consoleAdmin` also grants `kms:*`;
  - the common condition keys add `aws:groups`, `s3:signatureversion`,
    `s3:authType` and `s3:LocationConstraint`, and the content hash key is
    `s3:x-amz-content-sha256`;
  - `sts:DurationSeconds` is checked only in `Deny` statements and refuses
    the request; it does not override the requested duration, and the sample
    is a `Deny`;
  - the `mc admin` condition keys add the principal, user and group keys,
    `svc:DurationSeconds` and the AD/LDAP and OpenID variables;
  - actions the server checks but the page did not list:
    `s3:HeadBucket`, `s3:PutObjectFanOut`, `s3:ResetBucketReplicationState`,
    `admin:Decommission`, `admin:ForceUnlock`, `admin:ServiceFreeze`,
    `admin:InspectData`, `admin:ExportIAM`, `admin:ImportIAM`,
    `admin:ExportBucketMetadata`, `admin:ImportBucketMetadata`,
    `admin:ListTemporaryAccounts`, `admin:UpdatePolicyAssociation`,
    `admin:ReplicationDiff` and the five `admin:SiteReplication*` actions.

## Why this way

- **Only actions the server checks are added.** minio-pkg also defines
  actions the server never checks (most `kms:*` actions, `admin:ClusterInfo`,
  `admin:PoolInfo` and others); listing them would suggest they control
  something.
- **The bucket CORS actions are not added.** The fork answers the CORS APIs
  with placeholder handlers (`cmd/dummy-handlers.go`): the permission is
  checked, but there is no CORS configuration to control.
- **The legacy root variables admonition is left.** `MINIO_ACCESS_KEY_OLD`
  and `MINIO_SECRET_KEY_OLD` are no longer read at all; the admonition
  already tells readers not to use them.

## Checked

- `build-pages.sh` on the branch and on `main`: see the PR.
