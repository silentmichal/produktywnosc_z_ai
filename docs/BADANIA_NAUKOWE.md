# Dowody naukowe w warsztacie „Produktywność 2027 z AI”

**Opracowano i zweryfikowano: 17 grudnia 2026 r.**
**Dla prowadzącego:** zamiast 20 slajdów statystyk wykorzystaj najwyżej 6 wniosków naukowych w momentach, w których uczestnicy wykonują ćwiczenia.  
**Aplikacja:** [biblioteka badań](/evidence.html) · [główna ścieżka](/system.html) · dane źródłowe: `static/content/evidence.json`.

## Standard prezentowania dowodów

Dla każdej tezy podaj cztery informacje:

1. **Autorzy, rok, publikacja:** w pierwszej kolejności recenzowany artykuł, nie starsza wersja robocza.
2. **Kogo i co badano:** liczba uczestników, zadania i typ badania.
3. **Co zaobserwowano:** dokładny wynik we właściwych jednostkach, np. 15% albo d = 0,40.
4. **Czego to nie dowodzi i co sprawdzamy sami:** bez uogólniania na cały dzień pracy, wszystkie modele lub uczestników warsztatu.

Ważne: `d = 0,40` lub `d = 0,65` to **standaryzowana wielkość efektu, nie 40% ani 65% poprawy**. Badanie ankietowe może wykazać związek, ale nie zawsze dowodzi przyczyny. Wynik z użyciem jednej wersji GPT-4 w określonym eksperymencie nie jest miarą wszystkich modeli dostępnych w 2026/2027.

## Osiem najważniejszych dowodów — scenariusz do wykorzystania podczas ćwiczeń

| Moment | Badanie i wynik | Pytanie do grupy | Czego nie sugerować |
| --- | --- | --- | --- |
| 1. Wizja i cel | **Harkin i in., 2016, Psychological Bulletin:** 138 eksperymentów, 19 951 uczestników; monitorowanie postępu sprzyjało realizacji celów (d = 0,40). | „Jaki jeden konkretny sygnał pokaże, że rzeczywiście idziesz naprzód?” | „DOT daje 40% więcej wyników.” DOT nie był badany. |
| 3. Regeneracja | **Albulescu i in., 2022, PLOS ONE:** 22 niezależne próby, N = 2335; małe korzyści dla energii i zmęczenia, brak istotnej poprawy ogólnej wydajności. | „Czego potrzebujesz teraz bardziej: przerwy czy jasnego kolejnego kroku?” | „60 sekund podnosi produktywność o X%.” |
| 4. AS-IS → TO-BE | **Dell’Acqua i in., 2026, Organization Science:** 758 konsultantów; dla zadań w granicach możliwości AI +25,1% szybkości i +12,2% liczby zadań; poza granicą 19% mniejsza szansa poprawnego wyniku w badanym zadaniu. | „Gdzie w Twoim procesie nie wolno oddać AI ostatecznej decyzji?” | „AI obniża poprawność zawsze o 19 punktów procentowych.” |
| 5. Pierwsze zastosowanie AI | **Noy i Zhang, 2023, Science:** 453 osoby; w badanych zadaniach pisemnych średnio 40% krótszy czas i o 18% wyższa jakość wyniku. | „Jakie jedno zadanie pisemne możesz zmierzyć i porównać w dwóch wariantach?” | „Każdy zyska 40% wolnego czasu.” |
| 5. Krytyczna weryfikacja | **Lee i in., CHI 2025:** ankieta 319 osób i 936 przykładów; silniejsze zaufanie do AI było związane z mniejszym deklarowanym wysiłkiem krytycznym. | „Którą część odpowiedzi sprawdzisz przed użyciem?” | „Badanie udowodniło, że AI obniża inteligencję.” |
| 5. Jakość przekazania pracy | **BetterUp Labs i Stanford Social Media Lab, 2025:** ankieta 1 150 pracowników umysłowych w USA; 40% deklarowało otrzymanie workslop w ostatnim miesiącu, a rozwiązanie incydentu zajmowało średnio około 2 godzin. | „Czy odbiorca może od razu użyć wyniku, czy musi odgadywać kontekst i poprawiać braki?” | „40% wszystkich treści AI to workslop.” To samoopisowa ankieta, nie eksperyment ani pomiar całej produkcji AI. |
| 2. WOOP i przeszkody | **Wang, Wang i Gai, 2021, Frontiers in Psychology:** metaanaliza 21 badań, N = 15 907; MCII: g = 0,336. | „Jaka przeszkoda najczęściej zatrzymuje Cię przed działaniem i jaki plan „jeśli–to” przygotujesz?” | „WOOP zwiększa sukces o 33,6%.” g to standaryzowana wielkość efektu; autorzy wskazali możliwy bias publikacyjny. |
| 6. Plan siedmiu dni | **Gollwitzer i Sheeran, 2006:** metaanaliza 94 porównań; plan „jeśli–to” wspierał osiąganie celów (d = 0,65). | „Jeśli wydarzy się typowa przeszkoda, jaki mały krok wykonasz?” | „Plan zwiększa szanse sukcesu o 65%.” |

