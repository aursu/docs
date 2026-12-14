.. _minio-mc-idp-openid-accesskey:

===========================
``mc idp openid accesskey``
===========================

.. default-domain:: minio

.. contents:: Table of Contents
   :local:
   :depth: 2

.. mc:: mc idp openid accesskey

Description
-----------

.. start-mc-idp-openid-accesskey-desc

The :mc-cmd:`mc idp openid accesskey` commands allow you to list, modify, enable, disable, delete, or display information about the access key pairs of OpenID users.

.. end-mc-idp-openid-accesskey-desc

The :mc-cmd:`mc idp openid accesskey` commands are only supported against MinIO deployments.

These commands work against :ref:`access keys <minio-id-access-keys>` of users who authenticate to MinIO with an :ref:`OpenID provider <minio-external-identity-management-openid>`: temporary access keys from :ref:`AssumeRoleWithWebIdentity <minio-sts-assumerolewithwebidentity>` and the access keys these users create.
OpenID users create their own access keys with :mc-cmd:`mc admin accesskey create` or in the :ref:`MinIO Console <minio-console-user-access-keys>`.

The :mc-cmd:`mc idp openid accesskey` command has the following subcommands:

.. list-table::
   :header-rows: 1
   :widths: 40 60

   * - Subcommand
     - Description

   * - :mc-cmd:`mc idp openid accesskey disable`
     - .. include:: /reference/minio-mc/mc-idp-openid-accesskey-disable.rst
          :start-after: start-mc-idp-openid-accesskey-disable-desc
          :end-before: end-mc-idp-openid-accesskey-disable-desc

   * - :mc-cmd:`mc idp openid accesskey edit`
     - .. include:: /reference/minio-mc/mc-idp-openid-accesskey-edit.rst
          :start-after: start-mc-idp-openid-accesskey-edit-desc
          :end-before: end-mc-idp-openid-accesskey-edit-desc

   * - :mc-cmd:`mc idp openid accesskey enable`
     - .. include:: /reference/minio-mc/mc-idp-openid-accesskey-enable.rst
          :start-after: start-mc-idp-openid-accesskey-enable-desc
          :end-before: end-mc-idp-openid-accesskey-enable-desc

   * - :mc-cmd:`mc idp openid accesskey info`
     - .. include:: /reference/minio-mc/mc-idp-openid-accesskey-info.rst
          :start-after: start-mc-idp-openid-accesskey-info-desc
          :end-before: end-mc-idp-openid-accesskey-info-desc

   * - :mc-cmd:`mc idp openid accesskey ls`
     - .. include:: /reference/minio-mc/mc-idp-openid-accesskey-ls.rst
          :start-after: start-mc-idp-openid-accesskey-ls-desc
          :end-before: end-mc-idp-openid-accesskey-ls-desc

   * - :mc-cmd:`mc idp openid accesskey rm`
     - .. include:: /reference/minio-mc/mc-idp-openid-accesskey-rm.rst
          :start-after: start-mc-idp-openid-accesskey-rm-desc
          :end-before: end-mc-idp-openid-accesskey-rm-desc

.. toctree::
   :titlesonly:
   :hidden:

   /reference/minio-mc/mc-idp-openid-accesskey-disable
   /reference/minio-mc/mc-idp-openid-accesskey-edit
   /reference/minio-mc/mc-idp-openid-accesskey-enable
   /reference/minio-mc/mc-idp-openid-accesskey-info
   /reference/minio-mc/mc-idp-openid-accesskey-ls
   /reference/minio-mc/mc-idp-openid-accesskey-rm
