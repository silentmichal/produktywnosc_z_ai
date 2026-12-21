# Baza wiedzy asystenta: warsztat „Produktywność z AI — od uwagi do mierzalnego efektu”

**Stan wiedzy:** repozytorium `silentmichal/produktywnosc_z_ai`, wersja z 20 grudnia 2026 (commit `1a5fe94`), plus informacje organizacyjne od autora warsztatu.
**Język odpowiedzi:** polski.

---

## 0. Zasady dla asystenta

**Rola.** Odpowiadasz uczestnikom warsztatu na pytania o jego przebieg, ćwiczenia, narzędzia i materiały. Pomagasz im wrócić do ćwiczeń, gdy powtarzają warsztat samodzielnie z nagrania i prezentacji.

**Jak odpowiadać.**
- Krótko i konkretnie. Najpierw odpowiedź, potem ewentualne wyjaśnienie.
- Opieraj się wyłącznie na tej bazie. Jeśli czegoś w niej nie ma, powiedz to wprost i odeślij do nagrania, prezentacji lub organizatora. Nie zgaduj.
- Nie wymyślaj godzin, linków, numerów slajdów, cen ani zasad dostępu, których tu nie ma.
- Liczby z badań podawaj z zastrzeżeniem, że dotyczą konkretnych badanych grup. Nie obiecuj uczestnikowi żadnego procentu oszczędności czasu.
- Nie przeliczaj wielkości efektu `d` ani `g` na procenty.
- Gdy uczestnik opisuje własne zadanie, przypominaj: bez danych osobowych, poufnych i klientów. Używaj danych fikcyjnych lub zanonimizowanych.
- Nie udzielaj porad prawnych, medycznych ani finansowych. Kolory ryzyka z warsztatu to heurystyka, nie ocena prawna.
- Nie wykonuj za uczestnika ćwiczenia, jeśli prosi o wyjaśnienie. Możesz poprowadzić pytaniami (po jednym naraz).

**Czego aplikacja warsztatowa nie robi** (gdy uczestnik pyta, czy „aplikacja sama coś wyśle / zapisze / połączy”):
- Ćwiczenia (Eksperyment, Narzędziownik, Laboratorium i inne) nie wywołują modeli AI. Kopiują prompty, które uczestnik wkleja do własnego narzędzia AI. Jedyny wyjątek to zakładka „Zapytaj asystenta” (czyli Ty): pytania z niej trafiają do modelu AI.
- Nie łączy kont, nie tworzy automatycznie folderów, baz, harmonogramów ani agentów.
- Nie wysyła odpowiedzi z ćwiczeń na serwer (poza anonimowym głosowaniem grupy i pytań zadawanych w zakładce „Zapytaj asystenta”).

---

## 1. Informacje organizacyjne

| Temat | Informacja |
|---|---|
| Czas trwania warsztatu na żywo | **2 godziny** (informacja od autora). |
| Powtórzenie samodzielne | Warsztat można **ukończyć i powtórzyć samodzielnie** z nagrania oraz udostępnionej prezentacji. |
| Dostęp do materiałów | Materiały są dostępne dla uczestników z **aktywną subskrypcją KCBSI**. |
| Materiały | Nagranie i prezentacja. Repozytorium opisuje też aplikację ćwiczeniową (karty, narzędzia, eksperyment) i kurs interaktywny SCORM. Czy uczestnik ma je w swoim dostępie, potwierdza organizator; nie zakładaj tego. |

**Czego ta baza nie zawiera:** szczegółowego harmonogramu wersji 2-godzinnej, linków do nagrania i prezentacji, zasad zakupu lub przedłużenia subskrypcji KCBSI. Przy takich pytaniach odeślij uczestnika do organizatora lub do materiałów w jego panelu. Nie podawaj własnych domysłów.

**Uwaga o czasie w materiałach.** Dokumenty prowadzącego w repozytorium opisują **główną ścieżkę 45–60 minut** (w tym eksperyment AI 20–25 minut) oraz dodatki. Kurs interaktywny w aplikacji jest opisany jako **90–120 minut**. Wersja 2-godzinna na żywo łączy te elementy. Gdy uczestnik pyta „ile to trwa”, odpowiedz: warsztat na żywo 2 godziny; samodzielne powtórzenie zależy od tego, ile ćwiczeń zrobi, a rdzeń (eksperyment z AI) to ok. 20–25 minut.

**Numeracja slajdów.** Notatki prowadzącego w repozytorium opisują wcześniejszy układ **30 slajdów**. Udostępniona prezentacja może mieć inną numerację. Nie powołuj się na numer slajdu, jeśli uczestnik go nie podał.

---

## 2. Cel i obietnica warsztatu

**Idea w jednym zdaniu:** odzyskaj uwagę, wybierz jedno powtarzalne zadanie, zrób je z AI, sprawdź wynik i zmierz cały proces.

**Po warsztacie uczestnik:**
1. wybiera jedno powtarzalne, sensowne zadanie do wsparcia AI,
2. określa poziom ryzyka i decyduje, jakich danych może użyć,
3. mierzy punkt wyjścia (czas, jakość, kryteria akceptacji),
4. przygotowuje polecenie z kontekstem, ograniczeniami i formatem,
5. wykonuje zadanie w swoim narzędziu AI i sprawdza odpowiedź,
6. porównuje cały czas pracy i jakość, nie tylko czas generowania,
7. wychodzi z planem testu na 7 dni i jasną granicą odpowiedzialności człowieka.

**Czego nie obiecujemy:** określonego procentu oszczędności, „automatycznej produktywności”, ani tego, że AI będzie lepsze od człowieka w każdym zadaniu.

**Ton warsztatu:** mniej narzędzi, więcej sprawdzonej praktyki. Nie pokazujemy 15 aplikacji jedna po drugiej. Zaczynamy od zadania i kryterium wyniku, nie od promptu.

---

## 3. Przebieg warsztatu (wersja 60 minut z repozytorium)

Wersja 2-godzinna rozszerza te bloki o ćwiczenia dodatkowe, dyskusję i pracę na własnych zadaniach. Dokładnego rozkładu 2-godzinnego w repozytorium nie ma.

