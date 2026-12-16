# NAVI — warsztat „Odzyskaj uwagę”

Interaktywny warsztat po polsku o odzyskiwaniu uwagi i rozsądnym oddawaniu powtarzalnych zadań AI. Projekt korzysta z Flask oraz zwykłego HTML, CSS i JavaScript. Uczestnik może przejść warsztat bez zakładania konta; odpowiedzi pozostają w pamięci jego przeglądarki.

## Co zawiera

- Ekran startowy z celem warsztatu i kontekstem opartym na opiniach uczestników.
- Osobna zakładka „Jak zaczynamy” z filozofią pracy, pięcioma pytaniami, pierwszym krokiem i pytaniem otwierającym.
- Zakładka „Narzędzia” z narzędziownikiem w kategoriach, krótkimi instrukcjami, przykładami oraz możliwością tworzenia, edycji, filtrowania i usuwania własnych wpisów.
- Anonimowe głosowanie grupowe o zadaniu, które uczestnicy chcą oddać AI. Jedna przeglądarka oddaje jeden głos; admin może wyzerować wyniki i rozpocząć kolejną rundę.
- Aukcję uwagi: uczestnik zaznacza stałe zobowiązania, rozdziela po 10 żetonów na wybór i typowy tydzień, a następnie widzi różnicę.
- Pytanie adwokata diabła, pole na decyzję i timer 90 sekund.
- Cztery ćwiczenia planistyczne: list z grudnia 2027, WOOP, Antyplan i Pojedynek planistów. Każde ma instrukcję, prompt do skopiowania i pytanie refleksyjne.
- Dwa przykłady przekazania zadania: Sztab AI do spraw prywatnych i Zespół AI do biznesu.
- Finałowe zobowiązanie na siedem dni oraz pobierana karta z notatkami.
- Panel administratora pod `/admin`: edycja treści i promptów, import/eksport kopii JSON, przywracanie tekstu początkowego.

## Uruchomienie lokalne

Wymagany Python 3.10 lub nowszy.

```bash
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
```

Ustaw hasło i sekret sesji, a następnie uruchom aplikację:

```bash
export ADMIN_PASSWORD='ustaw-wlasne-haslo'
export SESSION_SECRET='dlugi-losowy-sekret-sesji'
python app.py
```

Otwórz `http://127.0.0.1:5000`. Panel edycji jest pod `http://127.0.0.1:5000/admin`. Bez ustawienia `ADMIN_PASSWORD` panel jest wyłączony. W środowisku lokalnym zapisane zmiany trafiają do `data/workshop.local.json`.

## Ustawienia hostingu Vercel

Dodaj zmienne środowiskowe:

- `ADMIN_PASSWORD` — silne hasło do panelu.
- `SESSION_SECRET` — długi, losowy sekret do podpisywania sesji.
- `REDIS_URL` — standardowy adres połączenia Redis (np. Redis Cloud). Aplikacja używa go do zapisu treści warsztatu i wyników głosowania.

Obsługiwane są też `KV_REST_API_URL` + `KV_REST_API_TOKEN` oraz `UPSTASH_REDIS_REST_URL` + `UPSTASH_REDIS_REST_TOKEN` dla Upstash REST. Bez skonfigurowanego Redis strona publiczna wyświetli domyślną treść, ale panel i głosowanie nie będą działać trwale. Zmienne wpisz w ustawieniach hostingu, nie w plikach repozytorium.

## Prywatność i granice działania

- Notatki z ćwiczeń i wpisy z Narzędziownika są zapisywane w `localStorage` przeglądarki. Zbiorcze głosy ankiety trafiają do Redis; przechowywany jest losowy identyfikator przeglądarki, bez nazwiska, adresu e-mail ani tekstowych odpowiedzi.
- Warsztat nie łączy się automatycznie z usługą AI. Kopiuje prompty, które uczestnik może wkleić do wybranego asystenta.
- Uczestnik nie powinien wklejać prywatnego kalendarza, danych klientów ani informacji poufnych.
- Statystyki 43, 40 i po 30 wskazań są treścią przekazaną przez autora warsztatu.

## Kurs SCORM

Rozszerzona wersja warsztatu obejmuje 31 ekranów, 5 studiów przypadku, 12 narzędzi i test z progiem 80%. Działa niezależnie od aplikacji Flask. Do LMS wgraj jedno archiwum ZIP bez rozpakowywania.

- [SCORM 1.2 dla Moodle](scorm/dist/NAVI-SCORM-1.2.zip)
- [SCORM 2004, 4th Edition](scorm/dist/NAVI-SCORM-2004-4ed.zip)
- [Kurs offline](scorm/dist/NAVI-kurs.html) — pobierz plik HTML i otwórz w przeglądarce.
- [Instrukcja i scenariusz warsztatów](scorm/dist/NAVI-instrukcja.txt)

Aby ponownie zbudować kurs, uruchom `cd scorm` i `python build.py`. Skrypt korzysta z pliku `static/content/default.json` w repozytorium oraz lokalnych zasobów kursu. Wyniki zapisuje w `scorm/dist`. Polecenie `python check.py` sprawdza archiwa i manifesty XML z użyciem biblioteki lxml. Schematy pochodzą z [SCOBot](https://github.com/cybercussion/SCOBot/tree/HEAD/schemas).
