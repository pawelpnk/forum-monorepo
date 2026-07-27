# Forum Monorepo

## Overview

This repository contains a forum application split across a Rails API backend, a React web frontend, an Expo React Native mobile app (future), and a shared TypeScript package.

The workspace is managed with pnpm workspaces. The local Docker stack runs the Rails API, web frontend, PostgreSQL, Redis, Elasticsearch, and a Sidekiq worker.

## Links

- Production: http://henryk164.mikrus.xyz:20164

## Core versions

| Area | Version |
| --- | --- |
| Ruby | 3.3.10 |
| Ruby on Rails | 8.1.3 |
| Puma | 8.0.2 |
| PostgreSQL | 16 |
| Redis | 7 |
| Sidekiq | 8.1.3 |
| Elasticsearch | 8.15.3 service image |
| Node.js | Docker images use Node 20; local version is not pinned |
| pnpm | 9.15.0 |
| React | Web 19.2.3; mobile 19.1.0 |
| React Native | 0.81.5 |
| Vite | 7.3.1 |
| TanStack Router | 1.158.0 |
| TanStack Query | 5.90.20 |
| Expo | 54.0.31 |
| TypeScript | 5.9.3 |
| tsup | 8.5.1 |
| Nginx | 1.27 |

## First local run

### 1. Install prerequisites

You need:

- pnpm
- Docker and Docker Compose
- Node.js compatible with the workspace tooling
- Ruby and Bundler only if you run the API outside Docker

Docker images currently use Node 20. The repo does not pin a local Node version with `.nvmrc`, `.node-version`, or Volta.

### 2. Create local env files

Copy the local examples before starting containers:

```sh
cp .env.example .env
cp apps/mobile/.env.example apps/mobile/.env
```

The local Docker stack reads the root `.env`. The mobile env file is useful when running Expo against a specific API host.

If you plan to run the Rails API outside Docker, also copy the API-local example:

```sh
cp apps/api/.env.example apps/api/.env
```

These examples are templates. Keep real `.env` files out of Git. Frontend and mobile public env vars are visible after build or bundling, so do not put backend secrets in them.

If you want seeded admin/demo content, set `SEED_ADMIN_PASSWORD` in `.env` before starting the Docker stack.

### 3. Install dependencies

```sh
pnpm install
pnpm api:bundle:install
```

`pnpm api:bundle:install` installs API gems through the Docker API service.

### 4. Start the Docker stack

```sh
pnpm docker:up
```

Leave this running. Use another terminal for the database and seed commands below.

Use this when images need to be rebuilt:

```sh
pnpm docker:up:build
```

Useful inspection commands:

```sh
pnpm docker:ps
pnpm docker:logs
```

### 5. Prepare the database

For a fresh local database, run:

```sh
pnpm api:prepare
```

`db:prepare` creates the database if needed and runs pending migrations. For day-to-day migration work, use:

```sh
pnpm api:migrate
```

### 6. Seed development data

```sh
pnpm api:rails db:seed
```

Seeds create the `General` and `Programming` categories. Development admin/demo topics and posts are created only when `SEED_ADMIN_PASSWORD` is set; otherwise that content is skipped safely. There is no hardcoded admin password.

### 7. Open the apps

- Web app: `http://localhost:5173`
- API status endpoint: `http://localhost:3000/status`
- Sidekiq Web: `http://localhost:3000/sidekiq`
- Demo mailbox page: `http://localhost:5173/demo-mailbox`
- Elasticsearch: `http://localhost:9200`

### 8. Smoke check

- Web app loads.
- `http://localhost:3000/status` responds.
- Sign-in or sign-up pages are reachable.
- Category/topic pages load from the database.
- Search works when Elasticsearch is running.
- `pnpm docker:ps` shows the API, web, worker, database, Redis, and Elasticsearch containers running.

## Monorepo structure

```txt
apps/
  api/
  web/
  mobile/
packages/
  shared/
```

