.. _minio-encryption-sse-s3:

==================================================
Server-Side Encryption Per-Deployment Key (SSE-S3)
==================================================

.. default-domain:: minio

.. contents:: Table of Contents
   :local:
   :depth: 1

.. |EK|  replace:: :abbr:`EK (External Key)`
.. |DEK| replace:: :abbr:`DEK (Data Encryption Key)`
.. |KEK| replace:: :abbr:`KEK (Key Encryption Key)`
.. |OEK| replace:: :abbr:`OEK (Object Encryption Key)`
.. |SSE| replace:: :abbr:`SSE (Server-Side Encryption)`
.. |KMS| replace:: :abbr:`KMS (Key Management Service)`
.. |KES| replace:: :abbr:`KES (Key Encryption Service)`

MinIO Server-Side Encryption (SSE) protects objects as part of write operations,
allowing clients to take advantage of server processing power to secure objects
at the storage layer (encryption-at-rest). SSE also provides key functionality
to regulatory and compliance requirements around secure locking and erasure.

MinIO SSE uses the :kes-docs:`MinIO Key Encryption Service (KES) <>` and an
external Key Management Service (KMS) for performing secured cryptographic
operations at scale. MinIO also supports client-managed key management, where
the application takes full responsibility for creating and managing encryption
keys for use with MinIO SSE. 

MinIO SSE-S3 en/decrypts objects using an External Key (EK) managed by a 
Key Management System (KMS). You must specify the |EK| using the 
:envvar:`MINIO_KMS_KES_KEY_NAME` environment variable when starting up the
MinIO server. MinIO uses the same EK for *all* SSE-S3 cryptographic operations.

You can enable bucket-default SSE-S3 encryption using the :mc:`mc encrypt set` command:

.. code-block:: shell
   :class: copyable

   mc encrypt set sse-s3 myminio/mybucket

- Replace ``myminio/mybucket`` with the :mc:`alias <mc alias>` and bucket 
  on which you want to enable automatic SSE-S3 encryption.

MinIO SSE-S3 is functionally compatible with AWS S3 :s3-docs:`Server-Side Encryption with Amazon S3-Managed Keys <UsingServerSideEncryption.html>` while expanding support to include the following KMS providers:

- :kes-docs:`AWS Secrets Manager <integrations/aws-secrets-manager/>`
- :kes-docs:`Azure KeyVault <integrations/azure-keyvault/>`
- :kes-docs:`Entrust KeyControl <integrations/entrust-keycontrol/>`
- :kes-docs:`Fortanix SDKMS <integrations/fortanix-sdkms/>`
- :kes-docs:`Google Cloud Secret Manager <integrations/google-cloud-secret-manager/>`
- :kes-docs:`HashiCorp Vault <integrations/hashicorp-vault-keystore/>`
- :kes-docs:`Thales CipherTrust Manager (formerly Gemalto KeySecure) <integrations/thales-ciphertrust/>`

.. _minio-encryption-sse-s3-quickstart:

Quickstart
----------

.. important::

   .. include:: /includes/common/common-minio-kes.rst
      :start-after: start-kes-encrypted-backend-desc
      :end-before: end-kes-encrypted-backend-desc

The following procedure uses a |KES| server at ``https://kes.example.net:7373``.
MinIO's public KES sandbox no longer exists; for evaluation, start a KES server
as the :kes-docs:`KES getting started guide <tutorials/getting-started/>` describes.

For extended development or production environments, use one of the following
supported external Key Management Services (KMS):

- :kes-docs:`AWS Secrets Manager <integrations/aws-secrets-manager/>`
- :kes-docs:`Azure KeyVault <integrations/azure-keyvault/>`
- :kes-docs:`Entrust KeyControl <integrations/entrust-keycontrol/>`
- :kes-docs:`Fortanix SDKMS <integrations/fortanix-sdkms/>`
- :kes-docs:`Google Cloud Secret Manager <integrations/google-cloud-secret-manager/>`
- :kes-docs:`HashiCorp Vault <integrations/hashicorp-vault-keystore/>`
- :kes-docs:`Thales CipherTrust Manager (formerly Gemalto KeySecure) <integrations/thales-ciphertrust/>`

