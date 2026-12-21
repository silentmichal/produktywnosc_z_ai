# Workflow n8n: „Zapytaj asystenta”

Plik `navi-ask-workflow.json` obsługuje zakładkę `/ask.html`. Przepływ: Webhook → Przygotuj zapytanie → Claude → Wyciągnij odpowiedź → Odpowiedz.

## Import (n8n.abecede.click)

1. W n8n: **Workflows → Import from file** → wybierz `navi-ask-workflow.json`.
2. Węzeł **Webhook**: utwórz credential **Header Auth** (nazwa nagłówka `X-Navi-Secret`, wartość: długi losowy ciąg) i wybierz go w węźle.
3. Węzeł **Claude**: wybierz credential **Anthropic** z kluczem API. Model ustawia się na górze kodu węzła „Przygotuj zapytanie” (`MODEL`).
4. Włącz workflow (**Active**). Adres produkcyjny: `https://n8n.abecede.click/webhook/navi-ask`.

Workflow nie zapisuje udanych wykonań (`saveDataSuccessExecution: none`), więc pytania uczestników nie zostają w historii n8n. Błędy są zapisywane.

## Zmienne środowiskowe aplikacji (Vercel)

| Zmienna | Znaczenie |
|---|---|
| `N8N_ASK_WEBHOOK_URL` | `https://n8n.abecede.click/webhook/navi-ask`. Bez niej czat jest wyłączony. |
| `N8N_ASK_SECRET` | Ta sama wartość co w credentialu Header Auth. |
| `ASK_DAILY_LIMIT` | Limit pytań całej grupy na dobę (UTC), domyślnie 400. |
| `ASK_VOTER_LIMIT` | Limit pytań jednej przeglądarki na 5 minut, domyślnie 8. |
| `ASK_TIMEOUT_SECONDS` | Czas oczekiwania na n8n, domyślnie 25. |

Włącznik czatu jest w panelu `/admin`. Trwały zapis włącznika i liczników wymaga Redis (Upstash), jak głosowanie.

## Aktualizacja bazy wiedzy

Baza jest w `knowledge/baza-wiedzy-asystenta.md` i jest wklejona do workflow. Po każdej zmianie pliku:

```
python3 scripts/build_n8n_workflow.py
```

i zaimportuj workflow ponownie (zachowaj ten sam webhook i credentiale).