- `apps/api` is the Rails API-only backend. It owns persistence, authentication, forum data, background jobs, search, uploads, mail delivery, ActionCable, and admin endpoints.
- `apps/web` is the Vite React frontend. It uses TanStack Router, TanStack Query, and the shared API package.
- `apps/mobile` is an Expo React Native app. It currently includes a simple status-check screen that calls the API `/status` endpoint.
- `packages/shared` contains shared TypeScript API client code, endpoint helpers, types, and API error helpers.

## Tech stack

- Ruby on Rails API
- PostgreSQL
- Redis and Sidekiq
- Elasticsearch-backed search
- ActiveStorage for uploads
- ActionCable for realtime features
- React and Vite
- TanStack Router and TanStack Query
- Expo React Native
- pnpm workspaces
- Shared TypeScript package built with `tsup`
- Docker Compose for local and production stacks
- Nginx as the production reverse proxy and web server
- GitHub Actions for CI and deployment automation

## Prerequisites

- pnpm
- Docker and Docker Compose for the confirmed local stack
- Node.js compatible with the workspace tooling. Docker images currently use Node 20.
- Ruby and Bundler if running the Rails API outside Docker. The API has `apps/api/.ruby-version` set to Ruby 3.3.10.

The repository does not currently pin a local Node version with `.nvmrc`, `.node-version`, or Volta.

## Environment variables

The repository includes example files for local and deploy setup:

- `.env.example` documents the root `.env` consumed by the local Docker Compose stack.
- `.env.production.example` documents the production Compose/deploy environment.
- `apps/api/.env.example` documents API-only or non-Docker backend variables.
- `apps/mobile/.env.example` documents the Expo public API URL variable.

Real `.env` files and secret values should stay local or in deploy tooling.

### Local and backend-related variables

| Variable | Purpose |
| --- | --- |
| `RAILS_ENV` | Rails runtime environment. |
| `PORT` | Puma bind port for the Rails API. |
| `RAILS_LOG_LEVEL` | Rails log level. |
| `DATABASE_URL` | Optional database connection URL used by Rails. |
| `POSTGRES_*` | Optional database host, port, database, user, and password settings read by Rails. |
| `REDIS_URL` | Redis connection URL for Sidekiq, cache, and production ActionCable. |
| `ELASTICSEARCH_URL` | Elasticsearch URL used by the Rails search adapter. |
| `RAILS_MAX_THREADS` | Maximum number of Rails/Puma threads. Used by the Docker/Rails runtime; keep it aligned with the database pool. |
| `PUBLIC_API_URL` | Public API origin used by Rails when generating browser-visible URLs. |
| `MAIL_DELIVERY_MODE` | Mail delivery mode, including the demo mailbox mode used by the app. |
| `SMTP_*` | SMTP delivery settings, only needed when SMTP mail delivery is enabled. |
| `COOKIE_SECURE` | Overrides whether refresh-token cookies are marked secure. |
| `COOKIE_SAME_SITE` | Configures refresh-token cookie SameSite behavior. |
| `APP_PROTOCOL` | Optional protocol hint for cookie security. |
| `SEED_ADMIN_EMAIL` | Optional development seed admin email. |
| `SEED_ADMIN_PASSWORD` | Required for development admin/demo seed data. |

### Optional runtime tuning variables

| Variable | Purpose |
| --- | --- |
| `JOB_CONCURRENCY` | Optional Solid Queue worker process count used by `apps/api/config/queue.yml`. |
| `PIDFILE` | Optional Puma pidfile override. |
| `SOLID_QUEUE_IN_PUMA` | Optional Puma plugin toggle for running the queue supervisor inside the Rails web process. |

### Production and deploy variables

