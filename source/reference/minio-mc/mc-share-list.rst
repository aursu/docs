===================
``mc share ls``
===================

.. default-domain:: minio

.. contents:: Table of Contents
   :local:
   :depth: 2

.. mc:: mc share list
.. mc:: mc share ls

Syntax
-----------

.. start-mc-share-list-desc

The :mc:`mc share ls` command displays any unexpired presigned URLs generated
by :mc:`mc share upload` or :mc:`mc share download`

.. end-mc-share-list-desc

The :mc:`mc share list` command has equivalent functionality to :mc:`mc share ls`.

For more information on shareable object URLs, see the Amazon S3 
documentation on :aws-docs:`Pre-Signed URLs 
<AmazonS3/latest/userguide/ShareObjectPreSignedURL.html>`.

.. tab-set::

   .. tab-item:: EXAMPLE

      The following commands list all unexpired upload and download presigned URLs
      respectively:

      .. code-block:: shell
         :class: copyable

         mc share ls upload
         mc share ls download

   .. tab-item:: SYNTAX

      The command has the following syntax:

      .. code-block:: shell
         :class: copyable

         mc [GLOBALFLAGS] share list download | upload

      :mc:`mc share ls` reads the URLs that :mc:`mc share upload` and :mc:`mc share download`
      recorded in the local :program:`mc` configuration directory.
      It takes no alias or path and lists the URLs of every deployment.

      .. include:: /includes/common-minio-mc.rst
         :start-after: start-minio-syntax
         :end-before: end-minio-syntax

Parameters
~~~~~~~~~~

.. mc-cmd:: download

   *Required* Lists all unexpired presigned download (``GET``) URLs.

   Mutually exclusive with :mc:`mc share ls upload`

.. mc-cmd:: upload

   *Required* Lists all unexpired presigned upload (``POST``) URLs.

   Mutually exclusive with :mc:`mc share ls download`


Global Flags
~~~~~~~~~~~~

.. include:: /includes/common-minio-mc.rst
   :start-after: start-minio-mc-globals
   :end-before: end-minio-mc-globals

Examples
--------

List Generated Download and Upload URLs
~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

.. tab-set::

   .. tab-item:: List Active Download Presigned URLs

      Use :mc:`mc share ls download` to list the unexpired download (``GET``)
      URLs that :mc:`mc share download` generated:

      .. code-block:: shell
         :class: copyable

         mc share ls download

   .. tab-item:: List Active Upload Presigned URLs

      Use :mc:`mc share ls upload` to list the unexpired upload (``POST``)
      commands that :mc:`mc share upload` generated:

      .. code-block:: shell
         :class: copyable

         mc share ls upload

Behavior
--------

S3 Compatibility
~~~~~~~~~~~~~~~~

.. include:: /includes/common-minio-mc.rst
   :start-after: start-minio-mc-s3-compatibility
   :end-before: end-minio-mc-s3-compatibility
