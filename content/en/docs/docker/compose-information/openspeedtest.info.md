---
title: "OpenSpeedTest with Docker Compose"
linkTitle: "openspeedtest.info"
description:
  "Deploy OpenSpeedTest, a network speed test server. It includes custom Docker
  network settings, service configurations, and security measures to ensure
  reliable and secure operation."
url: "docker/compose-info/openspeedtest"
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
  - OpenSpeedTest
  - Docker Compose
  - Network Testing
  - Infrastructure Management
keywords:
  - Docker
  - OpenSpeedTest
  - Docker Compose
  - Container Management
  - Docker Network
  - OpenSpeedTest Configuration
  - Docker Setup
  - Docker Containers
  - Docker Environment
  - Network Speed Test
  - Infrastructure Monitoring

weight: 4116

toc: true
katex: true
---

{{% alert context="primary" %}}
Claude has contributed to this document. Therefore, it's advisable to treat the
information here with caution and verify it if necessary. {{% /alert %}}

OpenSpeedTest is a speed test server that runs in the browser. It measures the
speed between a device and your own server, not your internet provider.

Use this `compose.yml` to find slow Wi-Fi or cabling inside your network. The
test is on port 3009 (HTTP) and 3010 (HTTPS).

Here's a detailed explanation:

## Compose File Metadata

- **Filename**: `compose.yml`
- **Project name**: `openspeedtest`, set with the top-level `name:` of the file.
- **Author**: GJS (homelab-alpha)
- **Date**: November 19, 2026
- **Description**: This file configures a custom Docker network and an
  OpenSpeedTest service, including detailed network settings and service
  configurations for reliable and secure operation.
- **RAW Compose File**: [compose.yml]

## Networks Configuration

```yaml
---
name: openspeedtest

networks:
  openspeedtest_net:
    attachable: false
    internal: false
    external: false
    name: openspeedtest
    driver: bridge
    ipam:
      driver: default
      config:
        - subnet: 172.20.10.0/24
          ip_range: 172.20.10.0/24
          gateway: 172.20.10.1
    driver_opts:
      com.docker.network.bridge.default_bridge: "false"
      com.docker.network.bridge.enable_icc: "true"
      com.docker.network.bridge.enable_ip_masquerade: "true"
      com.docker.network.bridge.host_binding_ipv4: "0.0.0.0"
      com.docker.network.bridge.name: "openspeedtest"
      com.docker.network.driver.mtu: "1500"
    labels:
      com.openspeedtest.network.description: "is an isolated bridge network."
```

- **networks**: This section defines a custom network named `openspeedtest_net`.
- **attachable**: Set to `false`, meaning other containers can't attach to this
  network.
- **internal: false**: The network is accessible externally.
- **external: false**: The network is not externally defined but created within
  this Compose file.
- **name: openspeedtest**: Specifies the name of the network.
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
  - **com.docker.network.bridge.name: "openspeedtest"**: Names the bridge
    network.
  - **com.docker.network.driver.mtu: "1500"**: Sets the Maximum Transmission
    Unit size for the network.
- **labels**: Metadata for the network.
  - **com.openspeedtest.network.description**: A description label for the
    network.

## Services Configuration

```yaml
services:
  openspeedtest_app:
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
    container_name: openspeedtest
    image: docker.io/openspeedtest/latest:<tag> # The current tag is in the RAW compose.yml.
    pull_policy: if_not_present
    read_only: true # Read-only root file system; nginx writes only to the tmpfs paths below.
    tmpfs:
      - /var/cache/nginx
      - /var/run
      - /tmp
    volumes:
      - /docker/openspeedtest/production/config/nginx.conf:/etc/nginx.conf
      - /docker/openspeedtest/production/config/OpenSpeedTest-Server.conf:/etc/nginx/conf.d/OpenSpeedTest-Server.conf
      - /docker/openspeedtest/production/log:/var/log/letsencrypt
    environment:
      PUID: "1000"
      PGID: "1000"
      TZ: Europe/Amsterdam # Adjust the timezone to match your local timezone. You can find the full list of timezones here https://en.wikipedia.org/wiki/List_of_tz_database_time_zones.
      ENABLE_LETSENCRYPT: false
      DOMAIN_NAME: speedtest.local # Customize this with your own domain, e.g., `openspeedtest.local` to `openspeedtest.your-fqdn-here.com`.
      # USER_EMAIL: info@example.com
    domainname: openspeedtest.local # Customize this with your own domain, e.g., `openspeedtest.local` to `openspeedtest.your-fqdn-here.com`.
    hostname: openspeedtest
    networks:
      openspeedtest_net:
        ipv4_address: 172.20.10.2
    ports:
      - "3009:3000/tcp" # HTTP
      - "3010:3001/tcp" # HTTPS
    security_opt:
      - no-new-privileges:true
    labels:
      com.openspeedtest.description:
        "is a Free and Open-Source HTML5 Network Speed Test Software."
    healthcheck:
      disable: true
```

