# Chomicze Orzeszki — backend

## Model działania

`GameServer.java` jest źródłem prawdy sezonu 2: wynik, produkcja, kliknięcia, zakupy, prestiż, gamba, osiągnięcia, karnet i eventy. Przeglądarka wysyła akcje. Losowe ciasteczko sesji jest HttpOnly. Dane graczy i bany mają osobne pliki; sezon 1 pozostaje archiwum. Lokalny cache przeglądarki nie zmienia autorytatywnego stanu gry.

Aktywna gra nalicza pełną produkcję; podczas nieobecności serwer nalicza 25% CPS maksymalnie przez 2 godziny. Limity kliknięć i sesji oraz losowanie po stronie serwera ograniczają nadużycia, ale nie zastępują testów bezpieczeństwa.

## Wdrożenie

- JDK 21 to wersja używana przez workflow wdrożenia; serwer deklaruje zgodność z JDK 11+.
- API nasłuchuje na loopback; dostęp z internetu wyłącznie przez HTTPS reverse proxy. Trasy: `/game`, `/scores`, `/gamba`, `/admin/*`.
- Proxy musi obsługiwać Origin, Cookie, Set-Cookie i Authorization, wyłączyć cache odpowiedzi API oraz wiarygodnie ustawiać adres klienta.
- Konto usługi musi mieć dostęp do właściwego katalogu danych. Token administracyjny musi być losowy, co najmniej 24 znaki, przechowywany poza repozytorium.
- Ustawienia produkcyjnego hosta, klucze i ścieżki wdrożeniowe są utrzymywane w prywatnej dokumentacji operatora. Nie kopiuj rzeczywistych danych ani sekretów do publicznego repozytorium.

Workflow `.github/workflows/deploy-game-server.yml` kompiluje źródło, wysyła je na VPS, restartuje usługę i sprawdza lokalny endpoint `/scores`. W przypadku nieudanego restartu lub health checku próbuje przywrócić poprzednie źródło. Nie kopiuje danych graczy. Wymaga skonfigurowanego sekretu GitHub Actions `VPS_SSH_KEY`, dedykowanego dostępu i zweryfikowanego klucza hosta.

Kontrola `/scores` potwierdza jedynie dostępność endpointu. Przywrócenie źródła nie odtwarza danych, dlatego przed zmianami zapisu lub ekonomii należy sprawdzić niezależny backup. Zmiany niezwiązane z `GameServer.java` nie wyzwalają automatycznie wdrożenia API.

## Utrzymanie

1. Zabezpiecz spójne kopie danych graczy, banów i konfiguracji usługi, poza katalogiem produkcyjnym. Chroń dane i sekrety; zweryfikuj odtworzenie w izolacji.
2. Przed zmianą backendu wykonaj kompilację i testy na syntetycznych danych. Nigdy nie uruchamiaj testowego procesu z produkcyjnym plikiem zapisu.
3. Zweryfikuj scenariusze: nowa sesja, powtórzenie i równoległość akcji, limity, zakupy, eventy, ranking, bany, uprawnienia, restart i zapis.
4. Sprawdź dozwolone Origin, odrzucanie niepoprawnego tokenu, bezpieczne ciasteczka i ochronę panelu przed XSS. CSP i noindex panelu nie stanowią autoryzacji.
5. Przy regresji zatrzymaj dalsze wdrożenia i porównaj wersję kodu oraz stan danych. Nie przywracaj automatycznie starszego zapisu po zaakceptowanych akcjach graczy.

Obecne kontrole CI obejmują składnię JS, lokalne zasoby HTML i kompilację Java. Testy API, pełnej ekonomii, mobilnego interfejsu i odtwarzania danych pozostają osobnym zadaniem; nie są potwierdzone przez te kontrole.
