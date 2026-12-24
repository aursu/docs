.. _minio-bucket-notifications:

====================
Bucket notifications
====================

.. default-domain:: minio

.. contents:: Table of Contents
   :local:
   :depth: 2

MinIO bucket notifications allow administrators to send notifications to supported external services on certain object or bucket events. 
MinIO supports bucket and object-level S3 events similar to the 
:s3-docs:`Amazon S3 Event Notifications <EventNotifications.html>`.

Supported notification targets
------------------------------

MinIO supports publishing event notifications to the following targets:

.. list-table::
   :header-rows: 1
   :widths: 30 70
   :width: 100%

   * - Target
     - Description

   * - :guilabel:`AMQP` (RabbitMQ)
     - Publish notifications to an AMQP service such as 
       `RabbitMQ <https://www.rabbitmq.com>`__.

       See :ref:`minio-bucket-notifications-publish-amqp` for a tutorial.

   * - :guilabel:`MQTT`
     - Publish notifications to an `MQTT <https://mqtt.org/>`__ service.

       See :ref:`minio-bucket-notifications-publish-mqtt` for a tutorial.

   * - :guilabel:`NATS`
     - Publish notifications to a `NATS <https://nats.io/>`__ service.

       See :ref:`minio-bucket-notifications-publish-nats` for a tutorial.

   * - :guilabel:`NSQ`
     - Publish notifications to a `NSQ <https://nsq.io/>`__ service.

       See :ref:`minio-bucket-notifications-publish-nsq` for a tutorial

   * - :guilabel:`Elasticsearch`
     - Publish notifications to a `Elasticsearch <https://www.elastic.co/>`__ service.

       See :ref:`minio-bucket-notifications-publish-elasticsearch` for a tutorial.

   * - :guilabel:`Kafka`
     - Publish notifications to a `Kafka <https://kafka.apache.org/>`__ service.

       See :ref:`minio-bucket-notifications-publish-kafka` for a tutorial.

   * - :guilabel:`MySQL`
     - Publish notifications to a `MySQL <https://www.mysql.com/>`__ service.

       See :ref:`minio-bucket-notifications-publish-mysql` for a tutorial.

   * - :guilabel:`PostgreSQL`
     - Publish notifications to a `PostgreSQL <https://www.postgresql.org/>`__ service.

       See :ref:`minio-bucket-notifications-publish-postgresql` for a tutorial.

   * - :guilabel:`Redis`
     - Publish notifications to a `Redis <https://redis.io/>`__ service.

       See :ref:`minio-bucket-notifications-publish-redis` for a tutorial.

   * - :guilabel:`webhook`
     - Publish notifications to a `Webhook
       <https://en.wikipedia.org/wiki/Webhook>`__ service.

       See :ref:`minio-bucket-notifications-publish-webhook` for a tutorial.

Asynchronous vs synchronous bucket notifications
------------------------------------------------

.. versionadded:: RELEASE.2023-06-23T20-26-00Z

   MinIO supports either asynchronous (default) or synchronous bucket notifications for *all* remote targets.

With asynchronous delivery, MinIO fires the event at the configured remote and does *not* wait for a response before continuing to the next event.
Asynchronous bucket notification prioritizes sending events with the risk of some events being lost if the remote target has a transient issue during transit or processing.

With synchronous delivery, MinIO fires the event at the configured remote and then waits for the remote to confirm a successful receipt before continuing to the next event.
Synchronous bucket notification prioritizes delivery of events with the risk of a slower event-send rate and queue fill.

To enable synchronous bucket notifications for *all configured remote targets*, use either of the following settings:

- Set the :envvar:`MINIO_API_SYNC_EVENTS` environment variable to ``on`` and restart the MinIO deployment.

- Set the :mc-conf:`api.sync_events` configuration setting to ``on``. The setting applies without a restart; the environment variable ``MINIO_API_SYNC_EVENTS`` needs one.

.. note::

   If you set the ``QUEUE_DIR`` environment variable or configuration setting for a remote, MinIO stores unsent and pending events for that remote in a queue in that directory.
   The queue limit defaults to ``100000``.

   MinIO discards new events when the queue is full.

   You can increase the queue size as necessary to better accommodate the rate of event send and processing of the MinIO deployment and remote target.
   Use the ``QUEUE_LIMIT`` environment variable or configuration setting for your notification method to modify this limit.

   For asynchronous events, MinIO allows a maximum of ``50000`` concurrent ``send`` calls.

Server startup
--------------

