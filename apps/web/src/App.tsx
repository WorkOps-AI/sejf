import { useEffect, useState } from 'react';
import { fetchHealth, type Health } from './health.ts';

const messages: Record<Health, string> = {
  up: 'Baza danych działa',
  down: 'Baza danych nie odpowiada',
  unreachable: 'Brak połączenia z API',
};

export function App() {
  const [health, setHealth] = useState<Health>();

  useEffect(() => {
    void fetchHealth().then(setHealth);
  }, []);

  return (
    <main className="mx-auto max-w-md p-8">
      <h1 className="text-2xl font-semibold">Sejf</h1>
      <p role="status" className={`mt-4 ${health === 'up' ? 'text-green-700' : 'text-slate-700'}`}>
        {health ? messages[health] : 'Sprawdzam…'}
      </p>
    </main>
  );
}
