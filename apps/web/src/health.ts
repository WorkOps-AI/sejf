import { z } from 'zod';

const healthResponse = z.object({ database: z.enum(['up', 'down']) });

export type Health = 'up' | 'down' | 'unreachable';

export async function fetchHealth(): Promise<Health> {
  try {
    const response = await fetch('/api/health');
    // Odpowiedź serwera to dane z zewnątrz: sprawdzamy kształt, zanim jej zaufamy.
    return healthResponse.parse(await response.json()).database;
  } catch {
    return 'unreachable';
  }
}