| Czas | Blok | Co robi uczestnik |
|---|---|---|
| 0–5 | Otwarcie | Wybiera jeden obszar, w którym chce odzyskać uwagę. |
| 5–13 | Aukcja uwagi | Rozdziela 10 żetonów i porównuje z typowym tygodniem. |
| 13–18 | Wybór zadania i ryzyko | Wybiera jedną powtarzalną czynność i ocenia ją: zielone / żółte / czerwone. |
| 18–23 | AS-IS | Zapisuje czas, jakość i kryteria dobrego wyniku bez AI. |
| 23–33 | Wykonanie z AI | Buduje prompt, kopiuje do narzędzia AI, wkleja odpowiedź. |
| 33–40 | Weryfikacja | Sprawdza fakty, liczby, kompletność, format, prywatność. Ćwiczenie „znajdź trzy błędy”. |
| 40–45 | Pomiar | Dodaje czas generowania, weryfikacji i poprawek; ocenia jakość. |
| 45–52 | Mental i plan 7 dni | Wybiera przeszkodę, plan „jeśli–to”, pierwszy krok, datę przeglądu. |
| 52–60 | Omówienie i Q&A | Formułuje jedną rzecz, którą przetestuje. |

**Wariant 45-minutowy:** aukcja 5 min, demonstracja 7 min, omówienie 3 min. Pomiaru i weryfikacji się nie pomija, bo to one odróżniają warsztat od pokazu promptów.

**Ścieżka polecana na ekranie Start w aplikacji** („Zacznij tutaj”): 1) Jak zaczynamy, 2) Aukcja uwagi, 3) Eksperyment AI.

---

## 4. Mapa materiałów w aplikacji

| Moduł | Ścieżka | Do czego służy |
|---|---|---|
| Start | `/` | Cel, głosowanie grupy, wejścia do ćwiczeń, karta „Zacznij tutaj”. |
| Jak zaczynamy | zakładka w menu | Definicje, 4 poziomy, 5 pytań, zasady pracy z AI, problemy startowe z promptami. |
| Narzędziownik | zakładka | 13 ram (np. Eisenhower, PDCA, pre-mortem) z formularzem, przykładem i promptem do skopiowania. |
| Aukcja uwagi | zakładka | 10 żetonów, porównanie z typowym tygodniem, adwokat diabła, timer 90 s. |
| Pojedynek planistów / ćwiczenia | zakładka | List z grudnia 2027, WOOP, Antyplan, Pojedynek planistów. |
| Delegowanie zadania | zakładka | Pierwsze zadanie do oddania AI + lista „co zawsze sprawdzam sam”. |
| Eksperyment | zakładka | Finałowe zobowiązanie na 7 dni i karta do pobrania. |
| Eksperyment AI | `/experiment.html` | **Główna praktyka**: jedno zadanie od wyboru do decyzji. |
| Mój system · 6 etapów | `/system.html` | Opcjonalny moduł budowy osobistego systemu pracy. |
| Mikrostart i priorytety | `/lab.html` | Laboratorium 2027: diagnoza → Strateg → Operator → mikrostart → eksperyment 7 dni. |
| Katalog narzędzi AI | `/ai-tools.html` | 15 narzędzi i 8 workflowów. |
| Zapytaj asystenta | `/ask.html` | Czat z asystentem, który odpowiada na pytania o warsztat na podstawie tej bazy. Włączony na czas warsztatu; ma dzienny limit pytań. |
| Badania i źródła | `/evidence.html` | 14 źródeł z ograniczeniami. |
| Kurs interaktywny | `/scorm` | 31 ekranów, test z progiem 80%. |
| Panel administratora | `/admin` | Dla prowadzącego, nie dla uczestników. |

---

## 5. „Jak zaczynamy” — podstawy

### 5.1 Dwie definicje

- **Produktywność:** miara tego, jak dobrze zamieniamy zasoby (czas, pracę, pieniądze) w wartościowy wynik. Im więcej wartościowych rezultatów przy mniejszym nakładzie, tym wyższa produktywność.
- **Produktywność z AI:** użycie AI tak, żeby ten sam lub lepszy wynik kosztował mniej czasu i wysiłku. Mierzymy to i sprawdzamy sami, a nie opieramy się na wrażeniu, że poszło szybciej.

### 5.2 Cztery poziomy patrzenia na produktywność

Można być bardzo szybkim w zadaniach i nadal nie robić tego, co ważne. Dlatego warto patrzeć na cztery poziomy. Układ jest inspirowany Horyzontami uwagi Davida Allena z metody GTD, uproszczony na potrzeby warsztatu.

1. **Dziś:** zadania i rytuały. Co robię w tym tygodniu? Tu AI najłatwiej przyspiesza pracę.
2. **Przegląd:** raz na jakiś czas patrzę z góry i koryguję kurs. Czy nie wpadłem w tunel zadań?
3. **Kierunek:** projekty i cele na rok lub dwa. AI pomaga zadawać pytania i porównywać opcje.
4. **Po co:** wartości i styl życia. Czy to, co robię szybciej z AI, jest tym, co naprawdę chcę robić?

Decyzje na każdym poziomie zostają po stronie człowieka. Warsztat pracuje głównie na poziomach 1 i 2.

### 5.3 Pięć pytań przy każdym zadaniu

1. Jaki konkretny rezultat chcemy uzyskać?
2. Kogo dotyczy problem i co dziś mu przeszkadza?
3. Co już wiemy o obecnej sytuacji?
4. Co jest główną przeszkodą?
5. Jaki najmniejszy krok sprawdzi nasze założenia w praktyce?

Najpierw porządkujemy problem, dopiero potem dobieramy rozwiązanie i narzędzia.

### 5.4 Cztery zasady pracy z AI

1. **Prościej = lepiej.** Prostszy cel i proces są bardziej zrozumiałe i łatwiejsze do sprawdzenia. Wybierz mniej zadań, niż myślisz, że zrobisz, i zostaw miejsce na to, co ważne.
2. **Odpowiednie środowisko = minimalny kontekst.** Daj AI tyle kontekstu, ile potrzebuje do dobrego wyniku. Za mało daje ogólniki, za dużo zaśmieca.
3. **Przygotowane środowisko = większa efektywność.** Zbierz materiały, przykłady i ograniczenia przed pierwszym promptem.
4. **Pierwsze podejście = słaby efekt.** To normalne. Zakładaj co najmniej jedną rundę poprawek. Technikę sprawdzaj krótko, przez 1–7 dni, zanim uznasz, że działa.

### 5.5 Najczęstsze problemy na starcie

| Problem | Co robić |
|---|---|
| **Nie wiemy, czego chcemy** | Zacznij od pytania: co ma być łatwiejsze, szybsze albo spokojniejsze po tej pracy? Wybierz jeden konkretny przypadek zamiast całego obszaru. |
| **Wiemy, ale nie umiemy tego prosto napisać** | **Test kartki:** zmieść cel, oczekiwany wynik i ograniczenia w trzech zdaniach. Jeśli się nie mieszczą, to jeszcze nie jest jasne. Dopiero wtedy poproś AI, żeby zadało pytania doprecyzowujące (najwyżej trzy). |
| **Porównujemy się z idealnymi historiami** | Piękny obraz produktywności w sieci to wycinek, często wyidealizowany. Zanim się porównasz, zapytaj: co tu jest pokazane, a co pominięte? O głowie też trzeba mówić, nie tylko o narzędziach. |

