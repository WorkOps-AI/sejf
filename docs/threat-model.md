# Model zagrożeń

Dokument opisuje, co chronimy, przed kim i jak. Kolumna „Stan” mówi uczciwie, co już działa,
a co jest dopiero planem. Aktualizujemy ją na końcu każdego etapu.

Konta mają tylko pracownicy firm. Klient konta nie ma: dostaje jednorazowy link z terminem ważności,
który pozwala wyłącznie wgrać plik, nigdy go pobrać.

## Co chronimy (zasoby)

1. **Dokumenty klientów**: umowy, zaświadczenia, skany. Najcenniejszy zasób.
2. **Dane klientów**: imię, nazwisko, e-mail, PESEL. Szyfrowane w aplikacji tak samo jak pliki (plan).
3. **Dane o dokumentach**: kto, komu i kiedy coś przesłał. Sama nazwa pliku potrafi zdradzić wiele.
4. **Konta i sesje pracowników**: kto je przejmie, widzi to, co właściciel.
5. **Linki do wgrywania**: kto ma link, może wgrać plik jako klient.
6. **Sekrety aplikacji**: hasła do bazy, a później klucze szyfrujące.
7. **Rozdział między firmami**: firma A nigdy nie widzi danych firmy B.

## Przed kim (atakujący)

| Kto                                | Co może na starcie                                        |
| ---------------------------------- | --------------------------------------------------------- |
| Obcy z internetu                   | Wysyła do aplikacji dowolne żądania                       |
| Osoba, do której trafił cudzy link | Ma działający link klienta, np. z przekazanego maila      |
| Pracownik tej samej firmy          | Ma konto i chce więcej, niż pozwala jego rola             |
| Pracownik innej firmy              | Ma pełne konto w swojej firmie, próbuje wejść do obcej    |
| Autor złośliwego pliku             | Przesyła plik, który ma zaszkodzić odbiorcy lub serwerowi |
| Autor złośliwego tekstu            | Wpisuje w formularz polecenia dla asystenta               |
| Złodziej kopii bazy                | Ma zrzut bazy lub dysku, ale nie ma działającej aplikacji |
| Autor złośliwej paczki npm         | Jego kod trafia do nas razem z zależnością                |

## Co może pójść źle i co z tym robimy

| Zagrożenie                                        | Zabezpieczenie                                                                         | Stan                                        |
| ------------------------------------------------- | -------------------------------------------------------------------------------------- | ------------------------------------------- |
| Podsłuchanie ruchu między przeglądarką a serwerem | HTTPS od początku, jedno wejście przez Caddy                                           | jest                                        |
| Przejęte API niszczy lub przebudowuje bazę        | Rola `sejf_app` bez własności tabel, bez BYPASSRLS, bez prawa tworzenia                | jest                                        |
| Połączenie z bazą z zewnątrz                      | Baza nie ma portu na hoście (do testów tylko `127.0.0.1`)                              | jest                                        |
| Hasło w repozytorium                              | Losowe hasła w `.env`, plik ignorowany, gitleaks sprawdza całą historię                | jest                                        |
| Hasło w logach                                    | Błędy konfiguracji podają nazwę zmiennej, nigdy wartość                                | jest                                        |
| Złośliwa zależność                                | Lockfile, brak skryptów instalacyjnych, 7 dni karencji, npm audit                      | jest                                        |
| Obcy skrypt na stronie (XSS)                      | React domyślnie koduje tekst, CSP pozwala tylko na własne skrypty                      | jest                                        |
| Osadzenie strony w cudzej ramce                   | CSP `frame-ancestors 'none'`                                                           | jest                                        |
| Wstrzyknięcie SQL                                 | Zapytania z parametrami, Semgrep w CI                                                  | częściowo: API nie przyjmuje jeszcze danych |
| Ktoś używa cudzego linku                          | Jedno użycie, termin ważności, link pozwala tylko wgrać plik                           | plan                                        |
| Wyciek bazy ujawnia działające linki              | W bazie jest tylko skrót linku, nigdy sam link                                         | plan                                        |
| Pracownik robi więcej, niż pozwala jego rola      | Backend sprawdza rolę przy każdym żądaniu, dziennik zapisuje działania                 | plan                                        |
| Firma A czyta dane firmy B                        | Row Level Security w bazie, niezależnie od kodu API                                    | plan                                        |
| Zgadywanie haseł, kradzież sesji                  | Uznana biblioteka do haseł, limity prób, ciasteczka HttpOnly, Secure, SameSite         | plan                                        |
| Żądanie wysłane z obcej strony (CSRF)             | SameSite i sprawdzanie nagłówka Origin                                                 | plan                                        |
| Kradzież kopii bazy lub dysku                     | Szyfrowanie plików i danych klientów przez `node:crypto`, klucz poza bazą              | plan                                        |
| Złośliwy albo ogromny plik                        | Limit rozmiaru, lista dozwolonych typów, pobieranie zawsze jako załącznik              | plan                                        |
| Nie wiadomo, kto otworzył dokument                | Dziennik dostępu, którego aplikacja nie może zmieniać                                  | plan                                        |
| Tekst wpisany przez klienta steruje asystentem    | Asystent nie widzi treści plików ani danych osobowych, tekst klienta to dla niego dane | plan                                        |
| Użytkownik podaje się asystentowi za kogoś innego | Uprawnienia sprawdza kod na podstawie sesji, nigdy prompt ani treść rozmowy            | plan                                        |

## Pułapka, o której trzeba pamiętać

Row Level Security domyślnie nie obowiązuje właściciela tabeli ani superusera. Gdyby API
łączyło się jako `sejf_owner`, polityki istniałyby, ale niczego by nie blokowały. Dlatego role są
dwie i pilnuje tego test `tests/attacks/app-role.test.ts`.

## Czego nie chronimy

- **Przejęty komputer użytkownika.** Kto kontroluje przeglądarkę, widzi to, co jej właściciel.
- **Przejęty serwer.** Kto ma roota na maszynie, odczyta `.env` i pamięć aplikacji.
- **Zła wola osoby uprawnionej.** Kto może otworzyć dokument, może go też skopiować.
- **Ataki przeciążeniowe (DDoS).** To zadanie dla infrastruktury przed aplikacją.
- **Ruch w sieci Dockera.** Połączenia między Caddy, API i bazą nie są szyfrowane. HTTPS kończy się
  na Caddy.
- **Wirusy w plikach.** Nie skanujemy treści, ograniczamy tylko typ i rozmiar.
- **Wdrożenie produkcyjne.** Projekt działa lokalnie: bez kopii zapasowych i bez menedżera sekretów.
