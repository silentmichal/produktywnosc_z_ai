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
- W panelu znajduje się również rozwijana instrukcja dla prowadzącego dotycząca pracy z problemami AI. Jest częścią statycznej strony panelu i nie służy do przechowywania poufnych materiałów.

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


## Laboratorium 2027 — Od chaosu do działania (nowy moduł)

Otwórz **`/lab.html`** z poziomu nawigacji lub strony startowej. To prowadzona ścieżka dla osób nietechnicznych, odrębna od dotychczasowych ćwiczeń. Nie trzeba konta ani klucza API.

1. **Diagnoza:** opcjonalnie wybierz problem związany z AI, spisz do 30 spraw (bez cichego pomijania pozycji), określ dostępny czas (10–480 minut), energię i największą przeszkodę.
2. **Strateg:** wybierz samodzielnie jeden priorytet; pozostałe zadania zostają świadomie odłożone. Możesz skopiować prompt do AI.
3. **Operator:** sprawdź prosty, deterministyczny budżet czasu z ok. 20% buforem, porównaj go z szacowanym czasem zadania; skopiuj prompt planowania.
4. **Mikrostart / Trener mentalny:** oddziel fakt od interpretacji, nazwij pierwszy krok, użyj timera 90 sekund i samodzielnie potwierdź wykonanie.
5. **Eksperyment 7 dni:** zapisz termin powrotu, regułę „jeśli–to” i miernik, pobierz kartę TXT do zwykłego otwarcia lub Markdown do Notion. Pusta karta jest oznaczana jako szkic, a kompletna jako plan do przetestowania.

### Dla prowadzącego

- Na warsztacie zacznij od przycisku „Załaduj przykładowe zadania”. Dopiero po pokazie zaproś uczestników do pracy na własnych, ogólnych sytuacjach.
- Prompty dla ról **Strateg → Operator → Trener Mentalny** są kopiowane do schowka, ale aplikacja nie wysyła ich automatycznie do modelu i nie wykonuje działań w usługach zewnętrznych.
- Osobista samoocena jest opcjonalna i wymaga wyraźnego wyboru oceny na wejściu i wyjściu; aplikacja nie wpisuje domyślnych wyników. Nie przedstawiaj jej jako dowodu skuteczności ani diagnozy psychologicznej.
- W razie braku AI można przejść wszystkie pięć etapów i pobrać kartę bez dodatkowych usług.
- Moduł ma samodzielny arkusz `static/lab.css` i logikę `static/lab.js`, dzięki czemu nie zmienia zachowania istniejącego panelu administratora ani głosowania.
- Notatki są zapisywane wyłącznie do `localStorage` tej przeglądarki pod kluczem `navi-productivity-lab-2027-v2`. W zakładce można je skasować przyciskiem „Wyczyść moje dane”. Eksport i kopiowanie pozostają po stronie urządzenia.

### Weryfikacja

```bash
python -m unittest discover -s tests -v
```

Przed warsztatem przeprowadź dodatkowo ręczny test ścieżki na telefonie, w trybie prywatnym oraz przy wyłączonym schowku. Pamiętaj, że przechowywanie w `localStorage` oznacza brak synchronizacji między urządzeniami i możliwość utraty danych po wyczyszczeniu przeglądarki.

### Pilotaż przed publikacją

Szczegółowy scenariusz dla 2–3 uczestników, karta obserwacji i bramka jakości: [docs/PILOT_UZYTECZNOSCI.md](docs/PILOT_UZYTECZNOSCI.md). Testy automatyczne nie zastępują obserwacji prawdziwych uczestników. Zmiany na gałęzi roboczej pozostają w szkicowym PR do czasu przeglądu.


## Ekosystem AI — narzędzia i łączenie procesów

Nowy katalog edukacyjny dostępny pod **`/ai-tools.html`** (link na stronie warsztatu i w laboratorium). Uczestnik może:

- porównać **15 narzędzi** według zastosowań, danych wejściowych, rezultatu, sposobu łączenia i ograniczeń;
- filtrować po kategorii i wyszukiwać własny problem;
- przeglądać **8 gotowych workflowów** łączących kilka narzędzi;
- skopiować pojedynczy prompt lub cały schemat, aby użyć go samodzielnie;
- przejść do oficjalnej dokumentacji każdego rozwiązania.