| Variable | Purpose |
| --- | --- |
| `RAILS_ENV` | Rails runtime environment. |
| `RACK_ENV` | Rack runtime environment for production containers. |
| `NODE_ENV` | Node environment used by production build/runtime tooling. |
| `RAILS_SERVE_STATIC_FILES` | Rails static file serving flag passed by production Compose. |
| `RAILS_LOG_TO_STDOUT` | Rails logging-to-stdout flag passed by production Compose. |
| `RAILS_LOG_LEVEL` | Rails production log level. |
| `RAILS_MAX_THREADS` | Maximum number of Rails/Puma threads. Used by the Docker/Rails runtime; keep it aligned with the database pool. |
| `RAILS_MASTER_KEY` | Rails credentials decryption key. Keep it secret and out of Git. |
| `SECRET_KEY_BASE` | Rails production secret key base. |
| `POSTGRES_HOST` | PostgreSQL host for production compose/Rails config. |
| `POSTGRES_PORT` | PostgreSQL port. |
| `POSTGRES_DB` | PostgreSQL database name. |
| `POSTGRES_USER` | PostgreSQL username. |
| `POSTGRES_PASSWORD` | PostgreSQL password. |
| `DATABASE_URL` | Full database URL for Rails. |
| `REDIS_URL` | Redis URL for Sidekiq, cache, and ActionCable. |
| `ELASTICSEARCH_URL` | Elasticsearch URL for search. |
| `PUBLIC_API_URL` | Public API URL used for generated URLs. |
| `FRONTEND_URL` | Public frontend URL. |
| `CORS_ORIGINS` | Allowed browser origins for cross-origin requests. |
| `SMTP_*` | SMTP delivery settings such as address, port, username, password, and sender. |
| `SIDEKIQ_WEB_USER` | Sidekiq Web basic auth username in production. |
| `SIDEKIQ_WEB_PASSWORD` | Sidekiq Web basic auth password in production. |
| `DOMAIN` | Domain used by the production nginx/certbot scaffold. |
| `HTTP_PORT` | Public HTTP port for production compose. |
| `HTTPS_PORT` | Public HTTPS port for production compose. |
| `LETSENCRYPT_EMAIL` | Email used by the certbot initialization script. |

### Deploy script shell overrides

| Variable | Purpose |
| --- | --- |
| `COMPOSE_FILE` | Optional shell override for production deploy/backup/certbot scripts. Defaults to `infra/production/compose.yml`. |
| `ENV_FILE` | Optional shell override for production deploy/backup/certbot scripts. Defaults to `.env.production`. |
| `BACKUP_ROOT` | Optional shell override for `bin/backup-production`. |
| `RAILS_STORAGE_VOLUME` | Optional shell override for the Rails storage volume backed up by `bin/backup-production`. |
| `BACKUP_RETENTION_DAYS` | Optional backup retention setting used by `bin/backup-production` and the production cron example. |

### Mobile public variables

| Variable | Purpose |
| --- | --- |
| `EXPO_PUBLIC_API_BASE_URL` | Mobile API base URL. If unset, the app falls back to platform-specific local defaults. |

Frontend and mobile public environment variables are public after build or bundling. Do not put backend secrets in frontend or mobile public env vars.

## Running the apps

### Docker stack

```sh
pnpm docker:up
pnpm docker:up:build
pnpm docker:down
```

Use `pnpm docker:ps` to inspect containers and `pnpm docker:logs` to tail stack logs.

### API

```sh
pnpm api:rails
pnpm api:c
```

`pnpm api:rails` runs Rails commands inside the Docker API service. `pnpm api:c` opens a Rails console in that service.

### Web

```sh
pnpm web:dev
```

The Docker stack already runs the web app on `http://localhost:5173`.

Use `pnpm web:dev` only when you intentionally want to run Vite outside the Docker web service. The Vite proxy in `apps/web/vite.config.ts` targets `http://api:3000`; the Docker network hostname `api` is available inside Compose, not necessarily from the host.

### Mobile

```sh
pnpm mobile:start
pnpm mobile:android
pnpm mobile:ios
```

The mobile app uses `EXPO_PUBLIC_API_BASE_URL` when provided. Without it, Android uses the emulator host fallback and other platforms use localhost.

## Database setup, migrations, and seeds

