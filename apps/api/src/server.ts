import { Pool } from 'pg';
import { createApp } from './app.ts';
import { loadDatabaseConfig } from './config.ts';

const PORT = 3000;

const pool = new Pool({ ...loadDatabaseConfig(process.env), query_timeout: 5000 });
// Bez tej obsługi restart bazy zerwałby bezczynne połączenie i wyłączył cały proces.
pool.on('error', (error) => {
  console.error('Zerwane połączenie z bazą:', error.message);
});

const server = createApp(pool).listen(PORT, () => {
  console.log(`API słucha na porcie ${String(PORT)}`);
});

// Docker zatrzymuje kontener sygnałem SIGTERM: kończymy otwarte żądania i zamykamy pulę.
process.on('SIGTERM', () => {
  server.close(() => void pool.end());
});
