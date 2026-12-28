// Atak: ktoś przejął API i ma połączenie z bazą jako sejf_app. Czego nie może zrobić?
import { Client } from 'pg';
import { afterAll, beforeAll, expect, test } from 'vitest';

process.loadEnvFile('.env');

const client = new Client({
  host: '127.0.0.1',
  port: 5433,
  database: 'sejf',
  user: 'sejf_app',
  password: process.env.DB_APP_PASSWORD,
});

beforeAll(() => client.connect());
afterAll(() => client.end());

test('nie jest superuserem i nie omija RLS', async () => {
  const result = await client.query(
    'SELECT rolname, rolsuper, rolbypassrls, rolcreaterole FROM pg_roles WHERE rolname = current_user',
  );
  expect(result.rows).toEqual([
    { rolname: 'sejf_app', rolsuper: false, rolbypassrls: false, rolcreaterole: false },
  ]);
});

test('nie jest właścicielem żadnej tabeli', async () => {
  const owners = await client.query<{ tableowner: string }>(
    "SELECT DISTINCT tableowner FROM pg_tables WHERE schemaname = 'public'",
  );
  // Sprawdzamy też, że tabele w ogóle są: na pustej bazie test nic by nie znaczył.
  expect(owners.rows).toEqual([{ tableowner: 'sejf_owner' }]);

  const owned = await client.query('SELECT 1 FROM pg_tables WHERE tableowner = current_user');
  expect(owned.rowCount).toBe(0);
});

// 42501 to kod PostgreSQL „brak uprawnień”. Inny błąd, np. literówka w SQL, nie zaliczy testu.
test.each([
  ['utworzyć tabeli', 'CREATE TABLE intruder (id int)'],
  ['utworzyć tabeli tymczasowej', 'CREATE TEMP TABLE intruder (id int)'],
  ['wejść w rolę właściciela', 'SET ROLE sejf_owner'],
  ['nadać sobie BYPASSRLS', 'ALTER ROLE sejf_app BYPASSRLS'],
  ['czytać tabeli bez GRANT', 'SELECT * FROM schema_migrations'],
])('nie może %s', async (_name, sql) => {
  await expect(client.query(sql)).rejects.toMatchObject({ code: '42501' });
});
