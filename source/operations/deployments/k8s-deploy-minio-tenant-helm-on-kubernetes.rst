.. _deploy-tenant-helm:

======================================
Deploy a MinIO Tenant with Helm Charts
======================================

.. default-domain:: minio

.. contents:: Table of Contents
   :local:
   :depth: 1

Overview
--------

Helm is a tool for automating the deployment of applications to Kubernetes clusters.
A `Helm chart <https://helm.sh/docs/topics/charts/>`__ is a set of YAML files, templates, and other files that define the deployment details.
The following procedure uses a Helm Chart to deploy a Tenant managed by the MinIO Operator.

This procedure requires the Kubernetes cluster have a valid :ref:`Operator <deploy-operator-kubernetes>` deployment.
You cannot use the MinIO Operator Tenant chart to deploy a Tenant independent of the Operator.

.. important::

   The MinIO Operator Tenant Chart is *distinct* from the community-managed :aursu-git:`MinIO Chart <minio/tree/master/helm/minio>`.

   The Community Helm Chart is built, maintained, and supported by the community.
   MinIO does not guarantee support for any given bug, feature request, or update referencing that chart.

   The :ref:`Operator Tenant Chart <minio-tenant-chart-values>` is officially maintained and supported by MinIO.
   MinIO strongly recommends the official Helm Chart for :ref:`Operator <minio-operator-chart-values>` and :ref:`Tenants <minio-tenant-chart-values>` for production environments.

Prerequisites
-------------

You must meet the following requirements to install a MinIO Tenant with Helm:

- An existing Kubernetes cluster
- The ``kubectl`` CLI tool on your local host with version matching the cluster.
- `Helm <https://helm.sh/docs/intro/install/>`__ version 3.8 or greater.
- `yq <https://github.com/mikefarah/yq/#install>`__ version 4.18.1 or greater.
- ``git``, to download the fork's charts.
- An existing :ref:`MinIO Operator installation <deploy-operator-kubernetes>`.

This procedure assumes your Kubernetes cluster access grants you broad administrative permissions.

For more about Tenant installation requirements, including supported Kubernetes versions and TLS certificates, see the :ref:`Tenant deployment prerequisites <minio-hardware-checklist-storage>`.

This procedure assumes familiarity the with referenced Kubernetes concepts and utilities.
While this documentation may provide guidance for configuring or deploying Kubernetes-related resources on a best-effort basis, it is not a replacement for the official :kube-docs:`Kubernetes Documentation <home/>`.

Namespace
~~~~~~~~~

The tenant must use its own namespace and cannot share a namespace with another tenant.
In addition, MinIO strongly recommends using a dedicated namespace for the tenant with no other applications running in the namespace.

.. _deploy-tenant-helm-repo:

Deploy a MinIO Tenant using Helm Charts
---------------------------------------

The following procedure uses Helm to deploy a MinIO Tenant using the Tenant chart of the ``aursu/operator`` fork, release |operator-release|.
The fork does not publish its charts to a Helm repository: the chart is the ``helm/tenant`` directory of the `aursu/operator <https://github.com/aursu/operator>`__ git repository at the release tag.
The repository at https://operator.min.io serves upstream's charts, which use upstream's images.

.. important::

   If you use Helm to deploy a MinIO Tenant, you must use Helm to manage or upgrade that deployment.
   Do not use Kustomize or similar methods to manage or upgrade the MinIO Tenant.

This procedure is not exhaustive of all possible configuration options available in the :ref:`Tenant Chart <minio-tenant-chart-values>`.
It provides a baseline from which you can modify and tailor the Tenant to your requirements.

