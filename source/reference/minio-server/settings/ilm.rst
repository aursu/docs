.. _minio-server-envvar-ilm:

============
ILM Settings
============

.. default-domain:: minio

.. contents:: Table of Contents
   :local:
   :depth: 2

This page covers settings that control Information Lifecycle Management (ILM) for the MinIO process. 

.. include:: /includes/common-mc-admin-config.rst
   :start-after: start-minio-settings-defined
   :end-before: end-minio-settings-defined

.. include:: /includes/common-mc-admin-config.rst
   :start-after: start-minio-settings-test-before-prod
   :end-before: end-minio-settings-test-before-prod

Expiration Workers
------------------

.. tab-set::

   .. tab-item:: Environment Variable
      :sync: envvar

      .. envvar:: MINIO_ILM_EXPIRATION_WORKERS

   .. tab-item:: Configuration Setting
      :sync: config
  
      .. mc-conf:: ilm expiration_workers
         :delimiter: " "

.. versionadded:: MinIO Server RELEASE.2024-03-03T17-50-39Z

Set the number of workers to use for :ref:`expiring objects <minio-lifecycle-management-expiration>`.

The default value is ``100``. ``0`` also means ``100``.

Transition Workers
------------------

.. tab-set::

   .. tab-item:: Environment Variable
      :sync: envvar

      .. envvar:: MINIO_ILM_TRANSITION_WORKERS

   .. tab-item:: Configuration Setting
      :sync: config

      .. mc-conf:: ilm transition_workers
         :delimiter: " "

Set the number of workers to use for :ref:`transitioning objects <minio-lifecycle-management-tiering>` to a remote tier.

The default value is ``100``. ``0`` also means ``100``.
