.. The following sections are common among all KES-related tutorials
.. Use the /includes/<platform>/common-minio-kes.rst file for platform-specific overrides.

.. start-kes-encrypted-backend-desc

Enabling |SSE| on a MinIO deployment automatically encrypts the backend data for that deployment using the default encryption key.

MinIO *requires* access to KES and the external KMS to decrypt the backend and start normally.
The KMS **must** maintain and provide access to the :envvar:`MINIO_KMS_KES_KEY_NAME`.
You cannot disable KES later or "undo" the |SSE| configuration at a later point.

.. end-kes-encrypted-backend-desc

.. start-kes-generate-key-desc

MinIO requires that the |EK| exist on the KMS *before* performing |SSE| operations using that key. 
Use ``kes key create`` *or* :mc-cmd:`mc admin kms key create` to add a new |EK| for use with |SSE|.

The following command uses the :mc-cmd:`mc admin kms key create` command to add a new External Key (EK) stored on the KMS server for use with encrypting the MinIO backend.

.. code-block:: shell
   :class: copyable

   mc admin kms key create ALIAS KEYNAME

.. end-kes-generate-key-desc

.. start-kes-configuration-minio-desc

Add the following lines to the MinIO Environment file on each MinIO host.
See the tutorials for :ref:`minio-snsd`, :ref:`minio-snmd`, or :ref:`minio-mnmd` for more detailed descriptions of a base MinIO environment file.

.. code-block:: shell
   :class: copyable

   # Add these environment variables to the existing environment file

   MINIO_KMS_KES_ENDPOINT=https://HOSTNAME:7373
   MINIO_KMS_KES_API_KEY="kes:v1:ACTpAsNoaGf2Ow9o5gU8OmcaG6Af/VcZ1Mt7ysuKoBjv"

   # Allows validation of the KES Server Certificate (Self-Signed or Third-Party CA)
   # Change this path to the location of the KES server certificate or its CA on the MinIO host
   MINIO_KMS_KES_CAPATH=/path/to/kes-server.cert

   # Sets the default KMS key for the backend and SSE-KMS/SSE-S3 operations
   MINIO_KMS_KES_KEY_NAME=minio-backend-default-key

Replace ``HOSTNAME`` with the IP address or hostname of the KES server.
If the MinIO server host machines cannot resolve or reach the specified ``HOSTNAME``, the deployment may return errors or fail to start.

- If using a single KES server host, specify the IP or hostname of that host
- If using multiple KES server hosts, give a comma-separated list of complete endpoints, such as ``https://kes-1.example.net:7373,https://kes-2.example.net:7373``, or an expansion such as ``https://kes-{1...2}.example.net:7373``

MinIO uses the :envvar:`MINIO_KMS_KES_KEY_NAME` key for the following cryptographic operations:

- Encrypting the MinIO backend (IAM, configuration, etc.)
- Encrypting objects using :ref:`SSE-KMS <minio-encryption-sse-kms>` if the request does not include a specific |EK|.
- Encrypting objects using :ref:`SSE-S3 <minio-encryption-sse-s3>`.

.. end-kes-configuration-minio-desc

.. start-kes-enable-sse-kms-desc

You can use either the MinIO Console or the MinIO :mc:`mc` CLI to enable bucket-default SSE-KMS with the generated key:

.. tab-set::

   .. tab-item:: MinIO Console
      :sync: console

      Open the MinIO Console by navigating to http://127.0.0.1:9001 in your preferred browser and logging in with the root credentials specified to the MinIO Server.
      If you deployed MinIO using a different Console listen port, substitute ``9001`` with that port value.

      Once logged in, create a new bucket and name it to your preference.
      Select the bucket row in the :guilabel:`Buckets` section to open the management view.

      Select the edit icon next to the :guilabel:`Encryption` field to open the :guilabel:`Enable Bucket Encryption` modal.

      For :guilabel:`Encryption Type`, select :guilabel:`SSE-KMS`, then select the key created in the previous step as the :guilabel:`KMS Key ID` and select :guilabel:`Save`.

      Once you save your changes, upload a file to the bucket and run :mc:`mc stat` on it to confirm the associated encryption metadata.

   .. tab-item:: MinIO CLI
      :sync: cli

      The following commands:

      - Create a new :ref:`alias <alias>` for the MinIO deployment
      - Create a new bucket for storing encrypted data
      - Enable SSE-KMS encryption on that bucket

      .. code-block:: shell
         :class: copyable

         mc alias set local http://127.0.0.1:9000 ROOTUSER ROOTPASSWORD

         mc mb local/encryptedbucket
         mc encrypt set SSE-KMS encrypted-bucket-key local/encryptedbucket

      Write a file to the bucket using :mc:`mc cp` or any S3-compatible SDK with a ``PutObject`` function.
      You can then run :mc:`mc stat` on the file to confirm the associated encryption metadata.


.. end-kes-enable-sse-kms-desc

.. -----------------------------------------------------------------------------

.. The following sections include common admonitions/notes across all KES
   properties. These are used in the following pages:

   - /source/security/server-side-encryption/server-side-encryption-sse-kms.rst
   - /source/security/server-side-encryption/server-side-encryption-sse-s3.rst
   - /source/security/server-side-encryption/server-side-encryption-sse-c.rst

.. start-kes-play-sandbox-warning

.. important::

   A KES server for evaluation, such as one started in development mode, holds keys that are
   lost with it. **Never** use it to protect data you cannot afford to lose, and **never** use it
   for production environments.

.. end-kes-play-sandbox-warning
