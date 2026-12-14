.. _minio-mc-admin-user-policy:

========================
``mc admin user policy``
========================

.. default-domain:: minio

.. contents:: Table of Contents
   :local:
   :depth: 2

.. mc:: mc admin user policy

Syntax
------

.. start-mc-admin-user-policy-desc

The :mc:`mc admin user policy` command outputs the policies attached to a :ref:`MinIO user <minio-internal-idp>` as one merged JSON policy document.

.. end-mc-admin-user-policy-desc

The output contains only the policies attached to the user directly.
Policies the user receives through group membership are not included; use :mc:`mc admin policy entities` to see them.
The command fails if no policy is attached to the user directly.

.. tab-set::

   .. tab-item:: EXAMPLE

      The following command outputs the policy document of user ``myuser`` on the ``myminio`` MinIO deployment:

      .. code-block:: shell
         :class: copyable

         mc admin user policy myminio myuser

   .. tab-item:: SYNTAX

      The command has the following syntax:

      .. code-block:: shell
         :class: copyable

         mc [GLOBALFLAGS] admin user policy    \
                                     ALIAS     \
                                     USERNAME

      .. include:: /includes/common-minio-mc.rst
         :start-after: start-minio-syntax
         :end-before: end-minio-syntax


Parameters
~~~~~~~~~~

.. mc-cmd:: ALIAS
   :required:

   The :mc-cmd:`alias <mc alias>` of a configured MinIO deployment.

.. mc-cmd:: USERNAME
   :required:

   The name of the user whose policy document to output.

Global Flags
~~~~~~~~~~~~

.. include:: /includes/common-minio-mc.rst
   :start-after: start-minio-mc-globals
   :end-before: end-minio-mc-globals

Behavior
--------

The command writes the merged policy to standard output as JSON, with or without the global ``--json`` flag, so you can save it to a file:

.. code-block:: shell
   :class: copyable

   mc admin user policy myminio myuser > myuser-policy.json

S3 Compatibility
~~~~~~~~~~~~~~~~

.. include:: /includes/common-minio-mc.rst
   :start-after: start-minio-mc-s3-compatibility
   :end-before: end-minio-mc-s3-compatibility
