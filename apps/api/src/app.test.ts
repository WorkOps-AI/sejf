import type { AddressInfo } from 'node:net';
import { expect, test, vi } from 'vitest';
import { createApp, type Database } from './app.ts';

// Uruchamia API z podstawioną bazą na wolnym porcie i pyta o /health.
async function getHealth(db: Database) {
  const server = createApp(db).listen(0);
  try {
    const { port } = server.address() as AddressInfo;
    const response = await fetch(`http://127.0.0.1:${String(port)}/health`);
    return { status: response.status, body: await response.text() };
  } finally {
    server.close();
  }
}

test('/health zwraca 200 i stan "up", gdy baza odpowiada', async () => {
  const workingDb = { query: () => Promise.resolve() };

  expect(await getHealth(workingDb)).toEqual({ status: 200, body: '{"database":"up"}' });
});

test('/health zwraca 503 i nie zdradza szczegółów, gdy baza nie odpowiada', async () => {
  const log = vi.spyOn(console, 'error').mockImplementation(() => undefined);
  const brokenDb = { query: () => Promise.reject(new Error('szczegół z bazy')) };

  expect(await getHealth(brokenDb)).toEqual({ status: 503, body: '{"database":"down"}' });
  expect(log).toHaveBeenCalledOnce();

  log.mockRestore();
});
