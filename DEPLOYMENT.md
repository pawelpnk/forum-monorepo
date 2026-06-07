# Mikrus Production Deployment

This guide deploys the forum monorepo to the Mikrus/LXC server using Docker Compose and Dockerized nginx.

First production smoke test URL:

```text
http://henryk164.mikrus.xyz:20164
```

This first deploy is HTTP-only. Certbot and HTTPS are intentionally deferred because Mikrus exposes custom public ports instead of the usual public `80` and `443`.

The production stack runs:

- `nginx` reverse proxy in Docker
- `web` static frontend in Docker
- `api` Rails API in Docker
- `sidekiq` worker in Docker
- `postgres` in Docker
- `redis` in Docker
- `elasticsearch` in Docker
- `certbot` in Docker for a future HTTPS step

No host nginx is required.

## Server Details

Use these values for the current Mikrus server:

```text
SSH host: henryk164.mikrus.xyz
SSH port: 10164
Public HTTP app URL: http://henryk164.mikrus.xyz:20164
Public HTTPS port reserved for later: 30164
Internal host IP: 192.168.1.164
```

## SSH Into The Server

```sh
ssh root@henryk164.mikrus.xyz -p 10164
```

## Initial Server Setup

Update packages:

```sh
apt update
apt upgrade -y
```

Install basic tools:

```sh
apt install -y git curl ca-certificates ufw
```

Mikrus runs in LXC. `swapon` may be blocked by the host, and that is expected. Do not block the deployment on swap creation.

## Install Docker

Docker may already be installed. Check first:

```sh
docker --version
docker compose version
```

If Docker is missing, install it:

```sh
install -m 0755 -d /etc/apt/keyrings
curl -fsSL https://download.docker.com/linux/ubuntu/gpg -o /etc/apt/keyrings/docker.asc
chmod a+r /etc/apt/keyrings/docker.asc

echo "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.asc] https://download.docker.com/linux/ubuntu $(. /etc/os-release && echo "$VERSION_CODENAME") stable" > /etc/apt/sources.list.d/docker.list

apt update
apt install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
```

## Firewall

Mikrus public port mapping is provider-specific, but allow the internal container host ports anyway:

```sh
ufw allow 10164/tcp
ufw allow 20164/tcp
ufw allow 30164/tcp
ufw --force enable
ufw status
```

If Mikrus manages firewalling elsewhere, use their panel rules as the source of truth.

## Clone A Private GitHub Repository

For a private repo, use a deploy key.

On the VPS, create an SSH key:

```sh
ssh-keygen -t ed25519 -C "mikrus-production-deploy" -f ~/.ssh/forum_deploy_key
```

Print the public key:

```sh
cat ~/.ssh/forum_deploy_key.pub
```

In GitHub:

1. Open the repository.
2. Go to Settings -> Deploy keys.
3. Add the public key.
4. Allow read access. Write access is not needed for deployment.

Create an SSH config entry:

```sh
nano ~/.ssh/config
```

Add:

```sshconfig
Host github-forum
  HostName github.com
  User git
  IdentityFile ~/.ssh/forum_deploy_key
  IdentitiesOnly yes
```

Clone the repo:

```sh
mkdir -p /var/www
cd /var/www
git clone git@github-forum:YOUR_GITHUB_OWNER/YOUR_REPO.git forum
cd /var/www/forum
```

## Create Production Env File

Copy the example:

```sh
cp .env.production.example .env.production
```

Edit it:

```sh
nano .env.production
```

For the Mikrus HTTP smoke test, keep these values:

```env
DOMAIN=henryk164.mikrus.xyz
HTTP_PORT=20164
HTTPS_PORT=30164
PUBLIC_API_URL=http://henryk164.mikrus.xyz:20164
FRONTEND_URL=http://henryk164.mikrus.xyz:20164
CORS_ORIGINS=http://henryk164.mikrus.xyz:20164
COOKIE_SECURE=false
COOKIE_SAME_SITE=lax
```

