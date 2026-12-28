-- Uruchamia się raz, przy pustym wolumenie bazy, jako superuser postgres.
-- Hasła przychodzą ze zmiennych środowiskowych (.env), nie z tego pliku.
\getenv owner_password DB_OWNER_PASSWORD
\getenv app_password DB_APP_PASSWORD

-- Właściciel migracji: tworzy i zmienia tabele. Używa go tylko usługa migrate.
CREATE ROLE sejf_owner LOGIN PASSWORD :'owner_password'
  NOSUPERUSER NOCREATEDB NOCREATEROLE NOBYPASSRLS;

-- Rola aplikacji: używa jej API. Nie jest właścicielem niczego i nie omija RLS.
CREATE ROLE sejf_app LOGIN PASSWORD :'app_password'
  NOSUPERUSER NOCREATEDB NOCREATEROLE NOBYPASSRLS;

ALTER DATABASE sejf OWNER TO sejf_owner;

-- Domyślnie każda rola może się połączyć i tworzyć tabele tymczasowe. Zostawiamy samo połączenie.
REVOKE ALL ON DATABASE sejf FROM PUBLIC;
GRANT CONNECT ON DATABASE sejf TO sejf_app;
