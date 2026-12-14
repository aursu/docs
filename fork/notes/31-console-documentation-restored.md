# 31 — The Console documentation restored

Date: 2026-12-14.

Upstream cut the Console documentation in May and June 2025 (`6da905b`,
`f08b2d6`), after MinIO `RELEASE.2025-05-24T17-08-30Z` reduced the embedded
Console to an object browser. The fork embeds the full Console again (note
06), but only the version notes said so; the instructions stayed cut.
Alexander asked to restore them (2026-12-14). Every restored passage was
checked against the Console the fork embeds, aursu/console `1d4c91ddb954`
(aursu/minio `go.mod:290`).

## What

- **MinIO Console page**: login with AD/LDAP, OpenID and STS credentials
  (the `Other Authentication Methods` list with `Use STS`); the "Available
  Tasks" section; Security and Access and Managing Your Deployment back in
  the navigation (no longer `:orphan:`).
- **Managing Objects**: legal hold and retention actions; the Creating
  Buckets and Managing Buckets subsections, with the tabs the Console has:
  Summary, Events, Replication (hidden under site replication), Access,
  Anonymous.
- **Object locking, retention and versioning**: a MinIO Console tab next to
  the CLI for creating a bucket with object locking, bucket-default
  retention, legal hold, and enabling and suspending versioning.
- **Identity**: access keys from the Console for internal, AD/LDAP and
  OpenID users; policies from the Console; creating users in the Console.
- **KES**: a MinIO Console tab for bucket-default SSE-KMS.
- **AD/LDAP and Keycloak procedures**: a MinIO Console tab for configuring
  AD/LDAP (baremetal) and Keycloak (baremetal and the Tenant Console on
  Kubernetes), and the SSO login on Kubernetes.
- **Monitoring, installation, configuration, `mc admin accesskey create`**:
  the sentences pointing to the Console for metrics, administration,
  configuration settings and OpenID access keys.

## Why this way

- **Corrected while restoring, not copied back.** The removed text described
  the Console of early 2025. It now matches the embedded Console: a bucket
  row opens its management view (no `Manage` button or gear icon); the
  retention and versioning settings are edit icons in the bucket summary;
  the encryption key is chosen from a `KMS Key ID` list; access keys are a
  top-level `Access Keys` entry; the settings are under `Configuration`.
- **The Console does not restart the server itself.** Upstream said the
  Console restarts the deployment after an AD/LDAP change; it shows "The
  instance needs to be restarted" with a `Restart` button
  (`web-app/src/screens/Console/Console.tsx`). The restored text says so,
  also in the baremetal AD/LDAP steps that already carried the old claim.
- **AD/LDAP users have no separate login button.** They use the
  username and password prompt; the server enables LDAP login in the
  embedded Console (`cmd/common-main.go:168`).
- **No screenshots.** The images in `source/images/minio-console/` date
  from November 2022 and January 2023, before the Console's redesign; they
  would show a different interface.
- **Not restored.** The quickstart includes upstream also trimmed
  (`includes/{container,k8s,linux}/quickstart.rst`) are not included by any
  page; the Console descriptions of lifecycle, tiering and site replication
  that upstream removed in November 2024 (#1373) stay removed, as the
  embedded Console has none of them. Several step files upstream changed
  are not included by any page in the fork either and are left as they are.
- **One sample fixed in passing.** The KES CLI sample created the alias
  `local` and then used `ALIAS/encryptedbucket`; it uses
  `local/encryptedbucket` now.

## Checked

- `build-pages.sh` on the branch and on `main`: see the PR.
