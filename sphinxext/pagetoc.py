"""Show each page's local table of contents as "On This Page".

Every page of the documentation starts with ``.. contents:: Table of
Contents``. That block lists the sections of the page, not the pages of the
site, so the fork titles it "On This Page". Only the title text changes: the
block keeps the id docutils derived from the old title (``table-of-contents``),
which the theme's scripts and styles select.
"""

from docutils import nodes

OLD_TITLE = "Table of Contents"
NEW_TITLE = "On This Page"


def rename_page_toc(app, doctree):
    for topic in doctree.findall(nodes.topic):
        if "contents" not in topic["classes"]:
            continue
        if not topic.children or not isinstance(topic[0], nodes.title):
            continue
        title = topic[0]
        if title.astext() == OLD_TITLE:
            title[:] = [nodes.Text(NEW_TITLE)]


def setup(app):
    app.connect("doctree-read", rename_page_toc)
    return {
        "version": "1.0",
        "parallel_read_safe": True,
        "parallel_write_safe": True,
    }
