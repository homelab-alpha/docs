---
title: "Mini QR with Docker Compose"
linkTitle: "mini-qr.info"
description:
  "This file deploys Mini QR, a customizable QR code generator, behind an Nginx
  reverse proxy."
url: "docker/compose-info/mini-qr"
lastmod: "2026-12-04T07:20:20+00:00"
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
  - Mini QR
  - Docker Compose
  - Container Management
keywords:
  - Docker
  - Mini QR
  - Docker Compose
  - Container Management
  - Docker Network
  - Docker Setup
  - Mini QR
  - QR Code Generator
  - Nginx

weight: 4112

toc: true
katex: true
---

{{% alert context="primary" %}}
Claude has contributed to this document. Therefore, it's advisable to treat the
information here with caution and verify it if necessary. {{% /alert %}}

Mini QR is a web application that creates QR codes in your own style. This
`compose.yml` runs it behind an Nginx reverse proxy.

Use it when you want to make QR codes without an external website. The proxy is
published on port 3017, and both containers have a read-only root file system.

Here's a detailed explanation:

## Compose File Metadata

- **Filename**: `compose.yml`
- **Project name**: `mini-qr`, set with the top-level `name:` of the file.
- **Author**: GJS (homelab-alpha)
- **Date**: November 19, 2026
- **Description**: Configures a Docker network and the Mini QR service.
- **RAW Compose File**: [compose.yml]
- **RAW Nginx Configuration File**: [nginx-proxy.conf]

## Networks Configuration

```yaml
---
name: mini-qr

networks:
  mini-qr_net:
    attachable: false
    internal: false
    external: false
    name: mini-qr
    driver: bridge
    ipam:
      driver: default
      config:
        - subnet: 172.20.26.0/24
          ip_range: 172.20.26.0/24
          gateway: 172.20.26.1
    driver_opts:
      com.docker.network.bridge.default_bridge: "false"
      com.docker.network.bridge.enable_icc: "true"
      com.docker.network.bridge.enable_ip_masquerade: "true"
      com.docker.network.bridge.host_binding_ipv4: "0.0.0.0"
      com.docker.network.bridge.name: "mini-qr"
      com.docker.network.driver.mtu: "1500"
    labels:
      com.mini-qr.network.description: "is an isolated bridge network."
```

- **networks**: Defines a custom network named `mini-qr_net`.
- **attachable: false**: Other containers can't attach to this network.
- **internal: false**: The network is accessible externally.
- **external: false**: The network is created within this Compose file.
- **name: mini-qr**: Specifies the name of the network.
- **driver: bridge**: Uses the bridge driver to create an isolated network.
- **ipam**: Configures IP address management for the network.
  - **subnet**: `172.20.26.0/24`.
  - **ip_range**: `172.20.26.0/24`.
  - **gateway**: `172.20.26.1`.
- **driver_opts**: Additional options for the network driver.
  - **com.docker.network.bridge.default_bridge: "false"**: Indicates this is not
    the default Docker bridge.
  - **com.docker.network.bridge.enable_icc: "true"**: Enables inter-container
    communication.
  - **com.docker.network.bridge.enable_ip_masquerade: "true"**: Allows outbound
    traffic to appear as if it came from the host.
  - **com.docker.network.bridge.host_binding_ipv4: "0.0.0.0"**: Binds the bridge
    to all available IP addresses on the host.
  - **com.docker.network.bridge.name: "mini-qr"**: Names the bridge interface on
    the host.
  - **com.docker.network.driver.mtu: "1500"**: Sets the Maximum Transmission
    Unit size for the network.
- **labels**: Metadata for the network.
  - **description label**: Describes the network as an isolated bridge network.

## Services Configuration

### `mini-qr_app`