The current auth flow is hybrid:

- `/sign_in` returns an `access_token` in JSON and sets an encrypted,
  http-only `refresh_token` cookie.
- The frontend stores the access token in `localStorage` under
  `forum.authSession`.
- Normal API requests send `Authorization: Bearer ACCESS_TOKEN`.
- `/refresh` uses the refresh token cookie to rotate the session and return a
  new access token.
- `/api/cable` uses the restored access token as a `token` query parameter.
- `/api/notifications/stream` uses the restored access token in the
  `Authorization` header.

For this HTTP-only first deploy, the refresh token cookie must not be marked
`Secure`; browsers reject Secure cookies over plain HTTP. When HTTPS is enabled
later, switch to:

```env
COOKIE_SECURE=true
COOKIE_SAME_SITE=lax
```

Use `COOKIE_SAME_SITE=none` only for a future cross-site HTTPS setup.

Fill real secrets:

```env
RAILS_MASTER_KEY=
SECRET_KEY_BASE=
POSTGRES_PASSWORD=
DATABASE_URL=postgres://forum:YOUR_POSTGRES_PASSWORD@postgres:5432/forum_production
```

Generate `SECRET_KEY_BASE` if needed:

```sh
docker run --rm ruby:3.3-slim ruby -rsecurerandom -e 'puts SecureRandom.hex(64)'
```

## Configure Demo Mailbox Email Delivery

This showcase production deploy uses the demo mailbox by default:

```env
MAIL_DELIVERY_MODE=demo_mailbox
```

In this mode Rails does not send real emails. Every transactional email is
stored as a `DemoEmail` record and can be viewed in the app at:

```text
http://henryk164.mikrus.xyz:20164/demo-mailbox
```

Users can see emails addressed to their account email. Admins can see the full
demo mailbox. This is intentional for the portfolio/showcase deployment.

Demo mailbox is appropriate for:

- Test emails
- Email verification demos
- Email-based 2FA code demos
- Security notification previews

Email 2FA uses this demo mailbox in showcase mode:

1. Sign in and open `/profile`.
2. In Security, enable Email 2FA.
3. Open `/demo-mailbox`, read the 6-digit code, and confirm it.
4. Sign out and sign in again.
5. After entering the password, use the "Open demo mailbox" button on the 2FA
   verification screen to read the login code and finish the second step.

Demo Mailbox is not public. During an Email 2FA login, a pending challenge token
can read only the demo email generated for that specific challenge. It cannot
read older mailbox messages, other users' messages, or access the rest of the
app. Full `/demo-mailbox` access still requires a completed authenticated
session.

Demo mailbox must not be used for password reset. Account recovery requires
proof that the requester controls a real email inbox. Password reset entrypoints
are intentionally disabled until real email delivery is enabled and the flow is
reviewed for account recovery safety.

Send a test email from the production API container:

```sh
PRODUCTION_ENV_FILE="$(pwd)/.env.production" docker compose -f infra/production/compose.yml --env-file .env.production run --rm api bin/rails 'mail:test[user@example.com]'
```

With `MAIL_DELIVERY_MODE=demo_mailbox`, the task creates a mailbox entry. Sign
in as a user with that email address, then open `/demo-mailbox`.

Optional real SMTP mode is still supported through the same delivery service.
To enable Brevo SMTP, set:

```env
MAIL_DELIVERY_MODE=smtp
SMTP_ADDRESS=smtp-relay.brevo.com
SMTP_PORT=587
SMTP_USERNAME=YOUR_BREVO_SMTP_USERNAME
SMTP_PASSWORD=YOUR_BREVO_SMTP_KEY_OR_MASTER_PASSWORD
SMTP_FROM=no-reply@your-domain.com
```

In Brevo, open the transactional SMTP/API settings, use the SMTP tab, and copy
the SMTP username plus an SMTP key/password. Do not use a Brevo API key for
SMTP. `SMTP_FROM` should be a sender address or domain that is verified in
Brevo.

