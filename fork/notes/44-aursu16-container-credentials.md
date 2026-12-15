# 44 — aursu.16: container examples set root credentials; mc aursu.9

Date: 2026-12-15.

## What

The aursu.16 image does not start without root credentials: it names
`/run/secrets/access_key` and `secret_key` by default (`Dockerfile.release:92-95`)
and refuses the default credentials while a named file is missing (aursu/minio
#240, docs note 42). Examples that ran the image with no credentials stopped:

- the Sandbox tab of the front page (`index.rst`): `docker run` now sets
  `MINIO_ROOT_USER`/`MINIO_ROOT_PASSWORD` to `minioadmin`, as the aursu/minio
  README does since #241; the box says the image does not start without them;
- the Keycloak tutorial, step 6: the same for `podman run`;
- the Console page's sandbox note: the credentials are the ones the sandbox
  command sets;
- the shared environment-file example (`includes/common/common-deploy.rst`,
  used by the container and Linux pages): without the credentials the binary
  uses `minioadmin:minioadmin` and the image does not start.

Also:

- `s3:ForceDeleteObject` (docs note 43): mc before aursu/mc
  `RELEASE.2026-12-15T01-27-25Z.aursu.9` refuses a policy file that lists it
  in the `--policy` commands; the aursu.16 image bundles mc aursu.8.
- The Windows gMSA example in the container quickstart lacked the `\` after
  `--security-opt`, so the command ended there.

Not changed: the container deployment and KES examples (they set the
credentials) and the Object Lambda page (it runs the binary, which still
falls back to `minioadmin` without `_FILE` variables).

## Live checks

aursu.16 image:

- the new sandbox command starts (with the default-credentials warning);
  `mc alias set myminio ... minioadmin minioadmin` and `mc mb` work;
- the Keycloak step's `server /mnt/data` with the two variables starts;
- the bundled mc aursu.8: `mc admin accesskey create --policy` with
  `s3:ForceDeleteObject` fails with "unsupported action 's3:ForceDeleteObject'".

## Checked

- `build-pages.sh` on the build host: see the PR.
