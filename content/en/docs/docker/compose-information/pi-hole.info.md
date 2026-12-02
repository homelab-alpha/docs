---
title: "Pi-hole with Docker Compose"
linkTitle: "pi-hole.info"
description:
  "Deploy Pi-hole, a self-hosted, user-friendly DNS sinkhole and DHCP server.
  This guide covers the custom Docker network settings, Pi-hole service
  configurations, and security measures for efficient operation."
url: "docker/compose-info/pi-hole"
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
  - Pi-hole
  - Docker Compose
  - Container Management
  - Infrastructure Management
keywords:
  - Docker
  - Pi-hole
  - Docker Compose
  - Container Management
  - Docker Network
  - Pi-hole Configuration
  - Docker Setup
  - DNS Sinkhole
  - DHCP Server
  - Infrastructure Monitoring
  - Self-hosted Docker Management

weight: 4117

toc: true
katex: true
---

{{% alert context="primary" %}}
Claude has contributed to this document. Therefore, it's advisable to treat the
information here with caution and verify it if necessary. {{% /alert %}}

Pi-hole blocks ads and trackers for your whole network. It works as a DNS
sinkhole: requests for blocked domains get no real answer.

Use this `compose.yml` to run it on a Docker host. Note that DNS is published on
host port 5353, not 53, and the web interface on port 3080. Most clients expect
DNS on port 53, so adjust this to your network.

## Compose File Metadata

- **Filename**: `compose.yml`
- **Project name**: `pi-hole`, set with the top-level `name:` of the file.
- **Author**: Homelab-Alpha
- **Date**: November 19, 2026
- **Description**: Configures a Docker network and the Pi-hole service for
  ad-blocking and DHCP functionalities.
- **RAW Compose File**: [compose.yml]

## Networks Configuration

```yaml
---
name: pi-hole

networks:
  pi-hole_net:
    attachable: false
    internal: false
    external: false
    name: pi-hole
    driver: bridge
    ipam:
      driver: default
      config:
        - subnet: 172.20.17.0/24
          ip_range: 172.20.17.0/24
          gateway: 172.20.17.1
    driver_opts:
      com.docker.network.bridge.default_bridge: "false"
      com.docker.network.bridge.enable_icc: "true"
      com.docker.network.bridge.enable_ip_masquerade: "true"
      com.docker.network.bridge.host_binding_ipv4: "0.0.0.0"
      com.docker.network.bridge.name: "pi-hole"
      com.docker.network.driver.mtu: "1500"
    labels:
      com.pi-hole.network.description: "is an isolated bridge network."
```

- **networks**: This section defines a custom network named `pi-hole_net`.
- **attachable: false**: Other containers cannot attach to this network.
- **internal: false**: The network is accessible externally.
- **external: false**: The network is only created within the Compose file.
- **name: pi-hole**: Names the network `pi-hole`.
- **driver: bridge**: Uses Docker's bridge driver for network isolation.
- **ipam**: IP address management configuration.
  - **driver: default**: The default IPAM driver is used.
  - **config**: Configures the subnet, IP range, and gateway for the network.
    - **subnet**: 172.20.17.0/24 defines the network range.
    - **ip_range**: 172.20.17.0/24 restricts the IP range to this subnet.
    - **gateway**: 172.20.17.1 sets the default gateway.
- **driver_opts**: Additional driver options for network configuration.
  - **com.docker.network.bridge.default_bridge: "false"**: Ensures this is not
    the default bridge.
  - **com.docker.network.bridge.enable_icc: "true"**: Enables inter-container
    communication.
  - **com.docker.network.bridge.enable_ip_masquerade: "true"**: Allows traffic
    masquerading.
  - **com.docker.network.bridge.host_binding_ipv4: "0.0.0.0"**: Binds the
    network to all available host IPs.
  - **com.docker.network.bridge.name: "pi-hole"**: Names the bridge network as
    `pi-hole`.
  - **com.docker.network.driver.mtu: "1500"**: Sets the maximum transmission
    unit for the network.
- **labels**: Metadata for the network.
  - **com.pi-hole.network.description**: Describes the network as an isolated
    bridge.

## Services Configuration

```yaml
services:
  pi-hole_app:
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
    container_name: pi-hole
    image: ghcr.io/pi-hole/pihole:<tag> # The current tag is in the RAW compose.yml.
    pull_policy: if_not_present
    volumes:
      - /docker/pi-hole/production/app:/etc/pihole
      - /docker/pi-hole/production/etc-dnsmasq.d:/etc/dnsmasq.d
    environment:
      PUID: "1000"
      PGID: "1000"
      TZ: Europe/Amsterdam # Adjust the timezone to match your local timezone. You can find the full list of timezones here https://en.wikipedia.org/wiki/List_of_tz_database_time_zones.
    domainname: pi-hole.local # Customize this with your own domain, e.g., `pi-hole.local` to `pi-hole.your-fqdn-here.com`.
    hostname: pi-hole
    networks:
      pi-hole_net:
        ipv4_address: 172.20.17.2
    ports:
      - "5353:53/tcp" # plain DNS
      - "5353:53/udp" # plain DNS
      - "67:67/udp" # DHCP
      - "3080:80/tcp" # HTTP
    security_opt:
      - no-new-privileges:true
    cap_add:
      - NET_ADMIN
    labels:
      com.pi-hole.description:
        "is a Linux network-level advertisement and Internet tracker blocking
        application which acts as a DNS sinkhole and optionally a DHCP server."
    healthcheck:
      disable: false
      test:
        [
          "CMD",
          "dig",
          "+short",
          "+norecurse",
          "+retry=0",
          "@127.0.0.1",
          "pi.hole",
        ]
      interval: 10s
      timeout: 5s
      retries: 3
      start_period: 10s
      start_interval: 5s
```