A server with notification targets loads every bucket's notification rules when it starts.
Until it has, it answers ``503 XMinioServerNotInitialized`` to the requests that emit events or manage notification rules: object reads and writes, bucket creation and deletion, and the bucket notification calls.
Listings and ``HeadBucket`` are served, and S3 SDKs retry the ``503``.
During a rolling restart, each restarted server answers ``503`` for the length of its bucket scan.
A server without targets is not held.

.. versionchanged:: RELEASE.2026-12-24T09-32-06Z.aursu.20

   Earlier releases served S3 requests before the targets were registered and the bucket rules loaded, so a request in that window emitted no event.
   A ``GetBucketNotification`` in that window also dropped the rules whose target was not yet registered, so :mc:`mc admin cluster bucket export` exported the bucket without them.

.. _minio-bucket-notifications-event-types:

Supported S3 event types
------------------------

MinIO bucket notifications are compatible with :s3-docs:`Amazon S3 Event Notifications <EventNotifications.html>`. 
This section lists all supported events.

Object events
~~~~~~~~~~~~~

MinIO supports triggering notifications on the following S3 object events:

.. data:: s3:ObjectAccessed:Attributes
.. data:: s3:ObjectAccessed:Get
.. data:: s3:ObjectAccessed:GetLegalHold
.. data:: s3:ObjectAccessed:GetRetention
.. data:: s3:ObjectAccessed:Head
.. data:: s3:ObjectCreated:CompleteMultipartUpload
.. data:: s3:ObjectCreated:Copy
.. data:: s3:ObjectCreated:DeleteTagging
.. data:: s3:ObjectCreated:Post
.. data:: s3:ObjectCreated:Put
.. data:: s3:ObjectCreated:PutLegalHold
.. data:: s3:ObjectCreated:PutRetention
.. data:: s3:ObjectCreated:PutTagging
.. data:: s3:ObjectRemoved:Delete
.. data:: s3:ObjectRemoved:DeleteMarkerCreated

.. data:: s3:ObjectRemoved:DeleteAllVersions

   A lifecycle expiration rule with ``--expire-all-object-versions`` removes all versions of an object.

.. data:: s3:ObjectRemoved:NoOP

   A delete request names an object or version that does not exist.

.. data:: s3:LifecycleDelMarkerExpiration:Delete

   A lifecycle delete marker expiration rule removes an object whose latest version is a delete marker.
   No wildcard selects this event: specify it by name.

Specify the wildcard ``*`` character to select all events related to a prefix:

.. data:: s3:ObjectAccessed:*

   Selects all ``s3:ObjectAccessed``\ -prefixed events.
   
.. data:: s3:ObjectCreated:*

   Selects all ``s3:ObjectCreated``\ -prefixed events.

.. data:: s3:ObjectRemoved:*

   Selects all ``s3:ObjectRemoved``\ -prefixed events.

Replication events
~~~~~~~~~~~~~~~~~~

MinIO supports triggering notifications on the following S3 replication events:

.. data:: s3:Replication:OperationCompletedReplication
.. data:: s3:Replication:OperationFailedReplication
.. data:: s3:Replication:OperationMissedThreshold
.. data:: s3:Replication:OperationNotTracked
.. data:: s3:Replication:OperationReplicatedAfterThreshold

Specify the wildcard ``*`` character to select all ``s3:Replication`` events:

.. data:: s3:Replication:*

ILM transition events
~~~~~~~~~~~~~~~~~~~~~

MinIO supports triggering notifications on the following S3 ILM transition events:

.. data:: s3:ObjectRestore:Post
.. data:: s3:ObjectRestore:Completed
.. data:: s3:ObjectTransition:Failed
.. data:: s3:ObjectTransition:Complete

Specify the wildcard ``*`` character to select all events related to a prefix:

.. data:: s3:ObjectTransition:*

   Selects all ``s3:ObjectTransition``\ -prefixed events.

.. data:: s3:ObjectRestore:*

   Selects all ``s3:ObjectRestore``\ -prefixed events.

Scanner events
~~~~~~~~~~~~~~

MinIO supports triggering notifications on the following S3 :ref:`scanner <minio-concepts-scanner>` transition events:

.. data:: s3:Scanner:ManyVersions

   :ref:`Scanner <minio-concepts-scanner>` finds objects with 100 or more versions.
   Set ``MINIO_SCANNER_ALERT_EXCESS_VERSIONS`` to change the threshold.

