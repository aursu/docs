# 83 — `mc retention` and `mc legalhold` with Signature V2 from mc aursu.10

Date: 2026-12-24. The aursu.19 `versionchanged` on the S3 API compatibility
page says that `mc` with `--api S3v2` cannot run `mc retention` or
`mc legalhold`, which first read the bucket's `?object-lock` configuration.
That is true of mc up to aursu.9. mc `RELEASE.2026-12-21T10-46-56Z.aursu.10`
(aursu/mc #40, mc note 26) goes on to the object-level request when that read
is refused, so the object-level commands work through a V2 alias; with
`--default` they work on the bucket's configuration and still fail. The MinIO
image bundles mc aursu.11 from aursu.20.

## What changed

One sentence after the aursu.19 entry's `mc` sentence
(`s3-api-compatibility.rst`). The entry stays as the record of aursu.19.