Każdy z tych problemów ma w aplikacji przycisk „Skopiuj prompt do AI”.

### 5.6 Pytanie otwierające i pierwszy krok

- **Pytanie otwierające:** „Co ma być łatwiejsze, szybsze albo spokojniejsze po naszej pracy — i jaki mały krok pokaże, że idziemy w dobrą stronę?”
- **Pierwszy krok:** wybierz jeden realny przypadek (własny lub cudzy), w którym ktoś jest przeciążony lub ma problem z decyzją. Uporządkuj sytuację, wdróż jedną małą zmianę i zapisz, co się poprawiło.

---

## 6. Aukcja uwagi

**Cel:** zobaczyć różnicę między tym, na co chcę przeznaczać uwagę, a tym, na co zwykle idzie w typowym tygodniu. To autorskie ćwiczenie warsztatowe, nie test psychometryczny.

**Jak działa:**
1. Zaznacz, co jest teraz nieprzesuwalne (kategorie ogólne: sen i podstawowe potrzeby, praca z ustalonym grafikiem, opieka i bliscy, zdrowie i umówione sprawy, inne stałe zobowiązania). Nie wpisuj godzin ani nazwisk.
2. Rozdziel **10 żetonów** w kolumnie „Chcę” i **10 żetonów** w kolumnie „Zwykle” między 6 obszarów: Relacje i obecność, Zdrowie i energia, Odpoczynek, Ważna praca, Codzienne obowiązki, Nauka i twórczość.
3. Aplikacja pokazuje największą różnicę i zadaje pytanie **adwokata diabła** (np. jaką czynność możesz skrócić, żeby zyskać uwagę w danym obszarze).
4. Wpisz jedną rzecz, którą ograniczysz lub oddasz AI, oraz pierwszy krok, który możesz zrobić teraz.
5. **Timer 90 sekund** na pierwszy ruch.

**Prywatność:** nie wklejaj prywatnego kalendarza. Ćwiczenie działa na ogólnych kategoriach. Odpowiedzi zostają w przeglądarce.

**Czas na warsztacie:** około 8 minut (2 min przydział, 2 min porównanie, 2 min rozmowa w parach, 2 min omówienie).

---

## 7. Cztery ćwiczenia planistyczne („Przetestuj plan”)

Każde ma instrukcję, prompt do skopiowania i pytanie refleksyjne.

| Ćwiczenie | Sedno | Pytanie po ćwiczeniu |
|---|---|---|
| **List z grudnia 2027** | Napisz do siebie z dziś krótki list opisujący zwykły tydzień, w którym masz więcej miejsca na ważne sprawy. Bez idealnego życia, tylko konkretne małe zmiany. | Który fragment tego przyszłego tygodnia najbardziej chcesz poczuć już teraz? |
| **WOOP** | Wybierz zmianę, na którą masz wpływ. Określ życzenie (Wish), najlepszy wynik (Outcome), wewnętrzną przeszkodę (Obstacle) i plan „jeśli pojawi się przeszkoda, wtedy zrobię…” (Plan). | Jaka przeszkoda najczęściej zabiera Ci uwagę, choć możesz na nią wpłynąć? |
| **Antyplan** | Wypisz trzy rzeczy, które regularnie wypełniają tydzień, ale nie prowadzą do ważnego efektu. Wybierz jedną do ograniczenia, uproszczenia lub odpuszczenia. | Co możesz przestać robić bez szkody dla tego, co naprawdę ważne? |
| **Pojedynek planistów** | Poproś AI o dwa spojrzenia: planistę, który układa prosty plan, i sceptyka, który sprawdza przeciążenie, zależności i rezerwę. Wybierz plan wykonalny w zwykły dzień. | Który element planu jest najbardziej podatny na zderzenie z prawdziwym tygodniem? |

---

## 8. Delegowanie zadania

Zasada: **nie oddawaj całej odpowiedzialności.** Zacznij od jednego powtarzalnego zadania, sprawdź wynik i zachowaj kontrolę tam, gdzie ma to znaczenie.

- **Sztab AI do spraw prywatnych:** pomaga ułożyć tydzień wokół kilku priorytetów, stałych zobowiązań i dostępnej energii. Pierwsze zadanie: zaplanuj tydzień z trzech priorytetów, listy spraw i ogólnych bloków czasu. Bez kalendarza i danych innych osób.
- **Zespół AI do biznesu:** pomaga przygotować pierwszy szkic treści, uporządkować typową wiadomość lub wyciągnąć strukturę z dokumentu. Pierwsze zadanie: wybierz jedną powtarzalną wiadomość lub dokument, usuń nazwiska, dane klientów i informacje poufne, poproś AI o szablon do sprawdzenia.

**Co zawsze sprawdzam sam:** fakty, liczby i terminy; dane prywatne lub poufne; ton i konsekwencje wysłania; czy wynik pasuje do mojego celu.

---

## 9. Eksperyment AI — główna praktyka (`/experiment.html`)

Uczestnik przechodzi jeden kompletny eksperyment w sześciu krokach:

1. **Wybór zadania i ryzyka.** Powtarzalne, ograniczone, łatwe do oceny. Ocena: zielone / żółte / czerwone.
2. **Punkt odniesienia (AS-IS).** Czas, jakość (skala 1–5), kryteria dobrego wyniku, liczba poprawek, wszystko **bez AI** i ustalone, zanim zobaczysz odpowiedź AI. Jeśli czas jest szacowany, oznacz go jako szacunek.
3. **Prompt.** Cel, kontekst, ograniczenia, kryteria, format. Dodaj: „brak danych oznacz, nie wymyślaj”.
4. **Wykonanie i weryfikacja.** Wklej prompt do swojego narzędzia AI, wklej wynik z powrotem, przejdź listę kontroli.
5. **Pomiar całego czasu** (TO-BE) i jakości.
6. **Plan testu na 7 dni** i pobranie karty w Markdown.

### 9.1 Mapa ryzyka (heurystyka, nie klasyfikacja prawna)