.. data:: s3:Scanner:LargeVersions

   :ref:`Scanner <minio-concepts-scanner>` finds objects whose versions together take 1 TiB or more.

.. data:: s3:Scanner:BigPrefix

   :ref:`Scanner <minio-concepts-scanner>` finds prefixes with more than 50,000 sub-folders.
   Set ``MINIO_SCANNER_ALERT_EXCESS_FOLDERS`` to change the threshold.

MinIO does not accept a wildcard for ``s3:Scanner`` events: name each event.
:mc:`mc event add` with ``--event scanner`` subscribes to ``s3:Scanner:ManyVersions`` and ``s3:Scanner:BigPrefix``.

Global events
~~~~~~~~~~~~~

MinIO supports triggering notifications on the following global events. 
You can only listen to these events through the `ListenNotification <https://github.com/minio/minio-go/blob/master/docs/API.md#ListenNotification>`__ API:

.. data:: s3:BucketCreated:*
.. data:: s3:BucketRemoved:*

.. todo


Payload schema
--------------

All notification payloads use the same overall schema.
Depending on the type of notification, some fields may be omitted or have null values.

.. code-block:: json

   {
       "eventVersion": "string",
       "eventSource": "string",
       "awsRegion": "string",
       "eventTime": "string",
       "eventName": "string",
       "userIdentity": {
           "principalId": "string"
       },
       "requestParameters": {
           "key": "value"
       },
       "responseElements": {
           "key": "value"
       },
       "s3": {
           "s3SchemaVersion": "string",
           "configurationId": "string",
           "bucket": {
               "name": "string",
               "ownerIdentity": {
                   "principalId": "string"
               },
               "arn": "string"
           },
           "object": {
               "key": "string",
               "size": 10000,
               "eTag": "string",
               "contentType": "string",
               "userMetadata": {
                   "key": "string"
               },
               "versionId": "string",
               "sequencer": "string"
           }
       },
       "source": {
           "host": "string",
           "port": "string",
           "userAgent": "string"
       }
   }


Example
~~~~~~~

The following example is a notification for an ``s3:ObjectCreated:Put`` event:

.. code-block:: json

   {
     "EventName": "s3:ObjectCreated:Put",
     "Key": "test-bucket/image.jpg",
     "Records": [
       {
         "eventVersion": "2.0",
         "eventSource": "minio:s3",
         "awsRegion": "",
         "eventTime": "2025-02-06T01:04:31.998Z",
         "eventName": "s3:ObjectCreated:Put",
         "userIdentity": {
           "principalId": "access_key"
         },
         "requestParameters": {
           "principalId": "access_key",
           "region": "",
           "sourceIPAddress": "192.168.1.10"
         },
         "responseElements": {
           "x-amz-id-2": "dd9025bab4ad464b049177c95eb6ebf374d3b3fd1af9251148b658df7ac2e3e8",
           "x-amz-request-id": "182178E8B36AC9DF",
           "x-minio-deployment-id": "2369dcb4-348b-4d30-8fc9-61ab089ba4bc",
           "x-minio-origin-endpoint": "https://minio.test.svc.cluster.local"
         },
         "s3": {
           "s3SchemaVersion": "1.0",
           "configurationId": "Config",
           "bucket": {
             "name": "test-bucket",
             "ownerIdentity": {
               "principalId": "access_key"
             },
             "arn": "arn:aws:s3:::test-bucket"
           },
           "object": {
             "key": "image.jpg",
             "size": 84452,
             "eTag": "eb52f8e46f60a27a8a1a704e25757f30",
             "contentType": "image/jpeg",
             "userMetadata": {
               "content-type": "image/jpeg"
             },
             "sequencer": "182178E8B3728CAC"
           }
         },
         "source": {
           "host": "192.168.1.10",
           "port": "",
           "userAgent": "MinIO (linux; amd64) minio-go/v7.0.83"
         }
       }
     ]
   }


.. toctree::
   :titlesonly:
   :hidden:

   /administration/monitoring/publish-events-to-amqp
   /administration/monitoring/publish-events-to-mqtt
   /administration/monitoring/publish-events-to-nats
   /administration/monitoring/publish-events-to-nsq
   /administration/monitoring/publish-events-to-elasticsearch
   /administration/monitoring/publish-events-to-kafka
   /administration/monitoring/publish-events-to-mysql
   /administration/monitoring/publish-events-to-postgresql
   /administration/monitoring/publish-events-to-redis
   /administration/monitoring/publish-events-to-webhook
