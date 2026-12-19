# 52 — The server pages against aursu.17 and aursu.18

Date: 2026-12-20. Docs audit, Reference step R5: what aursu.17 and aursu.18
changed for clients and administrators, and the release lines of the
bare-metal pages (Karl's register D182-D188).

## How it was checked

The release texts `fork/releases/aursu.17.md` and `aursu.18.md` of aursu/minio
at `RELEASE.2026-12-18T14-49-06Z.aursu.18`, and its notes 175, 177-181 and
184-186, were read item by item against the docs. Error codes come from
`cmd/api-errors.go`, the startup output from `cmd/server-startup-msg.go` and
`cmd/server-main.go`. The startup output was taken from the aursu.18 image on
the build host, once without a TTY (as under systemd) and once with one,
with the default credentials, in a throwaway container without a network.
A browser request to the API port of the audit server answered 307 to the
Console port.

## What

- **Request signing** (D182). The docs said nothing about what aursu.17 and
  aursu.18 refuse. `reference/s3-api-compatibility.rst` gains a "Request
  Signing" section: unsigned `x-amz-*` (aursu.17) and `x-minio-*` (aursu.18)
  headers on Signature V4, repeated headers, the presigned Signature V2
  limits, `?replication` in the V2 signature, `POST` policy uploads (no
  `versionId` or `x-minio-source-*` from outside the form, SSE-C with
  SSE-S3/SSE-KMS refused), and the proxy/CDN warning (CloudFront's
  `X-Amz-Cf-Id`). All are `400 AccessDenied` (`ErrUnsignedHeaders`) except the
  V2 query cases (`AuthorizationQueryParametersError`).
- **Object Lock** (D183). `object-retention.rst`: a write naming the
  `versionId` of a GOVERNANCE version needs the bypass header and
  `s3:BypassGovernanceRetention` (note 181); a new "Keys Ending in `/`"
  section describes the null version of such keys, the refusal with
  `ObjectLocked`, GOVERNANCE treated like COMPLIANCE there, the one allowed
  rewrite of an empty folder marker, and multipart uploads to `__XLDIR__`
  names (note 180).
- **Fan-out** (D184). `s3:PutObjectFanOut` said MinIO checks it "not
  `s3:PutObject`"; since aursu.18 every entry needs both, with its own tags,
  meets the signed policy's conditions, and one refusal refuses the form
  with 403 (note 184, CVE-2026-55801). The form's own key still needs
  `s3:PutObjectFanOut` only.
- **Console session keys** (D185). `settings/console.rst` gains a "Session
  Keys" section (derived from the root credentials and the deployment ID;
  rotation ends sessions; forgeable with `minioadmin`; sign in again after
  the upgrade, restart every node first; note 185, CVE-2026-113466).
  `minio-user-management.rst` says root rotation ends Console sessions.
- **Self-update** (D186). `MINIO_UPDATE=off` also closes the internode
  verify/commit routes; `mc admin update` gains the case of an install that
  fails on one node (no restart, the others keep the new binary on disk).
  The rest of aursu.18's update changes were documented in note 49.
- **Bundled mc** (D187). The `s3:ForceDeleteObject` entry named the mc of
  the aursu.16 image as one that refuses the action; it now adds that the
  images from aursu.17 on bundle mc aursu.9.
- **Startup output** (D188). Seven samples showed upstream's old format:
  `Status:`, `Console:`, `Command-line:` and `Documentation:` with
  `docs.min.io` links, and the old default-credentials warning. They show
  aursu.18's format now: `WebUI:`, `CLI:` and `Docs:` with the fork's site,
  the root credentials and the `mc alias set` line only where a TTY is
  attached (a terminal, `podman/docker run -dt`), not in the `journalctl`
  samples, and the new warning. The text after them names the `WebUI`
  block. The release line of the RHEL and Ubuntu bare-metal banners is
  aursu.18.

## Not changed

- The internode token fix (note 182) changes no setting the docs describe.
- The release lines in the samples go stale with every release; they are
  literal text in code blocks, where the `|minio-latest|` substitution does
  not apply.
- The `versionadded`/`versionchanged` lines that name aursu.14 and aursu.16
  date when something changed and stay.
