# 12 — MinIO aursu.14: the OpenID issuer setting and the upgrade steps

Date: 2026-12-12.

## What

aursu/minio `RELEASE.2026-12-11T23-52-10Z.aursu.14` is a security release.
Its release notes list steps that an administrator takes around the
upgrade. The pages did not show the new setting or the steps.

- **OpenID settings reference** (`reference/minio-server/settings/iam/openid.rst`):
  a new entry "Issuer" (`MINIO_IDENTITY_OPENID_ISSUER`,
  `identity_openid issuer`) after "Config URL", in the form of the other
  entries. Its text (`includes/common-minio-external-auth.rst`,
  `start-minio-openid-issuer`) has a `versionadded`:
  - what the `iss` check accepts, and when the setting is needed;
  - the matching rules;
  - the `400` answer;
  - what releases before aursu.14 do with the setting, and how to clear it
    before a rollback.
- **Keycloak Admin URL** (the same include): Keycloak 17 and later serve the
  Admin API without the `/auth` prefix. A `versionchanged` says what the
  periodic check does with a wrong URL or realm before and after aursu.14.
- **Upgrade pages** (`baremetal-upgrade-minio-deployment.rst`,
  `k8s-upgrade-minio-tenant-on-kubernetes.rst`): an `important` block next to
  upstream's block for `RELEASE.2024-04-18T19-09-19Z`, in the same words. It
  links the aursu.14 release notes and lists their upgrade steps: the
  issuer, the Keycloak settings, site replication in one window, delegated
  access key management, restricted access keys, the rollback. The
  Kubernetes page sets the issuer as `MINIO_IDENTITY_OPENID_ISSUER` in the
  Tenant's environment, in the same change as the image.

## Why this way

- The form follows upstream's for release-specific changes:
  `versionadded` and `versionchanged` with the release name on a setting, an
  `important` block at the top of the upgrade procedure that points at the
  release notes. This site already does so for the fork's releases
  (`mc-update.rst`, `settings/console.rst`).
- The upgrade pages list the steps and do not repeat the release notes. The
  client-visible changes (requests now refused, POST fan-out, access keys)
  stay in the release notes, which the block links.
- On Kubernetes the environment variable is set with the image, so the new
  servers start with it. A value set with `mc admin config set` after the
  upgrade leaves a window in which sign-ins through the provider fail.

## Sources

- aursu/minio `fork/releases/aursu.14.md` (the GitHub Release text):
  "Upgrade notes" and "Changes you may notice".
- aursu/minio `docs/sts/web-identity.md`, "Token issuer (`issuer`)".
