.. _minio-ftp:

=================================
File Transfer Protocol (FTP/SFTP)
=================================

.. default-domain:: minio

.. container:: extlinks-video

   - `File Transport Using FTP and SFTP with MinIO <https://www.youtube.com/watch?v=lNZyL8wD-lI>`__

.. contents:: Table of Contents
   :local:
   :depth: 2

.. tab-set::

   .. tab-item:: Kubernetes
      :sync: k8s

      Starting with Operator 5.0.7 and :minio-release:`MinIO Server RELEASE.2023-04-20T17-56-55Z <RELEASE.2023-04-20T17-56-55Z>`, you can use the SSH File Transfer Protocol (SFTP) to interact with the objects on a MinIO Operator Tenant deployment.

      SFTP is defined by the Internet Engineering Task Force (IETF) as an extension of SSH 2.0.
      It allows file transfer over SSH for use with :ref:`Transport Layer Security (TLS) <minio-tls>` and virtual private network (VPN) applications.

      Enabling SFTP does not affect other MinIO features.

   .. tab-item:: Baremetal
      :sync: baremetal

      Starting with :minio-release:`MinIO Server RELEASE.2023-04-20T17-56-55Z <RELEASE.2023-04-20T17-56-55Z>`, you can use the File Transfer Protocol (FTP) to interact with the objects on a MinIO deployment.

      You must specifically enable FTP or SFTP when starting the server.
      Enabling either server type does not affect other MinIO features.

      This page uses the abbreviation FTP throughout, but you can use any of the supported FTP protocols described below.

Supported Protocols
-------------------

.. tab-set::

   .. tab-item:: Kubernetes
      :sync: k8s

      The MinIO Operator only supports configuring SSH File Transfer Protocol (SFTP).

   .. tab-item:: Baremetal
      :sync: baremetal

      When enabled, MinIO supports FTP access over the following protocols:

      - SSH File Transfer Protocol (SFTP)

        SFTP is defined by the Internet Engineering Task Force (IETF) as an extension of SSH 2.0.
        SFTP allows file transfer over SSH for use with :ref:`Transport Layer Security (TLS) <minio-tls>` and virtual private network (VPN) applications.

        Your FTP client must support SFTP.

      - File Transfer Protocol over SSL/TLS (FTPS)
      
        FTPS allows for encrypted FTP communication with TLS certificates over the standard FTP communication channel.
        FTPS should not be confused with SFTP, as FTPS does not communicate over a Secure Shell (SSH).

        Your FTP client must support FTPS.

      - File Transfer Protocol (FTP)
      
        Unencrypted file transfer.

        MinIO does **not** recommend using unencrypted FTP for file transfer.

Supported Commands
------------------

When enabled, MinIO supports the following SFTP operations:

- ``get``
- ``put``
- ``ls``
- ``mkdir``
- ``rmdir``
- ``delete``

MinIO does not support either ``append`` or ``rename`` operations.

``rmdir`` on a prefix deletes every object under that prefix, not only an empty directory.
``rmdir`` on a bucket deletes the bucket, and fails if the bucket still holds objects.
FTP and FTPS behave the same way.

Considerations
--------------

Versioning
~~~~~~~~~~

SFTP clients can only operate on the :ref:`latest version <minio-bucket-versioning>` of an object.
Specifically:

- For read operations, MinIO only returns the latest version of the requested object(s) to the SFTP client.
- For write operations, MinIO applies normal versioning behavior and creates a new object version at the specified namespace.
  ``rm`` and ``rmdir`` operations create ``DeleteMarker`` objects.

Authentication and Access
~~~~~~~~~~~~~~~~~~~~~~~~~

SFTP access requires the same authentication as any other S3 client.
MinIO supports the following authentication providers:

- :ref:`MinIO IDP <minio-internal-idp>` users and their service accounts
- :ref:`Active Directory/LDAP <minio-external-identity-management-ad-ldap>` users and their service accounts
- :ref:`OpenID/OIDC <minio-external-identity-management-openid>` service accounts

:ref:`STS <minio-security-token-service>` credentials **cannot** access buckets or objects over SFTP.

When the deployment uses Active Directory/LDAP, FTP and FTPS accept only LDAP users and service accounts.
MinIO IDP users cannot log in over FTP or FTPS on such a deployment, but can still log in over SFTP.
An FTP session of an LDAP user keeps its temporary credentials until half their lifetime has passed, or until the user's groups or attributes in the directory change; the identity is checked on every command.
Each command therefore starts with at least half of the credentials' lifetime left, 30 minutes by default, and a single transfer longer than that can outlive them.

.. versionchanged:: RELEASE.2026-12-27T10-15-53Z.aursu.21

   Earlier releases make new temporary credentials for every FTP command, each one written to the IAM store.

Authenticated users can access buckets and objects based on the :ref:`policies <minio-policy>` assigned to the user or parent user account.

The SFTP protocol does not require any of the ``admin:*`` :ref:`permissions <minio-policy-mc-admin-actions>`.
You may not perform other MinIO admin actions with SFTP.

