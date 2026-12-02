---
title: "Watchtower with Docker Compose (Automatic Updates)"
linkTitle: "watchtower.info"
description:
  "Deploy Watchtower for automated Docker container updates. It covers the
  configuration of a custom Docker network and the Watchtower service, ensuring
  effective and secure operation."
url: "docker/compose-info/watchtower"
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
  - Portainer
  - Docker Compose
  - Container Management
keywords:
  - Docker
  - Portainer
  - Docker Compose
  - Container Management
  - Docker Network
  - Portainer Configuration
  - Docker Setup
  - Docker Containers
  - Docker Environment
  - Portainer Service

weight: 4127

toc: true
katex: true
---

{{% alert context="primary" %}}
Claude has contributed to this document. Therefore, it's advisable to treat the
information here with caution and verify it if necessary. {{% /alert %}}

Watchtower updates running containers when a newer image is available, so you do
not have to pull and recreate them by hand.

This `compose.yml` checks every hour and removes old images afterwards. Use it
only if automatic updates are acceptable for your containers: a new version can
break a service. It needs the Docker socket.

Here's a detailed explanation:

## Compose File Metadata

- **Filename**: `compose.yml`
- **Project name**: `watchtower`, set with the top-level `name:` of the file.
- **Author**: GJS (homelab-alpha)
- **Date**: November 19, 2026
- **Description**: This file configures a custom Docker network and a Watchtower
  service for automated container updates. It includes detailed network settings
  and service configurations to ensure Watchtower runs smoothly and securely.
- **RAW Compose File**: [compose.yml]

## Networks Configuration

```yaml
---
name: watchtower

networks:
  watchtower_net:
    attachable: false
    internal: false
    external: false
    name: watchtower
    driver: bridge
    ipam:
      driver: default
      config:
        - subnet: 172.20.2.0/24
          ip_range: 172.20.2.0/24
          gateway: 172.20.2.1
    driver_opts:
      com.docker.network.bridge.default_bridge: "false"
      com.docker.network.bridge.enable_icc: "true"
      com.docker.network.bridge.enable_ip_masquerade: "true"
      com.docker.network.bridge.host_binding_ipv4: "0.0.0.0"
      com.docker.network.bridge.name: "watchtower"
      com.docker.network.driver.mtu: "1500"
    labels:
      com.watchtower.network.description: "is an isolated bridge network."
```

- **networks**: This section defines a custom network named `watchtower_net`.
- **attachable**: Set to `false`, meaning other containers can't attach to this
  network.
- **internal: false**: The network is accessible externally.
- **external: false**: The network is not an externally defined one but created
  within this Compose file.
- **name: watchtower**: Specifies the name of the network.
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
  - **com.docker.network.bridge.name: "watchtower"**: Names the bridge network.
  - **com.docker.network.driver.mtu: "1500"**: Sets the Maximum Transmission
    Unit size for the network.
- **labels**: Metadata for the network.
  - **com.watchtower.network.description**: A description label for the network.

## Services Configuration

```yaml
services:
  watchtower_app:
    deploy:
      resources:
        limits:
          pids: 512 # Limits the number of processes and threads (fork bomb protection).
    restart: always
    logging:
      driver: "json-file"
      options:
        max-size: "1M"
        max-file: "2"
    stop_grace_period: 1m
    container_name: watchtower
    image: ghcr.io/nicholas-fedor/watchtower:<tag> # The current tag is in the RAW compose.yml.
    pull_policy: if_not_present
    volumes:
      - /var/run/docker.sock:/var/run/docker.sock
    environment:
      TZ: Europe/Amsterdam # Adjust the timezone to match your local timezone. You can find the full list of timezones here https://en.wikipedia.org/wiki/List_of_tz_database_time_zones.
    command: ["--schedule", "0 0 * * * *", "--cleanup", "--debug"]
    hostname: watchtower
    networks:
      watchtower_net:
        ipv4_address: 172.20.2.2
    security_opt:
      - no-new-privileges:true
    labels:
      com.watchtower.description:
        "a container-based solution for automating Docker container base image
        updates."
    healthcheck:
      disable: false
      test: ["CMD", "/watchtower", "--health-check"]
      interval: 10s
      timeout: 5s
      retries: 3
      start_period: 10s
      start_interval: 5s
```

