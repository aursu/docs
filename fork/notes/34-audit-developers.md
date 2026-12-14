# 34 — Audit against the code: Developers

Date: 2026-12-14.

The Developers section, checked against aursu/minio
`RELEASE.2026-12-12T17-34-29Z.aursu.15`, aursu/operator `v7.1.1-aursu.10` and
minio-pkg `v3.1.3-aursu.1`. The SDK pages only include the quickstart and API
pages that `sync-docs.sh` fetches from the upstream SDK repositories; that
content is not fork code and is not checked here.

## What

- **FTP/SFTP**:
  - SFTP certificate login is SSH certificate authentication, not mTLS. The
    server presents only its host key (`ssh-private-key`) and has no
    certificate. `ssh-keygen -s` takes the CA *private* key. MinIO checks
    that the certificate was signed by the trusted CA and that its principals
    include the user (`cmd/sftp-server.go:345-370`);
  - `=ldap` authenticates against LDAP only. `=svc` skips LDAP and
    authenticates a service account or a built-in user (`:142-160`);
  - with LDAP configured, FTP accepts only LDAP users and service accounts,
    so built-in users cannot log in over FTP (`cmd/ftp-server-driver.go:274-290`).
    SFTP falls back to built-in users;
  - `rmdir` on a prefix deletes every object under it, and on a bucket it
    removes the bucket. This holds for both SFTP and FTP
    (`cmd/sftp-server-driver.go:318-355`, `cmd/ftp-server-driver.go:407-455`);
  - the startup lines are `MinIO FTP Server` / `MinIO FTP(Secure) Server`
    (`cmd/ftp-server.go`) and `SFTP Server listening on`
    (minio-pkg `sftp/sftp.go:167`). The FTP welcome banner carries name,
    version and licence;
  - FTP uses the server's TLS keys only when MinIO itself runs with TLS
    (`globalIsTLS`, `cmd/ftp-server.go`);
  - Kubernetes: the Operator passes the Tenant's TLS private key as the SFTP
    host key (`pkg/resources/statefulsets/minio-statefulset.go:162-171`). The
    certificate volume is mounted only when TLS sources exist (`:127-134`),
    so SFTP needs Tenant TLS. Without it MinIO exits at startup because the
    key file is missing (`cmd/sftp-server.go:510-513`). `credsSecret` is not
    a Tenant spec field in Operator v7.
- **STS**:
  - the overview now lists `AssumeRole`, `AssumeRoleWithClientGrants` and
    `AssumeRoleWithCertificate`, which the server routes
    (`cmd/sts-handlers.go:152-194`);
  - the credentials are in `Credentials`, a sibling of `AssumedRoleUser`, and
    the key is `SecretAccessKey` (`cmd/sts-datatypes.go`,
    `internal/auth/credentials.go:114-117`);
  - LDAP `DurationSeconds` accepts 900 s to 365 days (default 1 h). There is
    no JWT in LDAP (`internal/config/identity/ldap/config.go:38-42`,
    `ldap.go:345-360`);
  - WebIdentity: without `DurationSeconds` the credentials expire with the
    JWT's `exp`, and a JWT without `exp` is refused (fork note 135,
    `internal/config/identity/openid/jwt.go:119-147`). The range is 900 s to
    365 days, and `MINIO_STS_DURATION` replaces a requested duration
    (`openid.go:686-714`);
  - CustomToken: the duration defaults to the plugin's validity, which must
    be 900 s to 365 days, and MinIO takes the smaller of the two
    (`cmd/sts-handlers.go:1042-1095`,
    `internal/config/identity/plugin/config.go:353-405`). The RoleArn has the
    form `arn:minio:iam:REGION::role/idmp-ROLE_ID` (`plugin/config.go:273-293`,
    `internal/arn/arn.go`), and MinIO prints it after `IAM Roles:`
    (`cmd/iam.go:658-674`).
- **STS for Operator**:
  - the TokenReview asks for audience `sts.min.io` (`pkg/controller/sts.go:44,385-390`),
    so the default service account token is refused. The Operator's own
    example mounts a projected token with that audience
    (`examples/kustomization/sts-example`);
  - the endpoint is `https://sts.<operator-namespace>.svc.cluster.local:4223/sts/<tenant-namespace>`
    (`sts.go:38-39,267-276`, `helm/operator/templates/sts-service.yaml`);
  - `PolicyBinding` storage version is `sts.min.io/v1beta1`. `v1alpha1` is
    still served.
- **Object Lambda**: MinIO itself presigns `inputS3Url` with the caller's
  credentials, valid for one hour (`cmd/object-lambda-handlers.go:44-100`).
  The client-key variable links to its own entry.

## Why this way

- **Features are documented as the code has them, not removed.**
  `AssumeRoleWithCertificate` needs the `identity_tls` configuration, which
  no page documents. The overview names it and says it is off by default. A
  full page for it is beyond a check against the code.
- **The SFTP host key on Kubernetes is described, not changed.** The
  Operator could refuse `enableSFTP` without TLS. That is a code change and
  is reported separately.

## Checked

- `build-pages.sh` on the branch and on `main`: see the PR.
- Read from code, not run: the TLS-less SFTP start on Kubernetes and the
  refusal of the default service account token.
