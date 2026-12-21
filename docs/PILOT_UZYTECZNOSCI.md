# Pilotaż użyteczności — Laboratorium Produktywności 2027

**Wersja testowa:** gałąź `feature/productivity-lab-2027`, PR [#1](https://github.com/silentmichal/produktywnosc_z_ai/pull/1). **Status:** instrukcja przygotowana; testy z udziałem osób nie zostały jeszcze przeprowadzone.

## Cel i zakres

Sprawdzić, czy osoba nietechniczna samodzielnie przejdzie pięć etapów: diagnoza → Strateg → Operator → mikrostart → eksperyment 7 dni i czy wyniesie z ćwiczenia wykonalny plan. Osobno ocenić interfejs mobilny, zrozumiałość treści, ochronę prywatności i różnicę między „skopiowałem prompt” a „AI wykonała zadanie”.

**Próba:** 2–3 osoby o różnej biegłości. Proponowane role: 1) pierwszy kontakt z AI, 2) okazjonalny użytkownik, 3) użytkownik ChatGPT, ale bez doświadczeń z agentami. Dla każdej osoby odrębny test bez podglądania innych sesji.

**Materiały:** telefon + laptop (przynajmniej jedno urządzenie mobilne), karta obserwacji, fikcyjny zestaw zadań. Nie zbierać nazwisk, haseł, treści prawdziwej poczty, danych klientów ani szczegółów życia osobistego. Wykorzystać przycisk „Załaduj przykładowe zadania”.

## Procedura badawcza (około 15–20 minut na osobę)

**Wprowadzenie (1 minuta).** „Sprawdzamy czytelność produktu, nie Twoje umiejętności. Możesz przerwać w dowolnym momencie. Wykorzystaj fikcyjne zadania. Mów, co teraz próbujesz zrobić”.

| Krok | Polecenie testowe | Co rejestrować |
| --- | --- | --- |
| 1. Diagnoza (3 min) | Wprowadź przykładowe zadania i wskaż dostępny czas oraz poziom energii. Zapisz odpowiedź na pytanie o jasność priorytetu. | Czy znajdzie przycisk przykładu i rozumie, co oznacza ocena przed ćwiczeniem? |
| 2. Strateg (3 min) | Wybierz jedno zadanie do rozpoczęcia i opowiedz, co się dzieje z pozostałymi. | Czy potrafi wskazać wybór, czy tekst o odłożonych zadaniach jest jasny? |
| 3. Operator (3 min) | Ustaw szacowany czas zadania wyższy niż dostępny blok. Powiedz, co sugeruje aplikacja. | Czy zauważy bufor i fakt, że plan trzeba ograniczyć? |
| 4. Mikrostart (3 min) | Wymyśl najmniejszy krok. Uruchom 90 sekund, zatrzymaj timer, oceń wykonanie. | Czy umie odróżnić intencję od faktycznie wykonanego działania? |
| 5. Eksperyment (4 min) | Zapisz termin, przeszkodę, odpowiedź „to” oraz miernik; pobierz kartę. | Czy wie, co zrobi jutro, skąd wiadomo, czy plan jest szkicem, gdzie zapisano plik? |
| 6. Prywatność (2 min) | Wskaż, gdzie dane są przechowywane i co stanie się po „Kopiuj prompt”. | Czy rozumie, że ćwiczenia nie wysyłają danych do zewnętrznej AI (wyjątek: pytania w zakładce „Zapytaj asystenta”) i nie ustawia wydarzeń w kalendarzu? |

**Po teście (2 min):** ocena 1–5 dla zrozumiałości, poczucia kontroli i przydatności. Pytania: „Co było najbardziej niejasne?”, „Na którym kroku utknąłeś/aś?”, „Czy potrafiłbyś/potrafiłabyś samodzielnie użyć planu jutro?” i „Który ekran warto uprościć?”.

## Karta obserwacji (kopiuj dla każdej anonimowej sesji)

- ID sesji: TEST-__
- Urządzenie / przeglądarka:
- Doświadczenie z AI: początkujący / okazjonalny / regularny
- Czy ukończono wszystkie etapy? tak / nie
- Pomoc prowadzącego: 0 / 1 / więcej interwencji
- Czas do pobrania planu:
- Czy własnymi słowami wyjaśniono różnicę „AI proponuje / człowiek decyduje”? tak / nie
- Czy wykonano pierwszy ruch, czy tylko go zapisano? wykonano / tylko zapisano
- Liczba momentów zawahania / niezrozumienia:
- Trzy cytaty lub obserwacje bez danych osobowych:
- Ocena jasności 1–5:
- Ocena przydatności 1–5:
- Pomysł na jedną poprawkę:

## Zasady klasyfikacji problemów

- **P0 — blokujący:** nie można przejść etapu albo dane są błędnie nadpisywane. Nie publikować.
- **P1 — istotny:** użytkownik nie rozumie, co robi, czy AI rzeczywiście działa, albo gdzie trafiają informacje. Poprawić przed publikacją.
- **P2 — doskonalący:** układ lub sformułowanie spowalnia, ale nie blokuje. Zaplanować, jeśli powtarza się w ≥2 testach.

## Proponowana bramka decyzji (kryteria robocze, nie wyniki)

- [ ] Wszystkie trzy osoby docierają do karty końcowej w maksymalnie 20 minut.
- [ ] Przynajmniej dwie osoby kończą bez podpowiedzi prowadzącego.
- [ ] Każda osoba rozumie, że AI w aplikacji jest opcjonalna i prompty trzeba wkleić samodzielnie.
- [ ] Każda osoba potrafi wskazać jeden faktyczny następny krok oraz sposób jego sprawdzenia.
- [ ] Brak problemów P0/P1, wszystkie błędy automatyczne naprawione.
- [ ] Po scaleniu i wdrożeniu sprawdzona jest nowa strona na docelowej domenie.

**Ważne:** wypełniona karta pilotażu to jedyna podstawa do stwierdzeń typu „sprawdzone na uczestnikach”. Automatyczne testy Playwright / GitHub Actions nie są pilotażem z ludźmi.
