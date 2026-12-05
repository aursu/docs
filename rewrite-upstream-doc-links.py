#!/usr/bin/env python3
"""Point links to upstream's documentation at the pages of this site.

Usage: rewrite-upstream-doc-links.py FILE...

sync-docs.sh runs it on the README.md (quickstart.md) and API.md files it
downloads from the upstream SDK repositories. Those files link to
min.io/docs and docs.min.io, which now answer 404 or redirect to MinIO's
commercial product (AIStor). Each such link is rewritten by the first
matching rule of LINK_MAP to an absolute URL of this site; the URL keeps its
fragment. A rewritten link whose page does not exist in source/, and a link
that no rule matches, goes to the start page and is logged, so that new
link patterns show up in the build log.

Files that name play.min.io, upstream's former public playground, get a note
under their first heading: the examples are not rewritten.
"""

import os
import re
import sys

SITE = "https://aursu.github.io/minio/"
SOURCE = os.path.join(os.path.dirname(os.path.abspath(__file__)), "source")

# (pattern, replacement): the replacement is the page path on this site,
# relative to SITE. The patterns match the URL without its fragment.
LINK_MAP = [
    # Old documentation, one tree per platform; the pages of this site
    # keep its paths.
    (r"https?://(?:www\.)?min\.io/docs/minio/"
     r"(?:linux|container|macos|windows|kubernetes/upstream|kubernetes/openshift)/"
     r"(?P<path>[^#]*)", r"\g<path>"),
    # Upstream's community documentation, same paths.
    (r"https?://docs\.min\.io/community/minio-object-store/(?P<path>[^#]*)",
     r"\g<path>"),
    # AIStor SDK API references: the API page of the same SDK here.
    (r"https?://docs\.min\.io/enterprise/aistor-object-store/developers/sdk/"
     r"(?P<lang>[a-z]+)/api/?", r"developers/\g<lang>/API.html"),
    # AIStor documentation start page ("Complete Documentation").
    (r"https?://docs\.min\.io/enterprise/aistor-object-store/?", r"index.html"),
]

UPSTREAM_URL = re.compile(
    r"https?://(?:www\.)?(?:min\.io/docs|docs\.min\.io)(?:/[^\s)\]>\"'`]*)?")

PLAY_NOTE = """
```{note}
The examples on this page use `play.min.io`, upstream MinIO's former
public playground, which is closed. Point them at your own server, for
example the local sandbox of the [Quickstart](%sindex.html)
(`http://localhost:9000`, `minioadmin` / `minioadmin`).
```
""" % SITE


def log(msg):
    print("rewrite-upstream-doc-links: %s" % msg, file=sys.stderr)


def page_exists(path):
    """path is a page of this site, e.g. developers/go/API.html or ''."""
    if path in ("", "index.html"):
        return True
    if not path.endswith(".html"):
        path = path.rstrip("/") + "/index.html"
    stem = os.path.join(SOURCE, path[: -len(".html")])
    return any(os.path.isfile(stem + ext) for ext in (".rst", ".md"))


def rewrite_url(url, where):
    trailing = ""
    while url and url[-1] in ".,;:":
        trailing = url[-1] + trailing
        url = url[:-1]
    base, sep, fragment = url.partition("#")
    for pattern, replacement in LINK_MAP:
        m = re.fullmatch(pattern, base)
        if m:
            path = m.expand(replacement)
            if page_exists(path):
                return SITE + path + sep + fragment + trailing
            log("%s: no page %s for %s, using the start page" % (where, path, url))
            return SITE + trailing
    log("%s: unmapped %s, using the start page" % (where, url))
    return SITE + trailing


def add_play_note(text):
    if "play.min.io" not in text:
        return text
    m = re.search(r"^# .*\n", text, flags=re.MULTILINE)
    at = m.end() if m else 0
    return text[:at] + PLAY_NOTE + "\n" + text[at:]


def main(paths):
    total = 0
    for path in paths:
        with open(path, encoding="utf-8") as f:
            text = f.read()
        where = os.path.relpath(path)
        count = [0]

        def repl(m):
            count[0] += 1
            return rewrite_url(m.group(0), where)

        text = UPSTREAM_URL.sub(repl, text)
        text = add_play_note(text)
        with open(path, "w", encoding="utf-8") as f:
            f.write(text)
        total += count[0]
    log("%d links to upstream documentation rewritten" % total)


if __name__ == "__main__":
    main(sys.argv[1:])
