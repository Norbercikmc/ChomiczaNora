# Chomicza Nora

🌐 [Strona społeczności](https://www.chomiczanora.pl/) · [Discord](https://discord.com/invite/ChTAqW8yDv)

Publiczna strona projektu Chomicza Nora, status Minecrafta, przeglądarkowa gra **Chomicze Orzeszki** oraz panel administracyjny gry.

## Architektura

- GitHub Pages: statyczny HTML, CSS i JavaScript; bez procesu budowania.
- Game API: osobny proces Java na VPS, źródło prawdy dla sezonu 2, rankingu i administracji.
- Przeglądarka wysyła akcje do API; lokalny cache nie jest autorytatywnym zapisem.
- Infrastruktura hostingowa gier jest utrzymywana osobno; jej prywatne konfiguracje nie należą do tego repozytorium.

## Struktura

| Ścieżka | Rola |
| --- | --- |
| `index.html` | Strona główna i wejście do gry |
| `assets/page.js` | Integracja strony i ładowanie gry |
| `assets/game.js`, `assets/game.css` | Interfejs gry |
| `assets/s.js`, `assets/s.css` | Efekty i wygląd strony |
| `admin/` | Panel administracyjny |
| `GameServer.java` | Serwerowa logika gry i API |
| `images/Logo.png` | Logo i ikona strony |
| `CNAME`, `sitemap.xml` | Domena i indeksowanie |
| `Chomicza-Nora.html` | Przekierowanie starego adresu |
| `tests/check_site.py` | Kontrola lokalnych zasobów |
| `.github/workflows/` | Kontrole i oddzielne wdrożenie backendu |

## Rozwój lokalny

Uruchom w katalogu repozytorium `python3 -m http.server 8000` i otwórz `http://localhost:8000`. Statyczny podgląd nie stanowi odizolowanego środowiska całej gry: kod klienta odwołuje się do produkcyjnego API. Nie wykonuj operacji administracyjnych ani zmian danych produkcyjnych w ramach testów lokalnych.

Kontrole bez połączenia z produkcją:

```sh
python3 tests/check_site.py
node --check assets/page.js
node --check assets/s.js
node --check assets/game.js
node --check admin/admin.js
mkdir -p build
javac --add-modules jdk.httpserver -d build GameServer.java
```

Wymagania: Python 3, Node.js, JDK 21 (jak w CI). Sprawdzenia nie uruchamiają API, nie weryfikują zachowania przeglądarki ani mechaniki gry.

## Wdrożenie i bezpieczeństwo

Zmiany statycznej strony są publikowane przez GitHub Pages. Workflow wdrożenia API reaguje na zmiany `GameServer.java` na `main` lub uruchomienie ręczne. Przed zmianą mechaniki, zapisu danych lub API wymagane są testy na izolowanej kopii oraz zweryfikowany backup. Szczegóły eksploatacji: [SERVER_SIDE.md](SERVER_SIDE.md).

Nie publikuj tokenów, kluczy SSH, rzeczywistych plików danych graczy ani prywatnych konfiguracji. Zgłoszenia bezpieczeństwa przekazuj prywatnie właścicielowi.

## Wersje i kopie kodu

`main` zawiera listopadowy wygląd strony i gry, z późniejszymi porządkami technicznymi. Grudniowe eksperymenty wizualne pozostają w historii `main`: [wersja Cinematic sprzed rollbacku](https://github.com/Norbercikmc/ChomiczaNora/commit/3fd3fec0be4802c8578cea689855f52149257ce4), [wersja listopadowa](https://github.com/Norbercikmc/ChomiczaNora/commit/95ede194979929d614081c875722d4fb879efe6a). Zachowano historię kodu, nie kopie zapisów graczy. Po jednorazowym sprzątaniu jedyną stałą gałęzią jest `main`. Zmiany wyglądu rozwijaj na osobnych gałęziach i scalaj po kontroli CI; nie przywracaj zapisów graczy przy rollbacku frontendu.

Made with ❤️ by Krykiecik z chatem Dżeppetto