Use the Docker-backed Rails scripts:

```sh
pnpm api:prepare
pnpm api:migrate
pnpm api:rollback
pnpm api:rails db:seed
```

## Testing and linting

```sh
pnpm api:rspec
pnpm api:rubocop
pnpm api:rubocop:fix
pnpm web:test
pnpm web:test:watch
pnpm web:lint
pnpm web:lint:fix
pnpm web:format
pnpm web:format:fix
pnpm web:build
pnpm mobile:test
pnpm mobile:lint
```

There is no verified standalone web typecheck command. `pnpm web:build` runs the TypeScript build before the Vite production build.

GitHub Actions CI is configured in `.github/workflows/ci.yml` and runs:

- API security checks with Brakeman and Bundler Audit
- API linting with RuboCop
- API specs with RSpec
- Web linting and Prettier format checks
- Shared package build before web tests
- Web unit tests
- Mobile linting and Prettier format checks
- Mobile tests

## Main features

- Authentication and session refresh
- Categories, topics, and posts
- Lounge posts and replies
- Polls, reactions, bookmarks, subscriptions, and follows
- Messages and realtime conversation updates (WebSocket)
- Notifications and notification streams (SSE)
- Admin users, moderation, reports, and restrictions
- Search backed by Elasticsearch
- File packages and uploads
- Games and leaderboards
- Demo mailbox flows
- Profiles and public user pages
- Mobile API status check

## Git flow and releases

- `develop` is used for feature work and integration.
- `master` is production-ready code.
- Normal releases merge `develop` into `master`.
- Production releases should be tagged.
- The deployment workflow should usually be run against a release tag.
- Hotfixes can branch from `master` when production needs a fast fix. Bring the hotfix back into `develop` after release.

### Versioning

Versions use `MAJOR.MINOR.PATCH`.

- Normal release: bump `MINOR`, for example `1.4.0` to `1.5.0`.
- Large or breaking release: bump `MAJOR`, for example `1.4.0` to `2.0.0`.
- Hotfix: bump `PATCH`, for example `1.4.0` to `1.4.1`.

Current release tags use a `v` prefix, for example `v1.9.0`. Keep new release tags in the `vMAJOR.MINOR.PATCH` format.

### Release checklist

1. Merge feature changes into `develop`.
2. Let CI pass on `develop` or the release pull request.
3. Merge or promote the release changes into `master`.
4. Choose the next version: minor for a normal release, major for a large or breaking release, patch for a hotfix.
5. Create and push the release tag from `master`.
6. Run the manual GitHub Actions production deployment workflow with that tag as the ref.
7. Verify the production site: `http://henryk164.mikrus.xyz:20164`.

## Deployment

Production deployment is handled through GitHub Actions and the production Docker Compose stack.

The production stack uses:

- `infra/production/compose.yml` defines the production Docker Compose stack.
- `infra/production/README.md` documents the production scaffold.
- `infra/production/nginx/default.conf.template` configures nginx as the public reverse proxy.
- `infra/production/web/Dockerfile` builds and serves the Vite frontend with nginx.
- `apps/api/Dockerfile` builds the production Rails API image.
- `bin/deploy-production` builds production images, starts data services, runs Rails migrations, starts app services, and recreates nginx.
- `bin/backup-production` backs up PostgreSQL, Rails storage, and the production env file.
- `bin/compose-production` wraps production Docker Compose commands.
- `bin/prod` wraps common production operations.
- `.github/workflows/deploy-production.yml` provides a manual GitHub Actions deployment workflow that SSHes to the server and runs `bin/deploy-production`.

### Deploy through GitHub Actions

Deployment is normally triggered from GitHub Actions. The workflow runs `bin/deploy-production` on the production server.

The `Deploy Production` workflow accepts a `ref` value, such as a branch, tag, or commit SHA. It SSHes to the VPS, changes to `/var/www/forum`, fetches branches and tags, checks out the requested ref, and runs `bin/deploy-production`.

