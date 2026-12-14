.. _minio-server-envvar-etcd:

=============
etcd Settings
=============

.. default-domain:: minio

.. contents:: Table of Contents
   :local:
   :depth: 2

This page documents the ``etcd`` settings.
With etcd, MinIO stores its IAM data (users, policies, service accounts) in etcd instead of on its drives, and several deployments can share it and publish their buckets to a shared DNS (federation).

.. include:: /includes/common-mc-admin-config.rst
   :start-after: start-minio-settings-defined
   :end-before: end-minio-settings-defined

.. include:: /includes/common-mc-admin-config.rst
   :start-after: start-minio-settings-test-before-prod
   :end-before: end-minio-settings-test-before-prod

Endpoints
---------

.. tab-set::

   .. tab-item:: Environment Variable
      :sync: envvar

      .. envvar:: MINIO_ETCD_ENDPOINTS

   .. tab-item:: Configuration Setting
      :sync: config

      .. mc-conf:: etcd endpoints
         :delimiter: " "

*Required* to use etcd.

A comma-separated list of etcd endpoints, for example ``http://etcd1:2379,http://etcd2:2379``.

Path Prefix
-----------

*Optional*

.. tab-set::

   .. tab-item:: Environment Variable
      :sync: envvar

      .. envvar:: MINIO_ETCD_PATH_PREFIX

   .. tab-item:: Configuration Setting
      :sync: config

      .. mc-conf:: etcd path_prefix
         :delimiter: " "

A namespace prefix that isolates the IAM data of this deployment from others in the same etcd, for example ``customer1/``.

With a path prefix, MinIO does not federate buckets: a request for a bucket of another deployment fails instead of being forwarded.
Federated deployments do not set it.

CoreDNS Path
------------

*Optional*

.. tab-set::

   .. tab-item:: Environment Variable
      :sync: envvar

      .. envvar:: MINIO_ETCD_COREDNS_PATH

   .. tab-item:: Configuration Setting
      :sync: config

      .. mc-conf:: etcd coredns_path
         :delimiter: " "

The etcd path of the shared bucket DNS records.

Defaults to ``/skydns``.

Client Certificate
------------------

*Optional*

.. tab-set::

   .. tab-item:: Environment Variable
      :sync: envvar

      .. envvar:: MINIO_ETCD_CLIENT_CERT

   .. tab-item:: Configuration Setting
      :sync: config

      .. mc-conf:: etcd client_cert
         :delimiter: " "

The client certificate for mTLS authentication to etcd.

Client Certificate Key
----------------------

*Optional*

.. tab-set::

   .. tab-item:: Environment Variable
      :sync: envvar

      .. envvar:: MINIO_ETCD_CLIENT_CERT_KEY

   .. tab-item:: Configuration Setting
      :sync: config

      .. mc-conf:: etcd client_cert_key
         :delimiter: " "

The private key of the client certificate.
