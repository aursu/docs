.. _minio-upgrade:

==========================
Upgrade a MinIO Deployment
==========================

.. default-domain:: minio

.. contents:: Table of Contents
   :local:
   :depth: 2

.. important::

   For deployments older than :minio-release:`RELEASE.2024-03-30T09-41-56Z` running with :ref:`AD/LDAP <minio-ldap-config-settings>` enabled, you **must** read through the release notes for :minio-release:`RELEASE.2024-04-18T19-09-19Z` before starting this procedure.
   You must take the extra steps documented in the linked release as part of the upgrade.

.. important::

   For deployments upgrading from a MinIO release older than :aursu-git:`RELEASE.2026-12-11T23-52-10Z.aursu.14 <minio/releases/tag/RELEASE.2026-12-11T23-52-10Z.aursu.14>`, you **must** read through the release notes for :aursu-git:`RELEASE.2026-12-11T23-52-10Z.aursu.14 <minio/releases/tag/RELEASE.2026-12-11T23-52-10Z.aursu.14>` before starting this procedure.
   That release refuses some requests that older releases allowed, and you must take the extra steps documented in its upgrade notes:

   - If tokens from an :ref:`OpenID <minio-external-identity-management-openid>` provider carry a different issuer than the provider's discovery document, set :mc-conf:`issuer <identity_openid.issuer>` right after the upgrade.
     Until then, sign-ins through that provider fail.
   - If you use the Keycloak vendor, check that :mc-conf:`keycloak_admin_url <identity_openid.keycloak_admin_url>` and :mc-conf:`keycloak_realm <identity_openid.keycloak_realm>` are correct.
     Keycloak 17 and later serve the Admin API without the ``/auth`` prefix.
   - If you use :ref:`site replication <minio-site-replication-overview>`, upgrade all sites in one maintenance window.
   - If you delegated the management of other users' access keys with ``admin:CreateServiceAccount`` or ``admin:UpdateServiceAccount``, add ``admin:AttachUserOrGroupPolicy`` to those policies.
   - Check restricted access keys that were edited, disabled or enabled with an older release.
     Older releases removed the session policy of such a key, and the upgrade does not restore it.
   - Before rolling back to an older release, clear :mc-conf:`issuer <identity_openid.issuer>` if you set it.

.. important::

   For deployments upgrading from a MinIO release older than :aursu-git:`RELEASE.2026-12-14T23-54-00Z.aursu.16 <minio/releases/tag/RELEASE.2026-12-14T23-54-00Z.aursu.16>`, read the upgrade notes of that release before starting this procedure:

   - Audit logs written by earlier releases may hold a long-lived internode token.
     If such logs reached readers beyond the cluster's administrators, rotate the root credentials and delete or restrict the old records.
   - Custom policies need :policy-action:`s3:ForceDeleteObject` where users should keep ``mc rm --force --purge``.
   - Upgrade every server before you drain or rebalance a pool.
   - A container of the release image started without root credentials stops instead of using ``minioadmin``.
   - After a decommission completes, restart without the drained pool before you switch its servers off.

.. important::

   For deployments upgrading from a MinIO release older than :aursu-git:`RELEASE.2026-12-18T14-49-06Z.aursu.18 <minio/releases/tag/RELEASE.2026-12-18T14-49-06Z.aursu.18>`, :aursu-git:`RELEASE.2026-12-20T17-23-16Z.aursu.19 <minio/releases/tag/RELEASE.2026-12-20T17-23-16Z.aursu.19>`, :aursu-git:`RELEASE.2026-12-24T09-32-06Z.aursu.20 <minio/releases/tag/RELEASE.2026-12-24T09-32-06Z.aursu.20>` or :aursu-git:`RELEASE.2026-12-27T10-15-53Z.aursu.21 <minio/releases/tag/RELEASE.2026-12-27T10-15-53Z.aursu.21>`, read the upgrade notes of those releases before starting. In short:

   - aursu.18: Console users sign in again once every server runs it; rotating the root credentials also ends every Console session.
   - aursu.18: an aursu.17 server cannot ``mc admin update`` to aursu.18; replace the binary or the image instead.
   - aursu.19: live OpenID sessions are authorized by the policy they were issued with.
   - aursu.19: upgrade replication targets as well; their clocks must be within 15 minutes of the sources'.
   - aursu.20: request bodies over a handler's limit, anonymous GET and HEAD with ``response-*`` parameters, keys holding ``__XLDIR__``, and access key changes by an access key with its own policy or an STS session with a session policy are refused.
   - aursu.20: with notification targets, each restarted server answers ``503`` to object requests until its bucket rules are loaded.
   - aursu.20: if your clients do not use Signature V2, set ``api signature_v2=off``; a later release makes it the default.
   - aursu.21: ``api odirect=off`` (or ``MINIO_API_ODIRECT=off``) now turns O_DIRECT off; check deployments that set it.
   - aursu.21: a force delete, or a bucket delete, without write quorum answers ``503`` instead of ``204``; repeat it when the drives are back.
   - aursu.21: Console sessions signed in before the upgrade are not renewed and end when their credentials expire.
   - aursu.21: aursu.22 makes ``api signature_v2=off`` the default; clients that need Signature V2 must set it to ``on`` before that upgrade.

.. include:: /includes/linux/steps-upgrade-minio-deployment.rst