Dane znajdują się w `static/content/ai-tools.json`. To katalog **statyczny**, bez połączeń z kontami, wykonywania zadań, przesyłania danych czy płatnych kluczy API. Treść jest modyfikowana przez GitHub, nie w istniejącym panelu administracyjnym `/admin`.

**Dla prowadzącego:** [docs/EKOSYSTEM_AI.md](docs/EKOSYSTEM_AI.md) — mapa zastosowań, 8–10-minutowy scenariusz demonstracji, wariant WOW i oficjalne źródła. Wszystkie przedstawione połączenia należy traktować jako opis przepływu, nie dowód aktywnego konektora; część wymaga skonfigurowania dostępu lub wykonania kroków ręcznie.

**Kontrola jakości:** `python -m unittest discover -s tests -v` oraz `node --check static/ai-tools.js`.

## Główna ścieżka: „Mój system produktywności 2027”

**Adres:** `/system.html` · sześć etapów · jeden wynik do wykorzystania po warsztacie.

W tej wersji `/system.html` jest **główną** drogą uczestnika. Pozostałe moduły (`/lab.html`, `/ai-tools.html`, aukcja uwagi, delegowanie, ćwiczenia mentalne) pozostają dostępne jako **ćwiczenia dodatkowe**, bez usuwania dotychczasowych funkcji panelu administratora i głosowania.

### Sześć etapów i ich praktyczne rezultaty

1. **Wizja i diagnoza:** jeden konkretny cel, faktyczny problem oraz opcjonalny miernik zmiany.
2. **Środowisko:** trzy główne obszary (np. Praca / Dom / Rozwój), jedna tymczasowa skrzynka „Do uporządkowania”, jedno centrum aktualnej wiedzy (np. Notion, OneNote, Obsidian albo zwykły notes). **Aplikacja projektuje strukturę — nie tworzy automatycznie folderów ani baz.**
3. **Codzienne zasady:** krótki, realistyczny rytuał rano, wieczorem i raz w tygodniu. Przykładowy czas 5+3+15 min nie jest sztywną normą.
4. **Usprawnienie procesu:** zapis AS-IS / TO-BE, opcjonalnego wąskiego gardła i obowiązkowego punktu kontroli człowieka.
5. **Dobór AI:** użytkownik wybiera poziom ręczny, konektor lub automatyzację, głównego asystenta (opcjonalnie) i sposób przeniesienia zatwierdzonego wyniku. **Wybranie opcji nie łączy żadnych kont i nie wykonuje działań.**
6. **Eksperyment 7 dni:** pierwszy fizyczny krok, termin, plan „jeśli–to” i miernik. Powstaje kompletna karta systemu.

### Dane i eksport

- Notatki pozostają w `localStorage` pod kluczem `navi-productivity-system-2027-v1`. To oddzielna przestrzeń od wcześniejszego laboratorium, dlatego poprzednie odpowiedzi nie są nadpisywane.
- Dostępne: `.txt`, `.md` do Notion, kopiowanie oraz drukowanie / „Zapisz jako PDF” z przeglądarki.
- Karta może zostać pobrana jako **szkic**, jeśli użytkownik nie wypełni wszystkich wymaganych pól. Nie jest to potwierdzenie trwałego wzrostu produktywności.
- Czyszczenie danych wymaga potwierdzenia. Brak synchronizacji między urządzeniami i brak wysyłania odpowiedzi z tej strony do serwera AI.

### Jak prowadzić na warsztacie

**Najpierw pokaż jeden problem i jeden przykład.** Skorzystaj z przycisku „Wczytaj fikcyjny przykład”: klient zadaje powtarzalne pytania, a praca odbywa się na rozproszonych wiadomościach. Uczestnik ma przejść od opisu bieżącego procesu do sprawdzonego szkicu odpowiedzi z FAQ, bez automatycznej wysyłki.

Zadbaj, żeby każdy uczestnik zakończył z jednym uproszczonym sposobem pracy, a nie listą 15 nowych aplikacji. Rozszerzony katalog `/ai-tools.html` pokazuj wyłącznie w momencie doboru rozwiązania.

**Bramka jakości:** testy Python/Chromium oraz `node --check static/system.js`; ręczny pilotaż na 2–3 osobach nietechnicznych, w tym sprawdzenie jakości eksportu i zrozumienia różnicy między planem a rzeczywistą integracją. Nie scalać do `main` ani nie wdrażać produkcyjnie bez odbioru.
