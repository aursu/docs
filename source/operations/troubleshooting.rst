===============
Troubleshooting
===============

.. default-domain:: minio

.. contents:: Table of Contents
   :local:
   :depth: 1

Overview
--------

This documentation belongs to the ``aursu/minio`` fork, which has no paid support.
Report problems in the `aursu/minio issue tracker <https://github.com/aursu/minio/issues>`__.
Issues are handled on a best-effort basis, with no :abbr:`SLA (Service Level Agreement)` or :abbr:`SLO (Service Level Objective)`.

Tools
-----

The :ref:`MinIO Client <minio-client>` provides several functions to display information about your MinIO deployment or monitor its activity.

- For basic information about your MinIO deployment, use :mc-cmd:`mc admin info`.

- For deeper investigation of S3 calls and responses, use :mc-cmd:`mc admin trace`.

- Use :mc:`mc admin logs` to display logs from the command line.
  The command supports type and quantity filters for further limiting logs output.

Upgrades and version support
----------------------------

MinIO regularly releases updates to introduce features, improve performance, address security concerns, or fix bugs. 
These releases can occur very frequently, and vary by product.

Always test software releases in a development environment before upgrading on a production deployment.

Recommended upgrade schedule
~~~~~~~~~~~~~~~~~~~~~~~~~~~~

MinIO recommends always installing the most recent release to obtain security enhancements and improvements.
We recognize that such a frequent release schedule may make this impractical for some organizations.
In such cases, we recommend using MinIO and our related product releases that are no older than six months.

Version Alignment
~~~~~~~~~~~~~~~~~

As the various MinIO products release separately on their own schedules, we recommend the following version alignment practices:

MinIO
   Update to the latest release or a release no older than six months.

MinIO Client
   Update to the `mc` release that occurs immediately after the MinIO release, within one or two weeks.

MinIO Operator
   Use a MinIO release no older than the default MinIO image of the Operator release.
   :ref:`minio-k8s-upgrade-minio-operator` names the default image of the latest release.

   A Tenant that does not set ``spec.image`` runs the default image of the installed Operator.
   :ref:`Upgrading the Operator <minio-k8s-upgrade-minio-operator>` moves such a Tenant to the new release's default image.
   A Tenant that sets ``spec.image`` keeps its image: :ref:`upgrade its MinIO version separately <minio-k8s-upgrade-minio-tenant>`.

.. toctree::
   :titlesonly:
   :hidden:

   /operations/troubleshooting/encrypting-files