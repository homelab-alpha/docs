---
title: "AdGuard Home with Docker Compose"
linkTitle: "adguard-home.info"
description:
  "Deploy AdGuard Home, network-wide ad and tracker blocking, with Docker
  Compose: network settings, service configuration, and security."
url: "docker/compose-info/adguard-home"
lastmod: "2026-12-24T06:58:47+00:00"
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
  - AdGuard Home
  - Docker Compose
  - Container Management
  - Infrastructure Management
keywords:
  - Docker
  - AdGuard Home
  - Docker Compose
  - Container Management
  - Docker Network
  - Docker Setup
  - Docker Containers
  - DNS Filtering
  - Self-hosted Docker Management

weight: 4101

toc: true
---

{{% alert context="primary" %}}
Claude has contributed to this document. Therefore, it's advisable to treat the
information here with caution and verify it if necessary. {{% /alert %}}

AdGuard Home blocks ads and trackers for your whole network by answering DNS
requests. Devices need no extra software; they only have to use it as their DNS
server.

Use this `compose.yml` to run it yourself on a Docker host. It publishes plain
DNS on port 53, the encrypted DNS ports, DHCP, and the web interface, so check
that these ports are free on the host.

Here's a detailed explanation:

## Compose File Metadata

- **Filename**: `compose.yml`
- **Project name**: `adguard-home`, set with the top-level `name:` of the file.
- **Author**: Homelab-Alpha
- **Date**: November 19, 2026
- **Description**: Configures a Docker network and the AdGuard Home service for
  blocking ads and tracking across a network.
- **RAW Compose File**: [compose.yml]

## Networks Configuration

```yaml
---
name: adguard-home

networks:
  adguard-home_net:
    attachable: false
    internal: false
    external: false
    name: adguard-home
    driver: host
    ipam:
      driver: default
      config:
        - subnet: 172.20.15.0/24
          ip_range: 172.20.15.0/24
          gateway: 172.20.15.1
    driver_opts:
      com.docker.network.bridge.default_bridge: "false"
      com.docker.network.bridge.enable_icc: "true"
      com.docker.network.bridge.enable_ip_masquerade: "true"
      com.docker.network.bridge.host_binding_ipv4: "0.0.0.0"
      com.docker.network.bridge.name: "adguard-home"
      com.docker.network.driver.mtu: "1500"
    labels:
      com.adguard-home.network.description: "is an isolated bridge network."
```

- **networks**: This section defines a custom network named `adguard-home_net`.
- **attachable**: Set to `false`, meaning other containers can't attach to this
  network.
- **internal: false**: The network is accessible externally.
- **external: false**: The network is created within this Compose file, not
  externally defined.
- **name: adguard-home**: Specifies the name of the network.
- **driver: host**: Uses the host driver to create an isolated network.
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
  - **com.docker.network.bridge.name: "adguard-home"**: Names the bridge
    network.
  - **com.docker.network.driver.mtu: "1500"**: Sets the Maximum Transmission
    Unit size for the network.
- **labels**: Metadata for the network.
  - **com.adguard-home.network.description**: A description label for the
    network.

## Services Configuration

```yaml
services:
  adguard-home_app:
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
    container_name: adguard-home
    image: docker.io/adguard/adguardhome:<tag> # The current tag is in the RAW compose.yml.
    pull_policy: if_not_present
    volumes:
      - /docker/adguard-home/production/app/work:/opt/adguardhome/work
      - /docker/adguard-home/production/app/conf:/opt/adguardhome/conf
    environment:
      PUID: "1000"
      PGID: "1000"
      TZ: Europe/Amsterdam # Adjust the timezone to match your local timezone. You can find the full list of timezones here https://en.wikipedia.org/wiki/List_of_tz_database_time_zones.
    domainname: adguard-home.local # Customize this with your own domain, e.g., `adguard-home.local` to `adguard-home.your-fqdn-here.com`.
    hostname: adguard-home
    networks:
      adguard-home_net:
        ipv4_address: 172.20.15.2
    ports:
      - "53:53/tcp" # plain DNS
      - "53:53/udp" # plain DNS
      - "67:67/udp" # DHCP server
      - "68:68/udp" # Client DHCP
      - "80:80/tcp" # HTTP
      - "443:443/tcp" # HTTPS
      - "443:443/udp" # HTTPS
      - "784:784/udp" # DNS over QUIC
      - "853:853/tcp" # DNS over TLS
      - "853:853/udp" # DNS over TLS
      - "3000:3000/tcp" # web admin port
      - "5443:5443/tcp" # DNSCrypt
      - "5443:5443/udp" # DNSCrypt
      # - "6060:6060/tcp" # HTTP (pprof)
      - "8853:8853/udp" # DNS over QUIC
    security_opt:
      - no-new-privileges:true
    labels:
      com.adguard-home.description:
        "is a network-wide software for blocking ads and tracking."
    healthcheck:
      disable: true
```