**Zalecane wykorzystanie:** na każdy taki moment maksymalnie 30–60 sekund komentarza, po czym jedno pytanie do uczestników. Metodologię i pełne źródła można otworzyć w opcjonalnej bibliotece.

## Dodatkowe badania i raporty do materiału lub pytań i odpowiedzi

**Brynjolfsson, Li i Raymond (2025), Quarterly Journal of Economics.** W ostatecznej wersji artykułu: **5172** pracowników obsługi klienta i około **15%** wzrost produktywności. Badanie wdrożenia w jednej firmie. Wcześniejszy working paper: 5179 osób i około 14% — nie mieszać wersji.

**METR (2025/2026), eksperyment i aktualizacja metodologii.** Wczesne badanie: 16 doświadczonych programistów open-source, 246 zadań; użycie ówczesnych narzędzi AI wiązało się z około **19% dłuższym czasem**. W aktualizacji z 24 lutego 2026 r. METR uznał follow-up za słaby i niewiarygodny sygnał: surowe estymaty sugerowały możliwe przyspieszenie, ale przedziały ufności obejmowały brak efektu, a dobór uczestników i pomiar czasu były obciążone. Wniosek: nie cytuj +19% jako aktualnego werdyktu o AI. Mierz cały proces w swoim zadaniu.

**WOOP / MCII — Wang, Wang i Gai (2021), Frontiers in Psychology.** Metaanaliza 21 badań, 24 niezależnych wielkości efektu i 15 907 uczestników; efekt dla osiągania celów wyniósł **g = 0,336** (mały do umiarkowanego). Autorzy wskazali heterogeniczność i możliwy bias publikacyjny; po korekcie trim-and-fill oszacowanie wyniosło g = 0,242. WOOP jest popularnym zastosowaniem logiki MCII, ale metaanaliza nie testowała naszej aplikacji ani warsztatu.

**Workslop — BetterUp Labs i Stanford Social Media Lab (2025).** Ankieta internetowa wśród 1 150 pełnoetatowych pracowników umysłowych w USA. 40% respondentów deklarowało otrzymanie workslop w ostatnim miesiącu; raport podaje około 1 h 56 min na rozwiązanie incydentu. To ważny przykład kosztu pozornej produktywności, ale nie eksperyment randomizowany i nie dowód, że AI zawsze obniża jakość pracy.

**Wu i in. (2025), Scientific Reports.** Cztery eksperymenty, łącznie 3562 osoby. AI poprawiało bieżące rezultaty w badanych zadaniach, ale nie dawało automatycznego transferu na pracę samodzielną; zaobserwowano również gorsze wskaźniki motywacji wewnętrznej w określonych warunkach. Nie oznacza to, że każdy asystent demotywuje każdego człowieka.

## Co konkretnie mówić w praktyce

**Zamiast:** „Badania pokazują, że AI zwiększa produktywność o 40%”.  
**Powiedz:** „W eksperymencie opublikowanym w Science w 2023 r. uczestnicy piszący określone teksty zawodowe przy pomocy ChatGPT wykonywali zadania średnio o 40% szybciej. Dlatego nie będziemy zgadywać — porównamy efekt w jednym własnym zadaniu”.

**Zamiast:** „Mój DOT będzie naukowo pilnować Twojego postępu”.  
**Powiedz:** „Metaanaliza Harkina pokazuje, że monitorowanie postępów może pomagać w realizacji celów. Partner Postępu to nasza propozycja wykorzystania tej zasady; jej skuteczności w DOT nie zmierzyliśmy”.

**Zamiast:** „Reset 60 sekund zapewni koncentrację”.  
**Powiedz:** „Badania mikroprzerw pokazują małe korzyści dla energii i zmęczenia. Teraz sprawdźmy, czy krótkie zatrzymanie pomaga Ci rozpoznać, czego potrzebujesz”.

## Bibliografia — źródła i raporty

