# Mikrus Production Runbook

## Purpose

This runbook covers the current Mikr.us production deployment for the forum monorepo. It is for day-to-day deploys, environment checks, container operations, backups, restores, and server recovery notes.

The normal release path is GitHub Actions deploying a tag to the VPS. Manual VPS commands are included for emergency or low-level operations.

## Current Production URLs

```text
Production app: https://henryk164-20164.wykr.es
SSH host: henryk164.mikrus.xyz
SSH port: 10164
VPS path: /var/www/forum
Server-side app port behind Mikr.us: 20164
Internal host IP: 192.168.1.164
```

## Architecture

Production runs with Docker Compose on one Mikr.us/LXC VPS.

Services:

- `nginx`
- `web`
- `api`
- `sidekiq`
- `postgres`
- `redis`
- `elasticsearch`

Important files:

- `infra/production/compose.yml`
- `infra/production/nginx/default.conf.template`
- `infra/production/web/Dockerfile`
- `apps/api/Dockerfile`
- `bin/deploy-production`
- `bin/backup-production`
- `bin/compose-production`
- `bin/prod`
- `.github/workflows/deploy-production.yml`

## HTTPS Proxy

Public HTTPS is terminated by the Mikr.us `wykr.es` proxy:

```text
https://henryk164-20164.wykr.es
```

The app containers continue to communicate over HTTP behind that proxy. The production Nginx container listens on HTTP port `80`, exposed through the server-side app port `20164`.

Do not add Certbot, Let's Encrypt, local TLS certificates, or an app-container `443` listener for the current setup.

Mikr.us forwards the external protocol in `X-Forwarded-Proto`. Nginx must preserve that value when proxying to Rails so cookies, generated URLs, ActiveStorage redirects, WebSockets, and SSE see the public protocol.

## Required Production Environment

The VPS stores real production configuration in:

```text
/var/www/forum/.env.production
```

Do not copy `.env.production.example` over an existing `.env.production`. The example file is documentation only. Update the real VPS env file manually and preserve real secrets.

Required public URL, cookie, and legal contact values:

```env
DOMAIN=henryk164-20164.wykr.es
HTTP_PORT=20164
PUBLIC_API_URL=https://henryk164-20164.wykr.es
FRONTEND_URL=https://henryk164-20164.wykr.es
CORS_ORIGINS=https://henryk164-20164.wykr.es
COOKIE_SECURE=true
COOKIE_SAME_SITE=lax
APP_PROTOCOL=https
LEGAL_CONTACT_NAME=
LEGAL_CONTACT_EMAIL=
```

Fill `LEGAL_CONTACT_NAME` and `LEGAL_CONTACT_EMAIL` manually in the real VPS env file. Do not commit real personal contact data.

Required secret and data-service values:

```env
RAILS_MASTER_KEY=
SECRET_KEY_BASE=
POSTGRES_HOST=postgres
POSTGRES_PORT=5432
POSTGRES_DB=forum_production
POSTGRES_USER=forum
POSTGRES_PASSWORD=
DATABASE_URL=postgres://forum:YOUR_POSTGRES_PASSWORD@postgres:5432/forum_production
REDIS_URL=redis://redis:6379/0
ELASTICSEARCH_URL=http://elasticsearch:9200
SIDEKIQ_WEB_USER=
SIDEKIQ_WEB_PASSWORD=
```

Showcase production uses demo mailbox mode:

```env
MAIL_DELIVERY_MODE=demo_mailbox
```

In demo mailbox mode, Rails does not send real emails. Transactional emails are stored as `DemoEmail` records and can be viewed in the app at `/demo-mailbox`.

Generic SMTP settings exist in the app for environments that explicitly set `MAIL_DELIVERY_MODE=smtp`, but real SMTP is not configured for this production showcase.

## Updating `.env.production` Safely

On the VPS:

```sh
cd /var/www/forum
nano .env.production
```

After changing public URL, cookie, or mail environment values, recreate affected containers instead of rebooting the VPS:

```sh
bin/prod compose up -d --force-recreate nginx api sidekiq
```

Verify the values Rails sees:

```sh
bin/prod compose exec api printenv COOKIE_SECURE
bin/prod compose exec api printenv COOKIE_SAME_SITE
bin/prod compose exec api printenv APP_PROTOCOL
bin/prod compose exec api printenv PUBLIC_API_URL
```

Expected:

```text
true
lax
https
https://henryk164-20164.wykr.es
```

## Deployments

Deploy production through GitHub Actions whenever possible.

Workflow:

```text
.github/workflows/deploy-production.yml
```

Required GitHub secrets:

- `VPS_HOST`: `henryk164.mikrus.xyz`
- `VPS_PORT`: `10164`
- `VPS_USER`: `root`
- `VPS_SSH_KEY`: private SSH key that can access the VPS

The workflow asks for a deploy ref:

```text
Branch, tag, or commit SHA to deploy
```

For production releases, prefer a semantic version tag such as `v1.0.0`.

The workflow SSHes to the VPS and runs:

