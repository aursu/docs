.. tab-set::

   .. tab-item:: Linux

      The fork publishes ``mc`` for Linux on amd64 and arm64 with every
      `release <https://github.com/aursu/mc/releases>`__.
      The following commands download the latest release, check its checksum
      and add a *temporary* extension to your system PATH for running the
      ``mc`` utility. Defer to your operating system instructions for making
      permanent modifications to your system PATH.

      Alternatively, execute ``mc`` by navigating to the parent folder and
      running ``./mc --help``

      **64-bit Intel/AMD (amd64)**

      .. code-block:: shell
         :class: copyable

         curl -fL https://github.com/aursu/mc/releases/latest/download/mc-linux-amd64 \
           --create-dirs \
           -o $HOME/minio-binaries/mc-linux-amd64
         curl -fL https://github.com/aursu/mc/releases/latest/download/mc-linux-amd64.sha256sum \
           -o $HOME/minio-binaries/mc-linux-amd64.sha256sum
         (cd $HOME/minio-binaries && sha256sum -c mc-linux-amd64.sha256sum && mv mc-linux-amd64 mc)

         chmod +x $HOME/minio-binaries/mc
         export PATH=$PATH:$HOME/minio-binaries/

         mc --help

      **64-bit ARM (arm64)**

      .. code-block:: shell
         :class: copyable

         curl -fL https://github.com/aursu/mc/releases/latest/download/mc-linux-arm64 \
           --create-dirs \
           -o $HOME/minio-binaries/mc-linux-arm64
         curl -fL https://github.com/aursu/mc/releases/latest/download/mc-linux-arm64.sha256sum \
           -o $HOME/minio-binaries/mc-linux-arm64.sha256sum
         (cd $HOME/minio-binaries && sha256sum -c mc-linux-arm64.sha256sum && mv mc-linux-arm64 mc)

         chmod +x $HOME/minio-binaries/mc
         export PATH=$PATH:$HOME/minio-binaries/

         mc --help

      .. admonition:: Install from the release page
         :class: note

         The binaries of ``mc`` are attached to the
         `aursu/mc releases <https://github.com/aursu/mc/releases>`__, and the
         container image is ``ghcr.io/aursu/mc``.
         The fork does not publish ``mc`` to Linux repositories or package
         managers: packages there may be another program named ``mc``.

         All documentation assumes the ``mc`` binary from the release page,
         with no changes to binary naming.

   .. tab-item:: Source

      Building from source, for example for another architecture, is intended for
      developers and advanced users and requires Go 1.26 or later and ``make``. See
      `How to install Golang <https://go.dev/doc/install>`__.

      Run the following commands in a terminal to build ``mc`` from the
      ``aursu/mc`` repository:

      .. code-block:: shell
         :class: copyable

         git clone https://github.com/aursu/mc.git
         cd mc
         make build
         ./mc --help

      :mc:`mc update` does not support source-based installations.
