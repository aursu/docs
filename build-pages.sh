#!/bin/bash
#
# build-pages.sh: build the HTML documentation published at
# https://aursu.github.io/minio/ (the aursu/aursu.github.io workflow calls it).
#
# Usage: ./build-pages.sh OUTPUT_DIR
#
# Needs: python3 with requirements.txt installed, node and npm, curl, git, jq,
# csplit and ex (vim). Runs from the repository root. The steps follow the
# Makefile's "mindocs" target:
#   1. source/conf.py from source/default-conf.py;
#   2. the latest aursu/minio release tag, the KES and Operator versions, the
#      metrics lists (from aursu/minio) and the SDK API pages, fetched as the
#      upstream build does;
#   3. the theme's CSS and JS (gulp);
#   4. sphinx-build -b html.

set -euo pipefail

log() { printf '%s build-pages: %s\n' "$(date -u +%H:%M:%S)" "$*" >&2; }

# Latest release tag of a GitHub repository, from the releases/latest redirect.
latest_tag() {
   curl --retry 10 -Ls -o /dev/null -w '%{url_effective}' "https://github.com/$1/releases/latest" | sed 's#.*/releases/tag/##'
}

# Latest aursu/operator release tag: the fork tags its releases
# v<upstream version>-aursu.<N> without GitHub Release objects, so
# releases/latest does not see them.
latest_operator_tag() {
   git ls-remote --tags --refs https://github.com/aursu/operator 'v*-aursu.*' \
      | sed 's#.*refs/tags/##' | sort -V | tail -n 1
}

configure() {
   local minio kes operator k8s_floor
   cp source/default-conf.py source/conf.py

   minio=$(latest_tag aursu/minio)
   kes=$(latest_tag minio/kes)
   operator=$(latest_operator_tag); operator=${operator#v}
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
