# 42 — aursu.16: key rotation filters and root credential files

Date: 2026-12-15.

aursu/minio `RELEASE.2026-12-14T23-54-00Z.aursu.16` changed two behaviours
that the docs described for aursu.15 (#34, #38).

## What

- **Key rotation** (#238, `cmd/batch-rotate.go`): `newerThan` and `olderThan`
  are `xtime.Duration`, as in the replicate and expire jobs, so days and
  weeks parse (minio-pkg `xtime/time.go:34-45`). The filter takes `kmskey`
  as well as `kmskeyid` and refuses a job that names different keys under
  the two (`UnmarshalYAML`). The page gives `#d#h#s` with the replicate
  page's examples, says that both names work, and keeps the aursu.15
  behaviour in `versionchanged` notes. The template paragraph no longer
  says to rewrite the durations and the key name. It now says to replace
  the placeholders: an unchanged template fails on `"date"`.
- **Root credential files** (#240, `cmd/common-main.go:664-745`,
  `cmd/server-main.go:837-841`):
  - a missing file is listed, and the server refuses the default credentials while one is;
  - an empty file stops the server;
  - a missing file with credentials from elsewhere is not an error.

  The warning says so, with the aursu.15 behaviour in a `versionchanged` note.
  `MINIO_ACCESS_KEY_FILE` and `MINIO_SECRET_KEY_FILE` (left out of #42 for
  this) are described next to the root files. They set the same variables
  and are read first, so the root files win (`loadEnvVarsFromFiles`). The
  page also names the four defaults of the image (`Dockerfile.release:92-95`).

## Live checks

aursu.16 image (mc aursu.8 inside):

- no credentials: `FATAL Refusing to start with the default credentials ...
  these credential files are not there: MINIO_ACCESS_KEY_FILE=access_key, ...`;
- `MINIO_ROOT_USER`/`MINIO_ROOT_PASSWORD` set: starts;
- empty `/run/secrets/access_key`: `FATAL Unable to validate credentials
  inherited from the secret file(s): Invalid credentials`;
- no `_FILE` variables and no credentials: starts on `minioadmin` with the
  warning (unchanged);
- four-drive server with a static KMS key: a keyrotate job with
  `newerThan: "7d"` and `kmskey` started and completed. With `kmskey` and
  `kmskeyid` naming different keys it was refused ("filter: kmskey and
  kmskeyid name different keys"). The unchanged `mc batch generate`
  template was refused on its `"date"` placeholder.

Not checked live: weeks (`2w`).

## Noted for the minio maintainer

- An empty credential file stops the server with "Invalid credentials";
  the reason ("names an empty file") is in the wrapped error and not shown.
- The keyrotate filter conflict is answered as an internal error (500).

## Checked

- `build-pages.sh` on the build host: see the PR.
