import type { AddressInfo } from 'node:net';
import { expect, test, vi } from 'vitest';
import { createApp } from './app.ts';

test('/health zwraca 503 i nie zdradza szczegółów, gdy baza nie odpowiada', async () => {
  const log = vi.spyOn(console, 'error').mockImplementation(() => undefined);
  const brokenDb = { query: () => Promise.reject(new Error('szczegół z bazy')) };
  const server = createApp(brokenDb).listen(0);

  try {
    const { port } = server.address() as AddressInfo;
    const response = await fetch(`http://127.0.0.1:${String(port)}/health`);

    expect(response.status).toBe(503);
    expect(await response.text()).toBe('{"database":"down"}');
    expect(log).toHaveBeenCalledOnce();
  } finally {
    server.close();
    log.mockRestore();
  }
});
