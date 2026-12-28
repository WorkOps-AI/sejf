import express from 'express';

// Tylko tyle, ile aplikacja potrzebuje od bazy. Dzięki temu test może podstawić atrapę.
export interface Database {
  query(sql: string): Promise<unknown>;
}

export function createApp(db: Database) {
  const app = express();
  app.disable('x-powered-by');

  app.get('/health', async (_req, res) => {
    res.set('Cache-Control', 'no-store');
    try {
      await db.query('SELECT 1');
      res.json({ database: 'up' });
    } catch (error) {
      // Szczegóły zostają w logach serwera, klient dostaje tylko stan.
      console.error('Baza danych nie odpowiada:', error);
      res.status(503).json({ database: 'down' });
    }
  });

  return app;
}