.. container:: procedure

   #. Download the Helm charts

      Clone the ``aursu/operator`` repository at the release tag of the installed Operator:

      .. code-block:: shell
         :class: copyable
         :substitutions:

         git clone --depth 1 --branch v|operator-version-stable| https://github.com/aursu/operator

      The Tenant chart is in ``./operator/helm/tenant``.

   #. Create a local copy of the Helm ``values.yaml`` for modification

      .. code-block:: shell
         :class: copyable

         cp operator/helm/tenant/values.yaml values.yaml

      Open the ``values.yaml`` object in your preferred text editor.

   #. Configure the Tenant topology
      
      The following fields share the ``tenant.pools[0]`` prefix and control the number of servers, volumes per server, and storage class of all pods deployed in the Tenant:
      
      .. list-table::
         :header-rows: 1
         :widths: 30 70

         * - Field
           - Description

         * - ``servers`` 
           - The number of MinIO pods to deploy in the Server Pool.
         
         * - ``volumesPerServer`` 
           - The number of persistent volumes to attach to each MinIO pod (``servers``).
             The Operator generates ``volumesPerServer x servers`` Persistant Volume Claims for the Tenant.
         
         * - ``storageClassName`` 
           - The Kubernetes storage class to associate with the generated Persistent Volume Claims.

             If no storage class exists matching the specified value *or* if the specified storage class cannot meet the requested number of PVCs or storage capacity, the Tenant may fail to start.

         * - ``size``
           - The amount of storage to request for each generated PVC.

   #. Configure Tenant Affinity or Anti-Affinity

      The Tenant Chart supports the following Kubernetes Selector, Affinity and Anti-Affinity configurations:

      - Node Selector (``tenant.pools[n].nodeSelector``)
      - Node/Pod Affinity or Anti-Affinity (``tenant.pools[n].affinity``)

      MinIO recommends configuring Tenants with Pod Anti-Affinity to ensure that the Kubernetes schedule does not schedule multiple pods on the same worker node.

      If you have specific worker nodes on which you want to deploy the tenant, pass those node labels or filters to the ``nodeSelector`` or ``affinity`` field to constrain the scheduler to place pods on those nodes.

   #. Configure Network Encryption

      The MinIO Tenant CRD provides the following fields with which you can configure tenant TLS network encryption:

      .. list-table::
         :header-rows: 1
         :widths: 30 70

         * - Field
           - Description

         * - ``tenant.certificate.requestAutoCert``
           - Enable or disable MinIO :ref:`automatic TLS certificate generation <minio-tls>`.

             Defaults to ``true`` or enabled if omitted.

         * - ``tenant.certificate.certConfig``
           - Customize the behavior of :ref:`automatic TLS <minio-tls>`, if enabled.

         * - ``tenant.certificate.externalCertSecret``
           - Enable TLS for multiple hostnames via Server Name Indication (SNI).
         
             Specify one or more Kubernetes secrets of type ``kubernetes.io/tls``, ``cert-manager.io/v1`` or ``Opaque`` (keys ``public.crt`` and ``private.key``).

         * - ``tenant.certificate.externalCaCertSecret``
           - Trust TLS certificates signed by unknown, third-party, or internal Certificate Authorities (CA), such as those of a KES server, an identity provider, or a replication target.
         
             Specify one or more Kubernetes secrets of type ``Opaque`` (key ``public.crt``), ``kubernetes.io/tls`` (key ``tls.crt``) or ``cert-manager.io/v1`` (key ``ca.crt``) containing the full chain of CA certificates for a given authority.

   #. Configure MinIO Environment Variables

      You can set the Tenant's root credentials using the ``tenant.configSecret`` field.

      .. list-table::
         :header-rows: 1
         :widths: 30 70

         * - Field
           - Description

         * - ``tenant.configSecret``
           - ``name``, ``accessKey`` and ``secretKey``: the chart creates a Kubernetes opaque secret of that name whose ``config.env`` sets the root username and password.

             ``existingSecret: true``: the chart creates no secret and the Tenant uses an existing secret of that name, whose ``config.env`` contains each MinIO environment variable you want to set.

      Set other MinIO environment variables in ``tenant.env``, or in an existing secret.

      Modify this as needed to reflect your Tenant requirements.

   #. Deploy the Tenant

      Use ``helm`` to install the Tenant Chart using your ``values.yaml`` as an override:

      .. code-block:: shell
         :class: copyable

         helm install \
         --namespace TENANT-NAMESPACE \
         --create-namespace \
         --values values.yaml \
         RELEASE-NAME ./operator/helm/tenant

      You can monitor the progress using the following command:

      .. code-block:: shell
         :class: copyable

         watch kubectl get all -n TENANT-NAMESPACE

      Replace ``RELEASE-NAME`` with a name for the Helm release.
      The Tenant takes its name from ``tenant.name`` in ``values.yaml`` (``myminio`` by default), not from the release.

   #. Expose the Tenant MinIO S3 API port

      To test the MinIO Client :mc:`mc` from your local machine, forward the MinIO port and create an alias.

      * Forward the Tenant's MinIO port:

      .. code-block:: shell
         :class: copyable

         kubectl port-forward svc/TENANT-NAME-hl 9000 -n TENANT-NAMESPACE

      * Create an alias for the Tenant service:

      .. code-block:: shell
         :class: copyable

         mc alias set myminio https://localhost:9000 minio minio123 --insecure

      You can use :mc:`mc mb` to create a bucket on the Tenant:
      
      .. code-block:: shell
         :class: copyable

         mc mb myminio/mybucket --insecure

      If you deployed your MinIO Tenant using TLS certificates minted by a trusted Certificate Authority (CA) you can omit the ``--insecure`` flag.

      See :ref:`create-tenant-connect-tenant` for additional documentation on external connectivity to the Tenant.

.. _deploy-tenant-helm-local:

Deploy a Tenant using a Local Helm Chart
----------------------------------------

The following procedure deploys a Tenant using a local copy of the Helm Charts, edited in place.
The :ref:`procedure above <deploy-tenant-helm-repo>` keeps your settings in a separate ``values.yaml`` instead.

#. Download the Helm charts

   On your local host, clone the ``aursu/operator`` repository at the release tag of the installed Operator:

   .. code-block:: shell
      :class: copyable
      :substitutions:

      git clone --depth 1 --branch v|operator-version-stable| https://github.com/aursu/operator

   The Tenant chart in ``./operator/helm/tenant`` contains a ``values.yaml`` file you can customize to suit your needs.
   For details on the options available in the MinIO Tenant ``values.yaml``, see :ref:`minio-tenant-chart-values`.
   
   Open the ``values.yaml`` object in your preferred text editor.