1. Noy S., Zhang W. (2023), *Experimental evidence on the productivity effects of generative artificial intelligence*, **Science**, DOI: [10.1126/science.adh2586](https://doi.org/10.1126/science.adh2586).
2. Brynjolfsson E., Li D., Raymond L. (2025), *Generative AI at Work*, **Quarterly Journal of Economics** 140(2), 889–942, DOI: [10.1093/qje/qjae044](https://doi.org/10.1093/qje/qjae044).
3. Dell’Acqua F. i in. (2026), *Navigating the Jagged Technological Frontier*, **Organization Science** 37(2), 403–423, DOI: [10.1287/orsc.2025.21838](https://doi.org/10.1287/orsc.2025.21838).
4. Lee H.-P. i in. (2025), *The Impact of Generative AI on Critical Thinking*, **CHI 2025**, DOI: [10.1145/3706598.3713778](https://doi.org/10.1145/3706598.3713778).
5. Becker J., Rush N., Cunningham T., Rein D., Mahamud K. (2026), *We are Changing our Developer Productivity Experiment Design*, METR, [aktualizacja z 24 lutego 2026](https://metr.org/blog/2026-02-24-uplift-update/); badanie pierwotne: [raport z lipca 2025](https://metr.org/blog/2025-07-10-early-2025-ai-experienced-os-dev-study/).
6. Albulescu P. i in. (2022), *Give me a break!*, **PLOS ONE**, DOI: [10.1371/journal.pone.0272460](https://doi.org/10.1371/journal.pone.0272460).
7. Harkin B. i in. (2016), *Does Monitoring Goal Progress Promote Goal Attainment?*, **Psychological Bulletin**, DOI: [10.1037/bul0000025](https://doi.org/10.1037/bul0000025).
8. Gollwitzer P., Sheeran P. (2006), *Implementation Intentions and Goal Achievement*, **Advances in Experimental Social Psychology**, DOI: [10.1016/S0065-2601(06)38002-1](https://doi.org/10.1016/S0065-2601(06)38002-1).
9. Wu S. i in. (2025), *Human-generative AI collaboration enhances task performance but undermines human's intrinsic motivation*, **Scientific Reports**, DOI: [10.1038/s41598-025-98385-2](https://doi.org/10.1038/s41598-025-98385-2).
10. Wang G., Wang Y., Gai X. (2021), *A Meta-Analysis of the Effects of Mental Contrasting With Implementation Intentions on Goal Attainment*, **Frontiers in Psychology**, DOI: [10.3389/fpsyg.2021.565202](https://doi.org/10.3389/fpsyg.2021.565202).
11. BetterUp Labs i Stanford Social Media Lab (2025), *Workslop: The Hidden Cost of AI-Generated Busywork*, [raport i metodologia ankiety](https://www.betterup.com/workslop).

## Utrzymanie wiarygodności

- W bibliotece interaktywnej trzymaj te same liczby co w tym dokumencie.
- Przed kolejną edycją warsztatu sprawdzaj, czy w źródłach nie ma poprawek, nowych publikacji lub nowszych wyników.
- Do reklam nie przenoś danych z eksperymentów na obietnicę rezultatu uczestnika.
- Liczba trzech głównych obszarów, reset 60 sekund i architektura sześciu etapów to **nasze rozwiązania dydaktyczne**, nie metody, których skuteczność potwierdziły wymienione badania.

## Człowiek i AI • materiały do ekranu 13

| Źródło | Co zmierzono | Granica wniosku |
|---|---|---|
| [Lin i Parker, Pew Research Center, 2025](https://www.pewresearch.org/social-trends/2025/02/25/workers-views-of-ai-use-in-the-workplace/) | W [analizie 5273 pracujących osób w USA](https://www.pewresearch.org/social-trends/2025/02/25/u-s-workers-are-more-worried-than-hopeful-about-future-ai-use-in-the-workplace/) 52% odczuwało niepokój o przyszłe użycie AI w pracy, a 36% nadzieję. Można było wskazać kilka uczuć. | Sondaż z października 2024 r. nie określa wpływu lęku na produktywność. |
| [Doshi i Hauser, Science Advances, 2024](https://doi.org/10.1126/sciadv.adn5290) | W eksperymencie z krótkimi opowiadaniami dostęp do pomysłów AI poprawiał oceny kreatywności tekstów. Historie były przy tym bardziej podobne do siebie. | Nie wiadomo, czy identyczny efekt wystąpi w obsłudze klienta lub w programowaniu. |
| [Yin, Jia i Wakslak, PNAS, 2024](https://doi.org/10.1073/pnas.2319112121) | Oddzielono faktyczne autorstwo odpowiedzi od tego, komu przypisał ją odbiorca. Wiadomości AI dawały silniejsze poczucie bycia wysłuchanym, ale przypisanie ich AI osłabiało to odczucie. | Badano reakcje ludzi. Badanie nie rozstrzyga o świadomości systemu ani nie uzasadnia ukrywania autorstwa. |
| [Lee i in., CHI, 2025](https://doi.org/10.1145/3706598.3713778) | W 936 przykładach od 319 osób większa pewność co do AI wiązała się z mniejszym deklarowanym wysiłkiem krytycznym. | Samoopis i korelacja. Nie badano tu, czy prostszy interfejs powoduje spadek umiejętności. |

**Do sprawdzenia w swoim zespole.** Porównaj podobne zadania wykonane z pomocą i bez pomocy AI. Zanotuj czas do rozpoczęcia pracy, czas kontroli, liczbę powrotów sprawy i błędy. Dopytaj, czy odbiorca wie, co zrobić dalej. Własny pomysł przed otwarciem czatu i oddzielna decyzja o wysyłce to propozycje warsztatowe. Ocena ich skuteczności wymaga pomiaru w danym procesie.
