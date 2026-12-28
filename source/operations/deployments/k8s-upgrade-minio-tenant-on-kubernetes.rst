.. _minio-k8s-upgrade-minio-tenant:

======================
Upgrade a MinIO Tenant
======================

.. default-domain:: minio

.. contents:: Table of Contents
   :local:
   :depth: 1


The following procedures upgrade a single MinIO Tenant, using either Kustomize or Helm.
MinIO recommends you test upgrades in a lower environment such as a Dev or QA Tenant, before upgrading production Tenants.

A new MinIO image restarts the MinIO servers of the Tenant once, at once.
The Operator first pulls the image on every node that runs a pod of the Tenant and checks the configuration with the new binary.
It then patches the image into every pod, and requests fail for a few seconds.
Change the image on its own: a new image together with another field of the pod template, such as a resource request, deletes every pod at once.
See :ref:`minio-k8s-operator-tenant-changes` for what each change costs, and :ref:`minio-k8s-troubleshoot-tenant-changes` if the upgrade does not reach the pods.

.. important::

   For Tenants using a MinIO Image older than :minio-release:`RELEASE.2024-03-30T09-41-56Z` running with :ref:`AD/LDAP <minio-ldap-config-settings>` enabled, you **must** read through the release notes for :minio-release:`RELEASE.2024-04-18T19-09-19Z` before starting this procedure.
   You must take the extra steps documented in the linked release as part of the upgrade procedure.

.. important::

   For Tenants upgrading from a MinIO Image older than :aursu-git:`RELEASE.2026-12-11T23-52-10Z.aursu.14 <minio/releases/tag/RELEASE.2026-12-11T23-52-10Z.aursu.14>`, you **must** read through the release notes for :aursu-git:`RELEASE.2026-12-11T23-52-10Z.aursu.14 <minio/releases/tag/RELEASE.2026-12-11T23-52-10Z.aursu.14>` before starting this procedure.
   That release refuses some requests that older releases allowed, and you must take the extra steps documented in its upgrade notes:

   - If tokens from an :ref:`OpenID <minio-external-identity-management-openid>` provider carry a different issuer than the provider's discovery document, set :envvar:`MINIO_IDENTITY_OPENID_ISSUER` in the Tenant's environment in the same change as the MinIO Image.
     Without it, sign-ins through that provider fail.
   - If you use the Keycloak vendor, check that :mc-conf:`keycloak_admin_url <identity_openid.keycloak_admin_url>` and :mc-conf:`keycloak_realm <identity_openid.keycloak_realm>` are correct.
     Keycloak 17 and later serve the Admin API without the ``/auth`` prefix.
   - If you use :ref:`site replication <minio-site-replication-overview>`, upgrade all sites in one maintenance window.
   - If you delegated the management of other users' access keys with ``admin:CreateServiceAccount`` or ``admin:UpdateServiceAccount``, add ``admin:AttachUserOrGroupPolicy`` to those policies.
   - Check restricted access keys that were edited, disabled or enabled with an older release.
     Older releases removed the session policy of such a key, and the upgrade does not restore it.
   - Before rolling back to an older MinIO Image, remove :envvar:`MINIO_IDENTITY_OPENID_ISSUER` and clear :mc-conf:`issuer <identity_openid.issuer>` if you set them.

.. important::

   For Tenants upgrading from a MinIO Image older than :aursu-git:`RELEASE.2026-12-14T23-54-00Z.aursu.16 <minio/releases/tag/RELEASE.2026-12-14T23-54-00Z.aursu.16>`, read the upgrade notes of that release before starting this procedure:

   - Audit logs written by earlier releases may hold a long-lived internode token.
     If such logs reached readers beyond the cluster's administrators, rotate the root credentials and delete or restrict the old records.
   - Custom policies need :policy-action:`s3:ForceDeleteObject` where users should keep ``mc rm --force --purge``.
   - Upgrade every MinIO server before you decommission or rebalance a pool.
   - After a decommission completes, restart without the drained pool before you switch its servers off.

.. important::

   For Tenants upgrading from a MinIO Image older than :aursu-git:`RELEASE.2026-12-18T14-49-06Z.aursu.18 <minio/releases/tag/RELEASE.2026-12-18T14-49-06Z.aursu.18>`, :aursu-git:`RELEASE.2026-12-20T17-23-16Z.aursu.19 <minio/releases/tag/RELEASE.2026-12-20T17-23-16Z.aursu.19>`, :aursu-git:`RELEASE.2026-12-24T09-32-06Z.aursu.20 <minio/releases/tag/RELEASE.2026-12-24T09-32-06Z.aursu.20>` or :aursu-git:`RELEASE.2026-12-27T10-15-53Z.aursu.21 <minio/releases/tag/RELEASE.2026-12-27T10-15-53Z.aursu.21>`, read the upgrade notes of those releases before starting. In short:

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

.. _minio-upgrade-tenant-plugin:
.. _minio-upgrade-tenant-kustomize:

Upgrade a Tenant using Kustomize
--------------------------------

The following procedure upgrades a MinIO Tenant using Kustomize and the ``kubectl`` CLI.
If you deployed the Tenant using :ref:`Helm <deploy-tenant-helm>`, use the :ref:`minio-upgrade-tenant-helm` procedure instead.

To upgrade a Tenant with Kustomize:

If the tenant was deployed with Operator Console, there are additional steps to create a base configuration file before upgrading.