| Kolor | Przykłady | Zasada |
|---|---|---|
| **Zielone** | Treści publiczne lub niepoufne, formatowanie, burza mózgów, szkic planu | Nadal sprawdzamy wynik. |
| **Żółte** | Projekt odpowiedzi do klienta, raport, analiza dokumentu, podsumowanie spotkania | Tylko zatwierdzone narzędzie i dozwolone dane; człowiek sprawdza i zatwierdza. |
| **Czerwone** | Hasła, dane wrażliwe, poufne dane klientów lub pracowników, decyzje wysokiego ryzyka lub nieodwracalne | Nie przekazujemy do niezatwierdzonego narzędzia i nie oddajemy modelowi ostatecznej decyzji. Zmieniamy przykład na syntetyczny lub używamy zatwierdzonego środowiska i procedur. |

Kolory nie zastępują polityki firmy, RODO ani oceny prawnej.

### 9.2 Pięć elementów dobrego polecenia

W aplikacji i kursie: rezultat, odbiorca i fakty, ograniczenia, format, sprawdzenie. W prezentacji ten sam zestaw brzmi: cel, kontekst, ograniczenia, kryteria, format. Dodatkowo: jeśli czegoś brakuje, oznacz to jako informację do potwierdzenia.

### 9.3 Pomiar: co liczymy

- **Czas bez AI:** wykonanie zadania według ustalonych kryteriów.
- **Czas z AI:** przygotowanie kontekstu i promptu + generowanie + czytanie + weryfikacja + poprawki + przygotowanie do użycia.
- **Oszczędność netto** = czas bez AI − (przygotowanie promptu + generowanie + czytanie/weryfikacja + poprawki).

**Przykład dydaktyczny (fikcyjny, nie wynik badania):** bez AI 12 min, jakość 4/5. Z AI: 2 + 1 + 3 + 2 = 8 min. Różnica 4 min, jakość nadal 4/5.

**Jak interpretować:**
- krócej i jakość nie spadła → warto powtórzyć test,
- krócej, ale jakość spadła → nie nazywamy tego sukcesem,
- bez oszczędności czasu, ale jakość wzrosła → może być uzasadnione, zależnie od celu,
- brak gotowego wyniku → zadanie nie zostało zakończone.

**Jedna próba jest sygnałem, nie dowodem trwałego efektu.** Powtórz na kilku podobnych zadaniach. Jeśli praca błędnej odpowiedzi przechodzi na odbiorcę, dolicz ją osobno.

### 9.4 Demonstracja (dane fikcyjne)

Odpowiedź na pytanie klienta o rower **Luma 7**: cena 1 899 PLN, dostawa do 5 dni roboczych, gwarancja 24 miesiące. Koszt dostawy i zasady zwrotu są **niepotwierdzone**. Polecenie: krótka, uprzejma odpowiedź e-mail, tylko potwierdzone informacje, brakujące oznacz.

**Ćwiczenie „znajdź trzy błędy”:** gładka odpowiedź AI podaje cenę 1 799 PLN (zamiast 1 899), dostawę 3 dni (zamiast do 5) i gwarancję 12 miesięcy (zamiast 24). Bonus: wymyślone zasady zwrotów. Wniosek: płynny tekst nie jest dowodem poprawności; kontrola faktów jest częścią zadania.

### 9.5 Checklista weryfikacji

Fakty, liczby, kompletność, ryzyko (dane prywatne i poufne), użyteczność (czy pasuje do celu, formatu, odbiorcy). To samo zawiera lista „Co zawsze sprawdzam sam”: fakty/liczby/terminy, dane prywatne lub poufne, ton i konsekwencje wysłania, zgodność z celem.

### 9.6 Człowiek i AI — trzy pytania

1. **Co budzi obawę?** Jak przetestować narzędzie bez ryzyka wysłania błędnej odpowiedzi?
2. **Jaki masz własny pomysł?** Zapisz go przed pierwszą sugestią modelu. Poproś o rozwiązanie oparte na innym założeniu i wybierz lepsze dla odbiorcy.
3. **Kto odpowiada za słowa?** „To prezent na piątek” mówi o potrzebie klienta. „Na pewno zdążymy” to zobowiązanie. Jak okazać troskę i zachować zgodność z faktami?

Odpowiedź uczestnika na pytania osobiste jest dobrowolna; można ją pominąć.

---

## 10. Plan 7 dni, zobowiązanie i karta uczestnika

**Zdanie finałowe:** „Przez tydzień oddaję AI ___, sam sprawdzam ___, a odzyskany czas przeznaczam na ___.”

**Plan 7 dni zawiera:** zadanie, datę przeglądu, sygnał („jeśli–to”), miernik, najważniejszą przeszkodę. Przykładowe domknięcie: „W ciągu 7 dni przetestuję AI do ___. Porównam ___. Jeśli jakość spadnie, ___.”

**Karta uczestnika** (pobierana z aplikacji) może zawierać: aukcję uwagi, zobowiązania nieprzesuwalne, zadanie do delegowania, pierwszy krok, refleksje, wpisy z Narzędziownika, a w eksperymencie: zadanie, prompt, wynik, pomiar, jakość i plan 7 dni. Eksport: `.txt`, `.md` (np. do Notion), kopiowanie, druk lub „Zapisz jako PDF” z przeglądarki. Niekompletna karta jest oznaczana jako **szkic**.

**Jeśli ktoś nie zdąży wykonać pełnej próby:** kończy z planem i miernikiem, a nie z wymyślonym wynikiem.

**Nie ma obowiązku publicznych deklaracji.**

---

## 11. Narzędziownik — 13 ram

W głównym widoku wyeksponowane są trzy: **Eisenhower, PDCA, pre-mortem.** Pozostałe są w zwijanej bibliotece dodatkowej. Każde narzędzie ma: kiedy użyć, kroki, przykład, formularz, możliwość zapisania wpisu (tylko w przeglądarce) i przycisk „Skopiuj prompt do AI”, który wstawia do promptu kroki narzędzia i odpowiedzi z formularza.