.. include:: /includes/common/common-minio-kes.rst
   :start-after: start-kes-play-sandbox-warning
   :end-before: end-kes-play-sandbox-warning

This procedure requires the following components:

- Install :mc:`mc` on a machine with network access to the source deployment. 
  See the ``mc`` :ref:`Installation Quickstart <mc-install>` for instructions on downloading and installing ``mc``.

- Install :kes-docs:`MinIO Key Encryption Service (KES) <>` on a machine with internet access. 
  See the KES :kes-docs:`Getting Started <tutorials/getting-started/>` guide for instructions on downloading, installing, and configuring KES.


1) Create an Encryption Key for SSE-S3 Encryption
~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

Use the :kes-docs:`kes <cli/>` command line tool to create a new External Key (EK) for use with SSE-S3 Encryption.

Use the private key and certificate of a KES :kes-docs:`identity <tutorials/configuration/#policy-configuration>`
that the KES server's policy allows to create and list keys, for example ``root.key`` and ``root.cert``.

Set the following environment variables in the terminal or shell:

.. code-block:: shell
   :class: copyable

   export KES_SERVER=https://kes.example.net:7373
   export KES_CLIENT_KEY=root.key
   export KES_CLIENT_CERT=root.cert

.. list-table::
   :stub-columns: 1
   :widths: 40 60
   :width: 100%

   * - ``KES_SERVER``
     - The endpoint of the KES server.
       Without it, the ``kes`` command line tool connects to ``127.0.0.1:7373``.

   * - ``KES_CLIENT_KEY``
     - The private key for an :kes-docs:`identity <concepts/#authorization>` on the KES server.
       The identity must grant access to at minimum the ``/v1/key/create``, ``/v1/key/generate``, and ``/v1/key/list`` :kes-docs:`API endpoints <concepts/server-api/>`. 
       The admin identity of a KES server (``admin.identity`` in its configuration) has access to all operations on it.

   * - ``KES_CLIENT_CERT``
     - The corresponding certificate for the :kes-docs:`identity <concepts/#authorization>` on the KES server.
       The admin identity of a KES server (``admin.identity`` in its configuration) has access to all operations on it.

The following command creates a new |EK| through the :kes-docs:`KES CLI <cli/kes-key/create/>`:

.. code-block:: shell
   :class: copyable

   kes key create my-minio-sse-s3-key

This tutorial uses the example ``my-minio-sse-s3-key`` name for ease of reference. 
Specify a unique key name to prevent collision with existing keys.

2) Configure MinIO for SSE-S3 Object Encryption
~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
      
Add the following environment variables to the MinIO environment file on each
MinIO server host in the deployment, such as ``/etc/default/minio``:

.. code-block:: shell
   :class: copyable

   MINIO_KMS_KES_ENDPOINT=https://kes.example.net:7373
   MINIO_KMS_KES_API_KEY=<API-key-identity-string-from-KES> # Replace with the key string for your credentials
   MINIO_KMS_KES_KEY_NAME=my-minio-sse-s3-key

.. note::
   
   - An API key is the preferred way to authenticate with the KES server, as it provides a streamlined and secure authentication process to the KES server.

   - Alternatively, specify the :envvar:`MINIO_KMS_KES_KEY_FILE` and :envvar:`MINIO_KMS_KES_CERT_FILE` instead of :envvar:`MINIO_KMS_KES_API_KEY`.
     
     API keys are mutually exclusive with certificate-based authentication. 
     Specify *either* the API key variable *or* the Key File and Cert File variables.
   
   - The documentation on this site uses API keys.

