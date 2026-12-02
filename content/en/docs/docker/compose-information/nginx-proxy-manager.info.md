---
title: "Nginx Proxy Manager with Docker Compose"
linkTitle: "nginx-proxy-manager.info"
description:
  "Deploy Nginx Proxy Manager, a user-friendly reverse proxy management tool,
  using Docker Compose. This guide covers custom network setup, MariaDB
  integration, service configuration, and security best practices for reliable
  and secure operation."
url: "docker/compose-info/nginx-proxy-manager"
lastmod: "2026-12-01T14:42:10+01:00"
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
  - Docker Compose
  - Nginx Proxy Manager
  - Reverse Proxy
  - MariaDB
  - Networking
keywords:
  - nginx proxy manager
  - docker compose
  - mariadb container
  - reverse proxy management
  - custom docker network
  - container orchestration
  - homelab docker
  - docker networking

weight: 4115

toc: true
katex: true
---

{{% alert context="primary" %}}
Claude has contributed to this document. Therefore, it's advisable to treat the
information here with caution and verify it if necessary. {{% /alert %}}

Nginx Proxy Manager is a reverse proxy that you configure in a web interface. It
lets you reach services by name and add TLS certificates without writing Nginx
configuration.

Use this `compose.yml` to run it with a MariaDB database. It listens on ports 80
and 443, and the admin interface is on port 81.

Here's a detailed explanation:

## Compose File Metadata

- **Filename**: `compose.yml`
- **Project name**: `nginx-proxy-manager`, set with the top-level `name:` of the
  file.
- **Author**: GJS (homelab-alpha)
- **Date**: November 19, 2026
- **Description**: Docker Compose configuration for Nginx Proxy Manager with
  MariaDB, custom network, and security best practices.
- **RAW Compose File**: [compose.yml]
- **RAW .env File**: [.env]
- **RAW stack.env File**: [stack.env]
- **RAW my.cnf File**: [my.cnf]

## Networks Configuration

```yaml
---
name: nginx-proxy-manager

networks:
  nginx-proxy-manager_net:
    attachable: true
    internal: false
    external: false
    name: nginx-proxy-manager
    driver: bridge
    ipam:
      driver: default
      config:
        - subnet: 172.20.20.0/24
          ip_range: 172.20.20.0/24
          gateway: 172.20.20.1
    driver_opts:
      com.docker.network.bridge.default_bridge: "false"
      com.docker.network.bridge.enable_icc: "true"
      com.docker.network.bridge.enable_ip_masquerade: "true"
      com.docker.network.bridge.host_binding_ipv4: "0.0.0.0"
      com.docker.network.bridge.name: "npm"
      com.docker.network.driver.mtu: "1500"
    labels:
      com.nginx-proxy-manager.network.description:
        "is an isolated bridge network."
```

- **networks**: Defines a custom network named `nginx-proxy-manager_net`.
- **attachable**: Set to `false`, meaning other containers can't attach to this
  network.
- **internal: false**: The network is accessible externally.
- **external: false**: The network is created within this Compose file, not
  externally defined.
- **name: nginx-proxy-manager**: Specifies the name of the network.
- **driver: bridge**: Uses the bridge driver to create an isolated network.
- **ipam**: Configures IP address management for the network.
  - **driver: default**: Uses the default IPAM driver.
  - **config**: Sets up the IP address configuration.
    - **subnet**: Defines the subnet for the network.
    - **ip_range**: Restricts the IP range within the subnet.
    - **gateway**: Sets the gateway for the network.
- **driver_opts**: Additional options for the network driver.
  - **com.docker.network.bridge.default_bridge: "false"**: Indicates this is not
    the default Docker bridge.
  - **com.docker.network.bridge.enable_icc: "true"**: Enables inter-container
    communication.
  - **com.docker.network.bridge.enable_ip_masquerade: "true"**: Allows outbound
    traffic to appear as if it came from the host.
  - **com.docker.network.bridge.host_binding_ipv4: "0.0.0.0"**: Binds the bridge
    to all available IP addresses on the host.
  - **com.docker.network.bridge.name: "nginx-proxy-manager"**: Names the bridge
    network.
  - **com.docker.network.driver.mtu: "1500"**: Sets the Maximum Transmission
    Unit size for the network.