- **services**: This section defines the services to be deployed.
- **pi-hole_app**: The service name for the Pi-hole container.
  - **deploy.resources.limits.pids: 512**: Limits the number of processes and
    threads in the container, which protects the host against fork bombs.
  - **restart: unless-stopped**: The container will restart unless explicitly
    stopped.
  - **logging**: Configures logging for the container.
    - **driver: "json-file"**: Uses the `json-file` logging driver.
    - **max-size: "1M"**: Limits the log file size to 1MB.
    - **max-file: "2"**: Keeps a maximum of 2 log files.
  - **stop_grace_period: 1m**: The grace period before forcibly stopping the
    container.
  - **container_name: pi-hole**: Names the container `pi-hole`.
  - **image: ghcr.io/pi-hole/pihole**: Uses the Pi-hole image.
  - **pull_policy: if_not_present**: Only pulls the image if it's not already
    present locally.
  - **volumes**: Mounts host directories into the container for persistent data
    storage.
    - **./docker/pi-hole/production/app:/etc/pihole**: Mounts the Pi-hole
      configuration directory.
    - **/docker/pi-hole/production/etc-dnsmasq.d:/etc/dnsmasq.d**: Mounts the
      DNS configuration directory.
  - **environment**: Sets environment variables for configuration.
    - **PUID: "1000"**: Sets the user ID.
    - **PGID: "1000"**: Sets the group ID.
    - **TZ: Europe/Amsterdam**: Sets the timezone to Amsterdam (adjust as
      needed).
  - **domainname: pi-hole.local**: Sets the container's domain name (adjust as
    needed).
  - **hostname: pi-hole**: Names the container `pi-hole`.
  - **networks**: Connects the service to the `pi-hole_net` network.
    - **ipv4_address: 172.20.17.2**: Assigns a static IP address.
  - **ports**: Maps container ports to host ports for DNS and DHCP services.
    - **5353:53/tcp**: Maps TCP DNS port.
    - **5353:53/udp**: Maps UDP DNS port.
    - **67:67/udp**: Maps the DHCP port.
    - **3080:80/tcp**: Maps HTTP port for the web interface.
  - **security_opt**: Adds security options to the container.
    - **no-new-privileges:true**: Ensures the container cannot gain new
      privileges.
  - **cap_add**: Adds capabilities to the container.
    - **NET_ADMIN**: Grants network administrator privileges.
  - **labels**: Metadata for the container.
    - **com.pi-hole.description**: Describes Pi-hole as a DNS sinkhole and
      optional DHCP server.
  - **healthcheck**: Health check configuration.
    - **disable: false**: Enables the health check.
    - **test**: Runs `dig` command to test Pi-hole functionality.
    - **interval: 10s**: Run the health check every 10 seconds.
    - **timeout: 5s**: Allow up to 5 seconds for the health check to complete.
    - **retries: 3**: Health check fails after 3 consecutive failures.
    - **start_period: 10s**: Initial period before counting failures (10
      seconds).
    - **start_interval: 5s**: Interval between starting health checks (5
      seconds).

## Quick Start

{{% alert context="info" %}}
Requires Docker Compose 2.24.0 or later.
{{% /alert %}}

1. Start the stack:

   ```bash
   docker compose up -d
   ```

## Default Web Access

Access the Pi-hole web interface using the following URL:

```bash
http://your-ip-address:3080/admin/login
```

DNS is published on port 5353 (TCP and UDP).

## Default Login Credentials

**Username**: No username is required.

**Password**:

The password for the first setup is in the logs (`docker logs pi-hole`). Look
for a line similar to:

```log
No password set in environment or config file, assigning random password: <password>
```

Change it afterwards with:

```bash
docker exec -it pi-hole pihole setpassword
```

The Compose file does not set a password on purpose: a password in
`FTLCONF_webserver_api_password` is visible in the Compose file and can no
longer be changed from inside the container.

{{% alert context="warning" %}}
**For security reasons, it is strongly recommended that you change the default
credentials after your first login.**
{{% /alert %}}

## Conclusion

This `compose.yml` file configures a Docker environment for Pi-hole, a DNS
sinkhole and optional DHCP server. It defines a custom bridge network, sets up
Pi-hole with persistent storage, and specifies various security and logging
options. This configuration ensures that Pi-hole operates efficiently and
securely as part of your Docker setup, helping block unwanted ads and trackers
on your network.

[compose.yml]:
  https://raw.githubusercontent.com/homelab-alpha/docker/main/compose-files/pi-hole/compose.yml