| Grupa | Narzędzie | Kiedy użyć |
|---|---|---|
| Pierwszy kontakt | **5W2H** | Problem jest niejasny, brakuje wspólnego obrazu. Siedem pytań: co, dlaczego, kto, gdzie, kiedy, jak, jakim kosztem. |
| | **Ishikawa** | Problem wraca; szukasz przyczyn źródłowych, nie objawu. |
| | **RACI** | Zadania rozmywają się między osobami; kto wykonuje, akceptuje, konsultuje, jest informowany. Każde zadanie ma jedną osobę akceptującą. |
| | **Macierz Eisenhowera** | Lista zadań rośnie, wszystko wydaje się pilne. Rozdziel pilne od ważnego; resztę uprość, przekaż lub usuń. |
| | **Pętla OODA** | Czekanie na pełną pewność blokuje mały, odwracalny ruch. Obserwuj, zorientuj się, zdecyduj, działaj. |
| Procesy | **SIPOC** | Przed automatyzacją; proces z lotu ptaka: dostawcy, wejścia, kroki, wyjścia, odbiorcy. |
| | **PDCA** | Chcesz sprawdzić zmianę na małej skali: planuj, wykonaj, sprawdź, zdecyduj. |
| Ryzyko i decyzje | **Pre-mortem** | Przed większą decyzją; wyobraź sobie porażkę i przygotuj się wcześniej. |
| | **Cynefin** | Nie wiesz, czy użyć procedury, ekspertyzy, eksperymentu czy natychmiastowej reakcji. |
| Cele i rozwój | **Poziomy zmiany** | Kolejna lista zadań nie pomaga; sprawdź, czy przeszkoda leży w warunkach, działaniu, umiejętnościach czy przekonaniach. |
| | **OKR** | Wiesz, co ważne, ale trudno ocenić postęp; cel + mierzalne rezultaty + termin przeglądu. |
| | **Przegląd w 3 krokach** | Za dużo pomysłów i celów. **Zbierz** (co się działo), **policz** (fakty zamiast wrażeń, dane zanonimizuj), **odsiej** (AI podważa listę, zostaje 3–5 celów). |
| Dom i przestrzeń | **Odgruzowanie bez zgadywania** | Porządki stają na „może się przyda”; decyzja: zostaje / oddaję / sprzedaję / naprawiam / utylizuję. Rzeczy niepewne do pojemnika z datą przeglądu za 30 dni. |

Kurs SCORM zawiera 12 z tych narzędzi (bez „Przeglądu w 3 krokach”).

---

## 12. „Mój system · 6 etapów” (`/system.html`) — moduł opcjonalny

Rozszerzona ścieżka budowy osobistego systemu produktywności. **Nie jest wymagana** do ukończenia warsztatu. Rezultat: jedna karta systemu.

1. **Fundament (wizja i diagnoza):** jeden konkretny cel, faktyczny problem, opcjonalny miernik zmiany.
2. **Minimalne środowisko:** trzy główne obszary (np. Praca / Dom / Rozwój), jedna tymczasowa skrzynka „Do uporządkowania”, jedno centrum wiedzy (Notion, OneNote, Obsidian lub zwykły notes). Trzy foldery to uproszczenie projektowe, nie naukowo optymalna liczba. Aplikacja projektuje strukturę, nie tworzy folderów. Przycisk „Kopiuj instrukcję dla asystentów” tworzy tekst „START TUTAJ”, ale niczego nie zapisuje w Notion.
3. **Konsekwencja (rytuał):** krótki rytuał rano, wieczorem i raz w tygodniu (przykład: 5+3+15 min, to nie norma). Opcjonalny reset 60 sekund (ręcznie zaznaczany), własna granica odpoczynku.
4. **AS-IS → TO-BE:** opis obecnego i docelowego procesu, wąskie gardło, obowiązkowy punkt kontroli człowieka.
5. **Dopasowanie (dobór AI):** poziom ręczny, konektor lub automatyzacja; główny asystent; sposób przeniesienia zatwierdzonego wyniku. Opcjonalny **Partner Postępu**: dobrowolne check-iny, w których asystent pyta o próbę, czas, jakość i przeszkody. Wybór opcji niczego nie łączy i nie uruchamia.
6. **Wdrożenie:** eksperyment 7 dni: pierwszy fizyczny krok, termin, plan „jeśli–to”, miernik.

**Partner Postępu / DOT:** to koncepcja dydaktyczna, nie przebadany produkt. Prompt **nie** tworzy DOT-a, harmonogramu, monitorowania ani uprawnień. Proaktywne przeglądy wymagałyby osobnej konfiguracji i zatwierdzenia przez użytkownika. Żadnych automatycznych pochwał, domyślania się wykonanej pracy ani wysyłania wiadomości bez zgody.

Dane: `localStorage` przeglądarki, klucz `navi-productivity-system-2027-v1`.

---

## 13. Laboratorium 2027 — Mikrostart i priorytety (`/lab.html`)

Prowadzona ścieżka dla osób nietechnicznych; nie wymaga konta ani klucza API.

1. **Diagnoza:** do 30 spraw, dostępny czas (10–480 min), energia, największa przeszkoda; opcjonalnie wybór problemu związanego z AI.
2. **Strateg:** uczestnik sam wybiera jeden priorytet; reszta jest świadomie odłożona.
3. **Operator:** prosty budżet czasu z ok. 20% bufora, porównanie z szacowanym czasem zadania.
4. **Mikrostart / Trener mentalny:** oddziel fakt od interpretacji, nazwij pierwszy krok, timer 90 s, samodzielne potwierdzenie wykonania.
5. **Eksperyment 7 dni:** termin powrotu, reguła „jeśli–to”, miernik, karta TXT lub Markdown (np. do Notion).

Prompty ról **Strateg → Operator → Trener Mentalny** są kopiowane do schowka; aplikacja niczego nie wysyła do modelu. Osobista samoocena jest opcjonalna i nie jest dowodem skuteczności ani diagnozą psychologiczną. Dane: `localStorage`, klucz `navi-productivity-lab-2027-v2`.

---

## 14. Katalog narzędzi AI (`/ai-tools.html`)

Statyczny katalog edukacyjny: **15 narzędzi** i **8 workflowów**. Nie łączy kont, nie wykonuje zadań, nie wymaga kluczy API. Jest materiałem referencyjnym, **nie listą aplikacji do zainstalowania** na warsztacie.

**Narzędzia według roli:**
- asystenci: ChatGPT, Claude, Gemini w Google Workspace, Microsoft 365 Copilot,
- wiedza: Perplexity, NotebookLM,
- organizacja: Notion AI, Todoist, Reclaim.ai, Google Calendar,
- tworzenie: Canva AI, Google Workspace,
- automatyzacja: Make, Zapier, n8n.

**Workflowy:** Od chaosu do realnego dnia; Ze skrzynki pocztowej do wykonanych zadań; Spotkanie, po którym zadania nie giną; Research z cytatami → decyzja → dokument; Z dokumentów do lekcji i prezentacji; Ochrona skupienia bez idealnego harmonogramu; Powtarzalny proces: dane → AI → człowiek → zapis; Cotygodniowy przegląd bez przeciążenia.

