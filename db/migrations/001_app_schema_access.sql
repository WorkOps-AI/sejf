-- Rola aplikacji widzi schemat, ale nie może w nim nic tworzyć.
-- Dostęp do każdej tabeli dostanie osobnym GRANT w migracji, która tę tabelę tworzy.
REVOKE ALL ON SCHEMA public FROM PUBLIC;
GRANT USAGE ON SCHEMA public TO sejf_app;
