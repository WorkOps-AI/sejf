# Sejf: zasady pracy w tym repo

Sejf to mała aplikacja do bezpiecznego zbierania dokumentów od klientów firm.
Autor musi umieć wytłumaczyć każdą linijkę, więc prostota jest ważniejsza niż liczba funkcji.

## Żelazny zakaz

- Żadnych sekretów w repo, także w testach, w workflow i w historii gita.
- Żadnych prawdziwych danych osobowych, także w testach i przykładach.
- Żadnej własnej kryptografii: tylko `node:crypto` i uznane biblioteki.
- Żadnych nowych bibliotek bez podania powodu.
- Nie wychodź poza bieżący etap. Logowanie, szyfrowanie i asystent to osobne etapy.

## Zasady techniczne

- Nowa tabela dostaje w swojej migracji jawny `GRANT` dla `sejf_app`, tylko na to, co potrzebne.
- API łączy się wyłącznie jako `sejf_app`. Hasło właściciela zna tylko usługa `migrate`.
- Migracji, która trafiła na `main`, nie zmieniamy. Dopisujemy następną.
- Komunikaty błędów i logi podają nazwy zmiennych, nigdy ich wartości.
- Na hoście wystawiony jest tylko Caddy, na `127.0.0.1`. Port bazy otwieramy tylko do testów.
- Ścieżka projektu ma spacje i nawiasy: w skryptach zawsze w cudzysłowie.
- Praca idzie na gałęzi etapu, małymi commitami. Pull request merguje autor.

## Polecenia

- `./start.sh`: cała aplikacja na https://localhost:8443
- `npm run check`: typy, lint, testy jednostkowe
- `npm run test:integration`, `npm run test:e2e`: wymagają działającej aplikacji
