#!/usr/bin/env bash
# Enable PostgreSQL access from a home LAN (Ubuntu + ufw).
# Usage: sudo ./scripts/db-allow-lan.sh [CIDR]
# Default CIDR: 192.168.11.0/24
set -euo pipefail

CIDR="${1:-192.168.11.0/24}"
PG_CONF_DIR=$(dirname "$(sudo -u postgres psql -t -P format=unaligned -c "show hba_file;" | xargs)")
PG_CONF=$(sudo -u postgres psql -t -P format=unaligned -c "show config_file;" | xargs)

echo "[INFO] Allowing LAN CIDR: ${CIDR}"
echo "[INFO] postgresql.conf: ${PG_CONF}"
echo "[INFO] pg_hba.conf dir: ${PG_CONF_DIR}"

# 1) listen_addresses = '*'
sudo sed -i "s/^#*listen_addresses.*/listen_addresses = '*'/" "$PG_CONF"

# 2) pg_hba.conf entry (idempotent)
HBA_LINE="host all all ${CIDR} md5"
HBA_FILE="${PG_CONF_DIR}/pg_hba.conf"
if ! grep -Fq "$HBA_LINE" "$HBA_FILE"; then
  echo "$HBA_LINE" | sudo tee -a "$HBA_FILE" >/dev/null
  echo "[INFO] Added to pg_hba.conf: $HBA_LINE"
else
  echo "[INFO] pg_hba.conf already has: $HBA_LINE"
endif

# 3) ufw rule (idempotent-ish)
if command -v ufw >/dev/null 2>&1; then
  if ! sudo ufw status | grep -q "5432/tcp" | grep -q "$CIDR"; then
    sudo ufw allow from "$CIDR" to any port 5432 proto tcp
    echo "[INFO] ufw rule added for $CIDR -> 5432/tcp"
  else
    echo "[INFO] ufw rule already present for $CIDR -> 5432/tcp"
  fi
else
  echo "[WARN] ufw not found; please open port 5432 to ${CIDR} manually."
fi

# 4) restart Postgres
sudo systemctl restart postgresql
echo "[INFO] PostgreSQL restarted. Test with:"
echo "psql \"postgresql://<user>:<pass>@<server-lan-ip>:5432/<db>\""
