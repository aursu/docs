=======================
``mc support callhome``
=======================

.. default-domain:: minio

.. contents:: Table of Contents
   :local:
   :depth: 1

.. mc:: mc support logs disable
.. mc:: mc support logs enable
.. mc:: mc support logs status
   
.. mc:: mc support callhome

Description
-----------

.. start-mc-support-callhome-desc

The :mc-cmd:`mc support callhome` command allows the enabling or disabling of diagnostic information from a deployment to |SUBNET|.

.. end-mc-support-callhome-desc

:mc-cmd:`mc support callhome` requires a deployment registered with SUBNET.
It is hidden from the :program:`mc` help.

When enabled, MinIO sends diagnostic information to SUBNET.

MinIO disables this functionality by default, regardless of registration status.
You must explicitly enable the ``callhome`` function to begin information upload.

.. include:: /includes/common-mc-support.rst
   :start-after: start-minio-only
   :end-before: end-minio-only

Syntax
------

.. mc-cmd:: enable
   :fullpath:

   Begin sending a deployment's diagnostics to SUBNET.

   .. code-block:: shell
               
      mc support callhome enable ALIAS

.. mc-cmd:: disable
   :fullpath:

   Stop sending a deployment's diagnostics to SUBNET.

   .. code-block:: shell
               
      mc support callhome disable ALIAS

.. mc-cmd:: status
   :fullpath:

   Output whether a deployment currently sends diagnostics to SUBNET.

   .. code-block:: shell
               
      mc support callhome status ALIAS

   The ``--logs`` and ``--diag`` flags of older :program:`mc` releases are gone.
            
Parameters
~~~~~~~~~~

.. mc-cmd:: ALIAS
   :required:

   The :ref:`alias <alias>` of the MinIO deployment.

Examples
--------

Enable ``callhome`` reporting
~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

Enable sending diagnostic information to SUBNET for a deployment registered to SUBNET with an :ref:`alias <alias>` of ``minio1``.

.. code-block:: shell
   :class: copyable
 
   mc support callhome enable minio1

Disable ``callhome`` reporting
~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

Disable sending diagnostic information to SUBNET for a deployment registered to SUBNET with an :ref:`alias <alias>` of ``minio1``.

.. code-block:: shell
   :class: copyable

   mc support callhome disable minio1


Display Current ``callhome`` settings
~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

Display whether a deployment with the alias ``minio1`` sends information to SUBNET.

.. code-block:: shell
   :class: copyable
 
   mc support callhome status minio1

Global Flags
~~~~~~~~~~~~

.. include:: /includes/common-minio-mc.rst
   :start-after: start-minio-mc-globals
   :end-before: end-minio-mc-globals

