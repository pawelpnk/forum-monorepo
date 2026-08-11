# Production Infra

This folder contains a Docker Compose production scaffold for a single Ubuntu VPS.

Public HTTPS is provided by the Mikr.us `wykr.es` proxy:

```text
https://henryk164-20164.wykr.es
```

The application stack itself stays HTTP-only behind that proxy.

It runs:

- `nginx` as the public reverse proxy
- `web` as a static Vite frontend container
- `api` as the Rails API container
- `sidekiq` as the background worker container
- `postgres`, `redis`, and `elasticsearch` as local Docker services

## Files

- `compose.yml` defines the production stack and persistent volumes.
- `nginx/default.conf.template` proxies the frontend, API, ActionCable, ActiveStorage, and Sidekiq Web over HTTP.
- `web/Dockerfile` builds the frontend into static files and serves them with nginx.

## Quick Commands

From the repository root on the VPS:

```sh
cp .env.production.example .env.production
# edit .env.production with real secrets and public legal contact values

PRODUCTION_ENV_FILE="$(pwd)/.env.production" docker compose --env-file .env.production -f infra/production/compose.yml build
PRODUCTION_ENV_FILE="$(pwd)/.env.production" docker compose --env-file .env.production -f infra/production/compose.yml up -d
```

For Mikr.us, use the public HTTPS proxy URL:

```text
https://henryk164-20164.wykr.es
```

For the full first-time setup, deploys, backups, and production operations, read `DEPLOYMENT.md` in the repository root.
