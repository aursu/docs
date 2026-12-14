.. _minio-mc-idp-openid-accesskey-ls:

==============================
``mc idp openid accesskey ls``
==============================

.. default-domain:: minio

.. contents:: Table of Contents
   :local:
   :depth: 2


.. mc:: mc idp openid accesskey list
.. mc:: mc idp openid accesskey ls


Description
-----------

.. start-mc-idp-openid-accesskey-ls-desc

The :mc:`mc idp openid accesskey ls` displays a list of OpenID users and their access key pairs.

.. end-mc-idp-openid-accesskey-ls-desc

:mc:`mc idp openid accesskey ls` is also known as :mc:`mc idp openid accesskey list`.

This command works against :ref:`access keys <minio-id-access-keys>` of users who authenticate to MinIO with an :ref:`OpenID provider <minio-external-identity-management-openid>`: temporary access keys from :ref:`AssumeRoleWithWebIdentity <minio-sts-assumerolewithwebidentity>` and the access keys these users create.

The output groups the users by OpenID configuration.
Without a configuration name or :mc-cmd:`~mc idp openid accesskey ls --all-configs`, the command lists the default configuration only.

.. tab-set::

   .. tab-item:: EXAMPLE

         The following example returns a list of OpenID users and their access keys on the ``minio`` :ref:`alias <alias>`:

      .. code-block:: shell
         :class: copyable

         mc idp openid accesskey ls minio/

      If the authenticated user does not have the ``admin:ListUsers`` permission, the example command returns the access keys of the authenticated user only.

   .. tab-item:: SYNTAX

      The command has the following syntax:

      .. code-block:: shell
         :class: copyable

         mc [GLOBALFLAGS] idp openid accesskey ls         \
                                          ALIAS[:CFGNAME] \
                                          [--all]         \
                                          [--all-configs] \
                                          [--self]        \
                                          [--svcacc-only] \
                                          [--temp-only]   \
                                          [--users-only]  \
                                          [USER] ...


      - Replace ``ALIAS`` with the :ref:`alias <alias>` of a MinIO deployment configured for OpenID integration.
      - Replace ``CFGNAME`` with the name of an OpenID configuration, as :mc-cmd:`mc idp openid ls` shows it.
      - Replace ``USER`` with the user to list: the value of the user's ID claim (by default ``sub``) or the user's internal name, as the output of this command shows it.
        You may list multiple users by separating each with a space.

      .. include:: /includes/common-minio-mc.rst
         :start-after: start-minio-syntax
         :end-before: end-minio-syntax


Parameters
~~~~~~~~~~

.. mc-cmd:: ALIAS
   :required:

   The :ref:`alias <alias>` of the MinIO deployment configured for OpenID.
   Append ``:CFGNAME`` to list the users of the named OpenID configuration instead of the default one.

   For example:

   .. code-block:: none

         mc idp openid accesskey ls minio:keycloak

.. mc-cmd:: --all
   :optional:

   List all access keys for all OpenID users.
   Requires the ``admin:ListUsers`` permission.

   Mutually exclusive with :mc-cmd:`~mc idp openid accesskey ls --self` and with a list of users.

.. mc-cmd:: --all-configs
   :optional:

   List the users of all OpenID configurations.

.. mc-cmd:: --self
   :optional:

   List access keys for the currently authenticated user.

.. mc-cmd:: --svcacc-only
   :optional:

   Output only service account access keys.

   Mutually exclusive with :mc-cmd:`~mc idp openid accesskey ls --temp-only` and :mc-cmd:`~mc idp openid accesskey ls --users-only`.

.. mc-cmd:: --temp-only
   :optional:

   Output only temporary access keys.

   Mutually exclusive with :mc-cmd:`~mc idp openid accesskey ls --svcacc-only` and :mc-cmd:`~mc idp openid accesskey ls --users-only`.

.. mc-cmd:: --users-only
   :optional:

   Output only the users, without their access keys.

Examples
~~~~~~~~

List All Access Keys
++++++++++++++++++++

The following command returns all OpenID users of the default configuration and their access keys on the ``minio`` deployment.

.. code-block:: shell
   :class: copyable

   mc idp openid accesskey ls minio

.. note::

   If the user does not have the ``admin:ListUsers`` permission, the command returns a list of access keys for the authenticated user only.

List Access Keys of Every OpenID Configuration
++++++++++++++++++++++++++++++++++++++++++++++

The following command returns the OpenID users of all configurations and their access keys.

.. code-block:: shell
   :class: copyable

   mc idp openid accesskey ls minio --all-configs

List Temporary Access Keys
++++++++++++++++++++++++++

The following command returns the OpenID users with their temporary access keys only.

.. code-block:: shell
   :class: copyable

   mc idp openid accesskey ls minio --temp-only

List a User's Access Keys
+++++++++++++++++++++++++

The following command returns the access keys of the user whose ``sub`` claim is ``8f1c2a9e`` on the ``minio`` deployment.

.. code-block:: shell
   :class: copyable

   mc idp openid accesskey ls minio/ 8f1c2a9e

Global Flags
~~~~~~~~~~~~

.. include:: /includes/common-minio-mc.rst
   :start-after: start-minio-mc-globals
   :end-before: end-minio-mc-globals


Behavior
--------

S3 Compatibility
~~~~~~~~~~~~~~~~

.. include:: /includes/common-minio-mc.rst
   :start-after: start-minio-mc-s3-compatibility
   :end-before: end-minio-mc-s3-compatibility
