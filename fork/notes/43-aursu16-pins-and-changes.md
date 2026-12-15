# 43 — aursu.16 and Operator v7.1.1-aursu.11: release pins and the changes users notice

Date: 2026-12-15.

## What

- **Release pins.**
  - `includes/k8s/operator-values.yaml` and `tenant-values.yaml` move to
    `v7.1.1-aursu.11` and aursu.16. Each is byte-identical to the chart's
    `values.yaml` at the operator tag.
  - The two bare-metal startup examples show the aursu.16 version line, as
    `minio --version` of the image prints it.
  - The Operator upgrade page names `.11`'s default image.
- **`s3:ForceDeleteObject`** (aursu/minio #217, #232), a new policy action
  after `s3:DeleteObject`. It is checked on the object, and checked with
  `s3:DeleteObject` on `<object>/*` (`cmd/object-handlers.go:2759-2805`).
  A version ID is refused with 400 and object locking refuses it. `mc rm
  --purge` is a hidden mc flag, so it is named in the action, not given an
  entry on the `mc rm` page.
- **Pool placement of an existing object** (#219): on the expansion page, a
  new version goes to the pool that holds the object and fails with 507 when
  that pool has no room. An object in a decommissioning or rebalancing pool
  is placed by free space (`cmd/erasure-server-pool.go:640-665`,
  `SkipDecommissioned`/`SkipRebalancing`). The concepts page already limits
  free-space placement to new objects.
- **Decommission** (release notes, upgrade notes): "Upgrade Every Server
  First" with the `xl.json` exception, and an `important` box after both
  restart steps: restart without the pool before its servers go away.

## Live checks

On a temporary four-drive aursu.16 server (mc aursu.8):

- a user with `s3:DeleteObject` but not `s3:ForceDeleteObject`: `mc rm
  --force --purge` Access Denied;
- with `s3:ForceDeleteObject`: the object and `obj/nested` removed;
- an object-lock bucket: "force-delete is forbidden on Object Locking enabled
  buckets";
- a signed `DELETE` with `x-minio-force-delete: true` and a `versionId`:
  `400 InvalidArgument` "force-delete removes every version and cannot be
  combined with versionId"; without the version: 204, no version left.
  (`mc --custom-header` did not carry the header on the delete; curl did.)

Not checked live: 507 on a full pool (needs two pools, one full), the
decommission order.

## Checked

- `build-pages.sh` on the build host: see the PR.