- **services**: Defines services to be deployed.
- **openspeedtest_app**: The service name for the OpenSpeedTest container.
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
  - **container_name: openspeedtest**: Names the container "openspeedtest".
  - **image: docker.io/openspeedtest/latest**: Uses the OpenSpeedTest image.
  - **pull_policy: if_not_present**: Pulls the image only if it's not already
    present locally.
  - **read_only: true**: Mounts the root file system of the container read-only.
  - **tmpfs**: Mounts `/var/cache/nginx`, `/var/run`, and `/tmp` as in-memory
    file systems, so the app can still write its runtime files there.
  - **volumes**: Mounts host directories or files into the container.
    - **/docker/openspeedtest/production/config/nginx.conf:/etc/nginx.conf**:
      Mounts the Nginx configuration file.
    - **/docker/openspeedtest/production/config/OpenSpeedTest-Server.conf:/etc/nginx/conf.d/OpenSpeedTest-Server.conf**:
      Mounts the OpenSpeedTest server configuration file.
    - **/docker/openspeedtest/production/log:/var/log/letsencrypt**: Mounts the
      log directory.
  - **environment**: Sets environment variables.
    - **PUID: "1000"**: Sets the user ID.
    - **PGID: "1000"**: Sets the group ID.
    - **TZ: Europe/Amsterdam**: Sets the timezone to Amsterdam.
    - **ENABLE_LETSENCRYPT: false**: Disables Let's Encrypt.
    - **DOMAIN_NAME: speedtest.local**: Sets the domain name for the service.
  - **domainname: openspeedtest.local**: Sets the domain name for the container.
  - **hostname: openspeedtest**: Sets the hostname for the container.
  - **networks**: Connects the service to the `openspeedtest_net` network.
    - **ipv4_address: 172.20.10.2**: Assigns a static IP address to the
      container.
  - **ports**: Maps container ports to host ports.
    - **3009:3000/tcp**: Maps HTTP port 3000 to host port 3009.
    - **3010:3001/tcp**: Maps HTTPS port 3001 to host port 3010.
  - **security_opt**: Security options for the container.
    - **no-new-privileges:true**: Ensures the container does not gain new
      privileges.
  - **labels**: Metadata for the container.
    - **com.openspeedtest.description**: Description label for OpenSpeedTest.
  - **healthcheck**: Healthcheck configuration.
    - **disable: true**: Disables health checks for the container.

## Quick Start

{{% alert context="info" %}}
Requires Docker Compose 2.24.0 or later.
{{% /alert %}}

1. Copy `nginx.conf` to `/docker/openspeedtest/production/config/nginx.conf`.
   Copy `OpenSpeedTest-Server.conf` to
   `/docker/openspeedtest/production/config/OpenSpeedTest-Server.conf`. Docker
   creates the other directories under `/docker/openspeedtest/` on the first
   start.

2. Start the stack:

   ```bash
   docker compose up -d
   ```

## Default Web Access

Access the OpenSpeedTest web interface using the following URL:

**HTTP**:

```bash
http://your-ip-address:3009
```

**HTTPS**:

```bash
https://your-ip-address:3010
```

## Default Login Credentials

**Username**: No username is required.

**Password**: No password is required.

## Conclusion

This Compose file sets up a robust Docker environment for running OpenSpeedTest,
a free and open-source HTML5 network speed test software. It creates a custom
bridge network with specific IP settings and security configurations. The
OpenSpeedTest service is configured to run continuously, with persistent storage
for configuration and logs, and includes options for enabling HTTPS with Let's
Encrypt. The configuration ensures that OpenSpeedTest runs efficiently and
securely, with appropriate logging and restart policies.

[compose.yml]:
  https://raw.githubusercontent.com/homelab-alpha/docker/main/compose-files/openspeedtest/compose.yml
