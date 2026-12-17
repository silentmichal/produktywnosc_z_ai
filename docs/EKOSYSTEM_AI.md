# Ekosystem produktywności AI — notatki dla prowadzącego

**Stan:** 03.12.2026. **Katalog w aplikacji:** `/ai-tools.html`, dane `static/content/ai-tools.json`.

## Cel edukacyjny

Po tej części uczestnik potrafi:
1. Dopasować narzędzie do rodzaju problemu zamiast instalować wszystko.
2. Odróżnić system myślenia (asystent AI) od systemu działania (lista zadań, kalendarz, plik) oraz od automatyzacji (scenariusz).
3. Zbudować co najmniej jeden bezpieczny proces z 2–3 narzędzi i ustalić, kto zatwierdza wynik.
4. Sprawdzić, czy proces zakończył się *zapisanym rezultatem*, a nie tylko odpowiedzią asystenta.

## Mapa narzędzi — według roli, nie rankingu

| Potrzeba | Zestaw minimalny | Alternatywa / rozszerzenie | Rezultat do pokazania |
| --- | --- | --- | --- |
| Chaos codziennych obowiązków | ChatGPT + Todoist | Claude + Notion | Jedna priorytetowa czynność i lista kroków |
| Realny blok w kalendarzu | Asystent + Google Calendar | Todoist + Reclaim | Istniejący blok pracy w kalendarzu |
| Poczta | Gemini w Workspace / Copilot w Outlook | ChatGPT/Claude z odpowiednio skonfigurowanym konektorem | Zadania i szkice do zatwierdzenia |
| Research | Perplexity + NotebookLM | Claude do syntezy | Wniosek + źródła |
| Prezentacja i szkolenie | NotebookLM + ChatGPT + Canva AI | Notion jako repozytorium materiałów | Ćwiczenie, slajdy, notatki |
| Spotkania | Gemini Meet / Notion AI Meeting Notes | Todoist jako lista działań | Notatka, decyzje, właściciele zadań |
| Powtarzalne procesy | Make / Zapier | n8n dla większej kontroli | Działający scenariusz z logami |
| Zarządzanie wiedzą | Notion AI | Google Workspace / Microsoft 365 | Jedna, uporządkowana baza ustaleń |

**Ważne:** nie wszystkie zestawy stanowią natywną integrację. Katalog opisuje zarówno ręczne przekazanie treści, jak i potencjalny konektor czy osobno skonfigurowaną automatyzację. Każdy etap ma własną kontrolę uprawnień.

## Wprowadzanie na warsztacie (8–10 minut)

**Minuta 0–2: jedno pytanie.** „Która czynność zabiera Ci najwięcej uwagi: porządkowanie, decyzje, korespondencja, research, kalendarz czy powtarzalne przepisywanie danych?”

**Minuta 2–4: trzy warstwy.** Zademonstruj: 1) asystent tworzy propozycję, 2) system zadań lub kalendarz przechowuje wykonawczy rezultat, 3) automatyzacja może przenosić dane, ale wymaga konfiguracji i nadzoru.

**Minuta 4–7: proces „od chaosu do działania”.** Weź fikcyjne 8 zadań. ChatGPT pomaga wybrać jeden priorytet i mikrokrok. Zapisz ręcznie zadanie w Todoist lub pokaż schemat zapisu na przykładowym, nieprawdziwym koncie. Dopiero po sprawdzeniu wyniku pokaż blok pracy w kalendarzu; jeśli nie ma bezpiecznej integracji, nie pozoruj automatycznego zapisu.

**Minuta 7–10: wybór uczestnika.** Z katalogu każdy wybiera maksymalnie 2–3 narzędzia i jeden gotowy przepływ. Kopiuje workflow, wskazuje własny punkt kontroli i zapisuje plan przetestowania go w ciągu 7 dni.

## Wariant WOW dla grupy bardziej zaawansowanej

Przygotuj wcześniej bezpieczne dane testowe. Zaprezentuj scenariusz (np. formularz → Make/n8n → klasyfikacja AI → propozycja zadania w Notion) i pokaż **log operacji**, a nie tylko odpowiedź czatową. Działania zewnętrzne wymagają świadomego zatwierdzenia. Jeśli scenariusz jest niedostępny podczas spotkania, użyj nagrania z wcześniejszego, rzeczywistego testu albo przejdź do przepływu ręcznego bez udawania wykonania automatyzacji.

## Prywatność i koszt

- Przed integracją sprawdź licencję, uprawnienia, zgodność z zasadami organizacji i dostęp do danych.
- Nie korzystaj z rzeczywistej poczty ani danych klientów uczestników do demonstracji.
- Przy automatyzacji korzystaj z kont testowych, ogranicz dostęp tokenów i wprowadź zatwierdzenie człowieka dla komunikatów zewnętrznych, usuwania i publikacji.
- Nie publikuj tabeli cen bez bieżącej weryfikacji planów i limitów.
- Narzędzia obsługują różne operacje: „napisz treść” to nie „wyślij e-mail”, „zaproponuj datę” to nie „zapisz w kalendarzu”, „wskaż zadanie” to nie „wykonaj zadanie”.

## 8 opisanych przepływów

1. Od chaosu do realnego dnia.
2. Ze skrzynki pocztowej do wykonanych zadań.
3. Spotkanie, po którym zadania nie giną.
4. Research z cytatami → decyzja → dokument.
5. Z dokumentów do lekcji i prezentacji.
6. Ochrona skupienia bez idealnego harmonogramu.
7. Powtarzalny proces: dane → AI → człowiek → zapis.
8. Cotygodniowy przegląd bez przeciążenia.

## Źródła oficjalne do aktualizacji materiału

- OpenAI — [Plugins in ChatGPT](https://help.openai.com/en/articles/20001256-plugins-in-chatgpt)
- Anthropic — [Google Workspace connectors](https://support.claude.com/en/articles/10166901-use-google-workspace-connectors)
- Google — [Gemini in Workspace](https://knowledge.workspace.google.com/admin/generative-ai/workspace-with-gemini/google-workspace-with-gemini)
- Microsoft — [Microsoft 365 Copilot](https://learn.microsoft.com/en-us/microsoft-365/copilot/microsoft-365-copilot-overview)
- Notion — [Notion AI for Work](https://www.notion.com/product/notion-ai-for-work)
- Todoist — [Todoist AI tools](https://www.todoist.com/ai-tools)
- Make — [Create your first AI agent](https://help.make.com/create-your-first-ai-agent)
- Zapier — [Add tools to AI](https://help.zapier.com/hc/en-us/articles/45863491098893-Add-tools-to-your-AI-by-Zapier-step)
- n8n — [Human in the loop](https://docs.n8n.io/build/integrate-ai/ai-examples/human-in-the-loop-for-tools)
- Reclaim — [How to get started](https://help.reclaim.ai/en/articles/14846468-how-to-get-started-with-reclaim)

### QA i utrzymanie

**Weryfikacja kodu:** `python -m unittest discover -s tests -v` (w tym Playwright) i `node --check static/ai-tools.js`. Trzeba pilnować zgodności katalogu ze stanem produktów, szczególnie nazewnictwa funkcji i możliwości automatycznego działania. Nowe karty edytuje się w `static/content/ai-tools.json` na GitHub, nie z panelu `/admin` istniejącego warsztatu.
