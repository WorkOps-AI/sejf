import { z } from 'zod';

const databaseEnv = z.object({
  PGHOST: z.string().min(1),
  PGPORT: z.coerce.number().int().positive(),
  PGDATABASE: z.string().min(1),
  PGUSER: z.string().min(1),
  PGPASSWORD: z.string().min(1),
});

export function loadDatabaseConfig(env: NodeJS.ProcessEnv) {
  const result = databaseEnv.safeParse(env);
  if (!result.success) {
    // Podajemy tylko nazwy zmiennych. Wartość mogłaby być hasłem i trafić do logów.
    const names = result.error.issues.map((issue) => issue.path.join('.'));
    throw new Error(`Brakujące lub błędne zmienne środowiskowe: ${names.join(', ')}`);
  }
  return {
    host: result.data.PGHOST,
    port: result.data.PGPORT,
    database: result.data.PGDATABASE,
    user: result.data.PGUSER,
    password: result.data.PGPASSWORD,
    // Bez limitów zapytanie do niedostępnej bazy wisiałoby bez końca.
    connectionTimeoutMillis: 2000,
  };
}
