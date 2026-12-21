.. _minio-mc-idp-ldap-accesskey-sts-revoke:

====================================
``mc idp ldap accesskey sts-revoke``
====================================

.. default-domain:: minio

.. contents:: Table of Contents
   :local:
   :depth: 2


.. mc:: mc idp ldap accesskey sts-revoke


Description
-----------

.. start-mc-idp-ldap-accesskey-sts-revoke-desc

:mc:`mc idp ldap accesskey sts-revoke` revokes the temporary access keys that the :ref:`Security Token Service <minio-security-token-service>` issued to a user: all of them, or those of one token type.

.. end-mc-idp-ldap-accesskey-sts-revoke-desc

Use it for :ref:`AD/LDAP users <minio-external-identity-management-ad-ldap>`. For MinIO-managed users, use :mc:`mc admin accesskey sts-revoke`.

The token type is the value of the ``TokenRevokeType`` parameter the client sent with the STS request (``AssumeRole``, ``AssumeRoleWithWebIdentity``, ``AssumeRoleWithClientGrants``, ``AssumeRoleWithLDAPIdentity``, ``AssumeRoleWithCertificate`` or ``AssumeRoleWithCustomToken``).
MinIO records it in the issued credentials.
Revoking by type ends the sessions of one application of the user and leaves the others working.

The command does not affect the user's long-term access keys.

.. tab-set::

   .. tab-item:: EXAMPLE

      The following example revokes all temporary access keys of the user ``uid=bobfisher,ou=people,dc=min,dc=io`` on the ``minio`` deployment:

      .. code-block:: shell
         :class: copyable

         mc idp ldap accesskey sts-revoke minio uid=bobfisher,ou=people,dc=min,dc=io --all

   .. tab-item:: SYNTAX

      The command has the following syntax:

      .. code-block:: shell
         :class: copyable

         mc [GLOBALFLAGS] idp ldap accesskey sts-revoke \
                          ALIAS                         \
                          [USER | --self]               \
                          [--all | --token-type TYPE]

      - Replace ``ALIAS`` with the :ref:`alias <alias>` of a MinIO deployment.
      - Replace ``USER`` with the distinguished name of an AD/LDAP user.
      - Specify exactly one of ``--all`` or ``--token-type``.

      .. include:: /includes/common-minio-mc.rst
         :start-after: start-minio-syntax
         :end-before: end-minio-syntax


Parameters
~~~~~~~~~~

.. mc-cmd:: ALIAS
   :required:

   The :ref:`alias <alias>` of the MinIO deployment.

.. mc-cmd:: USER
   :optional:

   The user whose temporary access keys to revoke: the distinguished name of an AD/LDAP user.

   Revoking the keys of another user requires the ``admin:RemoveServiceAccount`` permission.
   A user without it may name only themselves, and only when no policy of theirs denies that action.

   .. versionchanged:: RELEASE.2026-12-20T17-23-16Z.aursu.19

      A user who may revoke only their own sessions gets ``403`` for any other user, whether or not that user exists.
      The revoked sessions stop working on every server: each server is told, and a server that missed it drops them at its next IAM refresh.
      MinIO reads the sessions from storage, so sessions the receiving server had not used since it started are revoked too; when it cannot read IAM storage it returns the error instead of ``204``.
      Earlier releases dropped the sessions from the receiving server's memory only: the other servers accepted them until they expired or restarted.

   Mutually exclusive with :mc-cmd:`~mc idp ldap accesskey sts-revoke --self`.

   .. note::

      From :program:`mc` RELEASE.2026-12-21T10-46-56Z.aursu.10, MinIO resolves ``USER``, a login name or a distinguished name, to the distinguished name it stores.
      Earlier releases, including the ``mc`` in the MinIO image up to RELEASE.2026-12-20T17-23-16Z.aursu.19, send ``USER`` as written: there, give the distinguished name exactly as :mc:`mc idp ldap accesskey ls` shows it, since any other value matches no session and the command still reports success.

.. mc-cmd:: --all
   :optional:

   Revoke all temporary access keys of the user.

   Mutually exclusive with :mc-cmd:`~mc idp ldap accesskey sts-revoke --token-type`.

.. mc-cmd:: --self
   :optional:

   Revoke the temporary access keys of the authenticated user.
   When the authenticated user is itself a temporary or long-term access key, the command acts on its parent user.

   With :mc-cmd:`~mc idp ldap accesskey sts-revoke --all`, the request is refused when a policy of the authenticated user denies ``admin:RemoveServiceAccount``.

.. mc-cmd:: --token-type
   :optional:

   Revoke only the temporary access keys issued with this ``TokenRevokeType`` value.

   Mutually exclusive with :mc-cmd:`~mc idp ldap accesskey sts-revoke --all`.

Examples
~~~~~~~~

Revoke All Temporary Access Keys of a User
++++++++++++++++++++++++++++++++++++++++++

.. code-block:: shell
   :class: copyable

   mc idp ldap accesskey sts-revoke minio uid=bobfisher,ou=people,dc=min,dc=io --all

Revoke the Temporary Access Keys of One Application
+++++++++++++++++++++++++++++++++++++++++++++++++++

The following command revokes the temporary access keys the user received with ``TokenRevokeType=app-1``.

.. code-block:: shell
   :class: copyable

   mc idp ldap accesskey sts-revoke minio uid=bobfisher,ou=people,dc=min,dc=io --token-type app-1

Revoke Your Own Temporary Access Keys
+++++++++++++++++++++++++++++++++++++

.. code-block:: shell
   :class: copyable

   mc idp ldap accesskey sts-revoke minio --self --all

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
