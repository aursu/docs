.. _minio-server-envvar-identity-tls:

===============================
TLS Client Certificate Settings
===============================

.. default-domain:: minio

.. contents:: Table of Contents
   :local:
   :depth: 2

This page documents settings for the :ref:`AssumeRoleWithCertificate <minio-sts-assumerolewithcertificate>` STS endpoint, which issues temporary credentials for a TLS client certificate.

.. include:: /includes/common-mc-admin-config.rst
   :start-after: start-minio-settings-defined
   :end-before: end-minio-settings-defined

.. include:: /includes/common-mc-admin-config.rst
   :start-after: start-minio-settings-test-before-prod
   :end-before: end-minio-settings-test-before-prod

Examples
--------

The MinIO server must use :ref:`TLS <minio-tls>`.
Set the following environment variable on every MinIO server, then restart the deployment:

.. code-block:: shell
   :class: copyable

   MINIO_IDENTITY_TLS_ENABLE=on

.. mc-conf:: identity_tls

The ``identity_tls`` configuration key holds only the ``skip_verify`` setting.
The endpoint itself is enabled only with the environment variable.

Settings
--------

Enable
~~~~~~

.. tab-set::

   .. tab-item:: Environment Variable
      :sync: envvar

      .. envvar:: MINIO_IDENTITY_TLS_ENABLE

   .. tab-item:: Configuration Setting
      :sync: config

      .. include:: /includes/common-mc-admin-config.rst
         :start-after: start-minio-settings-no-config-option
         :end-before: end-minio-settings-no-config-option

Specify ``on`` to enable the :ref:`AssumeRoleWithCertificate <minio-sts-assumerolewithcertificate>` endpoint.
The endpoint is disabled if the variable is not set.

With ``on``, the MinIO server asks every TLS client for a certificate.
A client without a certificate can still connect.
Use the value ``on``: MinIO asks clients for a certificate only for that exact value, so other values such as ``true`` enable the endpoint but no client can present a certificate to it.

The other settings on this page apply only when this variable is set.

Skip Verify
~~~~~~~~~~~

.. tab-set::

   .. tab-item:: Environment Variable
      :sync: envvar

      .. envvar:: MINIO_IDENTITY_TLS_SKIP_VERIFY

   .. tab-item:: Configuration Setting
      :sync: config

      .. mc-conf:: identity_tls skip_verify
         :delimiter: " "

Specify ``on`` to accept client certificates without verifying that a trusted certificate authority issued them.
Defaults to ``off``.

.. warning::

   With ``skip_verify`` on, any client can create a certificate whose common name is the name of any policy, including ``consoleAdmin``, and obtain credentials with that policy.
   Use it only for tests.
   MinIO logs a warning at startup when it is on.
