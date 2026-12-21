=====================================
MinIO High Performance Object Storage
=====================================

.. default-domain:: minio

.. cond:: mindocs

   .. container:: extlinks-video

      - `Installing and Running MinIO on Docker: Overview <https://youtu.be/mg9NRR6Js1s?ref=docs>`__
      - `Installing and Running MinIO on Docker: Installation Lab <https://youtu.be/Z0FtabDUPtU?ref=docs>`__
      - `Object Storage Essentials <https://www.youtube.com/playlist?list=PLFOIsHSSYIK3WitnqhqfpeZ6fRFKHxIr7>`__
      
      - `How to Connect to MinIO with JavaScript <https://www.youtube.com/watch?v=yUR4Fvx0D3E&list=PLFOIsHSSYIK3Dd3Y_x7itJT1NUKT5SxDh&index=5>`__

.. contents:: Table of Contents
   :local:
   :depth: 2

MinIO is a Kubernetes-native S3-compatible object storage solution designed to deploy wherever your applications are - on premises, in the private cloud, in the public cloud, and edge infrastructure.
MinIO is designed to support modern application workload patterns where high performance distributed computing meets petabyte-scale storage requirements.

This site documents Operations, Administration, and Development of MinIO Community Object Storage deployments on supported platforms. 

.. todo: More marketing/SEO below?

Quickstart
----------

.. tab-set::

   .. tab-item:: Sandbox

      Start a throwaway MinIO server on your local host with the
      ``ghcr.io/aursu/minio`` container image, for experimenting or evaluating
      MinIO:

      .. code-block:: shell
         :class: copyable

         docker run -d --name minio-sandbox -p 9000:9000 -p 9001:9001 \
           -e MINIO_ROOT_USER=minioadmin -e MINIO_ROOT_PASSWORD=minioadmin \
           ghcr.io/aursu/minio server /data --console-address :9001

      Follow the :mc:`mc` CLI :ref:`installation guide <mc-install>` to install the utility on your local host,
      and create the ``myminio`` alias for the sandbox, which the examples in this documentation use:

      .. code-block:: shell
         :class: copyable

         mc alias set myminio http://localhost:9000 minioadmin minioadmin

      For example, you can use the following commands to create a bucket and copy objects to ``myminio``:

      .. code-block:: shell
         :class: copyable

         mc mb myminio/mynewbucket

         mc cp /path/to/file myminio/mynewbucket/prefix/filename.extension

         mc stat myminio/mynewbucket/prefix/filename.extension

      The Console is at http://localhost:9001, with the same credentials.

      .. important::

         The sandbox sets the credentials ``minioadmin`` / ``minioadmin`` and keeps its data
         inside the container. Use it for evaluation only; ``docker rm -f minio-sandbox`` removes it.
         The image does not start without root credentials: for anything but a local test, choose your own values.

   .. tab-item:: Baremetal

      1. Download the MinIO Server Process

         Follow the instructions on the `Downloads page <https://aursu.github.io/downloads/minio/>`__ to install the :mc:`minio server` binary for Linux (amd64 or arm64).

      2. Create a folder for use with MinIO

         For example, create a folder ``~/minio``.

      3. Start the MinIO Server

         Run the :mc:`minio server` specifying the path to the directory and the :mc:`~minio server --console-address` parameter to set a static console listen path:

         .. code-block:: shell
            :class: copyable

            minio server ~/minio --console-address :9001

         The output includes connection instructions for both :mc:`mc` and connecting to the Console using your browser.

   .. tab-item:: Kubernetes

      Download `minio-dev.yaml <https://raw.githubusercontent.com/aursu/docs/main/source/extra/examples/minio-dev.yaml>`__ to your host machine:

      .. code-block:: shell
         :class: copyable

         curl https://raw.githubusercontent.com/aursu/docs/main/source/extra/examples/minio-dev.yaml -O

      The file describes two Kubernetes resources:

      - A new namespace ``minio-dev``, and
      - A MinIO pod using a drive or volume on the Worker Node for serving data

      Change the root credentials ``MINIO_ROOT_USER`` and ``MINIO_ROOT_PASSWORD`` in the file before applying it:
      the MinIO container image does not start without them.

      Use ``kubectl port-forward`` to access the Pod, or create a service for the pod for which you can configure Ingress, Load Balancing, or similar Kubernetes-level networking.

.. toctree::
   :titlesonly:
   :hidden:

   /operations/deployments/installation
   /operations/replication/multi-site-replication
   /operations/concepts
   /operations/monitoring
   /operations/external-iam
   /operations/server-side-encryption
   /operations/network-encryption
   /operations/checklists
   /operations/data-recovery
   /operations/troubleshooting
   /administration/minio-console
   /administration/object-management
   /administration/monitoring
   /administration/identity-access-management
   /administration/server-side-encryption
   /administration/bucket-replication
   /administration/batch-framework
   /administration/concepts
   /developers/minio-drivers
   /developers/security-token-service
   /developers/transforms-with-object-lambda
   /developers/file-transfer-protocol
   /reference/kubernetes
   /reference/baremetal
   /reference/s3-api-compatibility
   /glossary
   /integrations/integrations