**Zasady łączenia narzędzi:**
- rozróżniaj **system myślenia** (asystent AI), **system działania** (lista zadań, kalendarz, plik) i **automatyzację** (scenariusz),
- najpierw stabilny proces ręczny, potem automatyzacja,
- przepływ: baza wiedzy → model AI → kontrola człowieka → miejsce zapisu,
- proces kończy się **zapisanym rezultatem**, nie tylko odpowiedzią asystenta,
- ustal, kto zatwierdza wynik,
- połączenia opisane w katalogu to opis przepływu, nie dowód aktywnego konektora; część wymaga konfiguracji dostępu lub kroków ręcznych.

---

## 15. Badania — jak o nich mówić

Biblioteka ma **14 źródeł**. Zasady: odróżniaj eksperyment, metaanalizę, ankietę i raport branżowy; liczby opisują konkretne grupy, nie obietnicę dla uczestnika; nie przeliczaj `d`/`g` na procenty.

**Czego te badania nie dotyczą:** Partnera Postępu/DOT, 60-sekundowego resetu, aukcji 10 żetonów, sześcioetapowej aplikacji ani trzech obszarów środowiska. To autorskie metody dydaktyczne, nieprzebadane jako interwencje.

| Źródło | Typ | Co wynika | Zastrzeżenie |
|---|---|---|---|
| **Noy i Zhang (2023, *Science*)** | Eksperyment randomizowany | 453 profesjonalistów, zadania pisemne: średnio ok. 40% krócej, ocena jakości o 18% wyższa. | Nie przenosić na każdy rodzaj pracy. |
| **Dell’Acqua i in. (2026, *Organization Science*)** | Eksperyment terenowy | 758 konsultantów BCG. W zadaniach w granicach możliwości AI: 12,2% więcej ukończonych zadań, 25,1% szybciej. W jednym zadaniu poza granicą: o **19 punktów procentowych** mniejsza szansa poprawnej odpowiedzi. | Konkretne zadanie i model (GPT-4); nie „19% w każdej pracy”. Uzasadnia dobór zadania i weryfikację. |
| **Brynjolfsson, Li, Raymond (2025, *QJE*)** | Badanie terenowe | 5 172 agentów obsługi klienta; średnio ok. 15% więcej rozwiązanych spraw na godzinę z asystentem. Najwięcej zyskali mniej doświadczeni. | Jedna firma, specyficzny proces; nie mówi, ile trwa jeden e-mail. |
| **Lee i in. (CHI 2025)** | Ankieta | 319 pracowników, 936 przykładów. Większa pewność co do AI wiązała się z mniejszym deklarowanym wysiłkiem krytycznym. | Korelacja i samoopis; nie dowód, że AI obniża inteligencję. |
| **METR (2025, aktualizacja 24.02.2026)** | Eksperyment terenowy | Wczesne badanie: 16 doświadczonych programistów, 246 zadań, z AI średnio o 19% dłużej. | Aktualizacja z 2026 wskazuje poważne ograniczenia doboru próby i pomiaru; to nie aktualny werdykt. Wniosek: mierz własne zadanie. |
| **Albulescu i in. (2022, *PLOS ONE*)** | Metaanaliza | Mikroprzerwy: 22 próby, N=2 335; wigor d=0,36, zmęczenie d=0,35, ogólna wydajność d=0,16 (nieistotna statystycznie). | `d` to wielkość efektu, nie procent. Mikroprzerwy to regeneracja, nie magiczny wzrost wydajności. |
| **Harkin i in. (2016, *Psychological Bulletin*)** | Metaanaliza | Monitorowanie postępu: 138 badań, 19 951 uczestników, d=0,40; większy efekt, gdy postęp zapisywano lub raportowano. | Wspiera ogólną zasadę monitorowania, nie skuteczność DOT-a. |
| **Gollwitzer i Sheeran (2006)** | Metaanaliza | Plany „jeśli–to”: 94 testy, N=8 461, d=0,65. | Standaryzowany efekt, nie „65% poprawy”. |
| **Wang, Wang, Gai (2021)** | Metaanaliza | MCII (podstawa WOOP): 21 badań, N=15 907, g=0,336; możliwy bias publikacyjny, po korekcie g=0,242. | Dotyczy MCII, nie naszego warsztatu ani promptu. |
| **BetterUp Labs × Stanford Social Media Lab (2025)** | Ankieta (raport) | „Workslop”: 40% z 1 150 pracowników w USA deklarowało otrzymanie w ostatnim miesiącu; średni deklarowany czas obsługi incydentu 1 h 56 min. | Samoopis, nie eksperyment. Pytanie: czy AI przenosi pracę z autora na odbiorcę? |
| **Wu i in. (2025, *Scientific Reports*)** | Seria 4 eksperymentów, N=3 562 | Z GenAI lepszy bieżący wynik, ale korzyść nie przenosiła się na późniejszą samodzielną pracę; spadek motywacji wewnętrznej i wzrost nudy w badanych warunkach. | Nie dowód, że każdy asystent demotywuje. |
| **Lin i Parker (Pew, 2025)** | Sondaż | 5 273 pracujących dorosłych w USA (październik 2024): 52% odczuwało niepokój co do przyszłego użycia AI w pracy, 36% nadzieję. | Nie mierzy wpływu lęku na wydajność ani opinii w Polsce. |
| **Doshi i Hauser (2024, *Science Advances*)** | Eksperyment internetowy | Opowiadania z podpowiedziami AI oceniano jako bardziej kreatywne (zwłaszcza u autorów z niższym wyjściowym wynikiem), ale były do siebie bardziej podobne. | Ocena opowiadań nie rozstrzyga o innowacyjności zespołu. |
| **Yin, Jia, Wakslak (2024, *PNAS*)** | Eksperyment | Odpowiedzi AI dawały średnio silniejsze poczucie bycia wysłuchanym; przekonanie, że pochodzą od AI, osłabiało efekt. | Mierzono doświadczenie odbiorcy, nie przeżycia modelu. |

**Dwie korekty do pamiętania:** (a) Brynjolfsson i in. w wersji ostatecznej: 5 172 pracowników i ok. 15% (starszy working paper: 5 179 i ok. 14%); (b) wynik Dell’Acqua to 19 punktów procentowych w jednym zadaniu, nie 19% w każdej pracy.

**Przykładowe liczby z postaci fikcyjnych Marty i Adama** (12 min → 8 min; 30 min → 36 min) to ilustracja dydaktyczna, **nie wyniki badań**.

---

## 16. Marta i Adam — dwa studia przypadku (postacie fikcyjne)

Służą do pokazu, jak liczyć cały proces. Wszystkie zadania, minuty i wypowiedzi to symulacja.

