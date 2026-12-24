# 81 — What aursu.20 changes, on the pages that document it

Date: 2026-12-24. `versionchanged:: RELEASE.2026-12-24T09-32-06Z.aursu.20`
entries where the release changes documented behaviour, and the pages whose
text said what aursu.19 does. The sources are the release text
(aursu/minio `fork/releases/aursu.20.md`) and the code at the tag; the
console's from aursu/console notes 32 and 33 at `8e3e663ab`, the console the
tag builds with.

## Where

- **Key rotation** (`batch-framework-job-keyrotate.rst`), #291. The warning
  that `createdAfter` and `createdBefore` work the other way round becomes a
  `versionchanged`: they select as named, as in batch replication. `kmskey`
  selects the objects sealed under the key (before, every object), and the KMS
  context is used (before, dropped). Checked in `cmd/batch-rotate.go`.
- **Batch expire** (`batch-framework-job-expire.rst`), #278. A new "Object
  Lock" section: locked versions are kept, `retainVersions: 0` keeps a key with
  any locked version whole, one version per call. A kept version shows in
  `mc admin trace --call batch-expiration` (`TraceBatchExpire`).
- **Policies** (`policy-based-access-control.rst`):
  - `aws:groups` of internal users (#294), `s3:versionid` in canonical form
    (#286), `s3:signatureversion` of POST forms (#275), after the aursu.19
    block on condition values;
  - `sts:DurationSeconds` compares the lifetime the session gets, also without
    a requested duration (#294, `cmd/sts-handlers.go`);
  - `admin:RemoveUserFromGroup` is checked for removing members (#279);
  - `admin:ForceUnlock` and `admin:InspectData` can be named (#286): the "MinIO
    does not accept this action" lines become `versionchanged`.
- **Access keys** (`minio-user-management.rst`), #275. Restricted credentials
  manage no access keys; how to review keys created earlier.
- **Bucket notifications** (`bucket-notifications.rst`), #288. A new "Server
  startup" section: the 503 until the bucket rules are loaded, held only with
  targets (`loadingNotifications`).
- **S3 API compatibility** (`s3-api-compatibility.rst`):
  - request bodies read whole within limits, `EntityTooLarge` (#277, #298);
    POST forms with Object Lock fields (#275); the Signature V2 switch;
  - anonymous `response-*` refused (#279), under "Object APIs";
  - bucket sub-resources get 501 (#295), under the unsupported bucket
    operations.
- **Object names** (`thresholds.rst`), #283. A new "Reserved Names" section:
  keys holding `__XLDIR__` are refused.
- **The Signature V2 setting** (`settings/api.rst`), #275. A new entry for
  `api signature_v2` / `MINIO_API_SIGNATURE_V2`, from
  `internal/config/api/help.go`: default `on`, `off` refuses V2 in the header,
  presigned URLs and POST forms.
- **Console sessions** (`settings/console.rst`, `minio-console.rst`, the
  Keycloak include for Kubernetes). SSO sessions are renewed with the
  provider's refresh token, at most `MINIO_BROWSER_SESSION_DURATION` from
  sign-in (12 hours when unset), which accepts days; the logout revokes the
  session's credentials. The pages said that a session ended with the access
  token and that `7d` was ignored. `MINIO_STS_DURATION` still takes precedence
  (`cmd/common-main.go`).
- **Text that named aursu.19 as the current release**: the NATS
  `ping_interval` (`nats.rst`) and the MinIO tier region
  (`transition-objects-to-minio.rst`) now name aursu.20. Neither code path
  changed between the two tags.

## Not changed

- The `mc` access key pages that say "the `mc` in the MinIO image up to
  aursu.19": still true, since aursu.20 bundles mc aursu.11.
- The certificate sign-in (#279), FTP and SFTP identities (#280), nested keys
  named like UUIDs (#292) and the metrics fixes (#290): the pages do not
  describe the behaviour that changed.
- #281's refusal of signed header values with a tab or non-ASCII white space
  was withdrawn before the tag (#298): aursu.20 behaves as aursu.19 there.
- The release pins and upgrade pages: a separate PR (note 80).
