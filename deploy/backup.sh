#!/usr/bin/env bash
# Nightly MySQL backup. Run from the project folder (where docker-compose.yml is). Keeps 14 days.
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p backups
docker compose exec -T db sh -c 'mysqldump -uroot -p"$MYSQL_ROOT_PASSWORD" --single-transaction --no-tablespaces agrisaathi' \
  | gzip > "backups/agrisaathi-$(date +%F).sql.gz"
find backups -name 'agrisaathi-*.sql.gz' -mtime +14 -delete
echo "Backup written to backups/agrisaathi-$(date +%F).sql.gz"