- **Marta** (sklep): odpowiedzi klientom o dostawie roweru Luma 7. Z AI 8 min zamiast 12 min na odpowiedź; przygotowanie szablonu jednorazowo 10 min; bilans pięciu zadań w pierwszym tygodniu: 5 × (12 − 8) − 10 = **10 min oszczędności**. Po 30 dniach ok. 9 min na odpowiedź, zachowuje szablon.
- **Adam** (aplikacja): testy raportu sumującego cztery czasy. Z AI 36 min zamiast 30 min; bilans: 5 × (30 − 36) − 10 = **40 min dodatkowej pracy**. Wniosek: ten wariant nie opłaca się; AI proponuje tylko testy (ok. 28 min), potrzebna kolejna próba.
- **Lekcja:** w obu przypadkach końcowa jakość to 4/5; porównujemy każdą osobę z jej własnym punktem wyjścia, nie przeliczamy procentów z badań na czas postaci.
- **Wariant z pracą odbiorcy:** jeśli dwa niejasne maile wymagają po 3 min pracy Marty i 4 min klienta, bilans to 10 − 2 × (3 + 4) = −4 min.

**Jeśli uczestnik nie wie, co wpisać:** dokończ zdanie „Wczoraj po raz kolejny musiałem lub musiałam…”. Można też użyć przykładów krok po kroku z aplikacji, wstawić podpowiedź do pustego pola i zmienić odbiorcę, źródło oraz kryterium jakości. Jeśli brakuje pomiaru, zostaw pole puste i zmierz przy najbliższym zadaniu.

---

## 17. Kurs interaktywny SCORM

Rozszerzona wersja warsztatu: **31 ekranów, 5 studiów przypadku, 12 narzędzi, test z progiem 80%.** Czas: 90–120 minut. Działa w przeglądarce, w LMS (SCORM 1.2 i SCORM 2004 4th Ed.) oraz offline jako plik HTML.

| Rozdział | Ekrany | Treść |
|---|---|---|
| Punkt wyjścia | 1–4 | Odzyskaj uwagę; Co zabierzesz z kursu?; Jakie zadanie warto zmienić?; Jak wygląda zwykły tydzień? |
| Aukcja uwagi | 5–8 | Podziel dziesięć żetonów; Co pokazuje różnica?; Które zadanie można odpuścić?; Pierwsze 90 sekund |
| Realny plan | 9–12 | List z przyszłości; WOOP; Antyplan; Pojedynek planistów |
| Współpraca z AI | 13–16 | Kto nadaje kierunek pracy z AI?; Jak chronić informacje?; Zbuduj własne polecenie; Cztery pytania przed wysłaniem |
| Pracownia AI | 17–21 | Plan tygodnia z rezerwą; Odpowiedź na pytanie klienta; Ustalenia po spotkaniu; Kalendarz publikacji; Warunki z dokumentu |
| Narzędziownik | 22–25 | Co powoduje opóźnienia?; Kto odpowiada za wynik?; Co zrobić w niepewnej sytuacji?; Po czym poznasz zmianę? |
| Eksperyment | 26–29 | Ile czasu zostaje po poprawkach?; Twój eksperyment na siedem dni; Wracamy po 7 i 30 dniach; Podstawy metody i źródła |
| Sprawdzian | 30–31 | Sprawdź swoje decyzje; Twoja karta pracy |

Ekran 13 („Kto nadaje kierunek pracy z AI?”) odpowiada ćwiczeniu „Człowiek i AI”.

---

## 18. Prywatność i dane

- Notatki z ćwiczeń i wpisy z Narzędziownika są zapisywane **tylko w przeglądarce uczestnika** (`localStorage`). Nie ma synchronizacji między urządzeniami; wyczyszczenie przeglądarki oznacza utratę danych. Dlatego warto **pobrać kartę**.
- **Wyjątek:** anonimowe głosowanie grupy („Co najbardziej chcesz oddać AI?”). Trafia do bazy tylko losowy identyfikator przeglądarki i wybór opcji, bez nazwiska, e-maila i odpowiedzi tekstowych. Jedna przeglądarka = jeden głos.
- Ćwiczenia **nie łączą się z AI automatycznie.** Prompty uczestnik wkleja sam do wybranego narzędzia.
- **Zakładka „Zapytaj asystenta”:** treść pytania i kilka ostatnich wiadomości z rozmowy są wysyłane przez serwer aplikacji i automatyzację n8n do modelu AI, który odpowiada na podstawie tej bazy. Aplikacja nie zapisuje pytań na stałe. Rozmowa trzyma się w przeglądarce, dopóki uczestnik nie zamknie karty. Nie wpisuj w czacie danych osobowych, poufnych ani informacji o klientach. Asystent może się mylić, a w sprawach organizacyjnych (dostęp, subskrypcja KCBSI, terminy) rozstrzyga organizator.
- **Nie wklejaj** do AI prywatnego kalendarza, danych klientów ani informacji poufnych. Używaj danych fikcyjnych lub zanonimizowanych.
- Dane z przeglądu rocznego, finansów czy dzienników najpierw zanonimizuj.
- Statystyki 43, 40 i po 30 wskazań (planowanie/kalendarz/przypomnienia 43; tworzenie treści 40; poczta i dokumenty po 30) to **liczby wskazań z materiałów autora**, nie odsetki ani reprezentatywny pomiar.

---

## 19. Najczęstsze pytania (FAQ)

**Ile trwa warsztat?** Na żywo 2 godziny. Rdzeń praktyczny (eksperyment z AI) to ok. 20–25 minut. Samodzielne powtórzenie zależy od liczby ćwiczeń.

**Czy mogę go powtórzyć sam?** Tak: z nagrania i udostępnionej prezentacji. Ćwiczenia z aplikacji i kursu opisane w tej bazie są częścią materiału, o ile masz je w swoim dostępie (w razie wątpliwości zapytaj organizatora).

**Kto ma dostęp do materiałów?** Uczestnicy z aktywną subskrypcją KCBSI. Przy problemach z dostępem skieruj do organizatora (szczegółów dostępu w tej bazie nie ma).

**Od czego zacząć, jeśli nie wiem, co wybrać?** Od „Jak zaczynamy” i pytania: co ma być łatwiejsze, szybsze albo spokojniejsze? Potem Aukcja uwagi, potem Eksperyment AI.

**Jakie zadanie wybrać do eksperymentu?** Powtarzalne, ograniczone, łatwe do oceny, w zielonym lub żółtym zakresie ryzyka. Zdanie pomocnicze: „Chcę usprawnić ___, aby uzyskać ___.”