Prerequisites
-------------

.. tab-set::

   .. tab-item:: Kubernetes
      :sync: k8s

      - MinIO Operator v5.0.7 or later.
      - TLS enabled for the Tenant.
        The Operator uses the Tenant's TLS private key as the SFTP host key.
        Without TLS, the Tenant has no private key, and the MinIO server exits at startup.
      - Enable an SFTP port (8022) for the server.

   .. tab-item:: Baremetal
      :sync: baremetal

      - MinIO RELEASE.2023-04-20T17-56-55Z or later.
      - Enable an FTP or SFTP port for the server.
      - A port to use for the FTP commands and a range of ports to allow the FTP server to request to use for the data transfer.

Procedure
---------

.. tab-set::

   .. tab-item:: Kubernetes
      :sync: k8s

      .. include:: /includes/k8s/file-transfer-protocol-k8s.rst

   .. tab-item:: Baremetal
      :sync: baremetal

      .. include:: /includes/linux/file-transfer-protocol-not-k8s.rst

.. _minio-certificate-key-file-sftp-k8s:

Connect to MinIO Using SFTP with a Certificate Key File
-------------------------------------------------------

.. versionadded:: RELEASE.2024-05-07T06-41-25Z


MinIO supports SSH certificate-based authentication on SFTP, where MinIO accepts a user's SSH certificate signed by a trusted certificate authority.

This type of authentication requires the following:

1. Public key file for the trusted certificate authority
2. Certificate for the user signed by the trusted certificate authority for the client connecting by SFTP and located in the user's ``.ssh`` folder (or equivalent for the operating system)

The certificate must include a `principals list <https://man.openbsd.org/ssh-keygen#CERTIFICATES>`__ of the user(s) that can authenticate with it:

.. code-block:: shell
   :class: copyable

   ssh-keygen -s ~/.ssh/ca_user_key -I miniouser -n miniouser -V +1h -z 1 miniouser1.pub

-  ``-s`` specifies the path to the certificate authority private key to sign the user's public key with.
- ``-I`` specifies the key identity for the public key.
- ``-n`` creates the ``user principals`` list for which this key is valid. 
  You must include the user for which this key is valid, and the user must match the username in MinIO.
- ``-V`` limits the duration for which the generated key is valid. 
  In this example, the key is valid for one hour.
  Adjust the duration for your requirements.
- ``-z`` adds a serial number to the key to distinguish this generated public key from other keys signed by the same certificate authority public key.

MinIO requires specifying the Certificate Authority used to sign the certificates for SFTP access.
Start or restart the MinIO Server and specify the path to the trusted certificate authority's public key using an ``--sftp="trusted-user-ca-key=PATH"`` flag:

.. code-block:: shell
   :class: copyable 

   minio server {path-to-server} --sftp="ssh-private-key=/path/to/.ssh/id_ed25519" --sftp="trusted-user-ca-key=/path/to/.ssh/ca_user_key.pub" {...other flags}

``ssh-private-key`` is required whenever ``--sftp`` is used: without it the server does not start.

When connecting to the MinIO Server with SFTP, the client verifies the MinIO Server's host key (the ``ssh-private-key``), as with any SSH server.
The client then passes its own certificate to the MinIO Server.
The MinIO Server verifies that the certificate is signed by the certificate authority provided at server startup and that its principals list includes the user.

Once the MinIO Server verifies the client's certificate, the user can connect to the MinIO server over SFTP:

.. code-block:: bash
   :class: copyable
   
   sftp -P <SFTP port> <server IP>

Connect LDAP users with an SSH key
~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

Active Directory/LDAP users can log in to SFTP with an SSH key stored in the ``sshPublicKey`` attribute of their directory entry.

- Add ``sshPublicKey`` to :envvar:`MINIO_IDENTITY_LDAP_USER_DN_ATTRIBUTES`, so that MinIO reads the attribute when it looks the user up.
- The attribute must hold exactly one key in ``authorized_keys`` format.
  MinIO cannot use the attribute of a user with several ``sshPublicKey`` values, and refuses such a user's key login.
- The user must have at least one policy, directly or through a group.

MinIO looks the user up with the lookup bind account and compares the key the client offers with the stored one.
Users without the attribute can still log in with their password.

Require service account or LDAP for authentication
~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

To force authentication to SFTP using LDAP or service account credentials, append a suffix to the username.
Valid suffixes are either ``=ldap`` or ``=svc``.
``=ldap`` authenticates against Active Directory/LDAP only.
``=svc`` skips Active Directory/LDAP and authenticates a service account or a MinIO IDP user.

.. code-block:: console

   > sftp -P 8022 my-ldap-user=ldap@minio.example.net:/bucket


.. code-block:: console

   > sftp -P 8022 my-ldap-user=svc@minio.example.net:/bucket


- Replace ``my-ldap-user`` with the username to use.
- Replace ``minio.example.net`` with the address of the MinIO server.