```sh
cd /var/www/forum
git fetch --all --tags --prune
# checkout requested branch/tag/SHA
bin/deploy-production
```

`bin/deploy-production` builds production images, starts data services, runs Rails migrations, starts the stack, and recreates Nginx so Docker DNS/upstreams are fresh.

Manual VPS deploys are for emergency or low-level operations:

```sh
cd /var/www/forum
git fetch --all --tags --prune
git checkout <branch-tag-or-sha>
bin/deploy-production
```

See [RELEASE.md](RELEASE.md) for the `develop` -> `master` release workflow, semantic version tags, and release checklist.

## Containers and Logs

Use `bin/prod` from `/var/www/forum` for common production operations:

```sh
bin/prod ps
bin/prod logs nginx
bin/prod logs api
bin/prod logs web
bin/prod tail sidekiq 200
bin/prod grep api "error|exception|500|502|504" 1000
bin/prod restart nginx
bin/prod restart-app
bin/prod health
```

For lower-level Compose operations:

```sh
bin/prod compose ps
bin/prod compose config --services
bin/prod compose exec api bin/rails about
bin/prod compose up -d --force-recreate nginx
```

## Demo Mailbox

The showcase app uses demo mailbox mode:

```env
MAIL_DELIVERY_MODE=demo_mailbox
```

Useful checks:

```sh
bin/prod rails 'mail:test[user@example.com]'
bin/prod logs api
```

Then sign in as `user@example.com` and open:

```text
https://henryk164-20164.wykr.es/demo-mailbox
```

Demo mailbox is intentional for this showcase deployment. It supports email verification demos, email-based 2FA code demos, and security notification previews without sending real email.

Demo mailbox must not be used for password reset. Account recovery requires proof that the requester controls a real email inbox. Password reset entrypoints are intentionally disabled until real email delivery is enabled and the flow is reviewed for account recovery safety.

## Backups

Run a backup on the VPS:

```sh
cd /var/www/forum
bin/prod backup
```

By default this writes to:

```text
/storage/backups/forum/YYYYmmdd-HHMMSS/
```

Each backup directory contains:

```text
postgres.sql.gz
rails_storage.tar.gz
env.production
```

The backup includes:

- PostgreSQL data from the `postgres` container
- ActiveStorage local files from the `forum-production_rails_storage` Docker volume
- `.env.production`, copied as `env.production` with file mode `600`

The backup does not include Redis data, Elasticsearch data, or Docker images.

Override backup root or retention when needed:

```sh
BACKUP_ROOT=/storage/backups/forum bin/backup-production
BACKUP_RETENTION_DAYS=14 bin/backup-production
```

Retention only deletes timestamped backup directories named like `YYYYmmdd-HHMMSS`. Copy backups off the VPS regularly.

### Automated Backup Cron

Install the repository-managed cron file on the VPS:

```sh
cp infra/production/cron/forum-production /etc/cron.d/forum-production
chmod 644 /etc/cron.d/forum-production
systemctl reload cron
```

The cron job runs daily at 03:00 as `root`:

```text
cd /var/www/forum
BACKUP_RETENTION_DAYS=7 /var/www/forum/bin/backup-production
```

It relies on `/var/www/forum/.env.production`; no secrets are stored in the cron file.

Check backup logs:

```sh
tail -100 /var/log/forum-backup.log
```

## Restore Outline

There is no automated restore script yet. The manual restore shape is:

1. Restore `.env.production` from `env.production`.
2. Restore PostgreSQL from `postgres.sql.gz` into the production database.
3. Restore `rails_storage.tar.gz` into the `forum-production_rails_storage` Docker volume.
4. Rebuild/redeploy with `bin/deploy-production`.

Do not run restore commands against production until you have confirmed the target database and volume names.

## Troubleshooting

### The public HTTPS site does not open

```sh
bin/prod ps
bin/prod logs nginx
bin/prod logs api
bin/prod health
```

Also confirm Mikr.us maps `https://henryk164-20164.wykr.es` to the server-side HTTP app port `20164`.

### 502 from Nginx

Usually this means `api` or `web` is not healthy.

```sh
bin/prod ps
bin/prod logs api
bin/prod logs web
bin/prod logs nginx
```

Common causes:

- Missing `RAILS_MASTER_KEY`
- Missing `SECRET_KEY_BASE`
- Database migration failure
- Frontend image build failure
- Nginx proxying API traffic to the wrong internal port. Rails/Puma listens on `3000`.
- Nginx using a stale Docker DNS upstream IP after `api` or `web` was recreated.

Refresh Nginx manually if needed:

```sh
bin/prod compose up -d --force-recreate nginx
```

### `db:migrate` tries old database names

The Docker production setup is intended to use one PostgreSQL database:

```env
POSTGRES_HOST=postgres
POSTGRES_PORT=5432
POSTGRES_DB=forum_production
POSTGRES_USER=forum
POSTGRES_PASSWORD=...
DATABASE_URL=postgres://forum:YOUR_POSTGRES_PASSWORD@postgres:5432/forum_production
```