.. list-table::
   :stub-columns: 1
   :widths: 30 80

   * - :envvar:`MINIO_KMS_KES_ENDPOINT`
     - The endpoint of the KES server.

   * - :envvar:`MINIO_KMS_KES_API_KEY`
     - The API key :kes-docs:`generated by KES <tutorials/kes-for-minio/#kes-server-setup>` for the MinIO deployment.
       The identity of the API key must grant permission to create, generate, and decrypt keys. 
       The API key is the preferred way to authenticate with the KES server.
       If circumstances require it, specify the :envvar:`MINIO_KMS_KES_KEY_FILE` and :envvar:`MINIO_KMS_KES_CERT_FILE` instead.
       Specify *either* the API key *or* the Key File and Cert File.
       Do *not* populate all three environment variables.

   * - :envvar:`MINIO_KMS_KES_KEY_NAME`
     - The name of the External Key (EK) to use for
       performing SSE encryption operations. KES retrieves the |EK| from
       the configured Key Management System (KMS). Specify the name of the
       key created in the previous step. 

3) Restart the MinIO Deployment to Enable SSE-S3
~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

You must restart the MinIO deployment to apply the configuration changes.
Restart the MinIO service on every host, for example:

.. code-block:: shell
   :class: copyable

   systemctl restart minio

Do not use :mc-cmd:`mc admin service restart` for this step: it restarts the server with the environment it started with, so the new variables do not take effect.

4) Configure Automatic Bucket Encryption
~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

*Optional*

You can skip this step if you intend to use only client-driven SSE-S3.

Use the :mc:`mc encrypt set` command to enable automatic SSE-S3 protection
of all objects written to a specific bucket.

.. code-block:: shell
   :class: copyable

   mc encrypt set sse-s3 ALIAS/BUCKET

- Replace :mc-cmd:`ALIAS <mc encrypt set ALIAS>` with the 
  :mc:`alias <mc alias>` of the MinIO deployment on which you enabled SSE-S3.

- Replace :mc-cmd:`BUCKET <mc encrypt set ALIAS>`  with the full path to the
  bucket on which you want to enable automatic SSE-S3.

.. _minio-encryption-sse-s3-erasure-locking:

Secure Erasure and Locking
--------------------------

SSE-S3 protects objects using an |EK| specified at server startup
using the :envvar:`MINIO_KMS_KES_KEY_NAME` environment variable. MinIO
therefore *requires* access to that |EK| for decrypting that object.

- Disabling the |EK| temporarily locks SSE-S3-encrypted objects in the
  deployment by rendering them unreadable. You can later enable the |EK|
  to resume normal read operations.

- Deleting the |EK| renders all SSE-S3-encrypted objects in the deployment
  *permanently* unreadable. If the KMS does not have or support backups
  of the |EK|, this process is *irreversible*.

The scope of the |EK| depends on:

- Which buckets specified automatic SSE-S3 encryption, *and*
- Which write operations requested SSE-S3 encryption.

.. _minio-encryption-sse-s3-encryption-process:

Encryption Process
------------------

.. note:: 

   The following section describes MinIO internal logic and functionality.
   This information is purely educational and is not necessary for 
   configuring or implementing any MinIO feature.

SSE-S3 uses an External Key (EK) managed by the configured Key Management
System (KMS) for performing cryptographic operations and protecting objects.
The table below describes each stage of the encryption process:

.. list-table::
   :header-rows: 1
   :widths: 30 70

   * - Stage
     - Description

   * - SSE-Enabled Write Operation
     - MinIO receives a write operation requesting SSE-S3 encryption. 
       MinIO uses the key name specified to 
       :envvar:`MINIO_KMS_KES_KEY_NAME` as the External Key (EK).

   * - Generate the Data Encryption Key (DEK)
     - .. include:: /includes/common-minio-sse.rst
          :start-after: start-sse-dek
          :end-before: end-sse-dek

   * - Generate the Key Encryption Key (KEK)
     - .. include:: /includes/common-minio-sse.rst
          :start-after: start-sse-kek
          :end-before: end-sse-kek

   * - Generate the Object Encryption Key (OEK)
     - .. include:: /includes/common-minio-sse.rst
          :start-after: start-sse-oek
          :end-before: end-sse-oek

   * - Encrypt the Object
     - MinIO uses the |OEK| to encrypt the object *prior* to storing the
       object to a drive. MinIO then encrypts the |OEK| with the |KEK|. 

       MinIO stores the encrypted representation of the |OEK| and |DEK| as part
       of the metadata.
