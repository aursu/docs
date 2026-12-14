# 35 — AssumeRoleWithCertificate, identity_tls, FTP/SFTP options

Date: 2026-12-14.

These are gaps the Developers audit (note 34) found: features that aursu/minio
`RELEASE.2026-12-12T17-34-29Z.aursu.15` ships but no page described. All of
it comes from reading the code at that tag.

## What

- **`AssumeRoleWithCertificate`**, a new STS page:
  - TLS only, one leaf certificate and up to 10 intermediates
    (`cmd/sts-handlers.go:821-884`);
  - the chain is verified against `globalRootCAs` with EKU `clientAuth`
    (`:886-897`). That pool holds the system roots, the `CAs` directory and
    the server's public certificates (minio-pkg `certs/ca-certs.go:40-47`,
    `cmd/server-main.go:388-395`);
  - policy = certificate CN, which must not be empty or contain `,` `/` `\`
    `..` or control characters (`:927-937,1161-1171`);
  - duration 900 s to 365 days, default 1 h, capped by the certificate's
    `NotAfter` (`internal/config/identity/tls/config.go:58-80`,
    `cmd/sts-handlers.go:939-951`);
  - the parent user is `tls:<CN>` (`:954`).
- **TLS client certificate settings** (`identity_tls`), a new settings page:
  - `MINIO_IDENTITY_TLS_ENABLE` exists only as an environment variable
    (`tls/config.go:85-100`);
  - the server asks clients for a certificate only when the value is exactly
    `on` (`cmd/utils.go:978-981`), while the endpoint accepts any true value
    (`config.ParseBool`). The page therefore says to use `on`;
  - `skip_verify` (env `MINIO_IDENTITY_TLS_SKIP_VERIFY`) defaults to `off`,
    and MinIO warns at startup when it is on (`cmd/iam.go:409-415`).
- **`minio server --ftp`**:
  - `force-tls` refuses every command except `AUTH TLS` until the session is
    TLS (goftp.io/server/v2 v2.0.3 `session.go:213`), and needs a TLS pair
    (`cmd/ftp-server.go`);
  - the default address is `:8021`;
  - the key and certificate are the server's, not the user's.
- **`minio server --sftp`**:
  - `ssh-private-key` is the required host key (`cmd/sftp-server.go:507-518`);
  - the default address is `:8022`;
  - the trusted CA file holds no principals; the user certificates do;
  - the default `kex-algos` and `cipher-algos` are subsets of the lists
    (`:76-125`);
  - `disable-password-auth` takes true/false.
- **SFTP key login for LDAP users**:
  - the key is the `sshPublicKey` attribute, read through
    `user_dn_attributes` with the lookup bind (`cmd/sftp-server.go:244-292`);
  - a multi-valued attribute is skipped, so the key login is refused;
  - the user needs at least one policy.

## Why this way

- **The trust store is stated plainly.** With identity TLS on, a
  certificate from any CA in the operating system store whose CN equals a
  policy name obtains that policy. The page says so, rather than leaving it
  to be found out.
- **The `on`-only behaviour is documented, not changed.** The mismatch
  between the two checks is in the server code. The page names the value
  that works, and the mismatch is reported separately.

## Checked

- `build-pages.sh` on the build host: see the PR.
