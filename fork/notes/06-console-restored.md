# 06 — The Console pages say the fork restored the full Console

Date: 2026-12-01.

## What

- `source/administration/minio-console.rst`: the
  `versionchanged:: RELEASE.2025-05-24T17-08-30Z` note now says it was
  upstream MinIO that reduced the embedded Console to an object browser. A
  second note, `versionchanged:: RELEASE.2026-11-24T06-24-34Z.aursu.1`, says
  the fork embeds the full Console again: the administration pages of
  Console v1.7.6, built from aursu/console. The first sentence of the page
  adds "and administering it".
- `source/reference/minio-server/settings/console.rst`: the same two notes.
  "Some of the settings on this page may no longer be relevant" is replaced
  by: in the fork the settings apply.

## Why

Alexander asked for it (2026-12-01). The pages told readers of the fork's
documentation that the Console is only an object browser, and that admin
work needs `mc admin`. That is upstream's state since
RELEASE.2025-05-24T17-08-30Z. The fork's first release,
`RELEASE.2026-11-24T06-24-34Z.aursu.1`, embeds the full Console again
(aursu/minio note 12, aursu/minio `fork/releases/aursu.1.md`).

## Alternatives rejected

- **Delete the upstream note.** Readers who come from upstream MinIO, or
  who run an upstream release, need to know why their Console looks
  different. Both notes together explain it.
