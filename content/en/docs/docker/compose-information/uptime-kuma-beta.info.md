---
title: "Uptime Kuma Beta with Docker Compose"
linkTitle: "uptime-kuma-beta.info"
description:
  "Deploy Uptime Kuma Beta, a self-hosted monitoring tool that allows you to
  monitor uptime, status, and notifications for various services and domains."
url: "docker/compose-info/uptime-kuma-beta"
lastmod: "2026-12-22T09:19:37+00:00"
aliases: ""
icon: "code"

params:
  author:
    name: "Homelab-Alpha"
    email: ""

categories:
  - Docker
series:
  - Docker Compose
tags:
  - Docker
  - Uptime Kuma
  - Docker Compose
  - Container Management
  - Infrastructure Monitoring
keywords:
  - Docker
  - Uptime Kuma
  - Docker Compose
  - Container Management
  - Docker Network
  - Uptime Kuma Configuration
  - Docker Setup
  - Docker Containers
  - Docker Environment
  - Infrastructure Monitoring
  - Self-hosted Monitoring

weight: 4125

toc: true
---

{{% alert context="danger" %}}
**Deprecated.** Uptime Kuma and Uptime Kuma Beta are deprecated by the
Homelab-Alpha team, because the
[official project](https://github.com/louislam/uptime-kuma) is no longer
properly maintained. They may contain unresolved issues, bugs, or security
vulnerabilities. Proceed with caution and use them at your own risk.
{{% /alert %}}

{{% alert context="primary" %}}
Claude has contributed to this document. Therefore, it's advisable to treat the
information here with caution and verify it if necessary. {{% /alert %}}

Uptime Kuma checks whether your websites and services are reachable. This
`compose.yml` runs a beta version with its own MariaDB database and a read-only
Docker socket proxy.

Use it to try a new major version next to your normal installation. It stores
data under `testing` and publishes port 3003. A beta can contain bugs, so do not
rely on it for important alerts.

Here's a detailed explanation:

## Compose File Metadata

- **Filename**: `compose.yml`
- **Project name**: `uptime-kuma-beta`, set with the top-level `name:` of the
  file.
- **Author**: GJS (homelab-alpha)
- **Date**: November 19, 2026
- **Description**: Configures a Docker network and the Uptime Kuma Beta service
  for monitoring uptime and status of various services.
- **RAW Compose File**: [compose.yml]
- **RAW .env File**: [.env]
- **RAW stack.env File**: [stack.env]
- **RAW my.cnf File**: [my.cnf]

## Networks Configuration

```yaml
---
name: uptime-kuma-beta

networks:
  # Joins the network of the uptime-kuma stack, which must be running first.
  uptime-kuma_net:
    external: true
    name: uptime-kuma
```

- **networks**: This stack has no network of its own. It joins the network of
  the `uptime-kuma` stack.
  - **uptime-kuma_net**: The name of the network inside this Compose file.
  - **external: true**: The network already exists; Docker Compose does not
    create or remove it. Start the `uptime-kuma` stack first.
  - **name: uptime-kuma**: The name of the network in Docker (`172.19.3.0/24`).
    The database uses `172.19.3.4` and the app `172.19.3.5`; `uptime-kuma` uses
    `.2` and `.3`.

## Services Configuration

```yaml
services:
  uptime-kuma-beta_db:
    deploy:
      resources:
        limits:
          pids: 2048 # Limits the number of processes and threads (fork bomb protection).
    restart: unless-stopped
    logging:
      driver: "json-file"
      options:
        max-size: "1M"
        max-file: "2"
    stop_grace_period: 1m
    container_name: uptime-kuma-beta_db
    image: docker.io/mariadb:<tag> # The current tag is in the RAW compose.yml.
    pull_policy: if_not_present
    volumes:
      - /docker/uptime-kuma-beta/testing/db:/var/lib/mysql
      - /docker/uptime-kuma-beta/testing/my.cnf:/etc/my.cnf
      - /sys/fs/cgroup/memory.pressure:/sys/fs/cgroup/memory.pressure
    env_file:
      # Compose loads each file that exists and skips a missing one:
      # '.env' for the Docker Compose CLI, 'stack.env' for Portainer.
      - path: .env
        required: false
      - path: stack.env
        required: false
    environment:
      PUID: "1000"
      PGID: "1000"
      TZ: Europe/Amsterdam # Adjust the timezone to match your local timezone. You can find the full list of timezones here https://en.wikipedia.org/wiki/List_of_tz_database_time_zones.
      MARIADB_ROOT_PASSWORD: ${ROOT_PASSWORD_DB} # Fill in the value in both the .env and stack.env files
      MARIADB_DATABASE: ${NAME_DB} # Fill in the value in both the .env and stack.env files
      MARIADB_USER: ${USER_DB} # Fill in the value in both the .env and stack.env files
      MARIADB_PASSWORD: ${PASSWORD_DB} # Fill in the value in both the .env and stack.env files
    hostname: uptime-kuma-beta_db
    networks:
      uptime-kuma_net:
        ipv4_address: 172.19.3.4
    security_opt:
      - no-new-privileges:true
    labels:
      com.uptime-kuma-beta.db.description: "is an MariaDB database."
    healthcheck:
      disable: false
      test: ["CMD", "healthcheck.sh", "--connect", "--innodb_initialized"]
      interval: 10s
      timeout: 5s
      retries: 3
      start_period: 10s
      start_interval: 5s

  uptime-kuma-beta_app:
    deploy:
      resources:
        limits:
          pids: 512 # Limits the number of processes and threads (fork bomb protection).
    restart: unless-stopped
    logging:
      driver: "json-file"
      options:
        max-size: "1M"
        max-file: "2"
    stop_grace_period: 1m
    container_name: uptime-kuma-beta
    image: ghcr.io/louislam/uptime-kuma:<tag> # The current tag is in the RAW compose.yml.
    pull_policy: if_not_present
    depends_on:
      uptime-kuma-beta_db:
        condition: service_healthy
    volumes:
      - /docker/uptime-kuma-beta/testing/app:/app/data
      - /usr/local/share/ca-certificates:/app/data/docker-tls
    env_file:
      # Compose loads each file that exists and skips a missing one:
      # '.env' for the Docker Compose CLI, 'stack.env' for Portainer.
      - path: .env
        required: false
      - path: stack.env
        required: false
    environment:
      PUID: "1000"
      PGID: "1000"
      TZ: Europe/Amsterdam # Adjust the timezone to match your local timezone. You can find the full list of timezones here https://en.wikipedia.org/wiki/List_of_tz_database_time_zones.
      # Replace 'root_ca.crt' with your own Root CA certificate, then uncomment the line
      # NODE_EXTRA_CA_CERTS: /app/data/docker-tls/root_ca.crt
      MARIADB_HOST: ${HOST_DB} # Fill in the value in both the .env and stack.env files
      MARIADB_PORT: ${PORT_DB} # Fill in the value in both the .env and stack.env files
      MARIADB_NAME: ${NAME_DB} # Fill in the value in both the .env and stack.env files
      MARIADB_USER: ${USER_DB} # Fill in the value in both the .env and stack.env files
      MARIADB_PASSWORD: ${PASSWORD_DB} # Fill in the value in both the .env and stack.env files
    domainname: status.local # Customize this with your own domain, e.g., `status.local` to `status.your-fqdn-here.com`.
    hostname: status
    networks:
      uptime-kuma_net:
        ipv4_address: 172.19.3.5
    ports:
      - "3003:3001/tcp" # HTTP
    security_opt:
      - no-new-privileges:true
    labels:
      com.uptime-kuma-beta.description:
        "is an self-hosted monitoring tool that allows you to monitor uptime,
        status, and notifications for various services and domains."
    healthcheck:
      disable: false
      test: ["CMD", "extra/healthcheck"]
      interval: 10s
      timeout: 5s
      retries: 3
      start_period: 10s
      start_interval: 5s

  uptime-kuma-beta_socket-proxy:
    deploy:
      resources:
        limits:
          pids: 512 # Limits the number of processes and threads (fork bomb protection).
    # Read-only proxy for the Docker API. The app reaches Docker through this proxy instead of the socket.
    restart: unless-stopped
    logging:
      driver: "json-file"
      options:
        max-size: "1M"
        max-file: "2"
    stop_grace_period: 1m
    container_name: uptime-kuma-beta_socket-proxy
    image: lscr.io/linuxserver/socket-proxy:<tag> # The current tag is in the RAW compose.yml.
    pull_policy: if_not_present
    read_only: true
    tmpfs:
      - /run
    volumes:
      - /var/run/docker.sock:/var/run/docker.sock:ro
    environment:
      TZ: Europe/Amsterdam # Adjust the timezone to match your local timezone. You can find the full list of timezones here https://en.wikipedia.org/wiki/List_of_tz_database_time_zones.
      CONTAINERS: 1 # Allow GET /containers (list and inspect).
      INFO: 1 # Allow GET /info, used to test the Docker host.
      POST: 0 # Read-only: only GET and HEAD requests reach Docker.
    hostname: uptime-kuma-beta_socket-proxy
    networks:
      uptime-kuma_net:
        ipv4_address: 172.19.3.7
    security_opt:
      - no-new-privileges:true
    labels:
      com.uptime-kuma-beta.socket-proxy.description:
        "is a read-only Docker API proxy for Uptime Kuma Beta."
```

- **services**: Defines services to be deployed.
- **uptime-kuma-beta_db**: The service for the MariaDB database.
  - **deploy.resources.limits.pids: 2048**: Limits the number of processes and
    threads in the container, which protects the host against fork bombs.
  - **restart: unless-stopped**: Ensures the container restarts unless it is
    explicitly stopped.
  - **logging**: Configures logging for the container.
    - **driver: "json-file"**: Uses JSON file logging driver.
    - **max-size: "1M"**: Limits log file size to 1MB.
    - **max-file: "2"**: Keeps a maximum of 2 log files.
  - **stop_grace_period: 1m**: Sets a grace period of 1 minute before forcibly
    stopping the container.
  - **container_name: uptime-kuma-beta_db**: Names the container
    `uptime-kuma-beta_db`.
  - **image: docker.io/mariadb**: Uses the MariaDB image.
  - **pull_policy: if_not_present**: Pulls the image only if it's not already
    present locally.
  - **volumes**: Mounts directories or files into the container.
    - **/docker/uptime-kuma-beta/testing/db:/var/lib/mysql**: Mounts the
      database storage directory.
    - **/docker/uptime-kuma-beta/testing/my.cnf:/etc/my.cnf**: Mounts the custom
      MariaDB configuration file.
    - **/sys/fs/cgroup/memory.pressure:/sys/fs/cgroup/memory.pressure**: Mounts
      system memory pressure info for monitoring.
  - **env_file**: Loads `.env` (Docker Compose CLI) and `stack.env` (Portainer).
    Both are listed with `required: false`, so Compose skips the file that is
    missing.
    - **.env**: For Docker Compose.
    - **stack.env**: For Portainer.
  - **environment**: Sets environment variables for the database connection.
  - **security_opt: no-new-privileges:true**: Prevents the container from
    gaining additional privileges.
  - **hostname: uptime-kuma-beta_db**: Sets the container hostname.
  - **networks**: Connects the service to the `uptime-kuma` network.
    - **ipv4_address**: Assigns a static IP address to the container.
  - **healthcheck**: Configures the health check for the service.
    - **disable: false**: Enables the health check.
    - **test**: Specifies the health check command (using `healthcheck.sh`).
    - **interval**: Defines the health check interval (10 seconds).
    - **timeout**: Defines the timeout for health checks (5 seconds).
    - **retries**: The number of retries before considering the container
      unhealthy (3 retries).
    - **start_period**: The period after which health check failures are
      considered (10 seconds).
    - **start_interval**: The time between health checks (5 seconds).

- **uptime-kuma-beta_app**: The service for the Uptime Kuma Beta app.
  - **deploy.resources.limits.pids: 512**: Limits the number of processes and
    threads in the container, which protects the host against fork bombs.
  - **restart: unless-stopped**: Ensures the container restarts unless it is
    explicitly stopped.
  - **logging**: Configures logging for the container.
    - **driver: "json-file"**: Uses JSON file logging driver.
    - **max-size: "1M"**: Limits log file size to 1MB.
    - **max-file: "2"**: Keeps a maximum of 2 log files.
  - **stop_grace_period: 1m**: Sets a grace period of 1 minute before forcibly
    stopping the container.
  - **container_name: uptime-kuma-beta**: Names the container
    `uptime-kuma-beta`.
  - **image: ghcr.io/louislam/uptime-kuma**: Uses the specified Uptime Kuma Beta
    image.
  - **depends_on**: Ensures that the database service is healthy before starting
    the app service.
  - **volumes**: Mounts host directories or files into the container.
  - **environment**: Sets environment variables for the Uptime Kuma Beta app.
  - **domainname: status.local**: Customizes the domain name for the container.
  - **ports**: Maps container ports to host ports.
  - **security_opt: no-new-privileges:true**: Prevents the container from
    gaining additional privileges.
  - **healthcheck**: Healthcheck configuration.
    - **disable: false**: Enables health checks for the container.
    - **test**: Specifies the command to be run for the health check. In this
      case, it is `["CMD", "extra/healthcheck"]`.
    - **interval**: The time between running health checks (10 seconds).
    - **timeout**: The time a health check is allowed to run before it is
      considered to have failed (5 seconds).
    - **retries**: The number of consecutive failures required before the
      container is considered unhealthy (3 retries).
    - **start_period**: The initial period during which a health check failure
      will not be counted towards the retries (10 seconds).
    - **start_interval**: The time between starting health checks (5 seconds).

- **uptime-kuma-beta_socket-proxy**: The read-only Docker socket proxy.
  `uptime-kuma-beta_app` reaches the Docker API through this proxy on port 2375
  instead of mounting the Docker socket.
  - **deploy.resources.limits.pids: 512**: Limits the number of processes and
    threads in the container, which protects the host against fork bombs.
  - **restart: unless-stopped**: Restarts the container unless it is explicitly
    stopped.
  - **logging**: Uses the `json-file` driver, limited to 1MB per file and a
    maximum of 2 files.
  - **stop_grace_period: 1m**: Waits 1 minute before forcibly stopping the
    container.
  - **container_name: uptime-kuma-beta_socket-proxy**: Names the container.
  - **image: lscr.io/linuxserver/socket-proxy**: Uses the LinuxServer.io socket
    proxy image.
  - **pull_policy: if_not_present**: Pulls the image only if it's not present
    locally.
  - **read_only: true**: Mounts the root file system of the container read-only.
  - **tmpfs: /run**: Mounts `/run` as an in-memory file system for the runtime
    files of the proxy.
  - **volumes**: Mounts the Docker socket read-only. The `:ro` flag does not
    limit the Docker API; the proxy does.
  - **environment**: Sets what the proxy lets through. `CONTAINERS: 1` allows
    listing and inspecting containers, `INFO: 1` allows `GET /info`, which the
    app uses to test the Docker host, and `POST: 0` blocks every request that
    changes something. Only `GET` and `HEAD` requests reach Docker.
  - **hostname: uptime-kuma-beta_socket-proxy**: Sets the hostname for the
    container.
  - **networks**: Connects the service to the stack network with static IP
    address `172.19.3.7`.
  - **security_opt: no-new-privileges:true**: Prevents the container from
    gaining additional privileges.
  - **labels**: A description label.

## Environment Variables

This file contains configuration settings that can be used by various
applications (such as Docker containers or your MariaDB server). These values
are stored outside the source code to enhance **security, portability, and
flexibility**.

### Variables in this file

```env
# Database Configuration: ROOT USER
# Change the MariaDB root password to a strong, unique password of your choice.
# Ensure the password is complex and not easily guessable.
ROOT_PASSWORD_DB=StrongUniqueRootPassword1234

# Database Configuration: USER
# Database host and connection settings
HOST_DB=uptime-kuma-beta_db

# Database name:
NAME_DB=uptime_kuma_beta_db

# MariaDB user password: Change this to a strong, unique password
PASSWORD_DB=StrongUniqueUserPassword5678

# MariaDB connection port (default: 3306)
PORT_DB=3306

# MariaDB username: Change this to your desired username
USER_DB=uptime-kuma
```

- **`ROOT_PASSWORD_DB`**: The root user's password for the MariaDB instance.
  This user has full administrative privileges. Use a secure and unique value.
- **`HOST_DB`**: Hostname or IP address of the database server. In Docker-based
  setups, this usually matches the service name (`uptime-kuma-beta_db`).
- **`NAME_DB`**: The name of the database to be used by the application (e.g.,
  uptime_kuma_beta_db).
- **`PASSWORD_DB`**: The password for the non-root database user (`USER_DB`).
  Ensure this is secure.
- **`PORT_DB`**: The port number MariaDB listens on (default: 3306).
- **`USER_DB`**: The username used to connect to the database.

## MariaDB/MySQL Configuration

This file configures MariaDB or MySQL behavior, covering server operations,
performance tuning, replication, security, and character encoding.

### Sections in this file

#### General Server Settings

```cnf
[mysqld]
server-id = 1
datadir = /var/lib/mysql/
pid-file = /var/run/mysqld/mysqld.pid
skip-name-resolve
default-storage-engine = InnoDB
transaction-isolation = REPEATABLE-READ
skip-symbolic-links
```

- **`server-id`**: Unique identifier for the MariaDB instance (used in
  replication).
- **`datadir`**: Directory path where database files are stored.
- **`pid-file`**: Stores the process ID of the running server.
- **`skip-name-resolve`**: Disables DNS resolution for hostnames—improves
  performance.
- **`default-storage-engine`**: Sets InnoDB as the default engine (reliable and
  ACID-compliant).
- **`transaction-isolation`**: Defines transaction behavior. `REPEATABLE-READ`
  prevents non-repeatable reads.
- **`skip-symbolic-links`**: Disallows symbolic links in data files for security
  reasons.

#### Performance Optimizations

```cnf
innodb-use-native-aio = 0
innodb-buffer-pool-size = 1G
innodb-buffer-pool-size-auto-min = 0
innodb-log-file-size = 1G
innodb-log-buffer-size = 32M
innodb-flush-log-at-trx-commit = 1
innodb-read-io-threads = 8
innodb-write-io-threads = 8
innodb-io-capacity = 6000
innodb-io-capacity-max = 8000
query-cache-type = 0
tmp-table-size = 64M
max-heap-table-size = 64M
max-connections = 200
thread-cache-size = 50
table-definition-cache = 4000
table-open-cache = 4000
aria-pagecache-buffer-size = 128M
```

- **`innodb-buffer-pool-size`**: Memory allocated for caching InnoDB data and
  indexes.
- **`innodb-buffer-pool-size-auto-min`**: Minimum size for the buffer pool when
  auto-shrinking (0 disables minimum).
- **`innodb-log-file-size`**: Size of each InnoDB redo log file.
- **`innodb-log-buffer-size`**: RAM buffer size for InnoDB logs before flushing
  to disk.
- **`innodb-flush-log-at-trx-commit`**: Controls transaction durability (1 =
  safest).
- **`innodb-io-capacity` / `innodb-io-capacity-max`**: Tuning values for I/O
  performance.
- **`query-cache-type`**: Set to 0 to disable query cache (recommended for
  InnoDB).
- **`tmp-table-size`** / **`max-heap-table-size`**: Max size for temporary
  in-memory tables.
- **`max-connections`**: Maximum number of simultaneous client connections.
- **`thread-cache-size`**: Cached threads to reduce thread creation overhead.
- **`table-definition-cache` / `table-open-cache`**: Improves performance with
  many tables.
- **`aria-pagecache-buffer-size`**: Buffer size for Aria storage engine (if
  used).

#### Security Settings

```cnf
secure-file-priv = /var/lib/mysql/
# plugin-load-add = validate_password.so
# validate-password-policy = STRONG
# validate-password-length = 12
# validate-password-mixed-case-count = 1
# validate-password-number-count = 1
# validate-password-special-char-count = 1
```

- **`secure-file-priv`**: Limits the directories used for file import/export
  operations.
- **`plugin-load-add`**: Optional—enables the password validation plugin.
- **`validate-password-*`**: Enforces strong password policies when creating
  users. Uncomment to enable.

#### Binary Logging and Replication

```cnf
log-bin = uptime-kuma-beta_binlog
max-binlog-size = 500M
expire-logs-days = 7
binlog-checksum = CRC32
binlog-format = ROW
log-bin-compress = 1
encrypt-binlog = 0
relay-log-purge = 1
relay-log-recovery = 1
slave_connections_needed_for_purge = 0
```

- **`log-bin`**: Enables binary logging for replication and recovery.
- **`max-binlog-size`**: Maximum size for individual binary log files.
- **`expire-logs-days`**: Days before old binary logs are purged.
- **`binlog-format`**: Set to `ROW` for row-based replication (most accurate).
- **`log-bin-compress`**: Compresses binary logs to save space.
- **`encrypt-binlog`**: Encrypts binary logs (disabled here).
- **`relay-log-purge`** / **`relay-log-recovery`**: Helps maintain a clean and
  recoverable replica.
- **`slave_connections_needed_for_purge`**: Controls purge dependency on
  replication status.

#### Character Set and Encoding

```cnf
character-set-server = utf8mb4
collation-server = utf8mb4_general_ci
init-connect = 'SET NAMES utf8mb4'
```

- **`character-set-server` / `collation-server`**: Defines UTF-8 as the default
  character set and collation.
- **`init-connect`**: Ensures clients use the same character set on connection.

#### Monitoring and Debugging

```cnf
performance-schema = 1
performance-schema-consumer-events-statements-history = 1
performance-schema-consumer-events-transactions-history = 1
performance-schema-consumer-events-waits-history = 1
innodb-status-output = 0
innodb-status-output-locks = 0
general-log = 0
```

- **`performance-schema`**: Enables the collection of performance data.
- **`*-history` options**: Enables tracking of query, transaction, and wait
  histories.
- **`innodb-status-output` / `innodb-status-output-locks`**: Output InnoDB
  monitoring info to logs (disabled here).
- **`general-log`**: Logs every query—disabled by default for performance.

#### Temporary Files

```cnf
# tmpdir = /tmp
```

- **`tmpdir`**: Directory for storing temporary files. Uncomment and customize
  for specific storage needs.

#### SSL/TLS Security

```cnf
# ssl-ca = /etc/mysql/ssl/ca-cert.pem
# ssl-cert = /etc/mysql/ssl/server-cert.pem
# ssl-key = /etc/mysql/ssl/server-key.pem
# require-secure-transport = 1
```

- **SSL/TLS settings**: Optional configuration for encrypted client-server
  communication. Uncomment and configure as needed.

#### Inclusion of Additional Configuration Files

```cnf
!includedir /etc/mysql/conf.d/
!includedir /etc/mysql/mariadb.conf.d/
```

- **`!includedir`**: Includes additional configuration files from specified
  directories, allowing modular config management.

## Quick Start

{{% alert context="info" %}}
Requires Docker Compose 2.24.0 or later.
{{% /alert %}}

1. Start the `uptime-kuma` stack first. This stack joins its `uptime-kuma`
   network, with the database on `172.19.3.4` and the app on `172.19.3.5`.

2. Copy `my.cnf` to `/docker/uptime-kuma-beta/testing/my.cnf`. Docker creates
   the other directories under `/docker/uptime-kuma-beta/` on the first start.

3. Change the values in `.env` (Docker Compose CLI) or `stack.env` (Portainer),
   at least the passwords.

4. Start the stack:

   ```bash
   docker compose up -d
   ```

5. To monitor containers, open **Settings → Docker Hosts** in Uptime Kuma and
   add a Docker host with the connection type **TCP / HTTP** and the Docker
   daemon `http://uptime-kuma-beta_socket-proxy:2375`. The stack has no direct
   access to the Docker socket; this read-only proxy is the only way in.

## Default Web Access

Access the Uptime Kuma Beta web interface using the following URL:

```bash
http://your-ip-address:3003
```

## Default Login Credentials

{{% alert context="info" %}}
Credentials are created during the initial setup process.
{{% /alert %}}

**Username**: Created during setup

**Password**: Created during setup

{{% alert context="warning" %}}
**For security reasons, it is strongly recommended to create a strong username
and password during the setup.**
{{% /alert %}}

## Conclusion

This `compose.yml` file sets up a Docker environment for Uptime Kuma Beta, a
self-hosted monitoring tool. The configuration defines a custom bridge network
with specific IP settings, a MariaDB database service, and the Uptime Kuma Beta
application. This setup ensures that both services run efficiently and securely,
with proper health checks, logging, and restart policies.

[compose.yml]:
  https://raw.githubusercontent.com/homelab-alpha/docker/main/compose-files/uptime-kuma-beta/compose.yml
[.env]:
  https://raw.githubusercontent.com/homelab-alpha/docker/main/compose-files/uptime-kuma-beta/.env
[stack.env]:
  https://raw.githubusercontent.com/homelab-alpha/docker/main/compose-files/uptime-kuma-beta/stack.env
[my.cnf]:
  https://raw.githubusercontent.com/homelab-alpha/docker/main/compose-files/uptime-kuma-beta/my.cnf
