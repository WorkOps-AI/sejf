# Sejf

Mała aplikacja do bezpiecznego zbierania dokumentów od klientów firm.

Stan: etap 0, czyli szkielet. Działa strona, API, baza z dwiema rolami, testy i CI.
Logowania, szyfrowania i dokumentów jeszcze nie ma.

## Uruchomienie

Potrzebny jest Docker z Compose.

```bash
./start.sh
```

Skrypt tworzy `.env` z losowymi hasłami (istniejącego nie rusza), buduje obrazy i czeka, aż
wszystko wstanie. Potem otwórz https://localhost:8443.

### Ostrzeżenie przeglądarki o certyfikacie

Przeglądarka pokaże, że połączenie nie jest prywatne. To oczekiwane: certyfikat wystawił lokalny
urząd, który Caddy tworzy na Twoim komputerze, a przeglądarka go nie zna. Ruch i tak jest
szyfrowany. Wybierz „Zaawansowane” i przejdź dalej, ale tylko dla adresu `localhost:8443`.
Na prawdziwej domenie Caddy użyłby zaufanego certyfikatu i ostrzeżenia by nie było.

### Zatrzymanie

```bash
docker compose down
```

Ta wersja usuwa też bazę razem z danymi. Potem możesz skasować `.env` i zacząć od zera:

```bash
docker compose down --volumes
```

## Jak to jest zbudowane

```
przeglądarka ── https://localhost:8443 ── caddy ─┬─ /api/* ── api ── db
                                                 └─ reszta ── web
```

| Usługa    | Rola                                                                          |
| --------- | ----------------------------------------------------------------------------- |
| `caddy`   | Jedyne wejście z hosta (`127.0.0.1`). HTTPS, nagłówki bezpieczeństwa, podział ruchu |
| `web`     | Zbudowany frontend jako pliki statyczne                                       |
| `api`     | Express. Łączy się z bazą jako `sejf_app`                                     |
| `migrate` | Wykonuje pliki z `db/migrations` jako `sejf_owner` i kończy pracę             |
| `db`      | PostgreSQL. Przy pierwszym starcie tworzy obie role (`db/init/roles.sql`)     |

Opis zmiennych jest w `.env.example`, a model zagrożeń w `docs/threat-model.md`.

## Testy

Potrzebny jest Node.js 22.18 lub nowszy. Kontenery i CI używają wersji z `.nvmrc`.

```bash
npm ci
```

```bash
npm run check
```

Dwa kolejne testy wymagają działającej aplikacji. Integracyjny otwiera port bazy `5433` na
`127.0.0.1`. Kolejne `./start.sh` go zamyka.

```bash
npm run test:integration
```

```bash
npx playwright install chromium-headless-shell
```

```bash
npm run test:e2e
```

## Znane ograniczenia

- Ruch między Caddy, API i bazą w sieci Dockera nie jest szyfrowany. HTTPS chroni drogę od
  przeglądarki do Caddy.