```yaml
services:
  mini-qr_app:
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
    container_name: mini-qr
    image: ghcr.io/lyqht/mini-qr:<tag> # The current tag is in the RAW compose.yml.
    pull_policy: if_not_present
    read_only: true # Read-only root file system; nginx writes only to the tmpfs paths below.
    tmpfs:
      - /var/cache/nginx
      - /var/run
      - /tmp
    environment:
      PUID: "1000"
      PGID: "1000"
      TZ: Europe/Amsterdam # Adjust the timezone to match your local timezone. You can find the full list of timezones here https://en.wikipedia.org/wiki/List_of_tz_database_time_zones.
    hostname: mini-qr
    networks:
      mini-qr_net:
        ipv4_address: 172.20.26.2
    security_opt:
      - no-new-privileges:true
    labels:
      com.mini-qr.description:
        "A user-friendly and customizable QR code generator that allows you to
        create styled QR codes with ease."
    healthcheck:
      disable: true
      test: ["CMD", "curl", "-f", "http://localhost"]
      interval: 1m30s
      timeout: 10s
      retries: 3
      start_period: 40s
      start_interval: 5s

  mini-qr_nginx:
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
    container_name: mini-qr_nginx
    image: docker.io/nginx:<tag> # The current tag is in the RAW compose.yml.
    pull_policy: if_not_present
    read_only: true # Read-only root file system; nginx writes only to the tmpfs paths below.
    tmpfs:
      - /var/cache/nginx
      - /var/run
      - /tmp
    depends_on:
      mini-qr_app:
        condition: service_started
    volumes:
      - /docker/mini-qr/nginx-proxy.conf:/etc/nginx/nginx.conf
    environment:
      PUID: "1000"
      PGID: "1000"
      TZ: Europe/Amsterdam # Adjust the timezone to match your local timezone. You can find the full list of timezones here https://en.wikipedia.org/wiki/List_of_tz_database_time_zones.
    domainname: mini-qr.local # Customize this with your own domain, e.g., `mini-qr.local` to `mini-qr.your-fqdn-here.com`.
    hostname: mini-qr-nginx
    networks:
      mini-qr_net:
        ipv4_address: 172.20.26.3
    ports:
      - "3017:80/tcp" # HTTP
    security_opt:
      - no-new-privileges:true
    cap_drop:
      - ALL
    cap_add: # The minimum for nginx: bind port 80 and switch to the nginx user.
      - CHOWN
      - DAC_OVERRIDE
      - NET_BIND_SERVICE
      - SETGID
      - SETUID
    labels:
      com.mini-qr.description:
        "a flexible and high-performance server that can handle HTTP, mail, TCP,
        and UDP traffic."
    healthcheck:
      disable: true
      test: ["CMD", "curl", "-f", "http://localhost"]
      interval: 1m30s
      timeout: 10s
      retries: 3
      start_period: 40s
      start_interval: 5s
```

- **mini-qr_app**: The service definition.
  - **deploy.resources.limits.pids: 512**: Limits the number of processes and
    threads in the container, which protects the host against fork bombs.
  - **restart: unless-stopped**: Restarts the container unless it is explicitly
    stopped.
  - **logging**: Uses the `json-file` driver, limited to 1MB per file and a
    maximum of 2 files.
  - **stop_grace_period: 1m**: Waits 1 minute before forcibly stopping the
    container.
  - **container_name: mini-qr**: Names the container.
  - **image: ghcr.io/lyqht/mini-qr**: Uses this image.
  - **pull_policy: if_not_present**: Pulls the image only if it's not present
    locally.
  - **read_only: true**: Mounts the root file system of the container read-only.
  - **tmpfs**: Mounts `/var/cache/nginx`, `/var/run`, and `/tmp` as in-memory
    file systems, so the app can still write its runtime files there.
  - **environment**: Sets environment variables.
    - **PUID: 1000**: The user ID the container runs as.
    - **PGID: 1000**: The group ID the container runs as.
    - **TZ: Europe/Amsterdam**: Adjust the timezone to match your local
      timezone. You can find the full list of timezones here
      https://en.wikipedia.org/wiki/List_of_tz_database_time_zones.
  - **hostname: mini-qr**: Sets the hostname for the container.
  - **networks**: Connects the service to `mini-qr_net` with static IP address
    `172.20.26.2`.
  - **security_opt: no-new-privileges:true**: Prevents the container from
    gaining new privileges.
  - **labels**: A description label.
  - **healthcheck: disable: true**: The health check is disabled for this
    container.

