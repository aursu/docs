# 26 — Audit against the code: Operations, identity, encryption, checklists, recovery

Date: 2026-12-14.

The fourth and last part of the check of the Operations section: External
Identity Management, Data Encryption (SSE), Network Encryption (TLS),
cert-manager, the checklists, data recovery and troubleshooting, checked
against aursu/minio `RELEASE.2026-12-12T17-34-29Z.aursu.15`, aursu/mc
`RELEASE.2026-12-11T18-12-32Z.aursu.8` and aursu/operator `v7.1.1-aursu.10`.
With it all 63 Operations pages are checked.

## What

- **Configure OpenID**:
  - since aursu.14 a token's `iss` must match the discovery document's issuer
    or the configured `issuer` (`internal/config/identity/openid/jwt.go`);
    the step now says when to set `issuer`;
  - identity provider configuration is not dynamic: MinIO does not restart
    by itself, so the step restarts it with `mc admin service restart`.
- **Keycloak**: the `mc idp openid update` example lacked the `\` after
  `keycloak_admin_url`, so `keycloak_realm` ran as a separate command.
- **KES**: the Kubernetes overview no longer sends the reader to the removed
  Operator Console; the Kubernetes procedure's visible "TODO" step says what
  the Operator sets from `spec.kes` (endpoint, client certificate, key, CA,
  `MINIO_KMS_KES_KEY_NAME` from `spec.kes.keyName`); the sample's image
  comment matches the example.
- **Network Encryption (TLS)**:
  - "Manual Certificate Management" had a Keycloak `include` pasted into the
    middle of a word since upstream's single-platform rework, shown as text on
    the live page; the sentence is restored with the field
    `spec.externalCertSecret`;
  - the Operator reloads `operator-ca-tls*` secrets on change; the step now
    checks the log instead of restarting the Operator;
  - the third-party CA sections say what MinIO uses the CAs for (its own
    connections), not client certificate validation; the default path is
    `${HOME}/.minio/certs/CAs`.
- **Enable TLS** (single and multiple domains): the two "see TODO" links
  point at each other; the samples parse (`organizationName` is a list,
  `metadata` children indented, `type` under `name`); `externalCertSecret`
  spelt right.
- **Hardware checklist**: memory per request as the code computes it,
  `(1MiB + 32KiB) * <drives per erasure set> + 2 * 1MiB` (plus `2 * 10MiB`
  with legacy v1 data), against 90% of the memory limit or available memory;
  the table recomputed.
- **Software checklist**: STS needs no "MinIO support".
- **Recover after site failure**: `mc admin replicate add` must name every
  remaining peer.
- **Encrypting files**: `mc support inspect` has no `--encrypt` flag; the
  output is encrypted with a generated key unless `support_public.pem` is set.

## Why this way

- **The table from the code's formula.** The concurrent-request table is
  recomputed with the code's integer division rather than patched, so every
  cell follows the formula above it.
- **Restart as a step of its own** on the OpenID page, the same way the LDAP
  page already has it.

## Checked

- `build-pages.sh` on the branch and on `main`: see the PR.
