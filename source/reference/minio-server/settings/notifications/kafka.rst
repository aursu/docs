.. _minio-server-envvar-bucket-notification-kafka:
.. _minio-server-config-bucket-notification-kafka:

===========================
Kafka Notification Settings
===========================

.. default-domain:: minio

.. contents:: Table of Contents
   :local:
   :depth: 2

This page documents settings for configuring an Kafka service as a target for :ref:`Bucket Notifications <minio-bucket-notifications>`. 
See :ref:`minio-bucket-notifications-publish-kafka` for a tutorial on using these settings.

.. include:: /includes/common-mc-admin-config.rst
   :start-after: start-minio-settings-defined
   :end-before: end-minio-settings-defined

.. include:: /includes/common-mc-admin-config.rst
   :start-after: start-minio-settings-test-before-prod
   :end-before: end-minio-settings-test-before-prod

Multiple Kafka Targets
----------------------

You can specify multiple Kafka service endpoints by appending a unique identifier ``_ID`` for each set of related Kafka settings on to the top level key. 

Examples
~~~~~~~~

For example, the following commands set two distinct Kafka service endpoints as ``PRIMARY`` and ``SECONDARY`` respectively:

.. tab-set:: 
   
   .. tab-item:: Environment Variable
      :sync: envvar

      .. code-block:: shell
         :class: copyable
      
         export MINIO_NOTIFY_KAFKA_ENABLE_PRIMARY="on"
         export MINIO_NOTIFY_KAFKA_BROKERS_PRIMARY="kafka1.example.net:9092,kafka2.example.net:9092"
      
         export MINIO_NOTIFY_KAFKA_ENABLE_SECONDARY="on"
         export MINIO_NOTIFY_KAFKA_BROKERS_SECONDARY="kafka1.example.net:9092,kafka2.example.net:9092"

   .. tab-item:: Configuration Setting
      :sync: config

      .. code-block:: shell

         mc admin config set myminio notify_kafka:primary \
            brokers="kafka1.example.net:9092,kafka2.example.net:9092" \
            [ARGUMENT=VALUE ...]

         mc admin config set myminio notify_kafka:secondary \
            brokers="kafka1.example.net:9092,kafka2.example.net:9092" \
            [ARGUMENT=VALUE ...]

      Notice that for configuration settings, the unique identifier appends to ``notify_kafka`` only, not to each individual argument.

Settings
--------

Enable
~~~~~~

*Required*

.. tab-set::

   .. tab-item:: Environment Variable
      :sync: envvar

      .. envvar:: MINIO_NOTIFY_KAFKA_ENABLE

      Specify ``on`` to enable publishing bucket notifications to a Kafka service endpoint.

      Defaults to ``off``.

   .. tab-item:: Configuration Setting
      :sync: config

      .. mc-conf:: notify_kafka

      The top-level configuration key for defining an Kafka service endpoint for use with :ref:`MinIO bucket notifications <minio-bucket-notifications>`.

      Use :mc-cmd:`mc admin config set` to set or update an Kafka service endpoint.
      The :mc-conf:`~notify_kafka.brokers` argument is *required* for each target.
      Specify additional optional arguments as a whitespace (``" "``)-delimited list.

      .. code-block:: shell
         :class: copyable

         mc admin config set myminio notify_kafka \
           brokers="kafka1.example.net:9092,kafka2.example.net:9092" \
           [ARGUMENT="VALUE"] ...

Brokers
~~~~~~~

*Required*

.. tab-set::

   .. tab-item:: Environment Variable
      :sync: envvar

      .. envvar:: MINIO_NOTIFY_KAFKA_BROKERS

   .. tab-item:: Configuration Setting
      :sync: config

      .. mc-conf:: notify_kafka brokers
         :delimiter: " "

Specify a comma-separated list of Kafka broker addresses. 
For example:

``"kafka1.example.com:2021,kafka2.example.com:2021"``

.. include:: /includes/linux/minio-server.rst
   :start-after: start-notify-target-online-desc
   :end-before: end-notify-target-online-desc

Topic
~~~~~

*Optional*

.. tab-set::

   .. tab-item:: Environment Variable
      :sync: envvar

      .. envvar:: MINIO_NOTIFY_KAFKA_TOPIC

   .. tab-item:: Configuration Setting
      :sync: config

      .. mc-conf:: notify_kafka topic
         :delimiter: " "

Specify the name of the Kafka topic to which MinIO publishes bucket events.

SASL
~~~~

*Optional*

.. tab-set::

   .. tab-item:: Environment Variable
      :sync: envvar

      .. envvar:: MINIO_NOTIFY_KAFKA_SASL

   .. tab-item:: Configuration Setting
      :sync: config

      .. mc-conf:: notify_kafka sasl
         :delimiter: " "

Specify ``on`` to enable SASL authentication.