- **mini-qr_nginx**: The nginx reverse proxy in front of the Mini QR app.
  - **deploy.resources.limits.pids: 512**: Limits the number of processes and
    threads in the container, which protects the host against fork bombs.
  - **restart: unless-stopped**: Restarts the container unless it is explicitly
    stopped.
  - **logging**: Uses the `json-file` driver, limited to 1MB per file and a
    maximum of 2 files.
  - **stop_grace_period: 1m**: Waits 1 minute before forcibly stopping the
    container.
  - **container_name: mini-qr_nginx**: Names the container.
  - **image: docker.io/nginx**: Uses the nginx image.
  - **pull_policy: if_not_present**: Pulls the image only if it's not present
    locally.
  - **read_only: true**: Mounts the root file system of the container read-only.
  - **tmpfs**: Mounts `/var/cache/nginx`, `/var/run`, and `/tmp` as in-memory
    file systems, so the app can still write its runtime files there.
  - **depends_on**: Starts this service only after `mini-qr_app` has started.
  - **volumes**: Mounts `nginx-proxy.conf` as `/etc/nginx/nginx.conf`.
  - **environment**: Sets the user and group IDs and the timezone.
  - **domainname: mini-qr.local**: Sets the domain name for the container.
  - **hostname: mini-qr-nginx**: Sets the hostname for the container.
  - **networks**: Connects the service to `mini-qr_net` with static IP address
    `172.20.26.3`.
  - **ports: 3017:80/tcp**: Publishes the web interface on host port 3017.
  - **security_opt: no-new-privileges:true**: Prevents the container from
    gaining additional privileges.
  - **cap_drop: ALL**: Drops all Linux capabilities.
  - **cap_add**: Adds back only what nginx needs: `CHOWN`, `DAC_OVERRIDE`,
    `NET_BIND_SERVICE`, `SETGID`, and `SETUID`. These let it bind port 80 and
    switch to the `nginx` user.
  - **labels**: A description label.
  - **healthcheck: disable: true**: The health check is disabled for this
    container.

## Nginx Configuration

The `nginx-proxy.conf` file is mounted into the Nginx container as
`/etc/nginx/nginx.conf`.

```nginx
# nginx-proxy.conf: nginx in front of the Mini QR container
worker_processes auto;

events {
    worker_connections 1024;
    multi_accept on;
}

http {
    # --- Core ---
    include       /etc/nginx/mime.types;
    default_type  application/octet-stream;

    sendfile        on;
    tcp_nopush      on;
    tcp_nodelay     on;

    keepalive_timeout  65;
    keepalive_requests 1000;

    server_tokens off;

    # --- Logging ---
    access_log /var/log/nginx/access.log;
    error_log  /var/log/nginx/error.log warn;

    # --- Compression ---
    gzip on;
    gzip_comp_level 6;
    gzip_min_length 1024;
    gzip_vary on;
    gzip_proxied any;
    gzip_types
        text/plain
        text/css
        application/json
        application/javascript
        text/xml
        application/xml
        application/xml+rss
        image/svg+xml;

    # --- Proxy defaults (DRY) ---
    proxy_http_version 1.1;
    proxy_set_header Host              $host;
    proxy_set_header X-Real-IP         $remote_addr;
    proxy_set_header X-Forwarded-For   $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
    proxy_set_header X-Forwarded-Host  $host;
    proxy_set_header X-Forwarded-Port  $server_port;

    proxy_connect_timeout   5s;
    proxy_send_timeout      60s;
    proxy_read_timeout      60s;

    proxy_buffering on;
    proxy_buffers 16 16k;
    proxy_buffer_size 32k;

    # --- Upstream ---
    upstream mini-qr-backend {
        server mini-qr:8080;
        keepalive 32;
    }

    # --- Server ---
    server {
        listen 80;
        server_name localhost;

        # Health check (no proxy)
        location = /health {
            access_log off;
            default_type text/plain;
            return 200 "healthy\n";
        }

        # Static assets (aggressive caching)
        location /assets/ {
            proxy_pass http://mini-qr-backend;

            expires 1y;
            add_header Cache-Control "public, immutable";
        }

        # App
        location / {
            proxy_pass http://mini-qr-backend;
        }

        # Errors
        error_page 500 502 503 504 /50x.html;
        location = /50x.html {
            root /usr/share/nginx/html;
        }
    }
}
```

The file is divided into the following sections:

- **Core**
- **Logging**
- **Compression**
- **Proxy defaults (DRY)**
- **Upstream**
- **Server**

## Quick Start

{{% alert context="info" %}}
Requires Docker Compose 2.24.0 or later.
{{% /alert %}}

1. Copy `nginx-proxy.conf` to `/docker/mini-qr/nginx-proxy.conf`. Docker creates
   the other directories under `/docker/mini-qr/` on the first start.

2. Start the stack:

   ```bash
   docker compose up -d
   ```

## Default Web Access

Access the Mini QR web interface using the following URL:

```bash
http://your-ip-address:3017
```

## Default Login Credentials

**Username**: No username is required.

**Password**: No password is required.

## Conclusion

This Compose file deploys Mini QR on a custom bridge network. The application
container is not published directly. The Nginx container proxies requests to it
and publishes port 3017.

[compose.yml]:
  https://raw.githubusercontent.com/homelab-alpha/docker/main/compose-files/mini-qr/compose.yml
[nginx-proxy.conf]:
  https://raw.githubusercontent.com/homelab-alpha/docker/main/compose-files/mini-qr/nginx-proxy.conf