After editing `.env.production`, deploy or restart the API container so Rails
loads the new mail delivery environment:

```sh
bin/deploy-production
```

The test email includes the application name, Rails environment, and current
timestamp. Use this before building email verification, email 2FA, security
notification previews, or other safe showcase email flows.

Never commit `.env.production`.

## Validate Compose Config

Using the example env locally or on the server:

```sh
PRODUCTION_ENV_FILE="$(pwd)/.env.production.example" docker compose -f infra/production/compose.yml --env-file .env.production.example config
```

Using the real production env on the server:

```sh
PRODUCTION_ENV_FILE="$(pwd)/.env.production" docker compose -f infra/production/compose.yml --env-file .env.production config
```

## API Image System Dependencies

The production API image includes ImageMagick. Rails media processing uses MiniMagick for avatars and post/lounge/message image uploads, so the runtime container must provide:

```sh
identify -version
convert -version
```

## First Deploy

Run:

```sh
bin/deploy-production
```

The script:

1. Builds production images.
2. Starts `postgres`, `redis`, and `elasticsearch`.
3. Runs Rails migrations.
4. Starts the full stack.
5. Prints service status.

Open:

```text
http://henryk164.mikrus.xyz:20164
```

## Manual Commands

Show service status:

```sh
PRODUCTION_ENV_FILE="$(pwd)/.env.production" docker compose -f infra/production/compose.yml --env-file .env.production ps
```

View logs:

```sh
PRODUCTION_ENV_FILE="$(pwd)/.env.production" docker compose -f infra/production/compose.yml --env-file .env.production logs -f nginx api web
```

Run migrations manually:

```sh
PRODUCTION_ENV_FILE="$(pwd)/.env.production" docker compose -f infra/production/compose.yml --env-file .env.production run --rm api bin/rails db:migrate
```

Open Rails console:

```sh
PRODUCTION_ENV_FILE="$(pwd)/.env.production" docker compose -f infra/production/compose.yml --env-file .env.production run --rm api bin/rails console
```

## Deploy Updates

On the server:

```sh
cd /var/www/forum
git pull --ff-only
bin/deploy-production
```

## Backups

Run on the VPS:

