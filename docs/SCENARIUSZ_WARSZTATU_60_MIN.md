# Scenariusz warsztatu: Produktywność z AI — od uwagi do mierzalnego efektu

[Marta i Adam — dwa pokazy, instrukcja prowadzenia i pomoc przy pustych polach](STUDIA_PRZYPADKOW.md)

**Wersja robocza:** 16 grudnia 2026  
**Czas:** 45–60 minut  
**Główna praktyka:** jeden kompletny eksperyment AI, od wyboru zadania do pomiaru i decyzji.  
**Moduł uczestnika:** [Eksperyment AI](/experiment.html)

## Obietnica dla uczestnika

Po warsztacie uczestnik:
1. wybierze jedno powtarzalne, sensowne zadanie do wsparcia AI;
2. określi poziom ryzyka i zdecyduje, jakie dane może bezpiecznie wykorzystać;
3. zmierzy punkt wyjścia: czas, jakość i kryteria akceptacji;
4. przygotuje polecenie z kontekstem, ograniczeniami i oczekiwanym formatem;
5. wykona zadanie w wybranym narzędziu AI i sprawdzi odpowiedź;
6. porówna cały czas pracy i jakość, zamiast liczyć wyłącznie sekundy generowania;
7. wyjdzie z planem testu na siedem dni i jasną granicą odpowiedzialności człowieka.

**Nie obiecujemy:** określonego procentu oszczędności, automatycznej produktywności ani tego, że AI będzie lepsze od człowieka w każdym zadaniu.

## Przebieg 60 minut

| Czas | Segment | Działanie uczestnika | Rola prowadzącego |
|---|---|---|---|
| 0–5 min | Otwarcie | Wybiera jeden obszar, w którym chciałby odzyskać uwagę. | Ustala kontrakt: mniej narzędzi, więcej sprawdzonej praktyki. |
| 5–13 min | Aukcja uwagi | Rozdziela 10 żetonów między ważne obszary i porównuje wybór z typowym tygodniem. | Pyta, co jest zobowiązaniem, a co świadomym wyborem. |
| 13–18 min | Wybór zadania i ryzyko | Wybiera jedną powtarzalną czynność; ocenia ją jako zieloną, żółtą lub czerwoną. | Wyjaśnia, że kolory są heurystyką, nie klasyfikacją prawną. |
| 18–23 min | AS-IS | Zapisuje czas, jakość i kryteria dobrego wyniku bez AI. | Pilnuje, by uczestnicy nie zaczynali od zgadywania oszczędności. |
| 23–33 min | Wykonanie z AI | Buduje prompt, kopiuje go do narzędzia AI i wkleja odpowiedź. | Demonstruje cały proces na fikcyjnym przykładzie, potem daje czas na własną próbę. |
| 33–40 min | Weryfikacja | Sprawdza fakty, liczby, kompletność, format i prywatność. Wykonuje ćwiczenie „znajdź trzy błędy”. | Pokazuje, że płynność języka nie jest dowodem poprawności. |
| 40–45 min | Pomiar | Dodaje czas generowania, weryfikacji i poprawek; ocenia jakość. | Porównuje cały proces z punktem wyjścia. |
| 45–52 min | Mental i plan 7 dni | Wybiera przeszkodę, plan „jeśli–to”, pierwszy krok i datę przeglądu. | Łączy WOOP z małym, wykonalnym eksperymentem. |
| 52–60 min | Omówienie i Q&A | Formułuje jedną rzecz, którą przetestuje. | Podsumowuje wnioski, nie wymusza deklaracji wdrożenia. |

### Człowiek i AI w ramach 60 minut

