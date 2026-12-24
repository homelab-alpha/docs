---
title: "Dozzle with Docker Compose (Docker Log Viewer)"
linkTitle: "dozzle.info"
description:
  "Deploy Dozzle, a web interface for live Docker logs, with Docker Compose:
  network settings, service configuration, and security."
url: "docker/compose-info/dozzle"
lastmod: "2026-12-24T06:34:12+00:00"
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
  - Dozzle
  - Docker Compose
  - Container Management
  - Log Monitoring
keywords:
  - Docker
  - Dozzle
  - Docker Compose
  - Container Management
  - Docker Network
  - Docker Log Monitoring
  - Docker Setup
  - Docker Containers
  - Docker Environment
  - Infrastructure Monitoring
  - Real-time Log Viewer

weight: 4104

toc: true
---

{{% alert context="primary" %}} Claude has contributed to this document.
Therefore, it's advisable to treat the information here with caution and verify
it if necessary. {{% /alert %}}

Dozzle shows the logs of your containers live in the browser. This saves you
from signing in to the host and running `docker logs` for each container.

Use it to follow or troubleshoot containers. The Docker socket is mounted
read-only, and actions and shell access are disabled. Authentication is set to
`none` in this file, so enable it before others can reach the web interface.

Here's a detailed explanation:

## Compose File Metadata

- **Filename**: `compose.yml`
- **Project name**: `dozzle`, set with the top-level `name:` of the file.
- **Author**: GJS (homelab-alpha)
- **Date**: November 19, 2026
- **Description**: Configures a Docker network and the Dozzle service for
  real-time Docker log monitoring.
- **RAW Compose File**: [compose.yml]

## Networks Configuration

```yaml
---
name: dozzle

networks:
  dozzle_net:
    attachable: false
    internal: false
    external: false
    name: dozzle
    driver: bridge
    ipam:
      driver: default
      config:
        - subnet: 172.20.9.0/24
          ip_range: 172.20.9.0/24
          gateway: 172.20.9.1
    driver_opts:
      com.docker.network.bridge.default_bridge: "false"
      com.docker.network.bridge.enable_icc: "true"
      com.docker.network.bridge.enable_ip_masquerade: "true"
      com.docker.network.bridge.host_binding_ipv4: "0.0.0.0"
      com.docker.network.bridge.name: "dozzle"
      com.docker.network.driver.mtu: "1500"
    labels:
      com.dozzle.network.description: "is an isolated bridge network."
```

- **networks**: This section defines a custom network named `dozzle_net`.
- **attachable**: Set to `false`, meaning other containers can't attach to this
  network.
- **internal: false**: The network is accessible externally.
- **external: false**: The network is created within this Compose file, not
  externally defined.
- **name: dozzle**: Specifies the name of the network.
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
  - **com.docker.network.bridge.name: "dozzle"**: Names the bridge network.
  - **com.docker.network.driver.mtu: "1500"**: Sets the Maximum Transmission
    Unit size for the network.
- **labels**: Metadata for the network.
  - **com.dozzle.network.description**: A description label for the network.

## Services Configuration

```yaml
services:
  dozzle_app:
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
    container_name: dozzle
    image: ghcr.io/amir20/dozzle:<tag> # The current tag is in the RAW compose.yml.
    pull_policy: if_not_present
    volumes:
      - /docker/dozzle/production/app:/data
      - /docker/dozzle/users.yml:/data/users.yml
      - /var/run/docker.sock:/var/run/docker.sock:ro
    environment:
      PUID: "1000"
      PGID: "1000"
      TZ: Europe/Amsterdam # Adjust the timezone to match your local timezone. You can find the full list of timezones here https://en.wikipedia.org/wiki/List_of_tz_database_time_zones.
      DOZZLE_AUTH_PROVIDER: "none" # Options: none, simple, forward-proxy. Use "simple" to enable authentication via users.yml.
      DOZZLE_AUTH_TTL: 48h
      DOZZLE_ENABLE_ACTIONS: "false"
      DOZZLE_HOSTNAME: docker-server
      DOZZLE_LEVEL: info
      DOZZLE_NO_ANALYTICS: "true"
      DOZZLE_ENABLE_SHELL: "false"
      # DOZZLE_REMOTE_HOST: tcp://192.168.*.*:2376|dozzle-remote.local
    domainname: dozzle.local # Customize this with your own domain, e.g., `dozzle.local` to `dozzle.your-fqdn-here.com`.
    hostname: dozzle
    networks:
      dozzle_net:
        ipv4_address: 172.20.9.2
    ports:
      - "3008:8080/tcp" # HTTP
    security_opt:
      - no-new-privileges:true
    cap_drop:
      - ALL
    labels:
      com.dozzle.description:
        "is a small lightweight application with a web based interface to
        monitor Docker logs."
    healthcheck:
      disable: false
      test: ["CMD", "/dozzle", "healthcheck"]
      interval: 10s
      timeout: 5s
      retries: 3
      start_period: 10s
      start_interval: 5s
```

