# Forum Monorepo

Public full-stack community platform built with Rails API, React, Expo (future), TypeScript, Docker, Nginx, and GitHub Actions.

Production: https://henryk164-20164.wykr.es

[About](#about) | [Features](#features) | [Tech Stack](#tech-stack) | [Quick Start](#quick-start) | [Configuration](#configuration) | [Architecture](#architecture) | [Deployment](#deployment) | [Production Operations](#production-operations) | [Common Commands](#common-commands)

## About

Forum Monorepo is a public community platform combining classic forum discussions, lounge-style posts, private messaging, realtime notifications, search, moderation tools, file sharing, demo mailbox flows, and browser games with leaderboards.

- Forum categories, topics, and posts for structured discussion.
- Lounge posts and replies for lighter community activity.
- Private conversations with realtime message updates.
- Notifications and notification streams for account activity.
- Admin, moderation, report, and restriction workflows.
- Elasticsearch-backed search across indexed content.
- File packages, uploads, browser games, and leaderboards.

The workspace is managed with pnpm workspaces. The local Docker stack runs the Rails API, web frontend, PostgreSQL, Redis, Elasticsearch, and a Sidekiq worker.

## Features

### Forum and lounge

- Categories, topics, and posts
- Lounge posts and replies
- Polls, reactions, bookmarks, and subscriptions

### Social and messaging

- User profiles and public user pages
- Follows
- Private conversations and messages
- Realtime conversation updates

### Notifications and realtime

- Notification streams
- ActionCable/WebSocket-powered realtime behavior
- Polling and data refresh through TanStack Query where used by the frontend

### Admin and moderation

- Admin users
- Moderation tools
- Reports and restrictions
- Sidekiq Web access for background job inspection when configured

### Search and files

- Elasticsearch-backed search
- File packages
- Uploads through ActiveStorage

### Games

- Browser games
- Leaderboards and score submission

### Developer experience

- pnpm workspaces
- Shared TypeScript API package
- Docker Compose local stack
- GitHub Actions CI
- Production operation scripts

## Tech Stack

### Backend

- Ruby on Rails API
- PostgreSQL
- Redis
- Sidekiq
- Elasticsearch
- ActiveStorage
- ActionCable

### Frontend

- React
- Vite
- TypeScript
- TanStack Router
- TanStack Query

### Mobile

- Expo React Native
- API status integration

### Shared packages

- pnpm workspaces
- Shared TypeScript API client/package
- `tsup`

### Infrastructure and DevOps

- Docker Compose for local and production stacks
- Nginx as the production reverse proxy and web server
- GitHub Actions for CI and deployment automation
- VPS deployment and production operation scripts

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

## Quick Start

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
- `pnpm docker:ps` shows the `api`, `web`, `worker`, `db`, `redis`, and `elasticsearch` services running.

## Configuration

### Environment files

The repository includes example files for local and deploy setup:

- `.env.example` documents the root `.env` consumed by the local Docker Compose stack.
- `.env.production.example` documents the production Compose/deploy environment.
- `apps/api/.env.example` documents API-only or non-Docker backend variables.
- `apps/mobile/.env.example` documents the Expo public API URL variable.

Real `.env` files and secret values should stay local or in deploy tooling.

### Local and backend variables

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
| `LEGAL_CONTACT_NAME` | Public administrator name displayed on legal and contact pages. |
| `LEGAL_CONTACT_EMAIL` | Public legal/privacy contact email displayed on legal and contact pages. |
| `MAIL_DELIVERY_MODE` | Mail delivery mode, including the demo mailbox mode used by the app. |
| `SMTP_*` | SMTP delivery settings, only needed when SMTP mail delivery is enabled. |
| `COOKIE_SECURE` | Overrides whether refresh-token cookies are marked secure. |
| `COOKIE_SAME_SITE` | Configures refresh-token cookie SameSite behavior. |
| `APP_PROTOCOL` | Optional protocol hint for cookie security. |
| `SEED_ADMIN_EMAIL` | Optional development seed admin email. |
| `SEED_ADMIN_PASSWORD` | Required for development admin/demo seed data. |

### Optional runtime tuning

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
| `LEGAL_CONTACT_NAME` | Public administrator name displayed on legal and contact pages. |
| `LEGAL_CONTACT_EMAIL` | Public legal/privacy contact email displayed on legal and contact pages. |
| `SMTP_*` | SMTP delivery settings such as address, port, username, password, and sender. |
| `SIDEKIQ_WEB_USER` | Sidekiq Web basic auth username in production. |
| `SIDEKIQ_WEB_PASSWORD` | Sidekiq Web basic auth password in production. |
| `DOMAIN` | Domain served by the production nginx reverse proxy. |
| `HTTP_PORT` | Server-side HTTP port exposed by production compose behind the Mikr.us proxy. |
| `COOKIE_SECURE` | Controls whether refresh-token cookies are marked secure in production. |
| `COOKIE_SAME_SITE` | SameSite value for refresh-token cookies in production. |
| `APP_PROTOCOL` | Production protocol hint for cookie security. Use `https` behind the Mikr.us `wykr.es` proxy. |

### Deploy script shell overrides

| Variable | Purpose |
| --- | --- |
| `COMPOSE_FILE` | Optional shell override for production deploy/backup scripts. Defaults to `infra/production/compose.yml`. |
| `ENV_FILE` | Optional shell override for production deploy/backup scripts. Defaults to `.env.production`. |
| `BACKUP_ROOT` | Optional shell override for `bin/backup-production`. |
| `RAILS_STORAGE_VOLUME` | Optional shell override for the Rails storage volume backed up by `bin/backup-production`. |
| `BACKUP_RETENTION_DAYS` | Optional backup retention setting used by `bin/backup-production` and the production cron example. |

### Mobile public variables

| Variable | Purpose |
| --- | --- |
| `EXPO_PUBLIC_API_BASE_URL` | Mobile API base URL. If unset, the app falls back to platform-specific local defaults. |

Frontend and mobile public environment variables are public after build or bundling. Do not put backend secrets in frontend or mobile public env vars.

## Architecture

### Monorepo structure

```txt
apps/
|-- api/      - Rails API backend
|-- web/      - React/Vite frontend
`-- mobile/   - Expo React Native app

packages/
`-- shared/   - shared TypeScript API client, endpoint helpers, types, errors
```

### Runtime architecture

- Rails API owns persistence, authentication, forum data, background jobs, search, uploads, mail delivery, ActionCable, and admin endpoints.
- React web app consumes the API through the shared TypeScript package.
- Expo mobile app currently checks API status.
- Sidekiq handles background jobs.
- Elasticsearch stores searchable documents.
- Redis supports Sidekiq, cache, and ActionCable where configured.
- Nginx serves and reverse-proxies production traffic.

### Communication patterns

- REST API between clients and the Rails backend.
- ActionCable/WebSockets for realtime behavior.
- Notification streams/SSE-style flows.
- Polling and data refresh through TanStack Query.
- Sidekiq background jobs.
- Elasticsearch indexing for search.

## Local Development

For a clean setup, follow `Quick Start`.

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

For a non-Docker Rails setup, `apps/api/bin/setup` exists. It installs gems, prepares the database, clears logs/temp files, and starts the Rails dev server unless called with `--skip-server`.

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

### Database, migrations, and seeds

Use the Docker-backed Rails scripts:

```sh
pnpm api:prepare
pnpm api:migrate
pnpm api:rollback
pnpm api:rails db:seed
```

`pnpm api:prepare` runs `rails db:prepare`, which is enough for a fresh local database. Use `pnpm api:migrate` directly when you only need to apply migrations. The Docker API entrypoint also prepares the database when starting the Rails server.

Current seed behavior:

- Seeds clear existing categories with `Category.destroy_all`.
- Seeds create `General` and `Programming` categories.
- In development, an admin user is seeded only when `SEED_ADMIN_PASSWORD` is set.
- `SEED_ADMIN_EMAIL` can provide the development admin email.
- Demo topics and posts are created only when the seeded admin user exists.
- If `SEED_ADMIN_PASSWORD` is missing, admin/demo seed content is skipped safely.

No hardcoded admin password is documented or required.

## Testing and Quality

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

## Deployment

Production deployment is handled through GitHub Actions and the production Docker Compose stack.

### Release flow

- `develop` is used for feature work and integration.
- `master` is production-ready code.
- Normal releases merge `develop` into `master`.
- Production releases should be tagged.
- The deployment workflow should usually be run against a release tag.
- Hotfixes can branch from `master` when production needs a fast fix. Bring the hotfix back into `develop` after release.

Versions use `MAJOR.MINOR.PATCH`.

- Normal release: bump `MINOR`, for example `1.4.0` to `1.5.0`.
- Large or breaking release: bump `MAJOR`, for example `1.4.0` to `2.0.0`.
- Hotfix: bump `PATCH`, for example `1.4.0` to `1.4.1`.

Current release tags use a `v` prefix, for example `v1.9.0`. Keep new release tags in the `vMAJOR.MINOR.PATCH` format.

Release checklist:

1. Merge feature changes into `develop`.
2. Let CI pass on `develop` or the release pull request.
3. Merge or promote the release changes into `master`.
4. Choose the next version: minor for a normal release, major for a large or breaking release, patch for a hotfix.
5. Create and push the release tag from `master`.
6. Run the manual GitHub Actions production deployment workflow with that tag as the ref.
7. Verify the production site: `https://henryk164-20164.wykr.es`.

Example release:

```sh
git checkout develop
git pull origin develop

git checkout master
git pull origin master

git merge --no-ff develop
git tag v1.0.0

git push origin master
git push origin v1.0.0
```

Then run:

```txt
GitHub Actions -> Deploy Production -> Run workflow -> ref = v1.0.0
```

### Deploy through GitHub Actions

Deployment is normally triggered from GitHub Actions. The workflow runs `bin/deploy-production` on the production server.

The `Deploy Production` workflow accepts a `ref` value, such as a branch, tag, or commit SHA. It SSHes to the VPS, changes to `/var/www/forum`, fetches branches and tags, checks out the requested ref, and runs `bin/deploy-production`.

Release deployments should usually use a tag, for example `v1.9.1`.

To deploy a release, open the `Deploy Production` workflow, run it manually with the release tag as `ref`, then verify the production site: `https://henryk164-20164.wykr.es`.

### Production environment

The production server expects a real `.env.production` file. Do not commit it. Use `.env.production.example` as the template.

`RAILS_MASTER_KEY` must be available in production, along with `SECRET_KEY_BASE`, database credentials, Sidekiq Web credentials, SMTP credentials if SMTP is enabled, and the public URL/origin variables. Production secrets should come from GitHub Actions secrets, the server env file, or another secret-management flow.

The deployment workflow uses GitHub Actions secrets named `VPS_HOST`, `VPS_PORT`, `VPS_USER`, and `VPS_SSH_KEY` for SSH access.

Public HTTPS is terminated by the Mikr.us `wykr.es` proxy at `https://henryk164-20164.wykr.es`. The production Docker stack still exposes nginx over HTTP on port `20164`; do not add Certbot, Let's Encrypt, local TLS certificates, or direct HTTPS termination to the app containers for this setup.

### Production operations

The project lives on the VPS at:

```txt
/var/www/forum
```

Production host:

```txt
henryk164.mikrus.xyz
```

The production stack uses:

- `infra/production/compose.yml` for Docker Compose services
- `infra/production/nginx/default.conf.template` for the public reverse proxy
- `infra/production/web/Dockerfile` to build and serve the Vite frontend with nginx
- `apps/api/Dockerfile` to build the production Rails API image
- `bin/deploy-production` as the deploy script run by GitHub Actions
- `bin/backup-production` for backups
- `bin/compose-production` as the low-level production Compose wrapper
- `bin/prod` for common production operations
- `.github/workflows/deploy-production.yml` for manual production deployments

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

### Backups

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

### Health checks

```sh
bin/prod health
curl -I https://henryk164-20164.wykr.es
curl -i https://henryk164-20164.wykr.es/health
curl -i https://henryk164-20164.wykr.es/up
```

## Troubleshooting

- Docker stack not starting: check `pnpm docker:ps` and `pnpm docker:logs`.
- Database errors: run `pnpm api:prepare` or `pnpm api:migrate` after the Docker services are up.
- API not reachable from web: confirm the Docker stack is running. The Vite proxy expects the API service host `api:3000`.
- Mobile cannot reach the API: set `EXPO_PUBLIC_API_BASE_URL` to an API URL reachable from the simulator, emulator, or device.
- Seeded admin/demo data is missing: set `SEED_ADMIN_PASSWORD` before running seeds in development.
- Search is unavailable: confirm Elasticsearch is running in the Docker stack and that `ELASTICSEARCH_URL` points to it.
- Env variable errors: compare required variable names with `.env.example`, `.env.production.example`, and the tables above.

## Common Commands

### Local development

| Task | Command |
| --- | --- |
| Install JS workspace dependencies | `pnpm install` |
| Install API gems in Docker | `pnpm api:bundle:install` |
| Start local Docker stack | `pnpm docker:up` |
| Rebuild and start local Docker stack | `pnpm docker:up:build` |
| Stop local Docker stack | `pnpm docker:down` |
| Inspect local Docker stack | `pnpm docker:ps` |
| Tail local Docker logs | `pnpm docker:logs` |

### API and database

| Task | Command |
| --- | --- |
| Rails command runner | `pnpm api:rails` |
| Rails console | `pnpm api:c` |
| Prepare database | `pnpm api:prepare` |
| Run migrations | `pnpm api:migrate` |
| Roll back migration | `pnpm api:rollback` |
| Seed database | `pnpm api:rails db:seed` |

### Web

| Task | Command |
| --- | --- |
| Web dev server | `pnpm web:dev` |
| Web tests | `pnpm web:test` |
| Web test watch | `pnpm web:test:watch` |
| Web lint | `pnpm web:lint` |
| Web lint fix | `pnpm web:lint:fix` |
| Web format check | `pnpm web:format` |
| Web format fix | `pnpm web:format:fix` |
| Web build | `pnpm web:build` |

### Mobile

| Task | Command |
| --- | --- |
| Mobile start | `pnpm mobile:start` |
| Mobile Android | `pnpm mobile:android` |
| Mobile iOS | `pnpm mobile:ios` |
| Mobile tests | `pnpm mobile:test` |
| Mobile lint | `pnpm mobile:lint` |

### Testing and quality

| Task | Command |
| --- | --- |
| Backend tests | `pnpm api:rspec` |
| Backend lint | `pnpm api:rubocop` |
| Backend lint fix | `pnpm api:rubocop:fix` |
| Web tests | `pnpm web:test` |
| Web lint | `pnpm web:lint` |
| Web build | `pnpm web:build` |
| Mobile tests | `pnpm mobile:test` |
| Mobile lint | `pnpm mobile:lint` |
| Shared package build | `pnpm shared:build` |

### Production operations

| Task | Command |
| --- | --- |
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
| Production restart service | `bin/prod restart api` |
| Restart app services | `bin/prod restart-app` |
| Recreate app services | `bin/prod recreate-app` |
| Bring up production stack | `bin/prod up` |
| Production backup | `bin/prod backup` |
| Production health check | `bin/prod health` |
| Production compose passthrough | `bin/prod compose ps` |

## Documentation

- `README.md`: setup, architecture, deployment, and operations
- `.env.example`: local Docker environment template
- `.env.production.example`: production environment template
- `apps/api/.env.example`: API-local environment template
- `apps/mobile/.env.example`: Expo mobile environment template
- `infra/production/README.md`: production scaffold details

## Update gem after audit

1. pnpm api:sh:api
2. bundle audit check --update
3. bundle update gem