Release deployments should usually use a tag, for example `v1.9.1`.

### Deploy through GitHub Actions

1. Merge release changes into `master`.
2. Create and push the release tag.
3. Open GitHub Actions.
4. Run `Deploy Production`.
5. Set `ref` to the release tag, for example `v1.9.1`.
6. Wait for the workflow to finish.
7. Verify production: `http://henryk164.mikrus.xyz:20164`.

### Production environment

The production server expects a real `.env.production` file. Do not commit it. Use `.env.production.example` as the template.

`RAILS_MASTER_KEY` must be available in production, along with `SECRET_KEY_BASE`, database credentials, Sidekiq Web credentials, SMTP credentials if SMTP is enabled, and the public URL/origin variables. Production secrets should come from GitHub Actions secrets, the server env file, or another secret-management flow.

The deployment workflow uses GitHub Actions secrets named `VPS_HOST`, `VPS_PORT`, `VPS_USER`, and `VPS_SSH_KEY` for SSH access.

### Production operations

The project lives on the VPS at:

```txt
/var/www/forum
```

Production host:

```txt
henryk164.mikrus.xyz
```

From the repository root on the production server, use `bin/prod` for common tasks:

```sh
bin/prod ps
bin/prod logs [service]
bin/prod tail <service> [lines]
bin/prod grep <service> "<pattern>" [lines]
bin/prod console
bin/prod rails <rails-command>
bin/prod routes [pattern]
bin/prod runner <ruby-code>
bin/prod tasks [pattern]
bin/prod migrate
bin/prod rollback
bin/prod cache:clear
bin/prod restart <service>
bin/prod restart-app
bin/prod recreate-app
bin/prod backup
bin/prod health
bin/prod compose <docker-compose-args>
```

Available production services:

- `api`
- `web`
- `sidekiq`
- `nginx`
- `postgres`
- `redis`
- `elasticsearch`

Use these service names anywhere the command shows `<service>`:

```sh
bin/prod logs <service>
bin/prod tail <service> [lines]
bin/prod grep <service> "<pattern>" [lines]
bin/prod restart <service>
bin/prod compose logs <service>
bin/prod compose restart <service>
bin/prod compose up -d <service>
bin/prod compose stop <service>
```

Examples with real services:

```sh
bin/prod logs api
bin/prod tail sidekiq 200
bin/prod grep api "error|exception|500|502|504" 1000
bin/prod grep nginx "502|upstream|refused|error" 300
bin/prod restart nginx
bin/prod compose stop web
```

Use `grep` for temporary incident-specific log searches. The pattern should match the issue you are investigating.

`restart-app` and `recreate-app` target the app-facing services: `api`, `sidekiq`, `web`, and `nginx`. They do not restart data services such as `postgres`, `redis`, or `elasticsearch`; target those manually with `bin/prod restart <service>` or `bin/prod compose <docker-compose-args>`.

Production containers are named like `forum-production-api-1`, `forum-production-web-1`, and `forum-production-sidekiq-1`.

The production Compose file is `infra/production/compose.yml`; the production env file is `.env.production`. `bin/compose-production` wraps the long form:

```sh
docker compose -f infra/production/compose.yml --env-file .env.production
```

For less common Docker Compose operations, use:

```sh
bin/prod compose ps
bin/prod compose exec api bin/rails about
bin/prod compose up -d web
bin/prod compose stop sidekiq
```

`bin/prod` resolves the repository root before running, so it also works when called through an absolute path or symlink. On the production server, you can optionally expose it as `prod`:

```sh
sudo ln -s /var/www/forum/bin/prod /usr/local/bin/prod
```

Or add the repository `bin` directory to the server shell profile:

```sh
export PATH="/var/www/forum/bin:$PATH"
```

After the symlink or PATH setup, these are equivalent:

```sh
bin/prod logs api
prod logs api
```

Do not assume bare `prod` works until the server shortcut is configured.