- **labels**: Metadata for the network.
  - **com.nginx-proxy-manager.network.description**: A description label for the
    network.

## Services Configuration

```yaml
services:
  nginx-proxy-manager_db:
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
    container_name: nginx-proxy-manager_db
    image: docker.io/mariadb:<tag> # The current tag is in the RAW compose.yml.
    pull_policy: if_not_present
    volumes:
      - /docker/nginx-proxy-manager/production/db:/var/lib/mysql
      # - /docker/nginx-proxy-manager/production/my.cnf:/etc/my.cnf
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
    hostname: nginx-proxy-manager_db
    networks:
      nginx-proxy-manager_net:
        ipv4_address: 172.20.20.2
    security_opt:
      - no-new-privileges:true
    labels:
      com.nginx-proxy-manager.db.description: "is a MariaDB database."
    healthcheck:
      disable: false
      test: ["CMD", "healthcheck.sh", "--connect", "--innodb_initialized"]
      interval: 10s
      timeout: 5s
      retries: 3
      start_period: 10s
      start_interval: 5s

  nginx-proxy-manager_app:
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
    container_name: nginx-proxy-manager
    image: docker.io/jc21/nginx-proxy-manager:<tag> # The current tag is in the RAW compose.yml.
    pull_policy: if_not_present
    depends_on:
      nginx-proxy-manager_db:
        condition: service_healthy
        restart: true
    volumes:
      - /docker/nginx-proxy-manager/production/app:/data
      - /etc/letsencrypt:/etc/letsencrypt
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
      MARIADB_HOST: ${HOST_DB} # Fill in the value in both the .env and stack.env files
      MARIADB_PORT: ${PORT_DB} # Fill in the value in both the .env and stack.env files
      MARIADB_NAME: ${NAME_DB} # Fill in the value in both the .env and stack.env files
      MARIADB_USER: ${USER_DB} # Fill in the value in both the .env and stack.env files
      MARIADB_PASSWORD: ${PASSWORD_DB} # Fill in the value in both the .env and stack.env files
      INITIAL_ADMIN_EMAIL: ${ADMIN_EMAIL} # Fill in the value in both the .env and stack.env files
      INITIAL_ADMIN_PASSWORD: ${ADMIN_PASSWORD} # Fill in the value in both the .env and stack.env files
      DISABLE_IPV6: "true" # Set this to "true" if IPv6 is disabled on your host. (Default is "false")
    domainname: npm.local # Customize this with your own domain, e.g., `npm.local` to `npm.your-fqdn-here.com`.
    hostname: nginx-proxy-manager
    networks:
      nginx-proxy-manager_net:
        ipv4_address: 172.20.20.3
    ports:
      - "80:80/tcp" # HTTP
      - "81:81/tcp" # web admin port
      - "443:443/tcp" # HTTPS
    security_opt:
      - no-new-privileges:true
    labels:
      com.nginx-proxy-manager.description:
        "nginx proxy manager expose your services easily and securely."
    healthcheck:
      disable: false
      test: ["CMD", "/usr/bin/check-health"]
      interval: 1m30s
      timeout: 10s
      retries: 3
      start_period: 40s
      start_interval: 5s
```

