# 11 — SDK pages: links to upstream documentation point at this site

Date: 2026-12-05.

## What

`sync-docs.sh` downloads `API.md` and `README.md` (as `quickstart.md`) of
each upstream SDK repository (minio-dotnet, -go, -java, -js, -py,
-haskell, -rust) at its latest release. Those files link to upstream's
documentation: `min.io/docs/minio/linux/developers/javascript/…` answers
404, the other `min.io/docs/…` and `docs.min.io/…` addresses redirect to
`docs.min.io/aistor`, MinIO's commercial product.

After the downloads, `sync-docs.sh` now runs
`rewrite-upstream-doc-links.py` on them. Each `min.io/docs` or
`docs.min.io` URL is rewritten by the first matching rule:

| Upstream URL | Page here |
|---|---|
| `min.io/docs/minio/{linux,container,macos,windows,kubernetes/upstream,kubernetes/openshift}/<path>` | `<path>` (this site keeps upstream's paths) |
| `docs.min.io/community/minio-object-store/<path>` | `<path>` |
| `docs.min.io/enterprise/aistor-object-store/developers/sdk/<lang>/api/` | `developers/<lang>/API.html` |
| `docs.min.io/enterprise/aistor-object-store/` | `index.html` |

The fragment is kept (`API.html#makeBucket`). If the page does not exist
in `source/`, or no rule matches, the link goes to the start page and the
script logs the URL, so new patterns show up in the build log.

Links are absolute (`https://aursu.github.io/minio/…`), not relative:
`quickstart.md` is included into `developers/<lang>/minio-<lang>.rst`
with `.. include:: … :parser: myst_parser.sphinx_`, and also built as a
page of its own, so one file ends up on two pages; and MyST turns a
relative link to a `.md` document into a cross-reference that it resolves
only for heading anchors, while the API pages' anchors are upstream's
`<a name="…">` tags. An absolute URL renders as a plain link on any page
and keeps the fragment.

**play.min.io.** Upstream's public playground answers 403 on port 443 and
does not answer on 9000. The examples are not rewritten: each downloaded
page that names `play.min.io` gets a note under its first heading saying
that the playground is closed and the examples should point at one's own
server, such as the Quickstart sandbox.

The committed Tenant CRD reference (`includes/k8s/ext-tenant-crd.md`) got
the same mapping once (9 links to `docs.min.io/community/…`).

## Checks

See the pull request: `build-pages.sh` on the build server for this
branch and `main`, links to upstream documentation counted in the HTML,
every rewritten link's page checked in the build output.

## Not changed

- `slack.min.io` (the badges), `minio-java.min.io` (Javadoc) and
  `https://min.io`: not documentation of this fork, still served.
- `play.min.io` in code and in links to the playground itself.
- `developers/go/API.html#PutObjectStreaming`: upstream's `API.md` has no
  such anchor; the link opens the page.
