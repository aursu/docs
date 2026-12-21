.. _minio-mc-admin-accesskey-list:

=========================
``mc admin accesskey ls``
=========================

.. default-domain:: minio

.. contents:: Table of Contents
   :local:
   :depth: 2

.. mc:: mc admin accesskey list
.. mc:: mc admin accesskey ls


Syntax
------

.. start-mc-admin-accesskey-list-desc

The :mc:`mc admin accesskey ls` command lists users, access keys, or temporary :ref:`security token service <minio-security-token-service>` keys managed by the MinIO deployment.

.. end-mc-admin-accesskey-list-desc

The alias :mc:`mc admin accesskey list` has equivalent functionality to :mc:`mc admin accesskey ls`.

.. tab-set::

   .. tab-item:: EXAMPLE

      The following command lists all access keys associated to the user with username ``admin1`` on the deployment at alias ``myminio``:

      .. code-block:: shell  
         :class: copyable 

         mc admin accesskey ls myminio admin1

      The output resembles the following:
   
      .. code-block:: shell

         User: admin1
           Access Keys:
             5XF3ZHNZK6FBDWH9JMLX, expires: in 2 months, sts: false
             FZVSEZ8NM9JRBEQZ7B8Q, expires: never, sts: false

	 
   .. tab-item:: SYNTAX

      The command has the following syntax: 
  
      .. code-block:: shell  
         :class: copyable 
  
         mc [GLOBALFLAGS] admin accesskey ls             \  
                                          ALIAS          \ 
                                          [USER]         \
                                          [--all]        \
                                          [--self]       \
                                          [--svcacc-only] \
                                          [--temp-only]  \
                                          [--users-only]

      .. include:: /includes/common-minio-mc.rst
         :start-after: start-minio-syntax
         :end-before: end-minio-syntax


Parameters
~~~~~~~~~~

.. mc-cmd:: ALIAS
   :required:

   The :mc-cmd:`alias <mc alias>` of the MinIO deployment.

.. mc-cmd:: USER
   :optional:

   The username of the user(s) to display access keys for.
   Separate multiple usernames with a space.

.. mc-cmd:: --all
   :optional:

   List all users and any access keys or temporary STS keys associated with them.
   Requires admin privileges for the deployment.

   Cannot be combined with :mc-cmd:`~mc admin accesskey ls --self` or ``USER`` (scope), but can be combined with one of ``--users-only``, ``--temp-only`` or ``--svcacc-only`` (filter).

.. mc-cmd:: --svcacc-only
   :optional:

   List only service account access keys.

   Cannot be combined with ``--users-only`` or ``--temp-only``; can be combined with ``--all``, ``--self`` or ``USER``.

.. mc-cmd:: --self
   :optional:

   List access keys and STS keys for the currently authenticated user.

   Cannot be combined with :mc-cmd:`~mc admin accesskey ls --all` or ``USER`` (scope), but can be combined with one of ``--users-only``, ``--temp-only`` or ``--svcacc-only`` (filter).

.. mc-cmd:: --temp-only
   :optional:

   List only temporary :ref:`Security Token Service (STS) keys <minio-security-token-service>`.

   Cannot be combined with ``--users-only`` or ``--svcacc-only``; can be combined with ``--all``, ``--self`` or ``USER``.

.. mc-cmd:: --users-only
   :optional:

   List the MinIO users managed by the deployment.
   Use in conjunction with the :mc-cmd:`~mc admin accesskey ls --all` flag to list all users on the deployment.

Global Flags
~~~~~~~~~~~~

.. include:: /includes/common-minio-mc.rst
   :start-after: start-minio-mc-globals
   :end-before: end-minio-mc-globals

Examples
--------

List all built-in users and associated access keys
~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

The following command lists all users managed by the MinIO deployment at alias ``myminio`` and any associated access keys or temporary STS tokens.

.. code-block:: shell
   :class: copyable

   mc admin accesskey list myminio/ --all

Return a list of access keys for the current authenticated user
~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

The following command lists the access keys or temporary STS tokens associated with the currently authenticated user for the ``myminio`` deployment.

.. code-block:: shell
   :class: copyable

   mc admin accesskey list myminio/ --self

List all users created and managed by the deployment
~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

The following command returns a list of all of the users on the current deployment.
The list only includes MinIO IDP managed users, not users managed by a third party tool on a protocol like OpenID or Active Directory/LDAP.

.. code-block:: shell
   :class: copyable

   mc admin accesskey ls myminio/ --all --users-only

Return a list of access keys associated with the users ``miniouser1`` and ``miniouser2``
~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

The following command returns a list of access keys for two users on the ``myminio`` deployment.

.. code-block:: shell
   :class: copyable

   mc admin accesskey ls myminio/ miniouser1 miniouser2

Behavior
--------

S3 Compatibility
~~~~~~~~~~~~~~~~

.. include:: /includes/common-minio-mc.rst
   :start-after: start-minio-mc-s3-compatibility
   :end-before: end-minio-mc-s3-compatibility