`bin/prod` and `bin/compose-production` default to `infra/production/compose.yml` and `.env.production`. Override them when needed:

```sh
COMPOSE_FILE=custom.yml ENV_FILE=custom.env bin/prod compose ps
```

Backups are handled by `bin/backup-production`:

```sh
bin/prod backup
```

The VPS cron entry runs the backup daily and writes logs to:

```txt
/var/log/forum-backup.log
```

Useful backup checks:

```sh
systemctl status cron --no-pager
tail -n 100 /var/log/forum-backup.log
tail -f /var/log/forum-backup.log
```

Health checks:

```sh
bin/prod health
curl -I http://henryk164.mikrus.xyz:20164
curl -i http://henryk164.mikrus.xyz:20164/health
curl -i http://henryk164.mikrus.xyz:20164/up
```

## Troubleshooting

- Docker stack not starting: check `pnpm docker:ps` and `pnpm docker:logs`.
- Database errors: run `pnpm api:prepare` or `pnpm api:migrate` after the Docker services are up.
- API not reachable from web: confirm the Docker stack is running. The Vite proxy expects the API service host `api:3000`.
- Mobile cannot reach the API: set `EXPO_PUBLIC_API_BASE_URL` to an API URL reachable from the simulator, emulator, or device.
- Seeded admin/demo data is missing: set `SEED_ADMIN_PASSWORD` before running seeds in development.
- Search is unavailable: confirm Elasticsearch is running in the Docker stack and that `ELASTICSEARCH_URL` points to it.
- Env variable errors: compare required variable names with `.env.example`, `.env.production.example`, and the tables above.

## Useful commands

| Task | Command |
| --- | --- |
| Install JS workspace dependencies | `pnpm install` |
| Install API gems in Docker | `pnpm api:bundle:install` |
| Start local Docker stack | `pnpm docker:up` |
| Rebuild and start local Docker stack | `pnpm docker:up:build` |
| Stop local Docker stack | `pnpm docker:down` |
| Inspect local Docker stack | `pnpm docker:ps` |
| Tail local Docker logs | `pnpm docker:logs` |
| Rails command runner | `pnpm api:rails` |
| Rails console | `pnpm api:c` |
| Prepare database | `pnpm api:prepare` |
| Run migrations | `pnpm api:migrate` |
| Roll back migration | `pnpm api:rollback` |
| Seed database | `pnpm api:rails db:seed` |
| Backend tests | `pnpm api:rspec` |
| Backend lint | `pnpm api:rubocop` |
| Web dev server | `pnpm web:dev` |
| Web tests | `pnpm web:test` |
| Web test watch | `pnpm web:test:watch` |
| Web lint | `pnpm web:lint` |
| Web build | `pnpm web:build` |
| Mobile start | `pnpm mobile:start` |
| Mobile Android | `pnpm mobile:android` |
| Mobile iOS | `pnpm mobile:ios` |
| Mobile tests | `pnpm mobile:test` |
| Mobile lint | `pnpm mobile:lint` |
| Shared package build | `pnpm shared:build` |
| Production status | `bin/prod ps` |
| Production logs | `bin/prod logs api` |
| Production tail logs | `bin/prod tail api 200` |
| Production filtered logs | `bin/prod grep api "error|exception|500|502|504" 1000` |
| Production Rails console | `bin/prod console` |
| Production routes | `bin/prod routes` |
| Production Rails command | `bin/prod rails about` |
| Production tasks | `bin/prod tasks` |
| Production migrations | `bin/prod migrate` |
| Production rollback | `bin/prod rollback` |
| Production cache clear | `bin/prod cache:clear` |
| Production restart | `bin/prod restart api` |
| Restart app services | `bin/prod restart-app` |
| Recreate app services | `bin/prod recreate-app` |
| Production backup | `bin/prod backup` |
| Production health check | `bin/prod health` |
| Production compose passthrough | `bin/prod compose ps` |


## Update gem after audit

1. pnpm api:sh:api
2. bundle audit check --update
3. bundle update gem