SASL Username
~~~~~~~~~~~~~

*Optional*

.. tab-set::

   .. tab-item:: Environment Variable
      :sync: envvar

      .. envvar:: MINIO_NOTIFY_KAFKA_SASL_USERNAME

   .. tab-item:: Configuration Setting
      :sync: config

      .. mc-conf:: notify_kafka sasl_username
         :delimiter: " "

Specify the username for performing SASL/PLAIN or SASL/SCRAM authentication to the Kafka broker(s).

SASL Password
~~~~~~~~~~~~~

*Optional*

.. tab-set::

   .. tab-item:: Environment Variable
      :sync: envvar

      .. envvar:: MINIO_NOTIFY_KAFKA_SASL_PASSWORD

   .. tab-item:: Configuration Setting
      :sync: config

      .. mc-conf:: notify_kafka sasl_password
         :delimiter: " "

Specify the password for performing SASL/PLAIN or SASL/SCRAM authentication to the Kafka broker(s).

.. versionchanged:: RELEASE.2023-06-23T20-26-00Z

   MinIO redacts this value when returned as part of :mc-cmd:`mc admin config get`.

SASL Mechanism
~~~~~~~~~~~~~~

*Optional*

.. tab-set::

   .. tab-item:: Environment Variable
      :sync: envvar

      .. envvar:: MINIO_NOTIFY_KAFKA_SASL_MECHANISM

   .. tab-item:: Configuration Setting
      :sync: config

      .. mc-conf:: notify_kafka sasl_mechanism
         :delimiter: " "

Specify the SASL mechanism to use for authenticating to the Kafka broker(s).
MinIO supports the following mechanisms:

- ``PLAIN`` (Default)
- ``SHA256``
- ``SHA512``

TLS Client Auth
~~~~~~~~~~~~~~~

*Optional*

.. tab-set::

   .. tab-item:: Environment Variable
      :sync: envvar

      .. envvar:: MINIO_NOTIFY_KAFKA_TLS_CLIENT_AUTH

   .. tab-item:: Configuration Setting
      :sync: config

      .. mc-conf:: notify_kafka tls_client_auth
         :delimiter: " "

Specify the client authentication type of the Kafka broker(s).
The following table lists the supported values and their mappings

.. list-table::
   :header-rows: 1
   :widths: 20 80
   :width: 100%

   * - Value
     - Authentication Type

   * - 0
     - ``NoClientCert``

   * - 1
     - ``RequestClientCert``

   * - 2
     - ``RequireAnyClientCert``

   * - 3
     - ``VerifyClientCertIfGiven``

   * - 4
     - ``RequireAndVerifyClientCert``

See `ClientAuthType <https://pkg.go.dev/crypto/tls#ClientAuthType>`__ for more information on each client auth type.

TLS
~~~

*Optional*

.. tab-set::

   .. tab-item:: Environment Variable
      :sync: envvar

      .. envvar:: MINIO_NOTIFY_KAFKA_TLS

   .. tab-item:: Configuration Setting
      :sync: config

      .. mc-conf:: notify_kafka tls
         :delimiter: " "

Specify ``on`` to enable TLS connectivity to the Kafka broker(s).

TLS Skip Verify
~~~~~~~~~~~~~~~

*Optional*

.. tab-set::

   .. tab-item:: Environment Variable
      :sync: envvar

      .. envvar:: MINIO_NOTIFY_KAFKA_TLS_SKIP_VERIFY

   .. tab-item:: Configuration Setting
      :sync: config

      .. mc-conf:: notify_kafka tls_skip_verify
         :delimiter: " "

Enables or disables TLS verification of the Kafka broker TLS certificates.

- Specify ``on`` to disable TLS verification.
- Specify ``off`` to enable TLS verification *(Default)*.

Client TLS Cert
~~~~~~~~~~~~~~~

*Optional*

.. tab-set::

   .. tab-item:: Environment Variable
      :sync: envvar

      .. envvar:: MINIO_NOTIFY_KAFKA_CLIENT_TLS_CERT

   .. tab-item:: Configuration Setting
      :sync: config

      .. mc-conf:: notify_kafka client_tls_cert
         :delimiter: " "

Specify the path to the client certificate to use for performing mTLS authentication to the Kafka broker(s).

Client TLS Key
~~~~~~~~~~~~~~

*Optional*

.. tab-set::

   .. tab-item:: Environment Variable
      :sync: envvar

      .. envvar:: MINIO_NOTIFY_KAFKA_CLIENT_TLS_KEY

   .. tab-item:: Configuration Setting
      :sync: config

      .. mc-conf:: notify_kafka client_tls_key
         :delimiter: " "

Specify the path to the client private key to use for performing mTLS authentication to the Kafka broker(s).

Version
~~~~~~~

*Optional*

