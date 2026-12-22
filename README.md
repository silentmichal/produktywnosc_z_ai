# NAVI — „Produktywność z AI: od uwagi do mierzalnego efektu”

[Marta i Adam — dwa pokazy, instrukcja prowadzenia i pomoc przy pustych polach](docs/STUDIA_PRZYPADKOW.md)

Interaktywny warsztat po polsku o odzyskiwaniu uwagi, bezpiecznym wykorzystaniu AI, weryfikacji wyników i mierzeniu rzeczywistego efektu pracy. Projekt korzysta z Flask oraz zwykłego HTML, CSS i JavaScript. Uczestnik może przejść warsztat bez zakładania konta; odpowiedzi pozostają w pamięci jego przeglądarki.

## Co zawiera

- Ekran startowy z celem warsztatu i kontekstem opartym na opiniach uczestników.
- Biblioteka [„Ciekawostki i anegdoty”](https://produktywnosczai.vercel.app/stories.html): 10 opowieści, źródła, tryb prezentacji, opcjonalny lektor przeglądarki oraz eksperyment z dwoma pomiarami czasu.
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
- Warsztat nie łączy się automatycznie z usługą AI. Kopiuje prompty, które uczestnik może wkleić do wybranego asystenta. Wyjątek: zakładka „Zapytaj asystenta” przekazuje pytania do modelu AI przez n8n (patrz sekcja „Asystent warsztatu”).
- Uczestnik nie powinien wklejać prywatnego kalendarza, danych klientów ani informacji poufnych.
- Statystyki 43, 40 i po 30 wskazań są treścią przekazaną przez autora warsztatu.


## Moduł dodatkowy: Laboratorium 2027 — Od chaosu do działania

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

## Główna ścieżka warsztatu: „Produktywność z AI — od uwagi do mierzalnego efektu”

**Adres:** `/` → `/experiment.html` · pełny warsztat 45–60 minut, w tym 20–25-minutowy eksperyment praktyczny.

Główna ścieżka prowadzi od wyboru zadania i oceny ryzyka, przez pomiar AS-IS, przygotowanie promptu, wykonanie zadania w wybranym modelu AI, weryfikację, pomiar całkowitego czasu i jakości, aż do planu testu na siedem dni. Aukcja uwagi otwiera warsztat, a narzędziownik, ćwiczenia mentalne i katalog AI są materiałami wspierającymi. `/system.html` pozostaje rozszerzonym, opcjonalnym modułem budowania osobistego systemu produktywności.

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


### Nowe praktyki w sześciu etapach: praca mentalna i Partner Postępu

Rozszerzenie zachowuje **sześć etapów i jeden główny rezultat** — nie tworzy dodatkowego obowiązkowego modułu ani konta użytkownika.

- **Etap 2 (Środowisko):** przycisk „Kopiuj instrukcję dla asystentów” tworzy na podstawie wybranego centrum wiedzy i trzech obszarów tekst „START TUTAJ”. Wskazuje reguły kategorii, skrzynkę wejściową, kontrolę duplikatów, źródeł, zapisu i uprawnień. **Nie zapisuje niczego sam w Notion**.
- **Etap 3 (Rytuał):** opcjonalny reset 60 sekund (odwrócenie uwagi od ekranu, zmiana pozycji, spokojny naturalny oddech), refleksja „czego potrzebuję?”, własna granica odpoczynku. Zaznaczenie wykonania resetu jest wyłącznie ręczne; timer nie przyznaje „sukcesu” automatycznie.
- **Etap 5 (AI):** opcjonalny „Partner Postępu”: brak, zwykła rozmowa z asystentem albo DOT (o ile dostępny). Użytkownik wybiera częstotliwość i kopiuje kontekstową instrukcję zawierającą cel, problem, własne granice, sposób feedbacku i zasady kontroli. Sam wybór DOT **nie tworzy dot, nie uruchamia harmonogramu, nie łączy kont i nie daje uprawnień**.
- **Etap 6 (Karta):** notatka końcowa uwzględnia reset (tylko jeśli faktycznie zaznaczony), granicę odpoczynku, wybrany wariant Partnera Postępu oraz pełną instrukcję „START TUTAJ”; jeśli uczestnik włączył Partnera, zawiera także instrukcję do jego uruchomienia.

**Wspólne zasady bezpieczeństwa:** żadnych automatycznych pochwał, domyślania się wykonanej pracy, monitorowania po godzinach ani wysyłania wiadomości bez wyraźnej zgody. Jeżeli użytkownik chce proaktywnych przeglądów w DOT, musi skonfigurować je osobno i zatwierdzić harmonogram, źródła danych oraz uprawnienia.

Oficjalne materiały OpenAI:
- [Getting started with your dot](https://help.openai.com/en/articles/20001530-getting-started-with-your-dot) — konfiguracja, harmonogram, uprawnienia i dostępność.
- [Dots privacy, security, and safety FAQs](https://help.openai.com/en/articles/20001529-dots-privacy-security-and-safety-faqs) — kontrola dostępu i zasad działań.

**Sugerowany przebieg warsztatu:** w etapie 2 pokaż na fikcyjnym przykładzie reguły „START TUTAJ” (2 min), w etapie 3 przeprowadź reset (1 min), a w etapie 5 skopiuj prompt Partnera (3 min). DOT pokazuj jako **wariant rozszerzony**, nie wymaganie dla każdego uczestnika.

Testy: `python -m unittest discover -s tests -v` i `node --check static/system.js`. Nadal wymagany pilotaż na 2–3 osobach nietechnicznych, w tym sprawdzenie, czy odróżniają **kopiowanie instrukcji** od **wykonania operacji w Notion / utworzenia DOT**.


[Człowiek i AI](https://produktywnosczai.vercel.app/#human) • [ćwiczenie z Martą i Adamem](docs/STUDIA_PRZYPADKOW.md)

## Badania naukowe — rzetelne uzasadnienie ćwiczeń

**Biblioteka:** `/evidence.html` · dane: `static/content/evidence.json` · metodyka i scenariusze dla trenera: [docs/BADANIA_NAUKOWE.md](docs/BADANIA_NAUKOWE.md).

- 14 źródeł i raportów (Lin i Parker, Doshi i Hauser, Yin i in., Noy i Zhang; Brynjolfsson i in.; Dell’Acqua i in.; Lee i in.; METR; Albulescu i in.; Harkin i in.; Gollwitzer i Sheeran; Wu i in.; Wang i in. / MCII; BetterUp Labs i Stanford Social Media Lab / Workslop).
- Każda karta zawiera: autorów, rok, publikację, grupę badaną, wynik w odpowiednich jednostkach, ograniczenia, ćwiczenie, pytanie do uczestnika i link do źródła.
- Podpowiedzi naukowe zostały umieszczone jako **zwijane, opcjonalne bloki** w istniejących etapach `/system.html`. Nie zwiększamy liczby obowiązkowych ekranów.
- W etapie środowiska jawnie zaznaczamy, że **trzy foldery to uproszczenie projektowe**, a nie twierdzenie o naukowo optymalnej liczbie folderów.
- Wszystkie podane liczby odnoszą się do badanych zadań i prób. Badania nie weryfikują naszej aplikacji, modułu DOT ani skuteczności konkretnego 60-sekundowego resetu.

**Dwie korekty względem wcześniejszych materiałów:** (a) ostateczny artykuł Brynjolfsson i in. w `Quarterly Journal of Economics` (2025) podaje **5172** pracowników i około **15%**, podczas gdy starszy working paper podawał 5179 i około 14%; (b) badanie Dell’Acqua i in. ma właściwy rok publikacji **2026**, a wartość 19% dotyczy mniejszego prawdopodobieństwa poprawnej odpowiedzi w badanym zadaniu poza możliwościami AI, nie 19 punktów procentowych.

Weryfikacja: `python -m unittest discover -s tests -v` i `node --check static/evidence.js`; wyszukiwarka, odnośniki, rozwijane karty oraz widok mobilny są również sprawdzane w Chromium.


## Główna praktyka warsztatu — eksperyment produktywności z AI

**Nowa ścieżka:** `/experiment.html` · [kod HTML](static/experiment.html) · [logika ćwiczenia](static/experiment.js).

Uczestnik przechodzi przez jeden kompletny eksperyment:
1. wybiera powtarzalne zadanie i ocenia ryzyko (zielone / żółte / czerwone — heurystyka warsztatowa, nie klasyfikacja prawna);
2. zapisuje punkt odniesienia AS-IS: czas, jakość i kryteria akceptacji;
3. buduje prompt z kontekstem, ograniczeniami i oczekiwanym formatem;
4. wykonuje zadanie w swoim narzędziu AI, wkleja wynik i przechodzi listę kontroli;
5. porównuje cały czas pracy: generowanie + weryfikacja + poprawki oraz jakość końcową;
6. planuje mały test na 7 dni i pobiera kompletną kartę w Markdown.

Ćwiczenia **nie wywołują modelu AI**. Prompt jest kopiowany do wybranego narzędzia, a wynik wklejany z powrotem. Odpowiedzi są przechowywane lokalnie w przeglądarce; nie należy wklejać danych poufnych. Pojedyncza próba nie dowodzi stałego wzrostu produktywności — powtarzaj pomiar na podobnych zadaniach.

**Narzędziownik:** w głównym widoku eksponowane są trzy ramy: Eisenhower, PDCA i Pre-mortem. Pozostałe metody są dostępne w zwijanej bibliotece dodatkowej.

**Eksport karty warsztatowej:** zawiera aukcję uwagi, zobowiązania nieprzesuwalne, zadanie do delegowania, pierwszy krok, refleksje oraz zapisane wpisy z Narzędziownika.

**Badania:** biblioteka zawiera 14 źródeł. Dodano metaanalizę MCII/WOOP (Wang i in., 2021) i ankietę Workslop (BetterUp / Stanford Social Media Lab, 2025); zaktualizowano kartę METR o metodologiczną aktualizację z 24 lutego 2026 r. Rozróżniaj eksperyment, metaanalizę i ankietę.

**Czas:** główny warsztat planowany na 45–60 minut; sam eksperyment AI zajmuje około 20–25 minut. Ćwiczenia planistyczne i pełna biblioteka narzędzi pozostają dodatkami.


Scenariusz prowadzącego: [docs/SCENARIUSZ_WARSZTATU_60_MIN.md](docs/SCENARIUSZ_WARSZTATU_60_MIN.md).


## Asystent warsztatu — zakładka „Zapytaj asystenta”

- Strona `/ask.html` to czat, który odpowiada na pytania o warsztat na podstawie `knowledge/baza-wiedzy-asystenta.md`.
- Przepływ: przeglądarka → `POST /api/ask` (Flask) → webhook n8n → model AI → odpowiedź. Adres i sekret webhooka są w zmiennych środowiskowych, nie we froncie.
- Zabezpieczenia: włącznik czatu w `/admin`, limit pytań na przeglądarkę (domyślnie 8 na 5 minut), dzienny limit całej grupy (domyślnie 400), ograniczona długość pytania i historii, zapis udanych wykonań w n8n wyłączony.
- Import workflow, zmienne i aktualizacja bazy wiedzy: `n8n/README.md`. Po zmianie bazy uruchom `python3 scripts/build_n8n_workflow.py`.
- Pytania trafiają do modelu AI. W aplikacji jest o tym komunikat, a uczestnicy nie powinni wpisywać danych osobowych ani poufnych.


## Wersjonowanie treści i synchronizacja Redis

Treść warsztatu ma jawny numer rewizji `contentVersion`. Jeśli zapis w Redis/Upstash jest starszy niż wersja w repozytorium:
- publiczny warsztat wyświetla aktualną treść z repozytorium, zamiast po cichu serwować stary tekst;
- panel administratora nadal pokazuje starszy zapis i oznacza go jako nieaktualny;
- administrator może pobrać kopię JSON, następnie wczytać aktualną treść początkową i zapisać ją;
- zapis starszej rewizji jest blokowany, aby nie oznaczyć przypadkiem starych tekstów jako aktualnych.

**Ważne:** nie ma bezpiecznego automatycznego sposobu odróżnienia ręcznej zmiany administratora od starej wartości domyślnej, jeśli historyczna wersja bazowa nie została zapisana. Dlatego przed synchronizacją należy wyeksportować kopię, a własne zmiany odtworzyć świadomie.


**Dodatki w eksperymencie:** uczestnik dostaje krótką mapę łączenia narzędzi (baza wiedzy → model AI → kontrola człowieka → miejsce zapisu; automatyzacja dopiero po ustabilizowaniu procesu) oraz opcjonalny prompt Partnera Postępu. Prompt nie tworzy DOT-a ani harmonogramu — służy do dobrowolnych check-inów i przeglądu danych po siedmiu dniach.

## Kurs SCORM (archiwum odłączone od aplikacji)

Kurs nie jest już publikowany przez aplikację Flask ani Vercel. Poniższe pliki pozostają w repozytorium jako archiwum do samodzielnego pobrania.


Rozszerzona wersja warsztatu obejmuje 31 ekranów, 5 studiów przypadku, 12 narzędzi i test z progiem 80%. Działa niezależnie od aplikacji Flask. Do LMS wgraj jedno archiwum ZIP bez rozpakowywania.

- [SCORM 1.2 dla Moodle](scorm/dist/NAVI-SCORM-1.2.zip)
- [SCORM 2004, 4th Edition](scorm/dist/NAVI-SCORM-2004-4ed.zip)
- [Kurs offline](scorm/dist/NAVI-kurs.html) — pobierz plik HTML i otwórz w przeglądarce.
- [Instrukcja i scenariusz warsztatów](scorm/dist/NAVI-instrukcja.txt)

Aby ponownie zbudować kurs, uruchom `cd scorm` i `python build.py`. Skrypt korzysta z pliku `static/content/default.json` w repozytorium oraz lokalnych zasobów kursu. Wyniki zapisuje w `scorm/dist`. Polecenie `python check.py` sprawdza archiwa i manifesty XML z użyciem biblioteki lxml. Schematy pochodzą z [SCOBot](https://github.com/cybercussion/SCOBot/tree/HEAD/schemas).
