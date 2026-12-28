import { readdir, readFile } from 'node:fs/promises';
import { Client } from 'pg';
import { loadDatabaseConfig } from './config.ts';

const directory = new URL('../../../db/migrations/', import.meta.url);

const client = new Client(loadDatabaseConfig(process.env));
await client.connect();

try {
  // Wszystkie zaległe migracje idą w jednej transakcji: wchodzą razem albo wcale.
  await client.query('BEGIN');
  // Blokada na czas transakcji, żeby dwa równoległe uruchomienia nie weszły sobie w drogę.
  await client.query('SELECT pg_advisory_xact_lock(1)');
  await client.query(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      name text PRIMARY KEY,
      applied_at timestamptz NOT NULL DEFAULT now()
    )`);

  const applied = await client.query<{ name: string }>('SELECT name FROM schema_migrations');
  const done = new Set(applied.rows.map((row) => row.name));
  const files = (await readdir(directory)).filter((file) => file.endsWith('.sql')).sort();

  for (const file of files.filter((name) => !done.has(name))) {
    await client.query(await readFile(new URL(file, directory), 'utf8'));
    await client.query('INSERT INTO schema_migrations (name) VALUES ($1)', [file]);
    console.log(`Wykonano migrację ${file}`);
  }

  await client.query('COMMIT');
  console.log('Baza jest aktualna');
} finally {
  // Po błędzie nie ma COMMIT, więc zamknięcie połączenia wycofuje całą transakcję.
  await client.end();
}
