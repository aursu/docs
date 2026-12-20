#!/bin/bash
#
# Copies the Operator and Tenant chart values and the CRD references (Tenant,
# PolicyBinding) of an aursu/operator release into source/includes/k8s/.
# build-pages.sh runs it with OPERATOR_TAG set to the release the site names;
# without it, the latest release is used. The CRD references need asciidoc and
# pandoc.
#
# Links in the copied files to upstream's documentation (min.io/docs,
# docs.min.io), which redirects to MinIO's commercial product, are pointed at
# the same pages of this documentation, and links to the Operator's and KES's
# upstream repositories at the forks.

set -eo pipefail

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

# The specific upstream pages first: the generic rule after them maps the
# rest of min.io/docs to the same path on this site.
site_links() {
   sed_inplace \
      -e "s%https://min\.io/docs/minio/kubernetes/upstream/operations/install-deploy-manage/deploy-minio-tenant\.html\(#[a-z-]*\)\{0,1\}%${SITE}operations/deployments/k8s-deploy-minio-tenant-on-kubernetes.html%g" \
      -e "s%https://min\.io/docs/minio/kubernetes/upstream/operations/installation\.html%${SITE}operations/deployments/kubernetes.html%g" \
      -e "s%https://docs\.min\.io/minio/k8s/reference/minio-operator-reference\.html#minio-operator-yaml-reference%${SITE}developers/sts-for-operator.html%g" \
      -e "s%https://min\.io/docs/minio/kubernetes/upstream/%${SITE}%g" \
      -e "s%https://docs\.min\.io/community/minio-object-store/%${SITE}%g" \
      -e 's%https://github\.com/minio/operator/blob/master/examples/kes-secret\.yaml%https://github.com/aursu/operator/blob/master/examples/kustomization/tenant-kes-encryption/kes-configuration-secret.yaml%g' \
      -e 's%https://github\.com/minio/operator/blob/master/docs/%https://github.com/aursu/operator/blob/master/docs/%g' \
      -e "s%https://github\.com/minio/kes/wiki/Configuration#policy-configuration%${SITE}kes/tutorials/configuration/#policy-configuration%g" \
      -e 's%https://github\.com/minio/kes\([")]\)%https://github.com/aursu/minio-kes\1%g' \
      -e 's%network-encryption\.html#self-signed-internal-and-private-certificates%network-encryption.html#self-signed-internal-private-certificates-and-public-cas-with-intermediate-certificates%g' \
      "$@"
}

# A Python that has the asciidoc module. Debian's and Ubuntu's asciidoc
# command runs "python3 -m asciidoc" with the python3 of PATH, which in a
# virtualenv or under actions/setup-python is not the system's.
asciidoc_python() {
   local python
   for python in python3 /usr/bin/python3; do
      if "${python}" -c 'import asciidoc' 2>/dev/null; then
         printf '%s\n' "${python}"
         return
      fi
   done
   echo "no Python with the asciidoc module (Debian, Ubuntu: apt-get install asciidoc-base)" >&2
   return 1
}

# The value of a Go string constant: go_constant FILE NAME.
go_constant() {
   sed -n "s/^const $2 = \"\(.*\)\"\$/\1/p" "$1"
}

# crd_reference ADOC MD GROUP: converts docs/ADOC of the release into MD.
#
# The descriptions are in table cells, which asciidoc renders in a process of
# their own that gets only the attributes of the command line: a line naming an
# attribute the document defines ({minio-image}, {kes-image}) is dropped. The
# two are given here, from the release's default images, as plain text: that
# process is started through the shell, which would run `backquotes`.
#
# The page's "# API Reference" goes, the headings move up one level, and the
# type anchors lose the package prefix (#tenantspec).
crd_reference() {
   local adoc=$1 md=$2 group=$3 prefix
   prefix=k8s-api-github-com-minio-operator-pkg-apis-$(printf '%s' "${group}" | tr './' '--')-

   curl --retry 10 -fLs "${raw}/docs/${adoc}" \
      | PYTHONWARNINGS=ignore::SyntaxWarning "${python}" -m asciidoc \
           -a "minio-image=${minio_image}" -a "kes-image=${kes_image}" \
           -b docbook -o - - \
      | pandoc -f docbook -t markdown_strict - -o "${md}"

   sed_inplace \
      -e '/^# API Reference$/d' \
      -e 's%^#\(#*\) %\1 %' \
      -e "s%${prefix}%%g" \
      "${md}"

   # A string type's heading is "Name (string)", so its anchor is
   # #name-string; the links to it name #name.
   local types type anchor
   types=$(sed -n 's/^## \([A-Za-z0-9]*\) (string)$/\1/p' "${md}")
   while read -r type; do
      [ -n "${type}" ] || continue
      anchor=$(printf '%s' "${type}" | tr '[:upper:]' '[:lower:]')
      sed_inplace -e "s%(#${anchor})%(#${anchor}-string)%g" -e "s%\"#${anchor}\"%\"#${anchor}-string\"%g" "${md}"
   done <<<"${types}"
   # TenantList has no section (its type lacks the +kubebuilder:object:root
   # marker that the generator looks for): the link to it becomes text.
   sed_inplace -e 's%\[TenantList\](#tenantlist)%TenantList%g' "${md}"

   site_links "${md}"
}

main() {
   local tag constants python
   tag=${OPERATOR_TAG:-$(latest_operator_tag)}
   raw=https://raw.githubusercontent.com/aursu/operator/${tag}
   echo "aursu/operator ${tag}"

   curl --retry 10 -fLs "${raw}/helm/operator/values.yaml" -o source/includes/k8s/operator-values.yaml
   curl --retry 10 -fLs "${raw}/helm/tenant/values.yaml" -o source/includes/k8s/tenant-values.yaml
   site_links source/includes/k8s/operator-values.yaml source/includes/k8s/tenant-values.yaml

   if [ "${1:-}" = --values-only ]; then
      return
   fi

   python=$(asciidoc_python)

   constants=$(mktemp)
   curl --retry 10 -fLs "${raw}/pkg/apis/minio.min.io/v2/constants.go" -o "${constants}"
   minio_image=$(go_constant "${constants}" DefaultMinIOImage)
   kes_image=$(go_constant "${constants}" DefaultKESImage)
   rm -f "${constants}"
   if [ -z "${minio_image}" ] || [ -z "${kes_image}" ]; then
      echo "no DefaultMinIOImage or DefaultKESImage in ${raw}/pkg/apis/minio.min.io/v2/constants.go" >&2
      return 1
   fi

   crd_reference tenant_crd.adoc source/includes/k8s/ext-tenant-crd.md minio.min.io/v2
   crd_reference policybinding_crd.adoc source/includes/k8s/ext-policybinding-crd.md sts.min.io/v1beta1
}

main "$@"