If Rails logs mention `app_production_cache`, `app_production_queue`, `app_production_cable`, username `app`, or host `db`, verify `apps/api/config/database.yml` and `.env.production`.

### Login works but refresh returns 401

For the Mikr.us `wykr.es` HTTPS proxy, `.env.production` should contain:

```env
COOKIE_SECURE=true
COOKIE_SAME_SITE=lax
APP_PROTOCOL=https
```

Clear old browser cookies or log out and log in again after changing cookie settings. Then recreate affected containers:

```sh
bin/prod compose up -d --force-recreate nginx api sidekiq
```

### ActiveStorage URLs use the wrong host or protocol

For the Mikr.us `wykr.es` HTTPS proxy, `.env.production` should contain:

```env
PUBLIC_API_URL=https://henryk164-20164.wykr.es
```

Rails uses `PUBLIC_API_URL` when it builds public media URLs. Nginx also preserves Mikr.us `X-Forwarded-Proto` for Rails-facing routes, including `/rails/active_storage/`.

Restart API after changing it:

```sh
bin/prod restart api
```

### WebSocket `/cable` fails

The Nginx template proxies both `/cable` and `/api/cable` with WebSocket headers. The frontend currently connects through `/api/cable`, so that route must not fall through to the normal `/api/` proxy.

Check:

- Browser WebSocket URL
- API logs
- `FRONTEND_URL`
- `CORS_ORIGINS`
- `X-Forwarded-Proto` handling in Nginx

### SSE notifications do not update realtime

Regular notifications use Server-Sent Events at `/api/notifications/stream`. Native browser `EventSource` cannot send an `Authorization` header, so the frontend uses a fetch-based SSE client with the restored access token in the request headers:

```text
GET /api/notifications/stream?t=TIMESTAMP
Authorization: Bearer ACCESS_TOKEN
```

If the notification bell only updates after a page refresh, check the browser Network tab and confirm the stream request is `200`, not `401`, and includes the `Authorization` header. The response must not be `304 Not Modified`; Rails sends `Cache-Control: no-cache, no-store` for this endpoint, and Nginx disables buffering/cache for `/api/notifications/stream`.

### Demo mailbox test email fails

For showcase production, `.env.production` should contain:

```env
MAIL_DELIVERY_MODE=demo_mailbox
```

Run:

```sh
bin/prod rails 'mail:test[user@example.com]'
bin/prod logs api
```

Then sign in as `user@example.com` and open `/demo-mailbox`. If no email appears, confirm migrations have run so the `demo_emails` table exists.

### Elasticsearch is heavy

The Compose file limits Elasticsearch to a 512 MB heap and a 1 GB container memory limit:

```text
ES_JAVA_OPTS=-Xms512m -Xmx512m
mem_limit: 1g
```

If it fails, inspect logs:

```sh
bin/prod logs elasticsearch
```

### Swap fails

On Mikr.us/LXC this is expected:

```text
swapon: Operation not permitted
```

Skip swap and continue.

## Initial VPS Setup / Recovery Notes

These steps are useful when rebuilding the server. They are not the normal day-to-day deploy path.

SSH into the VPS:

```sh
ssh root@henryk164.mikrus.xyz -p 10164
```

Install base packages:

```sh
apt update
apt upgrade -y
apt install -y git curl ca-certificates ufw
```

Install Docker only if it is missing:

```sh
docker --version
docker compose version
```

If Docker is missing:

```sh
install -m 0755 -d /etc/apt/keyrings
curl -fsSL https://download.docker.com/linux/ubuntu/gpg -o /etc/apt/keyrings/docker.asc
chmod a+r /etc/apt/keyrings/docker.asc
echo "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.asc] https://download.docker.com/linux/ubuntu $(. /etc/os-release && echo "$VERSION_CODENAME") stable" > /etc/apt/sources.list.d/docker.list
apt update
apt install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
```

Firewall notes:

```sh
ufw allow 10164/tcp
ufw allow 20164/tcp
ufw --force enable
ufw status
```

Mikr.us public port mapping is provider-specific. Use the Mikr.us panel as the source of truth if it differs from host firewall rules.

For a private repository, create a deploy key on the VPS:

```sh
ssh-keygen -t ed25519 -C "mikrus-production-deploy" -f ~/.ssh/forum_deploy_key
cat ~/.ssh/forum_deploy_key.pub
```

Add the public key as a read-only GitHub deploy key. Then create:

```sshconfig
Host github-forum
  HostName github.com
  User git
  IdentityFile ~/.ssh/forum_deploy_key
  IdentitiesOnly yes
```

Clone or restore the repo:

```sh
mkdir -p /var/www
cd /var/www
git clone git@github-forum:YOUR_GITHUB_OWNER/YOUR_REPO.git forum
cd /var/www/forum
```

Create `.env.production` manually, using `.env.production.example` only as a reference. Do not overwrite a real env file that contains production secrets.

Validate the recovered stack:

```sh
bin/prod compose config --services
bin/prod ps
bin/prod health
```
