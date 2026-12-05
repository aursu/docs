.. tab-set::

   .. tab-item:: Linux

      The fork publishes ``minio`` for Linux on amd64 and arm64 with every
      `release <https://github.com/aursu/minio/releases>`__.
      The following commands download the latest release, check its checksum
      and add a *temporary* extension to your system PATH for running the
      ``minio`` utility. Defer to your operating system instructions for
      making permanent modifications to your system PATH.

      Alternatively, execute ``minio`` by navigating to the download folder and
      running ``./minio --help``

      **64-bit Intel/AMD (amd64)**

      .. code-block:: shell
         :class: copyable

         curl -fL https://github.com/aursu/minio/releases/latest/download/minio-linux-amd64 \
           --create-dirs \
           -o $HOME/minio-binaries/minio-linux-amd64
         curl -fL https://github.com/aursu/minio/releases/latest/download/minio-linux-amd64.sha256sum \
           -o $HOME/minio-binaries/minio-linux-amd64.sha256sum
         (cd $HOME/minio-binaries && sha256sum -c minio-linux-amd64.sha256sum && mv minio-linux-amd64 minio)

         chmod +x $HOME/minio-binaries/minio
         export PATH=$PATH:$HOME/minio-binaries/

         minio --help

      **64-bit ARM (arm64)**

      .. code-block:: shell
         :class: copyable

         curl -fL https://github.com/aursu/minio/releases/latest/download/minio-linux-arm64 \
           --create-dirs \
           -o $HOME/minio-binaries/minio-linux-arm64
         curl -fL https://github.com/aursu/minio/releases/latest/download/minio-linux-arm64.sha256sum \
           -o $HOME/minio-binaries/minio-linux-arm64.sha256sum
         (cd $HOME/minio-binaries && sha256sum -c minio-linux-arm64.sha256sum && mv minio-linux-arm64 minio)

         chmod +x $HOME/minio-binaries/minio
         export PATH=$PATH:$HOME/minio-binaries/

         minio --help

   .. tab-item:: Source

      Building from source, for example for another architecture, is intended for
      developers and advanced users and requires Go 1.26 or later and ``make``. See
      `How to install Golang <https://go.dev/doc/install>`__.

      Run the following commands in a terminal to build ``minio`` from the
      ``aursu/minio`` repository:

      .. code-block:: shell
         :class: copyable

         git clone https://github.com/aursu/minio.git
         cd minio
         make build
         ./minio --help

      :mc-cmd:`mc admin update` does not support source-based installations.
