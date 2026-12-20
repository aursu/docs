#!/bin/bash
#
# build-pages.sh: build the HTML documentation published at
# https://aursu.github.io/minio/ (the aursu/aursu.github.io workflow calls it).
#
# Usage: ./build-pages.sh OUTPUT_DIR
#
# Needs: python3 with requirements.txt installed, node and npm, curl, git, jq,
# csplit, ex (vim), asciidoc and pandoc. Runs from the repository root. The
# steps follow the Makefile's "mindocs" target:
#   1. source/conf.py from source/default-conf.py;
#   2. the latest aursu/minio and aursu/minio-kes release tags, the Operator
#      version, the metrics lists (from aursu/minio) and the SDK API pages,
#      fetched as the upstream build does; the chart values and the CRD
#      references of that Operator release;
#   3. the theme's CSS and JS (gulp);
#   4. sphinx-build -b html.

set -euo pipefail

log() { printf '%s build-pages: %s\n' "$(date -u +%H:%M:%S)" "$*" >&2; }

# Latest release tag of a GitHub repository, from the releases/latest redirect.
# A repository without releases redirects to its releases page instead: that
# is an error, not a version.
latest_tag() {
   local url
   url=$(curl --retry 10 -Ls -o /dev/null -w '%{url_effective}' "https://github.com/$1/releases/latest")
   case $url in
      */releases/tag/*) printf '%s\n' "${url##*/releases/tag/}" ;;
      *) log "no release in $1 (releases/latest led to ${url})"; return 1 ;;
   esac
}

# Latest aursu/operator release tag, v<upstream version>-aursu.<N>: the
# highest such tag in git. The releases have GitHub Releases too (since
# 2026-12-17), but a Release appears only when the release workflow has run;
# the tag is there from the push.
latest_operator_tag() {
   git ls-remote --tags --refs https://github.com/aursu/operator 'v*-aursu.*' \
      | sed 's#.*refs/tags/##' | sort -V | tail -n 1
}

# The Operator release the site names (configure), for sync_content.
OPERATOR_TAG=

configure() {
   local minio kes operator k8s_floor
   cp source/default-conf.py source/conf.py

   minio=$(latest_tag aursu/minio)
   kes=$(latest_tag aursu/minio-kes)
   OPERATOR_TAG=$(latest_operator_tag); operator=${OPERATOR_TAG#v}
   k8s_floor=$(curl --retry 10 -Ls "https://raw.githubusercontent.com/aursu/operator/v${operator}/testing/kind-config-floor.yaml" \
      | grep -F -m 1 'node:v' | awk -F: '{print $3}')
   log "aursu/minio ${minio}, KES ${kes}, Operator ${operator}, Kubernetes floor ${k8s_floor}"

   sed -i -e "s|MINIOLATEST|${minio}|g" -e "s|KESLATEST|${kes}|g" -e "s|OPERATOR|${operator}|g" -e "s|K8SFLOOR|${k8s_floor}|g" source/conf.py
}

sync_content() {
   log "metrics lists from aursu/minio"
   ./sync-minio-server-docs.sh
   rm -f xx[0-9][0-9]
   log "SDK API pages"
   ./sync-docs.sh
   log "chart values and CRD references from aursu/operator ${OPERATOR_TAG}"
   OPERATOR_TAG=${OPERATOR_TAG} ./sync-minio-operator-crd.sh
}

build_assets() {
   log "theme CSS and JS"
   npm ci --no-audit --no-fund
   npx gulp
}

build_html() {
   log "sphinx-build into $1"
   sphinx-build -b html -t mindocs -j auto -w build-pages.log source "$1"
}

main() {
   local out=${1:?usage: $0 OUTPUT_DIR}
   cd "$(dirname "$0")"
   configure
   sync_content
   build_assets
   build_html "$out"
   log "done: $(find "$out" -name '*.html' | wc -l) pages"
}

main "$@"