- **services**: Defines services to be deployed.
- **dozzle_app**: The service name for the Dozzle container.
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
  - **container_name: dozzle**: Names the container "dozzle".
  - **image: ghcr.io/amir20/dozzle**: Uses the Dozzle image.
  - **pull_policy: if_not_present**: Pulls the image only if it's not already
    present locally.
  - **volumes**: Mounts host directories or files into the container.
    - **/docker/dozzle/production/app:/data**: Mounts the app data directory.
    - **/docker/dozzle/users.yml:/data/users.yml**: Mounts a custom users.yml
      file for user authentication configuration.
    - **/var/run/docker.sock:/var/run/docker.sock:ro**: Mounts the Docker socket
      as read-only.
  - **environment**: Sets environment variables.
    - **PUID: "1000"**: Sets the user ID.
    - **PGID: "1000"**: Sets the group ID.
    - **TZ: Europe/Amsterdam**: Sets the timezone to Amsterdam.
    - **DOZZLE_AUTH_PROVIDER: "none"**: Disables authentication (options: none,
      simple, forward-proxy).
    - **DOZZLE_AUTH_TTL: 48h:** Extends the authentication cookie's lifetime to
      48 hours.
    - **DOZZLE_ENABLE_ACTIONS: "false"**: Disables actions within Dozzle.
    - **DOZZLE_HOSTNAME: docker-server**: Sets the hostname for Dozzle.
    - **DOZZLE_LEVEL: info**: Sets the logging level to info.
    - **DOZZLE_NO_ANALYTICS: "true"**: Disables analytics.
    - **DOZZLE_ENABLE_SHELL: "false"**: Disables shell access
    - **DOZZLE_REMOTE_HOST**: Optionally specifies a remote host for Docker
      (commented out).
  - **domainname: dozzle.local**: Sets the domain name for the container.
  - **hostname: dozzle**: Sets the hostname for the container.
  - **networks**: Connects the service to the `dozzle_net` network.
    - **ipv4_address: 172.20.9.2**: Assigns a static IP address to the
      container.
  - **ports**: Maps container ports to host ports.
    - **3008:8080/tcp**: Maps the HTTP port.
  - **security_opt**: Security options for the container.
    - **no-new-privileges:true**: Ensures the container does not gain new
      privileges.
  - **cap_drop: ALL**: Drops all Linux capabilities. Dozzle only reads the
    Docker socket and needs none.
  - **labels**: Metadata for the container.
    - **com.dozzle.description**: Description label for Dozzle.
  - **healthcheck**: Healthcheck configuration.
    - **disable: false**: Enables health checks for the container.
    - **test**: Specifies the command to be run for the health check. In this
      case, it is `["CMD", "/dozzle", "healthcheck"]`.
    - **interval**: The time between running health checks (10 seconds).
    - **timeout**: The time a health check is allowed to run before it is
      considered to have failed (5 seconds).
    - **retries**: The number of consecutive failures required before the
      container is considered unhealthy (3 retries).
    - **start_period**: The initial period during which a health check failure
      will not be counted towards the retries (10 seconds).
    - **start_interval**: The time between starting health checks (5 seconds).

## User Configuration

{{% alert context="primary" %}} Dozzle does not support Bcrypt-hashed passwords
that contain the characters . or / If your generated hash includes either of
these characters, rerun the command below until you get a compatible hash.
{{% /alert %}}

### Generate a Bcrypt-Hashed Password

Run the following command to create a Bcrypt-hashed password:

```bash
htpasswd -nbB username 'StrongUniqueUserPassword1234'
```

You will get an output like this:

```bash
username:$2y$05$tK8ahNrufhDMcyrMGELXAONvKZ1ydGvwVxtyiwIO7wJYN50XoYsIG
```

### Using the Hash

Copy **only** the hashed portion (everything after the colon `:`) and paste it
into the `password` field for the corresponding user:

```bash
$2y$05$tK8ahNrufhDMcyrMGELXAONvKZ1ydGvwVxtyiwIO7wJYN50XoYsIG
```

### users.yml

```yml
---
users:
  # Administrator Account
  admin: # Change "admin" to a custom username if desired
    email: admin@email.net # Administrator email address
    name: Admin # Display name in the UI
    password: # Insert the Bcrypt-hashed password here
    filter: # Optional: Custom filter rules for this user

  # Guest Account
  guest: # Change "guest" to a custom username if desired
    email: guest@email.net # Guest user email address
    name: Guest # Display name in the UI
    password: # Insert the Bcrypt-hashed password here
    filter: "label=com.example.app" # Optional: Example filter to restrict guest access
```

## Quick Start

{{% alert context="info" %}}
Requires Docker Compose 2.24.0 or later.
{{% /alert %}}

1. Copy `users.yml` to `/docker/dozzle/users.yml`. Docker creates the other
   directories under `/docker/dozzle/` on the first start.

2. Start the stack:

   ```bash
   docker compose up -d
   ```

## Default Web Access

Access the Dozzle web interface using the following URL:

```bash
http://your-ip-address:3008
```

## Default Login Credentials

{{% alert context="info" %}}
Authentication is off by default (`DOZZLE_AUTH_PROVIDER: "none"` in
`compose.yml`). To log in with the users in `users.yml`, set it to `simple` and
start the stack again.
{{% /alert %}}

**Username**: No username is required.

**Password**: No password is required.

{{% alert context="warning" %}}
**For security reasons, it is strongly recommended to configure authentication
using the `users.yml` file to restrict access.**
{{% /alert %}}

## Conclusion

This Compose file sets up a Docker environment for Dozzle, a lightweight
application that provides a web-based interface for monitoring Docker logs. The
configuration defines a custom bridge network with specific IP settings and
security configurations. The Dozzle service is configured to run continuously,
with persistent storage for application data and read-only access to the Docker
socket. The setup ensures Dozzle runs efficiently and securely, with appropriate
logging and restart policies, making it an excellent tool for real-time Docker
log monitoring.

[compose.yml]:
  https://raw.githubusercontent.com/homelab-alpha/docker/main/compose-files/dozzle/compose.yml
