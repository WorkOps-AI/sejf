import { expect, test } from 'vitest';
import { loadDatabaseConfig } from './config.ts';

test('brak zmiennej zatrzymuje start i podaje jej nazwę, bez wartości pozostałych', () => {
  const env = {
    PGHOST: 'db',
    PGPORT: 'to-nie-jest-port',
    PGUSER: 'sejf_app',
    PGPASSWORD: 'wartosc-testowa',
  };

  // Dokładna treść: są obie nazwy i nie ma żadnej wartości.
  expect(() => loadDatabaseConfig(env)).toThrow(
    /^Brakujące lub błędne zmienne środowiskowe: PGPORT, PGDATABASE$/,
  );
});