W bloku wyboru zadania przeznacz minutę na [obawę i zabezpieczenie](https://produktywnosczai.vercel.app/#human). Przed napisaniem polecenia daj 30 sekund na samodzielny pomysł. Podczas kontroli zapytaj o emocje, które odbiorca wyraził własnymi słowami, i o osobę odpowiedzialną za złożoną obietnicę. W podsumowaniu dolicz pracę, którą błędna odpowiedź przenosi na innych. [Przykłady dla prowadzącego](STUDIA_PRZYPADKOW.md).

### Wariant 45-minutowy

Skróć aukcję do 5 minut, demonstrację do 7 minut, a omówienie do 3 minut. Nie usuwaj pomiaru ani weryfikacji — to one odróżniają warsztat produktywności z AI od pokazu promptów.

## Demonstracja prowadzącego: odpowiedź na pytanie klienta

Użyj fikcyjnych danych, aby nie ujawniać danych firmy ani klienta.

**Źródło:**
- produkt: rower miejski Luma 7;
- cena: 1 899 PLN;
- dostawa: do 5 dni roboczych;
- gwarancja: 24 miesiące;
- brak potwierdzonej informacji o koszcie dostawy i zasadach zwrotu.

**Polecenie:** przygotuj krótką, uprzejmą odpowiedź e-mail. Podaj tylko potwierdzone informacje. Nie wymyślaj kosztów ani zasad zwrotu. Jeśli czegoś brakuje, oznacz to jako informację do potwierdzenia.

**Co demonstrujemy:**
1. prompt z celem, kontekstem, ograniczeniami i formatem;
2. odpowiedź AI;
3. kontrolę liczb i warunków względem źródła;
4. poprawę odpowiedzi;
5. pomiar czasu od początku do gotowego, sprawdzonego wyniku.

**Ćwiczenie „znajdź trzy błędy”:** uczestnik otrzymuje gładką odpowiedź, w której AI zmienia cenę na 1 799 PLN, termin na 3 dni robocze i gwarancję na 12 miesięcy. Wszystkie trzy elementy są sprzeczne ze źródłem. Po ćwiczeniu uczestnik ma umieć wskazać, że kontrola faktów jest częścią zadania, a nie dodatkiem.

## Mapa ryzyka: zielone / żółte / czerwone

To prosta reguła warsztatowa do rozpoczęcia rozmowy. Nie zastępuje polityki bezpieczeństwa organizacji, oceny prawnej ani klasyfikacji danych.

- **Zielone:** publiczne lub niepoufne treści, formatowanie, burza mózgów, szkic planu. Nadal sprawdzamy wynik.
- **Żółte:** projekt odpowiedzi do klienta, raport, analiza dokumentu, podsumowanie spotkania. Używamy tylko zatwierdzonego narzędzia i dozwolonych danych; człowiek sprawdza i zatwierdza.
- **Czerwone:** hasła, dane wrażliwe, poufne dane klientów/pracowników, decyzje wysokiego ryzyka lub nieodwracalne działania. Nie przekazujemy ich do niezatwierdzonego narzędzia i nie oddajemy modelowi ostatecznej decyzji. Zmieniamy przykład na syntetyczny lub korzystamy z zatwierdzonego środowiska i procedur.

## Pomiar: co liczymy

**Czas bez AI:** wykonanie zadania według ustalonych kryteriów.  
**Czas z AI:** przygotowanie kontekstu i promptu + generowanie + czytanie + weryfikacja + poprawki + przygotowanie do użycia.

Oszczędność netto = czas bez AI − (przygotowanie promptu + generowanie + czytanie/weryfikacja + poprawki)

Przykład dydaktyczny (nie wynik badania):
- bez AI: 12 minut, jakość 4/5;
- AI: przygotowanie 2 minuty + generowanie 1 minuta + kontrola 3 minuty + poprawki 2 minuty = 8 minut;
- różnica: 4 minuty; jakość po AI nadal 4/5.

Interpretacja:
- krócej i jakość nie spadła — warto powtórzyć test;
- krócej, ale jakość spadła — nie nazywamy tego sukcesem;
- bez oszczędności czasu, ale jakość wzrosła — może to być uzasadnione, zależnie od celu;
- brak gotowego wyniku — zadanie nie zostało zakończone.

Jedna próba jest sygnałem, nie dowodem trwałego efektu. Powtórz pomiar na kilku podobnych zadaniach.

## Mental: jak zamienić zamiar w działanie

Wykorzystaj WOOP jako krótką strukturę:
1. **Wish:** czego chcę spróbować?
2. **Outcome:** co dobrego da mi ten rezultat?
3. **Obstacle:** co realnie może mnie zatrzymać?
4. **Plan:** jeśli pojawi się przeszkoda X, zrobię Y.

Przykład: „Jeśli dostanę kolejną podobną wiadomość, użyję zatwierdzonego szablonu promptu, sprawdzę fakty i dopiero wtedy zatwierdzę odpowiedź”.

Krótki reset może pomóc zatrzymać automatyzm i wybrać następny krok, ale nie obiecujemy, że 60 sekund samo w sobie podniesie produktywność. Uczestnik sam ocenia, czy przerwa, ruch, oddech lub zamknięcie rozpraszaczy są mu w danym momencie potrzebne.

**Partner Postępu (opcjonalnie):** uczestnik może skopiować instrukcję dla asystenta AI, który podczas kolejnych dobrowolnych check-inów pyta o próbę, czas, jakość i przeszkody. Instrukcja nie tworzy automatycznie DOT-a, harmonogramu ani monitorowania. Uczestnik sam wraca z aktualizacją i decyduje, jakie informacje udostępnia.

## Narzędzia — jak je pokazać bez przeciążenia

W głównej ścieżce zostają trzy ramy:
- **Eisenhower:** co zrobić, zaplanować, przekazać lub ograniczyć;
- **PDCA:** jak przetestować małą zmianę i zdecydować, co poprawić;
- **Pre-mortem:** co może pójść nie tak i jak ograniczyć ryzyko.

Pozostałe metody są w zwijanej bibliotece dodatkowej. Katalog narzędzi AI jest materiałem referencyjnym, a nie listą aplikacji do zainstalowania podczas warsztatu.

## Badania — jak o nich mówić

- **Noy i Zhang (2023, Science):** eksperyment na zadaniach pisemnych; uczestnicy z ChatGPT wykonywali badane zadania średnio o 40% szybciej i z oceną jakości wyższą o 18%. Nie przenosimy tego wyniku na każdy rodzaj pracy.
- **Dell’Acqua i in. (2026, Organization Science):** AI może poprawiać szybkość w zadaniach mieszczących się w jego możliwościach, ale błędne poleganie na nim poza tą granicą może pogarszać poprawność. To uzasadnia dobór zadania i weryfikację.
- **Lee i in. (CHI 2025):** badanie ankietowe dotyczące deklarowanego wysiłku krytycznego i zaufania do AI; nie jest dowodem, że AI obniża inteligencję.
- **Workslop (BetterUp Labs / Stanford Social Media Lab, 2025):** ankieta 1 150 pracowników umysłowych w USA; 40% deklarowało otrzymanie workslop w ostatnim miesiącu. To ankieta samoopisowa, nie eksperyment.
- **METR (2025/2026):** wynik +19% czasu z wczesnego badania programistów nie jest aktualnym werdyktem. Aktualizacja z lutego 2026 r. wskazała, że follow-up ma poważne ograniczenia selekcji i pomiaru. Wniosek: mierz własne zadanie.
- **Wang i in. (2021):** metaanaliza MCII obejmująca 21 badań i 15 907 osób; g = 0,336. Autorzy odnotowali heterogeniczność i możliwy bias publikacyjny. WOOP jest praktyczną strukturą z tej rodziny, nie dowodem skuteczności naszego warsztatu.

Pełne karty, ograniczenia i linki: [biblioteka badań](/evidence.html) oraz [przewodnik prowadzącego](BADANIA_NAUKOWE.md).

## Co uczestnik zabiera

- kompletną kartę jednego eksperymentu;
- własny prompt i odpowiedź AI;
- checklistę weryfikacji;
- porównanie czasu i jakości;
- decyzję, czy warto powtórzyć zadanie;
- plan na siedem dni i datę przeglądu;
- jasną granicę: co może przygotować AI, a co zatwierdza człowiek.

## Standard prowadzenia

- Nie pokazuj 15 narzędzi jeden po drugim.
- Nie zaczynaj od promptu; zacznij od zadania i kryterium wyniku.
- Nie pomijaj weryfikacji i poprawek w pomiarze czasu.
- Nie przedstawiaj ankiet jako eksperymentów.
- Nie obiecuj procentowej oszczędności.
- Daj uczestnikom wybór: pracują na fikcyjnym przykładzie albo na własnym, niepoufnym zadaniu.
- Jeśli ktoś nie zdąży wykonać pełnej próby, kończy z gotowym planem i miernikiem, a nie z fikcyjnym wynikiem.

## Checklista przed warsztatem

- [ ] Sprawdź, czy /experiment.html działa na komputerze i telefonie.
- [ ] Przetestuj kopiowanie promptu do co najmniej jednego modelu AI.
- [ ] Przejdź cały przykład demonstracyjny i sprawdź trzy błędy.
- [ ] Upewnij się, że karta eksportu zawiera prompt, odpowiedź, czas, jakość i plan.
- [ ] Przygotuj przykłady bez danych osobowych i poufnych.
- [ ] Przypomnij, że narzędzie nie uruchamia AI automatycznie.
- [ ] Zostaw czas na pytania i omówienie granic odpowiedzialności.
