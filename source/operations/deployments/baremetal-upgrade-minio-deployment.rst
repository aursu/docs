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

.. include:: /includes/linux/steps-upgrade-minio-deployment.rst