- **services**: Defines services to be deployed.
- **adguard-home_app**: The service name for the AdGuard Home container.
  - **deploy.resources.limits.pids: 512**: Limits the number of processes and
    threads in the container, which protects the host against fork bombs.
  - **restart: always**: Ensures the container restarts automatically if it
    stops.
  - **logging**: Configures logging for the container.
    - **driver: "json-file"**: Uses JSON file logging driver.
    - **max-size: "1M"**: Limits log file size to 1MB.
    - **max-file: "2"**: Keeps a maximum of 2 log files.
  - **stop_grace_period: 1m**: Sets a grace period of 1 minute before forcibly
    stopping the container.
  - **container_name: adguard-home**: Names the container "adguard-home".
  - **image: docker.io/adguard/adguardhome**: Uses the AdGuard Home image.
  - **pull_policy: if_not_present**: Pulls the image only if it's not already
    present locally.
  - **volumes**: Mounts host directories or files into the container.
    - **/docker/adguard-home/production/app/work:/opt/adguardhome/work**: Mounts
      the work directory.
    - **/docker/adguard-home/production/app/conf:/opt/adguardhome/conf**: Mounts
      the configuration directory.
  - **environment**: Sets environment variables.
    - **PUID: "1000"**: Sets the user ID.
    - **PGID: "1000"**: Sets the group ID.
    - **TZ: Europe/Amsterdam**: Sets the timezone to Amsterdam.
  - **domainname: adguard-home.local**: Sets the domain name for the container.
  - **hostname: adguard-home**: Sets the hostname for the container.
  - **networks**: Connects the service to the `adguard-home_net` network.
    - **ipv4_address: 172.20.15.2**: Assigns a static IP address to the
      container.
  - **ports**: Maps container ports to host ports.
    - **53:53/tcp**: Maps the DNS port (TCP).
    - **53:53/udp**: Maps the DNS port (UDP).
    - **67:67/udp**: Maps the DHCP server port.
    - **68:68/udp**: Maps the client DHCP port.
    - **80:80/tcp**: Maps the HTTP port.
    - **443:443/tcp**: Maps the HTTPS port.
    - **853:853/tcp**: Maps DNS over TLS (TCP).
    - **3000:3000/tcp**: Maps the web admin port.
    - **5443:5443/tcp**: Maps the DNSCrypt port.
    - **8853:8853/udp**: Maps DNS over QUIC.
  - **security_opt**: Security options for the container.
    - **no-new-privileges:true**: Ensures the container does not gain new
      privileges.
  - **labels**: Metadata for the container.
    - **com.adguard-home.description**: Description label for AdGuard Home.
  - **healthcheck**: Healthcheck configuration.
    - **disable: true**: Disables the health check.

## Quick Start

{{% alert context="info" %}}
Requires Docker Compose 2.24.0 or later.
{{% /alert %}}

1. Make sure that port 53 on the host is free. On many Linux distributions
   `systemd-resolved` uses it.

2. Start the stack:

   ```bash
   docker compose up -d
   ```

## Upgrade From an Older Version

{{% alert context="danger" %}}
Older versions of this stack mounted the volumes on the wrong paths in the
container. The settings of AdGuard Home are then only in the container, and are
lost when the container is recreated. Copy them to the host before you start the
new `compose.yml`.
{{% /alert %}}

Stop the container and copy the settings to the host:

```bash
docker stop adguard-home
sudo mkdir -p /docker/adguard-home/production/app/{conf,work}
sudo docker cp adguard-home:/opt/adguardhome/conf/. /docker/adguard-home/production/app/conf/
sudo docker cp adguard-home:/opt/adguardhome/work/. /docker/adguard-home/production/app/work/
```

Check that the configuration file is on the host:

```bash
sudo ls -l /docker/adguard-home/production/app/conf/AdGuardHome.yaml
```

Then start the stack with the new `compose.yml`:

```bash
docker compose up -d
```

## Default Web Access

Access the AdGuard Home web interface using the following URL:

**Setup wizard (first start only)**:

```bash
http://your-ip-address:3000
```

**Dashboard (after the setup, on the port chosen in the wizard)**:

```bash
http://your-ip-address:80
```

## Default Login Credentials

**Username**: Created during setup

**Password**: Created during setup

The setup wizard has no default credentials: you create the admin account in it.

{{% alert context="warning" %}}
**For security reasons, it is strongly recommended to create a strong username
and password during the setup.**
{{% /alert %}}

## Conclusion

This `compose.yml` file sets up a Docker environment for AdGuard Home, a
network-wide software for blocking ads and tracking. The configuration defines a
custom bridge network with specific IP settings and security configurations. The
AdGuard Home service is configured to run continuously, with persistent storage
for application data. The setup ensures AdGuard Home runs efficiently and
securely, with appropriate logging and restart policies, making it an excellent
tool for network-wide ad blocking.

[compose.yml]:
  https://raw.githubusercontent.com/homelab-alpha/docker/main/compose-files/adguard-home/compose.yml