#. Configure the Tenant topology
   
   The following fields share the ``tenant.pools[0]`` prefix and control the number of servers, volumes per server, and storage class of all pods deployed in the Tenant:
   
   .. list-table::
      :header-rows: 1
      :widths: 30 70

      * - Field
        - Description

      * - ``servers`` 
        - The number of MinIO pods to deploy in the Server Pool.
      * - ``volumesPerServer`` 
        - The number of persistent volumes to attach to each MinIO pod (``servers``).
          The Operator generates ``volumesPerServer x servers`` Persistant Volume Claims for the Tenant.
      * - ``storageClassName`` 
        - The Kubernetes storage class to associate with the generated Persistent Volume Claims.

          If no storage class exists matching the specified value *or* if the specified storage class cannot meet the requested number of PVCs or storage capacity, the Tenant may fail to start.

      * - ``size``
        - The amount of storage to request for each generated PVC.

#. Configure Tenant Affinity or Anti-Affinity

   The Tenant Chart supports the following Kubernetes Selector, Affinity and Anti-Affinity configurations:

   - Node Selector (``tenant.pools[n].nodeSelector``)
   - Node/Pod Affinity or Anti-Affinity (``tenant.pools[n].affinity``)

   MinIO recommends configuring Tenants with Pod Anti-Affinity to ensure that the Kubernetes schedule does not schedule multiple pods on the same worker node.

   If you have specific worker nodes on which you want to deploy the tenant, pass those node labels or filters to the ``nodeSelector`` or ``affinity`` field to constrain the scheduler to place pods on those nodes.

#. Configure Network Encryption

   The MinIO Tenant CRD provides the following fields from which you can configure tenant TLS network encryption:

   .. list-table::
      :header-rows: 1
      :widths: 30 70

      * - Field
        - Description

      * - ``tenant.certificate.requestAutoCert``
        - Enables or disables MinIO :ref:`automatic TLS certificate generation <minio-tls>`

      * - ``tenant.certificate.certConfig``
        - Controls the settings for :ref:`automatic TLS <minio-tls>`.
          Requires ``tenant.certificate.requestAutoCert: true``

      * - ``tenant.certificate.externalCertSecret``
        - Specify one or more Kubernetes secrets of type ``kubernetes.io/tls``, ``cert-manager.io/v1`` or ``Opaque`` (keys ``public.crt`` and ``private.key``).
          MinIO uses these certificates for performing TLS handshakes based on hostname (Server Name Indication).

      * - ``tenant.certificate.externalCaCertSecret``
        - Specify one or more Kubernetes secrets of type ``Opaque`` (key ``public.crt``), ``kubernetes.io/tls`` (key ``tls.crt``) or ``cert-manager.io/v1`` (key ``ca.crt``) with the Certificate Authority (CA) chains which the Tenant must trust for its own TLS connections, such as to a KES server, an identity provider, or a replication target.

#. Configure MinIO Environment Variables

   You can set the Tenant's root credentials using the ``tenant.configSecret`` field.

   The chart creates a Kubernetes opaque secret named ``tenant.configSecret.name`` whose ``config.env`` sets the root username and password from ``accessKey`` and ``secretKey``.
   With ``existingSecret: true``, the chart creates no secret and the Tenant uses an existing secret of that name.
   Set other MinIO environment variables in ``tenant.env``, or in an existing secret.

   Modify this as needed to reflect your Tenant requirements.

#. The following Helm command creates a MinIO Tenant using the standard chart:

   .. code-block:: shell
      :class: copyable
      :substitutions:

      helm install \
      --namespace TENANT-NAMESPACE \
      --create-namespace \
      RELEASE-NAME ./operator/helm/tenant

   Replace ``RELEASE-NAME`` with a name for the Helm release.
   The Tenant takes its name from ``tenant.name`` in ``values.yaml`` (``myminio`` by default), not from the release.

   To deploy more than one Tenant, create a Helm chart with the details of the new Tenant and repeat the deployment steps.
   Redeploying the same chart updates the previously deployed Tenant.

#. Expose the Tenant MinIO port

   To test the MinIO Client :mc:`mc` from your local machine, forward the MinIO port and create an alias.

   * Forward the Tenant's MinIO port:

     .. code-block:: shell
        :class: copyable

        kubectl port-forward svc/TENANT-NAME-hl 9000 -n TENANT-NAMESPACE

   * Create an alias for the Tenant service:

     .. code-block:: shell
        :class: copyable

        mc alias set myminio https://localhost:9000 minio minio123 --insecure

     Replace ``TENANT-NAME`` with the Tenant's ``tenant.name``.
     With automatic TLS, the Kubernetes cluster CA signs the Tenant's certificate and ``localhost`` is not among its names, which requires the ``--insecure`` option.

   You can use :mc:`mc mb` to create a bucket on the Tenant:
   
     .. code-block:: shell
        :class: copyable

	mc mb myminio/mybucket --insecure

See :ref:`create-tenant-connect-tenant` for additional documentation on external connectivity to the Tenant.