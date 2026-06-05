#!/usr/bin/env bash
set -euo pipefail

COMPOSE_FILE="${COMPOSE_FILE:-infra/production/compose.yml}"
ENV_FILE="${ENV_FILE:-.env.production}"
STAGING=0

usage() {
  cat <<'USAGE'
Usage:
  DOMAIN=example.com LETSENCRYPT_EMAIL=admin@example.com infra/production/certbot/init-letsencrypt.sh [--staging]

Environment:
  DOMAIN              Domain name for the certificate.
  LETSENCRYPT_EMAIL   Email used for Let's Encrypt notices.
  HTTP_PORT           Public HTTP port. Let's Encrypt HTTP-01 usually needs 80.
  HTTPS_PORT          Public HTTPS port. Browser HTTPS usually needs 443.
  COMPOSE_FILE        Optional compose file path. Defaults to infra/production/compose.yml.
  ENV_FILE            Optional env file path. Defaults to .env.production.

Options:
  --staging           Use Let's Encrypt staging servers for a safe test run.
USAGE
}

domain_is_ip_address() {
  local value="$1"

  if [[ "$value" =~ ^([0-9]{1,3}\.){3}[0-9]{1,3}$ ]]; then
    return 0
  fi

  if [[ "$value" == *:* ]]; then
    return 0
  fi

  return 1
}

while [ "$#" -gt 0 ]; do
  case "$1" in
    --staging)
      STAGING=1
      shift
      ;;
    -h|--help)
      usage
      exit 0
      ;;
    *)
      echo "Unknown option: $1" >&2
      usage
      exit 1
      ;;
  esac
done

if [ -f "$ENV_FILE" ]; then
  set -a
  # shellcheck disable=SC1090
  . "$ENV_FILE"
  set +a
fi

DOMAIN="${DOMAIN:-}"
EMAIL="${LETSENCRYPT_EMAIL:-}"
HTTP_PORT="${HTTP_PORT:-80}"
HTTPS_PORT="${HTTPS_PORT:-443}"

if [ -z "$DOMAIN" ] || [ -z "$EMAIL" ]; then
  echo "DOMAIN and LETSENCRYPT_EMAIL are required." >&2
  usage
  exit 1
fi

if domain_is_ip_address "$DOMAIN"; then
  echo "Let's Encrypt certificates require a domain name, not an IP address: $DOMAIN" >&2
  exit 1
fi

if [ "$HTTP_PORT" != "80" ] || [ "$HTTPS_PORT" != "443" ]; then
  cat <<PORT_WARNING
This deployment is configured with custom public ports:
  HTTP_PORT=$HTTP_PORT
  HTTPS_PORT=$HTTPS_PORT

Let's Encrypt HTTP-01 validation normally requires the domain to be reachable on
public port 80. On Mikrus/custom-port VPS setups, HTTPS usually needs a provider
proxy or a domain setup that forwards standard 80/443 to this container.

The current production scaffold is HTTP-first and does not require certbot.
Continuing anyway because you explicitly ran the certificate script.
PORT_WARNING
fi

STAGING_ARG=""
if [ "$STAGING" -eq 1 ]; then
  STAGING_ARG="--staging"
fi

export PRODUCTION_ENV_FILE="$(pwd)/$ENV_FILE"

echo "Requesting certificate for $DOMAIN."
echo "This is a future HTTPS step; the first Mikrus deploy works over HTTP without certbot."
if [ "$STAGING" -eq 1 ]; then
  echo "Using Let's Encrypt staging mode."
fi

docker compose --env-file "$ENV_FILE" -f "$COMPOSE_FILE" run --rm certbot \
  certonly \
  --non-interactive \
  --keep-until-expiring \
  --webroot \
  --webroot-path /var/www/certbot \
  --email "$EMAIL" \
  --agree-tos \
  --no-eff-email \
  --rsa-key-size 4096 \
  -d "$DOMAIN" \
  $STAGING_ARG

echo "Reloading nginx."
docker compose --env-file "$ENV_FILE" -f "$COMPOSE_FILE" exec nginx nginx -s reload \
  || docker compose --env-file "$ENV_FILE" -f "$COMPOSE_FILE" restart nginx

echo "Certificate request finished. The current nginx template remains HTTP-only; add a dedicated HTTPS template/config later when the provider/domain port setup is ready."