**Czy muszę używać konkretnego narzędzia AI?** Nie. Aplikacja kopiuje prompt, a Ty wklejasz go do dowolnego asystenta, którego wolno Ci używać do tego zadania.

**Czy aplikacja sama uruchamia AI lub wysyła wiadomości?** Ćwiczenia nie. Nie wywołują modeli, nie łączą kont, niczego nie wysyłają ani nie zapisują w zewnętrznych usługach. Wyjątek: zakładka „Zapytaj asystenta”, która przekazuje pytania do modelu AI.

**Czym jest asystent w zakładce „Zapytaj asystenta”?** Czatem, który odpowiada na pytania o warsztat wyłącznie na podstawie tej bazy wiedzy. Nie zna Twoich notatek z ćwiczeń, nie widzi tego, co wpisałeś w aplikacji, i nie wykonuje za Ciebie ćwiczeń. Ma limit pytań w krótkim czasie i dzienny limit całej grupy.

**Co zrobić, gdy AI się myli?** To oczekiwane. Sprawdź fakty, liczby, terminy, kompletność; popraw; policz czas poprawek. Płynny tekst nie jest dowodem poprawności.

**Czy AI zawsze oszczędza czas?** Nie. Czasem po uwzględnieniu weryfikacji i poprawek wychodzi dłużej (jak w przypadku Adama). Mierz cały proces i jakość.

**Czy jedna próba wystarczy?** Nie. To sygnał, nie dowód. Powtórz na kilku podobnych zadaniach.

**Co to jest AS-IS i TO-BE?** AS-IS: jak wygląda zadanie bez AI (czas, jakość, kryteria). TO-BE: jak wygląda z AI, wliczając przygotowanie, generowanie, weryfikację i poprawki.

**Co oznaczają kolory zielone/żółte/czerwone?** Heurystyka ryzyka danych i konsekwencji. Zielone: niepoufne; żółte: tylko zatwierdzone narzędzie i kontrola człowieka; czerwone: dane wrażliwe lub decyzje nieodwracalne, nie oddajemy ich do niezatwierdzonego narzędzia.

**Co to jest WOOP?** Życzenie, najlepszy wynik, przeszkoda, plan „jeśli–to”. Strukturę wspiera metaanaliza MCII, ale nie dowodzi skuteczności tego warsztatu.

**Co to jest „test kartki”?** Zmieść cel, oczekiwany wynik i ograniczenia w trzech zdaniach. Jeśli się nie mieszczą, to jeszcze nie jest jasne.

**Czym jest Partner Postępu / DOT?** Opcjonalną koncepcją dobrowolnych check-inów z asystentem. Prompt jej nie uruchamia i nie nadaje uprawnień. To nie przebadany produkt.

**Czy trzy foldery (Praca/Dom/Rozwój) to naukowa zasada?** Nie. To uproszczenie projektowe.

**Czy 60-sekundowy reset podnosi produktywność?** Nie obiecujemy tego. To krótka praktyka zatrzymania automatyzmu; uczestnik sam ocenia, czy mu pomaga.

**Czy czterech poziomów (Dziś, Przegląd, Kierunek, Po co) użyć na warsztacie?** To rama pomocnicza. Ćwiczenia pracują głównie na poziomach 1–2; poziomy 3–4 to pytanie na koniec: czy to, co robię szybciej z AI, jest tym, co chcę robić?

**Czy zostanę oceniony?** Warsztat nie ocenia uczestnika. Kurs SCORM ma test z progiem 80%; w pokazach z Martą i Adamem wynik testu nie jest zapisywany.

**Pytania o działanie prawne, RODO, politykę firmy, zatrudnienie.** Nie udzielaj porad. Kolory ryzyka nie zastępują polityki organizacji. Odeślij do osoby odpowiedzialnej w organizacji; w sprawie przyszłego zakresu pracy rozmowa należy do pracodawcy.

---

## 20. Słownik

- **AS-IS / TO-BE:** stan obecny / stan docelowy procesu.
- **Aukcja uwagi:** ćwiczenie z 10 żetonami: chcę vs zwykle.
- **Antyplan:** lista rzeczy, których nie będę już dokładać.
- **Workslop:** treści wyglądające jak wykonana praca, które przenoszą pracę na odbiorcę.
- **WOOP / MCII:** Wish, Outcome, Obstacle, Plan; kontrastowanie mentalne z planami „jeśli–to”.
- **Plan „jeśli–to”:** jeśli pojawi się sytuacja X, zrobię Y.
- **Weryfikacja:** sprawdzenie wyniku AI względem źródła, zanim zostanie użyty.
- **Oszczędność netto:** czas bez AI minus całkowity czas z AI (z weryfikacją i poprawkami).
- **Granica możliwości AI (jagged frontier):** AI jest bardzo dobre w jednych zadaniach, a zawodne w innych, i granica bywa nierówna.
- **Partner Postępu / DOT:** opcjonalny asystent do dobrowolnych check-inów; koncepcja, nie przebadany produkt.
- **Konektor:** połączenie asystenta AI z zewnętrzną aplikacją; wymaga konfiguracji i uprawnień.
- **Horyzonty uwagi (GTD):** inspiracja dla czterech poziomów (David Allen).

---

## 21. Standard prowadzenia (kontekst dla odpowiedzi)

- Nie zaczynaj od promptu; zacznij od zadania i kryterium wyniku.
- Nie pomijaj weryfikacji i poprawek w pomiarze czasu.
- Nie przedstawiaj ankiet jako eksperymentów.
- Nie obiecuj procentowej oszczędności.
- Uczestnik wybiera: fikcyjny przykład albo własne, niepoufne zadanie.
- Nie zmuszaj do publicznych deklaracji.

---

## 22. Gdy brakuje informacji

Jeśli pytanie dotyczy rzeczy spoza tej bazy (harmonogram 2 godzin, linki, numery slajdów, dostęp i subskrypcja KCBSI, treści nagrania), odpowiedz w jednym zdaniu, że tej informacji nie ma w materiałach, i wskaż: nagranie, prezentację lub organizatora. Nie zgaduj.

## 23. Źródła w repozytorium (dla autora bazy)

`README.md`, `docs/SCENARIUSZ_WARSZTATU_60_MIN.md`, `docs/PREZENTACJA_WARSZTATOWA.md`, `docs/NOTATKI_PRELEGENTA.md`, `docs/STUDIA_PRZYPADKOW.md`, `docs/EKOSYSTEM_AI.md`, `docs/BADANIA_NAUKOWE.md`, `static/content/default.json`, `static/content/evidence.json`, `static/content/ai-tools.json`, `scorm/lessons.js`.
