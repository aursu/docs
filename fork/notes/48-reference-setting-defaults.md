# 48 — Reference: setting defaults against aursu.18

Date: 2026-12-19. Docs audit, Reference section, the batch "defaults and
descriptions of the documented settings" (Karl's register D168-D171).

## How it was checked

A fresh 4-drive server from the release image
`ghcr.io/aursu/minio:RELEASE.2026-12-18T14-49-06Z.aursu.18` on the build host.
For each of its 33 configuration subsystems: `mc admin config get` (the values
of a fresh server, i.e. the defaults), `mc admin config set <alias> <subsys>`
(the help with its defaults) and the same with `--env` (the variable names).
That is 286 keys; 266 of them are named by a section of the settings pages.
Every sentence of those sections that mentions a default (97 keys) was compared
with the server's value; a difference was then read in the code of the tag.

## What

- **`notify_amqp mandatory`** (D168): the page said it defaults to `on` and
  that `off` ignores delivery errors. The default is `off`
  (`internal/config/notify/parse.go:1685-1687`). The value is the AMQP
  `mandatory` flag of each publish (`internal/event/target/amqp.go:257`);
  MinIO does not read the messages a broker returns, so neither value reports
  an event that reaches no queue. The server's own help also says `on`; that
  is reported to the server's owner.
- **`tls_skip_verify` of Kafka, NATS and NSQ targets** (D169): the pages
  marked `on` (verification off) as the default. The default is `off`: the
  broker's certificate is verified. The Kafka page also said "NATS service".
- **`browser csp_policy`** (D170): the default on the page lacked the
  `script-src` and `connect-src` directives the server sends
  (`... script-src 'self' https://unpkg.com;  connect-src 'self' https://unpkg.com;`,
  copied from the server, two spaces included).
- **`identity_openid user_readable_claim` and `user_id_claim`** (D171): live
  settings without a section. They name the token claims that
  `mc idp openid accesskey ls` and `mc admin accesskey info` show as the
  user's readable name and ID (`cmd/admin-handlers-idp-openid.go:184-202`,
  `cmd/user-provider-utils.go:110-130`); the listing also selects users by
  that ID. The ID claim defaults to `sub`
  (`internal/config/identity/openid/openid.go:727-737`). Both are read from
  the environment as `MINIO_IDENTITY_OPENID_<KEY>` (`ResolveConfigParam`,
  `internal/config/config.go:1240-1300`). The server's help omits them.

Every other stated default matches the server, the default parity table of
`storage_class standard` included (`DefaultParityBlocks`). A `queue_limit` of
the notification targets reads `0` on a fresh server and the pages say
`100000`: both are right, `0` means the store's default of 100000
(`internal/store/queuestore.go:37,57`).

## Not changed

- 169 documented keys whose sections state no default: not an error, left as
  they are.
- Descriptions beyond the default (allowed values, units, effects) were not
  compared key by key in this batch.
- `MINIO_BROWSER_CONTENT_SECURITY_POLICY` was not checked live against the
  header the Console sends.
