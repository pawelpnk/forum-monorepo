# Production Infra

This folder contains a Docker Compose production scaffold for a single Ubuntu VPS.

It runs:

- `nginx` as the public reverse proxy
- `certbot` for Let's Encrypt certificates and renewals
- `web` as a static Vite frontend container
- `api` as the Rails API container
- `sidekiq` as the background worker container
- `postgres`, `redis`, and `elasticsearch` as local Docker services

## Files

- `compose.yml` defines the production stack and persistent volumes.
- `nginx/default.conf.template` proxies the frontend, API, ActionCable, ActiveStorage, and Certbot challenge path.
- `certbot/init-letsencrypt.sh` requests the first Let's Encrypt certificate.
- `web/Dockerfile` builds the frontend into static files and serves them with nginx.

## Quick Commands

From the repository root on the VPS:

```sh
cp .env.production.example .env.production
# edit .env.production with real secrets

PRODUCTION_ENV_FILE="$(pwd)/.env.production" docker compose --env-file .env.production -f infra/production/compose.yml build
PRODUCTION_ENV_FILE="$(pwd)/.env.production" docker compose --env-file .env.production -f infra/production/compose.yml up -d
```

For Mikrus, the first smoke test is HTTP-only:

```text
http://henryk164.mikrus.xyz:20164
```

For the full first-time setup, deploys, backups, and future HTTPS notes, read `DEPLOYMENT.md` in the repository root.