```sh
cd /var/www/forum
bin/backup-production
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

The backup does not include:

- Redis data
- Elasticsearch data
- Docker images

Override the backup root when needed:

```sh
BACKUP_ROOT=/storage/backups/forum bin/backup-production
```

Retention is disabled by default. To delete timestamped backup directories older
than 14 days under `BACKUP_ROOT`, run:

```sh
BACKUP_RETENTION_DAYS=14 bin/backup-production
```

The retention cleanup only targets directories named like `YYYYmmdd-HHMMSS`.

Copy backups off the VPS regularly.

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

It relies on `/var/www/forum/.env.production`; no secrets are stored in the
cron file.

Verify the cron configuration:

```sh
cat /etc/cron.d/forum-production
systemctl status cron
```

Run a manual test:

```sh
cd /var/www/forum && BACKUP_RETENTION_DAYS=7 bin/backup-production
```

Check backup logs:

```sh
tail -100 /var/log/forum-backup.log
```

### Restore Outline

There is no automated restore script yet. The manual restore shape is:

1. Restore `.env.production` from `env.production`.
2. Restore PostgreSQL from `postgres.sql.gz` into the production database.
3. Restore `rails_storage.tar.gz` into the `forum-production_rails_storage` Docker volume.
4. Rebuild/redeploy with `bin/deploy-production`.

Do not run restore commands against production until you have confirmed the
target database and volume names.

## Future HTTPS

HTTPS is not part of the first deploy.

Reason: Let's Encrypt HTTP-01 validation normally expects the domain to be reachable on public port `80`, and browser HTTPS normally uses public port `443`. This Mikrus server exposes custom public ports:

```text
HTTP: 20164
HTTPS: 30164
```

The repo keeps Dockerized certbot in `infra/production/certbot`, but use it later only after choosing a provider/domain approach that can route standard `80/443` correctly or otherwise satisfy certificate validation.

The first production goal is:

```text
http://henryk164.mikrus.xyz:20164
```

No nginx commenting or uncommenting is needed for that smoke test.

## Optional Manual GitHub Actions Deploy

The repository includes:

```text
.github/workflows/deploy-production.yml
```

For Mikrus, configure these GitHub secrets:

- `VPS_HOST`: `henryk164.mikrus.xyz`
- `VPS_PORT`: `10164`
- `VPS_USER`: `root`
- `VPS_SSH_KEY`: private SSH key that can access the VPS

The workflow is manual only. It asks for a deploy ref:

```text
Branch, tag, or commit SHA to deploy
```

Examples:

```text
master
v1.0.0
abc1234
```

The workflow runs on the VPS:

```sh
cd /var/www/forum
git fetch --all --tags --prune
# checkout the requested branch/tag/SHA
bin/deploy-production
```

For production releases, prefer deploying a semantic version tag such as
`v1.0.0`.

Set this up after the server can deploy manually.

See [RELEASE.md](RELEASE.md) for the `develop` -> `master` release workflow,
semantic version tags, and release checklist.

## Troubleshooting

### The site does not open on port 20164

Check containers:

```sh
PRODUCTION_ENV_FILE="$(pwd)/.env.production" docker compose -f infra/production/compose.yml --env-file .env.production ps
```

Check logs:

```sh
PRODUCTION_ENV_FILE="$(pwd)/.env.production" docker compose -f infra/production/compose.yml --env-file .env.production logs -f nginx api web
```

Also confirm Mikrus maps public `henryk164.mikrus.xyz:20164` to the server/container host.

### 502 From nginx

Usually this means `api` or `web` is not healthy.

Check:

```sh
PRODUCTION_ENV_FILE="$(pwd)/.env.production" docker compose -f infra/production/compose.yml --env-file .env.production ps
PRODUCTION_ENV_FILE="$(pwd)/.env.production" docker compose -f infra/production/compose.yml --env-file .env.production logs -f api web nginx
```

Common causes:

- Missing `RAILS_MASTER_KEY`
- Missing `SECRET_KEY_BASE`
- Database migration failure
- Frontend image build failure
- nginx proxying API traffic to the wrong internal port. Rails/Puma listens on
  `3000` in the production API image, so `/api`, `/cable`, and
  `/rails/active_storage/` should proxy to `api:3000`.
- nginx using a stale Docker DNS upstream IP after `api` or `web` was
  recreated. `bin/deploy-production` force-recreates nginx at the end of every
  deploy, but you can also refresh it manually:

```sh
PRODUCTION_ENV_FILE="$(pwd)/.env.production" docker compose -f infra/production/compose.yml --env-file .env.production up -d --force-recreate nginx
```

### db:migrate Tries app_production_cache, app_production_queue, or app_production_cable

The Docker production setup is intended to use one PostgreSQL database:

```env
POSTGRES_HOST=postgres
POSTGRES_PORT=5432
POSTGRES_DB=forum_production
POSTGRES_USER=forum
POSTGRES_PASSWORD=...
DATABASE_URL=postgres://forum:YOUR_POSTGRES_PASSWORD@postgres:5432/forum_production
```

If Rails logs mention `app_production_cache`, `app_production_queue`, `app_production_cable`, username `app`, or host `db`, verify that `apps/api/config/database.yml` has a single production database and that `.env.production` contains the PostgreSQL variables above. Production cache, jobs, and ActionCable use Redis/Sidekiq in this Docker scaffold.

### Login Works But Refresh Returns 401

On the Mikrus HTTP first deploy, `.env.production` should contain:

```env
COOKIE_SECURE=false
COOKIE_SAME_SITE=lax
```

If `COOKIE_SECURE=true` is used over `http://henryk164.mikrus.xyz:20164`, the
browser will reject the refresh token cookie. Login can still return `200`, and
the frontend can store the returned access token, but `/refresh` will fail when
the app needs to rotate that token after a `401`. After that failure the
frontend clears auth state, so page reloads, websocket connections, and the
notifications stream will behave like the user is logged out. After changing
cookie settings, restart the API container.

