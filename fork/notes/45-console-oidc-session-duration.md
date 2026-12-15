# 45 — Console session duration, with OpenID sign-in

Date: 2026-12-15. Raised by Hans (aursu/console C2, OIDC refresh, planned for
aursu.17) for Crytek's console SSO going live.

## What

- **Settings, Console, "Session Duration"** (`MINIO_BROWSER_SESSION_DURATION`):
  - The default of `12h` holds for a sign-in with a user name and password.
    An OpenID (SSO) session lasts as long as the provider's access token, at
    least 15 minutes and at most 12 h (console
    `pkg/auth/idp/oauth2/provider.go:290-308`). With Keycloak's default access
    token of 5 minutes, that means a sign-in every 15 minutes.
  - The unit `d` is gone. The Console parses with `time.ParseDuration`
    (`pkg/auth/token/config.go:27-33`), and a value it cannot parse, such as
    `7d`, is dropped.
  - `MINIO_STS_DURATION` takes precedence (server `cmd/common-main.go:175-180`).
    It also replaces `DurationSeconds` of every `AssumeRoleWithWebIdentity`
    (`internal/config/identity/openid/openid.go:687`), not only the Console's.
- **Console page:** one sentence on the SSO session duration.
- **Keycloak on Kubernetes, the sign-in step:** the 15-minute effect, and
  `MINIO_BROWSER_SESSION_DURATION` in the Tenant's `spec.env`.

`CONSOLE_STS_DURATION`, which the server sets for the embedded Console, is
not documented as a user setting. It is overwritten when either `MINIO_*`
variable is set, and `MINIO_BROWSER_SESSION_DURATION` is the documented
variable, narrower than `MINIO_STS_DURATION`.

After aursu.17 (console C2, OIDC refresh) the SSO part is updated again.

## Live checks

aursu.16 image, Console sign-in with a user name and password
(`POST /api/v1/login`), the `Max-Age` of the session cookie:

- not set: `43200` (12 h);
- `7d`: `43200` (dropped, the default applies);
- `8h`: `28800`.

Not checked live: the OpenID path (no identity provider on the test host).
It rests on the code above.

## Checked

- `build-pages.sh` on the build host: see the PR.