.. tab-set::

   .. tab-item:: Environment Variable
      :sync: envvar

      .. envvar:: MINIO_NOTIFY_KAFKA_VERSION

   .. tab-item:: Configuration Setting
      :sync: config

      .. mc-conf:: notify_kafka version
         :delimiter: " "

Specify the version of the Kafka cluster to assume when performing operations against that cluster. 
See the `sarama reference documentation <https://github.com/IBM/sarama/blob/v1.20.1/config.go#L327>`__ for more information on this field's behavior.

Batch Size
~~~~~~~~~~

*Optional*

.. tab-set::

   .. tab-item:: Environment Variable
      :sync: envvar

      .. envvar:: MINIO_NOTIFY_KAFKA_BATCH_SIZE

   .. tab-item:: Configuration Setting
      :sync: config

      .. mc-conf:: notify_kafka batch_size
         :delimiter: " "

Specify the number of events MinIO groups into one batch for sending to Kafka (not Kafka's byte-based ``batch.size``).
A value greater than ``1`` requires :envvar:`MINIO_NOTIFY_KAFKA_QUEUE_DIR`.

.. versionchanged:: RELEASE.2023-12-02T10-51-33Z

   MinIO previously limited this value to ``100``.

Queue Directory
~~~~~~~~~~~~~~~

*Optional*

.. tab-set::

   .. tab-item:: Environment Variable
      :sync: envvar

      .. envvar:: MINIO_NOTIFY_KAFKA_QUEUE_DIR

   .. tab-item:: Configuration Setting
      :sync: config

      .. mc-conf:: notify_kafka queue_dir
         :delimiter: " "

Specify the directory path to enable MinIO's persistent event store for undelivered messages, such as ``/opt/minio/events``.

MinIO stores undelivered events in the specified store while the Kafka server/broker is offline and replays the stored events when connectivity resumes.

Queue Limit
~~~~~~~~~~~

*Optional*

.. tab-set::

   .. tab-item:: Environment Variable
      :sync: envvar

      .. envvar:: MINIO_NOTIFY_KAFKA_QUEUE_LIMIT

   .. tab-item:: Configuration Setting
      :sync: config

      .. mc-conf:: notify_kafka queue_limit
         :delimiter: " "

Specify the maximum limit for undelivered messages. 
Defaults to ``100000``.

Comment
~~~~~~~

*Optional*

.. tab-set::

   .. tab-item:: Environment Variable
      :sync: envvar
      
      .. envvar:: MINIO_NOTIFY_KAFKA_COMMENT

   .. tab-item:: Configuration Setting
      :sync: config

      .. mc-conf:: notify_kafka comment
         :delimiter: " "

Specify a comment to associate with the Kafka configuration.

Compression Codec
~~~~~~~~~~~~~~~~~

.. versionadded:: MinIO Server RELEASE.2023-12-09T18-17-51Z

*Optional*

.. tab-set::

   .. tab-item:: Environment Variable
      :sync: envvar

      .. envvar:: MINIO_NOTIFY_KAFKA_PRODUCER_COMPRESSION_CODEC

   .. tab-item:: Configuration Setting
      :sync: config

      .. mc-conf:: notify_kafka compression_codec
         :delimiter: " "

Specify the compression codec to use when sending records to Kafka.

Supports the following values:

- ``none``
- ``snappy``
- ``gzip``
- ``lz4``
- ``zstd``

Compression Level
~~~~~~~~~~~~~~~~~

.. versionadded:: MinIO Server RELEASE.2023-12-09T18-17-51Z

*Optional*

.. tab-set::

   .. tab-item:: Environment Variable
      :sync: envvar

      .. envvar:: MINIO_NOTIFY_KAFKA_PRODUCER_COMPRESSION_LEVEL

   .. tab-item:: Configuration Setting
      :sync: config

      .. mc-conf:: notify_kafka compression_level
         :delimiter: " "

Controls the level of compression applied based on the configured compression codec.

Specify an integer value greater than or equal to ``0``.
The effect of the value depends on the selected codec.

Batch Commit Timeout
~~~~~~~~~~~~~~~~~~~~

*Optional*

.. tab-set::

   .. tab-item:: Environment Variable
      :sync: envvar

      .. envvar:: MINIO_NOTIFY_KAFKA_BATCH_COMMIT_TIMEOUT

   .. tab-item:: Configuration Setting
      :sync: config

      .. mc-conf:: notify_kafka batch_commit_timeout
         :delimiter: " "

The longest time MinIO collects events into a batch before it sends the batch, when :envvar:`MINIO_NOTIFY_KAFKA_BATCH_SIZE` is greater than ``1``.

It requires :envvar:`MINIO_NOTIFY_KAFKA_QUEUE_DIR` and a batch size greater than ``1``.

Defaults to ``0s``, which means 30 seconds.
