#!/usr/bin/env bash
# Tworzy .env z losowymi hasłami, jeśli go nie ma, i uruchamia całą aplikację.
set -euo pipefail
cd "$(dirname "$0")"

if [ ! -e .env ]; then
  # Baza zapamiętuje hasła przy pierwszym starcie. Nowe hasła nie pasowałyby do starych danych.
  if docker volume inspect sejf_db-data >/dev/null 2>&1; then
    echo "Brakuje .env, ale istnieje baza z poprzedniego uruchomienia (wolumen sejf_db-data)." >&2
    echo "Przywróć .env albo usuń bazę razem z danymi: docker volume rm sejf_db-data" >&2
    exit 1
  fi

  superuser_password="$(openssl rand -hex 24)"
  owner_password="$(openssl rand -hex 24)"
  app_password="$(openssl rand -hex 24)"

  umask 077 # plik odczyta tylko jego właściciel
  cat > .env <<ENV
DB_SUPERUSER_PASSWORD=$superuser_password
DB_OWNER_PASSWORD=$owner_password
DB_APP_PASSWORD=$app_password
ENV
  echo "Utworzono .env z losowymi hasłami."
fi

docker compose up --build --detach --wait
echo "Sejf działa: https://localhost:8443"