If the tenant was deployed with Kustomize, the base configuration is your existing ``kustomization`` files from the original tenant deployment.

Choose a tab below depending on how the tenant was deployed:

.. tab-set::

   .. tab-item:: Operator Console-Deployed Tenant
      :selected:

      1. Create the base configuration file:

         a. In a convenient directory, save the current Tenant configuration to a file using ``kubectl get``:

             .. code-block:: shell
                :class: copyable

                kubectl get tenant/my-tenant -n my-tenant-ns -o yaml > my-tenant-base.yaml

             Replace ``my-tenant`` and ``my-tenant-ns`` with the name and namespace of the Tenant to upgrade.

             Edit the file to remove the following lines:

             - ``creationTimestamp:``
             - ``resourceVersion:``
             - ``uid:``
             - ``selfLink:`` (if present)

             For example, remove the highlighted lines:

             .. code-block:: shell
                :emphasize-lines: 2, 6, 7

                metadata:
                  creationTimestamp: "2024-05-29T21:22:20Z"
                  generation: 1
                  name: my-tenant
                  namespace: my-tenant-ns
                  resourceVersion: "4699"
                  uid: d5b8e468-3bed-4aa3-8ddb-dfe1ee0362da

         b. In the same directory, create a ``kustomization.yaml`` file with contents resembling the following:

            .. code-block:: shell
               :class: copyable

               apiVersion: kustomize.config.k8s.io/v1beta1
               kind: Kustomization

               resources:
               - my-tenant-base.yaml

               patches:
               - path: upgrade-minio-tenant.yaml

            If you used a different filename for the ``kubectl get`` output in the previous step, replace ``my-tenant-base.yaml`` with the name of that file.

   .. tab-item:: Existing Kustomized-deployed Tenant

      1. You can upgrade the tenant using the ``kustomization`` files from the original deployment as the base configuration.
         If you no longer have these files, follow the instructions in the Operator Console-Deployed Tenant tab.

2. Create a ``upgrade-minio-tenant.yaml`` file with contents resembling the following:

.. code-block:: shell
   :class: copyable
   :substitutions:

   apiVersion: minio.min.io/v2
   kind: Tenant

   metadata:
     name: my-tenant
     namespace: my-tenant-ns

   spec:
     image: ghcr.io/aursu/minio:|minio-latest|

This file instructs Kustomize to upgrade the tenant using the specified image.
The name of this file, ``upgrade-minio-tenant.yaml``, must match the ``patches.path`` filename specified in the ``kustomization.yaml`` file created in the previous step.

Replace ``my-tenant`` and ``my-tenant-ns`` with the name and namespace of the Tenant to upgrade.
Specify the MinIO version to upgrade to in ``image:``.

Alternatively, you can update the base configuration directly, according to your local procedures.
Refer to the :kube-docs:`Kustomize Documentation <tasks/manage-kubernetes-objects/kustomization>` for more information.

3. From the same directory as the above files, apply the updated configuration to the Tenant with ``kubectl apply``:

  .. code-block:: shell
     :class: copyable

     kubectl apply -k ./

  The output resembles the following:

  .. code-block:: shell

     tenant.minio.min.io/my-tenant configured

  The upgrade is done when ``status.restart.phase`` of the Tenant is ``Done``, see :ref:`minio-k8s-operator-tenant-changes-status`.


.. _minio-upgrade-tenant-helm:

Upgrade the Tenant using the MinIO Helm Chart
---------------------------------------------

This procedure upgrades an existing MinIO Tenant using Helm Charts.

If you deployed the Tenant using Kustomize, use the :ref:`minio-upgrade-tenant-kustomize` procedure instead.

1. Verify the existing MinIO Tenant installation.

   Use ``kubectl get all -n TENANT_NAMESPACE`` to verify the health and status of all Tenant pods and services.

   Use the ``helm list`` command to view the installed charts in the namespace:

   .. code-block:: shell
      :class: copyable

      helm list -n TENANT_NAMESPACE

   The result should resemble the following:

   .. code-block:: shell


      NAME            NAMESPACE         REVISION        UPDATED                                 STATUS          CHART           APP VERSION
      CHART_NAME      TENANT_NAMESPACE  1               2023-11-01 15:49:58.810412732 -0400 EDT deployed        tenant-7.1.1-aursu.16 v7.1.1-aursu.16

#. Download the Helm charts

   The fork does not publish its charts to a Helm repository.
   Clone the ``aursu/operator`` repository at the release tag of the installed Operator:

   .. code-block:: shell
      :class: copyable
      :substitutions:

      git clone --depth 1 --branch v|operator-version-stable| https://github.com/aursu/operator

   The chart's ``tenant.image`` sets the Tenant's MinIO image, ``ghcr.io/aursu/minio``.
   To upgrade MinIO, set ``tenant.image.tag`` in your ``values.yaml`` to the tag of an `aursu/minio release <https://github.com/aursu/minio/releases>`__.

#. Run ``helm upgrade``

   Upgrade the Tenant with the fork's chart and your ``values.yaml``:

   .. code-block:: shell
      :class: copyable

      helm upgrade -n TENANT_NAMESPACE \
        CHART_NAME ./operator/helm/tenant -f values.yaml

   The command results should return success with a bump in the ``REVISION`` value.

#. Validate the Tenant Upgrade

   Check that all services and pods are online and functioning normally.
   The upgrade is done when ``status.restart.phase`` of the Tenant is ``Done``, see :ref:`minio-k8s-operator-tenant-changes-status`.