- **services**: Defines services to be deployed.
- **nginx-proxy-manager_db**: The service name for the MariaDB container.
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
  - **container_name: nginx-proxy-manager_db**: Names the container
    "nginx-proxy-manager_db".
  - **image: docker.io/mariadb**: Uses the MariaDB image.
  - **pull_policy: if_not_present**: Pulls the image only if it's not already
    present locally.
  - **volumes**: Mounts directories or files into the container.
    - **/docker/nginx-proxy-manager/production/db:/var/lib/mysql**: Mounts the
      database storage directory.
    - **/docker/nginx-proxy-manager/production/my.cnf:/etc/my.cnf** (commented
      out): Mounts the custom MariaDB configuration file when enabled.
    - **/sys/fs/cgroup/memory.pressure:/sys/fs/cgroup/memory.pressure**: Mounts
      system memory pressure info for monitoring.
  - **env_file**: Loads `.env` (Docker Compose CLI) and `stack.env` (Portainer).
    Both are listed with `required: false`, so Compose skips the file that is
    missing.
    - **.env**: For Docker Compose.
    - **stack.env**: For Portainer.
  - **environment**: Sets environment variables.
    - **PUID: "1000"**: Sets the user ID.
    - **PGID: "1000"**: Sets the group ID.
    - **TZ: Europe/Amsterdam**: Sets the timezone to Amsterdam.
    - **MARIADB_ROOT_PASSWORD**: Sets the MariaDB root password.
    - **MARIADB_DATABASE**: Sets the database name.
    - **MARIADB_USER**: Sets the MariaDB user.
    - **MARIADB_PASSWORD**: Sets the MariaDB user password.
  - **hostname: nginx-proxy-manager_db**: Sets the hostname for the container.
  - **networks**: Connects the service to the `nginx-proxy-manager_net` network.
    - **ipv4_address: 172.20.20.2**: Assigns a static IP address to the
      container.
  - **security_opt**: Security options for the container.
    - **no-new-privileges:true**: Ensures the container does not gain new
      privileges.
  - **labels**: Metadata for the container.
    - **com.nginx-proxy-manager.db.description**: Description label for the
      MariaDB container.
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

- **nginx-proxy-manager_app**: The service name for the Nginx Proxy Manager
  container.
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
  - **container_name: nginx-proxy-manager**: Names the container
    "nginx-proxy-manager".
  - **image: docker.io/jc21/nginx-proxy-manager**: Uses the Nginx Proxy Manager
    image.
  - **pull_policy: if_not_present**: Pulls the image only if it's not already
    present locally.
  - **depends_on**: Specifies dependencies for this service.
    - **nginx-proxy-manager_db**: Waits for the database service to be healthy.
  - **volumes**: Mounts host directories or files into the container.
    - **/docker/nginx-proxy-manager/production/app:/data**: Mounts the
      application data directory.
    - **/etc/letsencrypt:/etc/letsencrypt**: Mounts LetsEncrypt certificates.
  - **env_file**: Loads `.env` (Docker Compose CLI) and `stack.env` (Portainer).
    Both are listed with `required: false`, so Compose skips the file that is
    missing.
    - **.env**: For Docker Compose.
    - **stack.env**: For Portainer.
  - **environment**: Sets environment variables.
    - **PUID: "1000"**: Sets the user ID.
    - **PGID: "1000"**: Sets the group ID.
    - **TZ: Europe/Amsterdam**: Sets the timezone to Amsterdam.
    - **MARIADB_HOST**: The database host.
    - **MARIADB_PORT**: The database port.
    - **MARIADB_NAME**: The database name.
    - **MARIADB_USER**: The database user.
    - **MARIADB_PASSWORD**: The database user password.
    - **INITIAL_ADMIN_EMAIL**: The initial admin email for Nginx Proxy Manager.
    - **INITIAL_ADMIN_PASSWORD**: The initial admin password.
    - **DISABLE_IPV6: "true"**: Disables IPv6 inside the container.
  - **domainname: npm.local**: Sets the domain name for the container.
  - **hostname: nginx-proxy-manager**: Sets the hostname for the container.
  - **networks**: Connects the service to the `nginx-proxy-manager_net` network.
    - **ipv4_address: 172.20.20.3**: Assigns a static IP address to the
      container.
  - **ports**: Maps container ports to host ports.
    - **80:80/tcp**: Maps HTTP TCP port.
    - **81:81/tcp**: Maps the UI TCP port.
    - **443:443/tcp**: Maps HTTPS TCP port.
  - **security_opt**: Security options for the container.
    - **no-new-privileges:true**: Ensures the container does not gain new
      privileges.
  - **labels**: Metadata for the container.
    - **com.nginx-proxy-manager.description**: Description label for Nginx Proxy
      Manager.
  - **healthcheck**: Healthcheck configuration.
    - **disable: false**: Enables health checks for the container.
    - **test**: Specifies the command to be run for the health check:
      `["CMD", "/usr/bin/check-health"]`.
    - **interval**: The time between running health checks (1 minute 30
      seconds).
    - **timeout**: The time a health check is allowed to run before it is
      considered to have failed (10 seconds).
    - **retries**: The number of consecutive failures required before the
      container is considered unhealthy (3 retries).
    - **start_period**: The initial period during which a health check failure
      will not be counted towards the retries (40 seconds).
    - **start_interval**: The time between starting health checks (5 seconds).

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
HOST_DB=nginx-proxy-manager_db

