# 27 — Audit against the code: Administration, Console and Object Management

Date: 2026-12-14.

The first part of the check of the Administration section: the MinIO Console
pages and Object Management (versioning, locking, deletion, lifecycle,
tiering, expiration, compression), checked against aursu/minio
`RELEASE.2026-12-12T17-34-29Z.aursu.15`, the console it embeds (aursu/console
`1d4c91ddb`) and aursu/mc `RELEASE.2026-12-11T18-12-32Z.aursu.8`.

## What

- **MinIO Console**: the Documentation menu entry opens the upstream
  documentation at min.io, not this site.
- **Managing Objects**: only object locking is fixed at bucket creation;
  versioning can be enabled or suspended later from the bucket summary.
- **Managing Your Deployment** (orphan page): the Console has no Trace or
  Watch pages; the configuration menu is "Configuration".
- **Security and Access** (orphan page): Users and Groups are hidden only
  when AD/LDAP is configured, not with OpenID; policies are assigned from the
  user's or the group's page, the policy's views only list them.
- **Object Management**: Windows builds refuse `\ : * ? " | < >` in object
  names; the fork releases Linux binaries, which accept them.
- **Bucket Versioning**:
  - excluded prefixes match names that begin with the pattern;
  - mc splits the list on commas without trimming, so the samples have no
    spaces after commas, and the sample output lists one item per pattern;
  - folder exclusion is read with `mc version info`;
  - suspending is refused with object locking, with a bucket replication
    configuration and under site replication.
- **Object Locking**: `mc retention set --default` cannot be combined with
  `--recursive`; the `mc rm` sample names the bucket; `mc legalhold set`
  places a hold and `mc legalhold clear` lifts it.
- **Object Deletion**: deleting a version needs `s3:DeleteObject`;
  `s3:DeleteObjectVersion` matters only as an explicit Deny.
- **Tiering**:
  - the shared transition-rule sample lacked a `\`;
  - mc passes `--storage-class` only for S3 tiers, so the MinIO, GCS and
    Azure samples drop it and say which default applies;
  - the S3 classes are the three mc accepts: `STANDARD`,
    `REDUCED_REDUNDANCY`, `STANDARD_IA`.
- **Expiration rule**: no space after the line continuations; noncurrent
  days are an integer (`30`, not `30d`); `--expire-all-object-versions`
  needs `--expire-days`.
- **Data Compression**:
  - the samples have no spaces after commas, which the server keeps as part
    of the entry;
  - the excluded MIME types are those in the code;
  - encrypted objects are compressed only with `allow_encryption=on`.

## Why this way

- **The orphan Console pages are corrected, not removed.** The fork embeds
  the full Console, so the pages still describe it; whether to link them is a
  separate decision.
- **`--storage-class` removed rather than explained** in the MinIO, GCS and
  Azure samples: a flag that mc ignores in a copyable command misleads; the
  default that applies is stated in its place.
- **The excluded-types table follows the code as it behaves.**
  `application/x-compress` is listed in the code with a leading space and so
  never matches; the table does not list it. The code itself is not changed
  here.

## Checked

- `build-pages.sh` on the branch and on `main`: see the PR.