- **services**: Defines services to be deployed.
- **watchtower_app**: The service name for the Watchtower container.
  - **deploy.resources.limits.pids: 512**: Limits the number of processes and
    threads in the container, which protects the host against fork bombs.
  - **restart: always**: Ensures the container always restarts on failure.
  - **logging**: Configures logging for the container.
    - **driver: "json-file"**: Uses JSON file logging driver.
    - **max-size: "1M"**: Limits log file size to 1MB.
    - **max-file: "2"**: Keeps a maximum of 2 log files.
  - **stop_grace_period: 1m**: Sets a grace period of 1 minute before forcibly
    stopping the container.
  - **container_name: watchtower**: Names the container "watchtower".
  - **image: ghcr.io/nicholas-fedor/watchtower**: Uses the Watchtower image of
    the maintained `nicholas-fedor` fork. The original `containrrr/watchtower`
    project is archived.
  - **pull_policy: if_not_present**: Pulls the image only if it's not already
    present locally.
  - **volumes**: Mounts host directories or files into the container.
    - **/var/run/docker.sock:/var/run/docker.sock**: Mounts the Docker socket to
      enable Watchtower to interact with the Docker daemon.
  - **environment**: Sets environment variables.
    - **TZ: Europe/Amsterdam**: Sets the timezone to Amsterdam.
  - **command**: Runs Watchtower with specific options.
    - **--schedule "0 0 \* \* \* \*"**: Schedules Watchtower to check for
      updates every hour.
    - **--cleanup**: Removes old images after updating.
    - **--debug**: Enables debug mode for more detailed logs.
  - **hostname: watchtower**: Sets the hostname for the container.
  - **networks**: Connects the service to the `watchtower_net` network.
    - **ipv4_address: 172.20.2.2**: Assigns a static IP address to the
      container.
  - **security_opt**: Security options for the container.
    - **no-new-privileges:true**: Ensures the container does not gain new
      privileges.
  - **labels**: Metadata for the container.
    - **com.watchtower.description**: Description label for Watchtower.
  - **healthcheck**: Healthcheck configuration.
    - **disable: false**: Enables health checks for the container.
    - **test**: Specifies the command to be run for the health check. In this
      case, it is `["CMD", "/watchtower", "--health-check"]`.
    - **interval**: The time between running health checks (10 seconds).
    - **timeout**: The time a health check is allowed to run before it is
      considered to have failed (5 seconds).
    - **retries**: The number of consecutive failures required before the
      container is considered unhealthy (3 retries).
    - **start_period**: The initial period during which a health check failure
      will not be counted towards the retries (10 seconds).
    - **start_interval**: The time between starting health checks (5 seconds).

## Quick Start

{{% alert context="info" %}}
Requires Docker Compose 2.24.0 or later.
{{% /alert %}}

1. Start the stack:

   ```bash
   docker compose up -d
   ```

## Default Access

Watchtower has no web interface. Follow what it does in the logs:

```bash
docker logs watchtower
```

## Default Login Credentials

Watchtower has no login.

## Conclusion

This Compose file sets up a robust Docker environment for running Watchtower, a
tool for automated Docker container updates. It creates a custom bridge network
with specific IP settings and security configurations. The Watchtower service is
configured to monitor and update Docker containers on a set schedule, with
persistent storage and various network and security options. The configuration
ensures that Watchtower runs continuously, restarts on failure, and logs
efficiently.

[compose.yml]:
  https://raw.githubusercontent.com/homelab-alpha/docker/main/compose-files/watchtower/compose.yml