# Database name: Change this to your desired database name
NAME_DB=nginx_proxy_manager_db

# MariaDB user password: Change this to a strong, unique password
PASSWORD_DB=StrongUniqueUserPassword5678

# MariaDB connection port (default: 3306)
PORT_DB=3306

# MariaDB username: Change this to your desired username
USER_DB=nginx-proxy-manager

# Nginx Proxy Manager: Admin settings
# Set a secure email and password for the admin user.
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=StrongUniqueAdminPassword1234
```

- **`ROOT_PASSWORD_DB`**: The root user's password for the MariaDB instance.
  This user has full administrative privileges. Use a secure and unique value.
- **`HOST_DB`**: Hostname or IP address of the database server. In Docker-based
  setups, this usually matches the service name (`nginx-proxy-manager_db`).
- **`NAME_DB`**: The name of the database to be used by the application (e.g.,
  `nginx_proxy_manager_db`).
- **`PASSWORD_DB`**: The password for the non-root database user (`USER_DB`).
  Ensure this is secure.
- **`PORT_DB`**: The port number MariaDB listens on (default: 3306).
- **`USER_DB`**: The username used to connect to the database.
- **`ADMIN_EMAIL`**: The initial administrator email address for Nginx Proxy
  Manager.
- **`ADMIN_PASSWORD`**: The initial administrator password for Nginx Proxy
  Manager. Use a strong, unique password to secure the admin account.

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
log-bin = nginx-proxy-manager_binlog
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

1. Change the values in `.env` (Docker Compose CLI) or `stack.env` (Portainer),
   at least the passwords.

2. Start the stack:

   ```bash
   docker compose up -d
   ```

## Default Web Access

Access the Nginx Proxy Manager web interface using the following URL:

```bash
http://your-ip-address:81
```

## Default Login Credentials

{{% alert context="info" %}}
If you have changed these values in the `.env` and or `stack.env` file, use
those credentials instead of the default ones.
{{% /alert %}}

**Username**:

```bash
admin@example.com
```

**Password**:

```bash
StrongUniqueAdminPassword1234
```

{{% alert context="warning" %}}
**For security reasons, it is strongly recommended that you change the default
credentials after your first login.**
{{% /alert %}}

## Conclusion

This Compose file sets up a Docker environment for Nginx Proxy Manager and its
MariaDB database. The configuration defines a custom bridge network with
specific IP settings and security configurations. The MariaDB service is
configured to run continuously, with persistent storage for database data and
custom configuration. The Nginx Proxy Manager service depends on the MariaDB
service, running with persistent storage for its application data and SSL
certificates. Both services include detailed logging, restart policies, health
checks, and security options to ensure reliable, efficient, and secure
operation.

[compose.yml]:
  https://raw.githubusercontent.com/homelab-alpha/docker/main/compose-files/nginx-proxy-manager/compose.yml
[.env]:
  https://raw.githubusercontent.com/homelab-alpha/docker/main/compose-files/nginx-proxy-manager/.env
[stack.env]:
  https://raw.githubusercontent.com/homelab-alpha/docker/main/compose-files/nginx-proxy-manager/stack.env
[my.cnf]:
  https://raw.githubusercontent.com/homelab-alpha/docker/main/compose-files/nginx-proxy-manager/my.cnf
