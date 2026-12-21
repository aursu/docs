.. _minio-mc-idp-openid-accesskey-rm:

==============================
``mc idp openid accesskey rm``
==============================

.. default-domain:: minio

.. contents:: Table of Contents
   :local:
   :depth: 2


.. mc:: mc idp openid accesskey rm
.. mc:: mc idp openid accesskey remove


Description
-----------

.. start-mc-idp-openid-accesskey-rm-desc

The :mc:`mc idp openid accesskey rm` deletes the specified access key from the local server.

.. end-mc-idp-openid-accesskey-rm-desc

:mc:`mc idp openid accesskey rm` is also known as :mc:`mc idp openid accesskey remove`.

This command works against :ref:`access keys <minio-id-access-keys>` of users who authenticate to MinIO with an :ref:`OpenID provider <minio-external-identity-management-openid>`: temporary access keys from :ref:`AssumeRoleWithWebIdentity <minio-sts-assumerolewithwebidentity>` and the access keys these users create.

.. tab-set::

   .. tab-item:: EXAMPLE

         The following example deletes the access key ``mykey`` from the ``minio`` deployment:

      .. code-block:: shell
         :class: copyable

         mc idp openid accesskey rm minio/ mykey

   .. tab-item:: SYNTAX

      The command has the following syntax:

      .. code-block:: shell
         :class: copyable

         mc [GLOBALFLAGS] idp openid accesskey rm            \
                                          ALIAS              \
                                          KEY


      - Replace ``ALIAS`` with the :ref:`alias <alias>` of a MinIO deployment configured for OpenID integration.
      - Replace ``KEY`` with the access key to delete.
        
      .. include:: /includes/common-minio-mc.rst
         :start-after: start-minio-syntax
         :end-before: end-minio-syntax


Parameters
~~~~~~~~~~

.. mc-cmd:: ALIAS
   :required:

   The :ref:`alias <alias>` of the MinIO deployment configured for OpenID.

   For example:

   .. code-block:: none

         mc idp openid accesskey rm minio KEY

.. mc-cmd:: KEY
   :required:

   The configured access key to delete.

Example
~~~~~~~

Delete the access key ``mykey`` from the ``minio`` deployment.

.. code-block:: shell
   :class: copyable

   mc idp openid accesskey rm minio/ mykey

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