### ActiveStorage URLs Use The Wrong Host

For Mikrus HTTP, `.env.production` should contain:

```env
PUBLIC_API_URL=http://henryk164.mikrus.xyz:20164
```

The `:20164` public port is required. Rails uses `PUBLIC_API_URL` when it
builds public media URLs, and nginx preserves that browser-facing host/port
when proxying `/rails/active_storage/` to Puma. If the port is omitted, avatar
and uploaded image redirects can point at `http://henryk164.mikrus.xyz/...`
instead of `http://henryk164.mikrus.xyz:20164/...`.

Restart API after changing it:

```sh
PRODUCTION_ENV_FILE="$(pwd)/.env.production" docker compose -f infra/production/compose.yml --env-file .env.production restart api
```

### Websocket `/cable` Fails

The nginx template proxies both `/cable` and `/api/cable` with websocket
headers. The frontend currently connects through `/api/cable`, so that route
must not fall through to the normal `/api/` proxy.

Check:

- Browser websocket URL
- API logs
- `FRONTEND_URL`
- `CORS_ORIGINS`

### Regular Notifications Do Not Update Realtime

Regular notifications use Server-Sent Events at `/api/notifications/stream`.
Native browser `EventSource` cannot send an `Authorization` header, so the
frontend uses a fetch-based SSE client with the restored access token in the
request headers:

```text
GET /api/notifications/stream?t=TIMESTAMP
Authorization: Bearer ACCESS_TOKEN
```

If the notification bell only updates after a page refresh, check the browser
Network tab and confirm the stream request is `200`, not `401`, and includes
the `Authorization` header. The response must not be `304 Not Modified`; Rails
sends `Cache-Control: no-cache, no-store` for this endpoint, and nginx disables
buffering/cache for `/api/notifications/stream`. Messaging realtime uses
ActionCable separately and can work even when this SSE stream is misconfigured.

### Demo Mailbox Or SMTP Test Email Fails

For showcase production, `.env.production` should usually contain:

```env
MAIL_DELIVERY_MODE=demo_mailbox
```

Run the test task:

```sh
PRODUCTION_ENV_FILE="$(pwd)/.env.production" docker compose -f infra/production/compose.yml --env-file .env.production run --rm api bin/rails 'mail:test[user@example.com]'
```

Then sign in as `user@example.com` and open `/demo-mailbox`. If no email appears,
check the API logs and confirm migrations have run so the `demo_emails` table
exists.

If you intentionally use real SMTP mode, check:

```env
MAIL_DELIVERY_MODE=smtp
SMTP_ADDRESS=smtp-relay.brevo.com
SMTP_PORT=587
SMTP_USERNAME=...
SMTP_PASSWORD=...
SMTP_FROM=...
```

Use a Brevo SMTP key/password, not a Brevo API key. Also verify that
`SMTP_FROM` is approved in Brevo as a sender address or domain. After changing
mail env vars, redeploy or restart the API container.

### Elasticsearch Is Heavy

The compose file limits Elasticsearch to a 512 MB heap and a 1 GB container
memory limit:

```text
ES_JAVA_OPTS=-Xms512m -Xmx512m
mem_limit: 1g
```

If it fails, inspect logs:

```sh
PRODUCTION_ENV_FILE="$(pwd)/.env.production" docker compose -f infra/production/compose.yml --env-file .env.production logs -f elasticsearch
```

### Swap Fails

On Mikrus/LXC this is expected:

```text
swapon: Operation not permitted
```

Skip swap and continue.
