# 28 — Audit against the code: Administration, Monitoring

Date: 2026-12-14.

The second part of the check of the Administration section: the monitoring
index, Bucket Notifications and the ten notification target pages, checked
against aursu/minio `RELEASE.2026-12-12T17-34-29Z.aursu.15` and aursu/mc
`RELEASE.2026-12-11T18-12-32Z.aursu.8`.

## What

- **Bucket Notifications**:
  - the event list adds the events the server accepts but the page did not
    name: `s3:ObjectAccessed:Attributes`, `s3:ObjectRemoved:DeleteAllVersions`,
    `s3:ObjectRemoved:NoOP`, `s3:LifecycleDelMarkerExpiration:Delete`
    (no wildcard selects it), `s3:Scanner:LargeVersions` and `s3:Scanner:*`;
  - `s3:Scanner:ManyVersions` fires at 100 versions by default, not 1,000;
    both scanner thresholds name their environment variables;
  - the global events are `s3:BucketCreated:*` and `s3:BucketRemoved:*`;
  - the 100000-event queue exists only when `QUEUE_DIR` is set.
- **All target pages**: the restart step is step 2, not a second step 1.
- **AMQP**: the client library is `rabbitmq/amqp091-go`; the samples that set
  every setting include `publisher_confirms`.
- **MQTT**: the update sample used the AMQP settings and is replaced with the
  MQTT ones; the add sample lacked two line continuations; durations accept
  `s`, `m` and `h`, not `d`.
- **Kafka**: the samples include `sasl`, which turns SASL on, and the batch
  and compression settings; the update sample's broker list is `host:port`
  without a scheme or spaces.
- **NATS**: the JetStream setting is `jetstream`, not `nats_jetstream`; the
  update step names `subject` as required.
- **NSQ, Redis**: the addresses are `host:port` without a scheme; Redis has a
  `user` setting for ACL authentication; the update steps name `topic` and
  `key` as required.
- **PostgreSQL**: the connection string sample's `host` has no scheme.
- **Elasticsearch**: the client is `elastic/go-elasticsearch` v7, which
  refuses Elasticsearch 6.x and earlier; the update step names `index` as
  required.

## Why this way

- **Samples that claim to set every setting are completed, not reworded.**
  The pages say the sample sets all settings; adding the missing keys keeps
  that true, and each key is one the server accepts in `mc admin config set`.
- **Environment-only variables are not added.** `MINIO_NOTIFY_AMQP_IMMEDIATE`,
  `MINIO_NOTIFY_NATS_NKEY_SEED` and similar are read from the environment but
  refused by `mc admin config set`; they belong to the reference pages, which
  are checked later.
- **`format` stays in the "minimum" lists** although it defaults to
  `namespace`: setting it is harmless, and the change stays minimal.

## Checked

- `build-pages.sh` on the branch and on `main`: see the PR.
