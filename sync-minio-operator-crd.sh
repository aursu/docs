#!/bin/bash
#
# Copies the Tenant CRD reference and the Operator and Tenant chart values
# from the latest aursu/operator release into source/includes/k8s/. Run it
# after an Operator release and commit the result. The CRD reference needs
# asciidoc and pandoc.
#
# Links in the copied files to upstream's documentation (min.io/docs,
# docs.min.io), which redirects to MinIO's commercial product, are pointed at
# the same pages of this documentation, and links to the Operator's docs/ at
# the fork's copy.

set -e

SITE=https://aursu.github.io/minio/

# The fork tags its releases v<upstream version>-aursu.<N>. GitHub Releases
# exist since v7.1.1-aursu.14 (2026-12-17); the tag is still read from git,
# which has every release.
latest_operator_tag() {
   git ls-remote --tags --refs https://github.com/aursu/operator 'v*-aursu.*' \
      | sed 's#.*refs/tags/##' | sort -V | tail -n 1
}

# sed -i on GNU and BSD (macOS) sed.
sed_inplace() {
   if sed --version >/dev/null 2>&1; then
      sed -i "$@"
   else
      sed -i '' "$@"
   fi
}

site_links() {
   sed_inplace \
      -e "s%https://min\.io/docs/minio/kubernetes/upstream/%${SITE}%g" \
      -e "s%https://docs\.min\.io/community/minio-object-store/%${SITE}%g" \
      -e 's%https://github\.com/minio/operator/blob/master/docs/%https://github.com/aursu/operator/blob/master/docs/%g' \
      -e 's%network-encryption\.html#self-signed-internal-and-private-certificates%network-encryption.html#self-signed-internal-private-certificates-and-public-cas-with-intermediate-certificates%g' \
      "$@"
}

main() {
   local tag raw
   tag=$(latest_operator_tag)
   raw=https://raw.githubusercontent.com/aursu/operator/${tag}
   echo "aursu/operator ${tag}"

   curl --retry 10 -fLs "${raw}/helm/operator/values.yaml" -o source/includes/k8s/operator-values.yaml
   curl --retry 10 -fLs "${raw}/helm/tenant/values.yaml" -o source/includes/k8s/tenant-values.yaml
   site_links source/includes/k8s/operator-values.yaml source/includes/k8s/tenant-values.yaml

   if [ "${1:-}" = --values-only ]; then
      return
   fi

   curl --retry 10 -fLs "${raw}/docs/tenant_crd.adoc" | asciidoc -b docbook - | pandoc -f docbook -t markdown_strict - -o source/includes/k8s/ext-tenant-crd.md

   # To make the include nicer, this strips out the top H1 and reorders all headers thereafter
   sed_inplace \
      -e 's%# API Reference%%g' \
      -e 's%minio.min.io/v2%Operator CRD v2 Reference%g' \
      -e 's%k8s-api-github-com-minio-operator-pkg-apis-minio-min-io-v2-%%g' \
      -e 's%# % %g' \
      source/includes/k8s/ext-tenant-crd.md
   site_links source/includes/k8s/ext-tenant-crd.md
}

main "$@"
