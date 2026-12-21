.. _minio-mc-ilm-tier-info:

====================
``mc ilm tier info``
====================

.. default-domain:: minio

.. contents:: Table of Contents
   :local:
   :depth: 2

.. mc:: mc ilm tier info

Description
-----------

.. start-mc-ilm-tier-info-desc

The :mc:`mc ilm tier info` command outputs statistics about a tier or all tiers for a deployment. 

.. end-mc-ilm-tier-info-desc

Required Permissions
~~~~~~~~~~~~~~~~~~~~

:mc:`mc ilm tier info` requires the :policy-action:`admin:ListTier` administrative permission.

Syntax
------

The command has the following syntax:

.. tab-set::

   .. tab-item:: EXAMPLE

      The following example outputs the statistics of an existing remote tier called ``WARM-TIER`` on the ``myminio`` deployment.
      
      .. code-block:: shell
         :class: copyable

          mc ilm tier info myminio WARM-TIER


   .. tab-item:: SYNTAX
   
      The command has the following syntax:

      .. code-block:: shell
         :class: copyable

         mc ilm tier info TARGET [TIER_NAME]

      ``--json`` cannot be combined with ``TIER_NAME``.

Parameters
~~~~~~~~~~

The command accepts the following arguments:

.. mc-cmd:: TARGET
   :required:

   The :mc-cmd:`alias <mc alias>` of a configured MinIO deployment on which the desired tier exists.
      
.. mc-cmd:: TIER_NAME
   :optional:

   The name of an existing remote tier to display. 

   You **must** specify the tier in all-caps, e.g. ``WARM_TIER``.

   If not specified, MinIO lists statistics for all existing tiers on the deployment.
   

Global Flags
~~~~~~~~~~~~

.. include:: /includes/common-minio-mc.rst
   :start-after: start-minio-mc-globals
   :end-before: end-minio-mc-globals

Example
-------

Display the Statistics for an Existing Tier
~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

The following example displays the statistics of the tier ``WARM-TIER`` on the ``myminio`` deployment.

.. code-block:: shell
   :class: copyable

   mc ilm tier info myminio WARM-TIER 

Display the Statistics for all Existing Tiers on a Deployment
~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

The following example displays the statistics of all existing tiers on the ``myminio`` deployment.

.. code-block:: shell
   :class: copyable

   mc ilm tier info myminio

S3 Compatibility
~~~~~~~~~~~~~~~~

.. include:: /includes/common-minio-mc.rst
   :start-after: start-minio-mc-s3-compatibility
   :end-before: end-minio-mc-s3-compatibility
