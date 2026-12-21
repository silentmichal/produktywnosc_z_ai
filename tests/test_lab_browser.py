"""Browser-level tests for the five-step Productivity Lab.

Requires: pip install playwright && python -m playwright install chromium
Run: python -m unittest tests.test_lab_browser -v
"""
import os
import json
import threading
import unittest
from pathlib import Path

from playwright.sync_api import sync_playwright
from werkzeug.serving import make_server
from app import app


ROOT = Path(__file__).resolve().parents[1]
ARTIFACTS = ROOT / "test-results"


class ProductivityLabBrowserTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        ARTIFACTS.mkdir(exist_ok=True)
        cls.server = make_server("127.0.0.1", 0, app)
        cls.port = cls.server.server_port
        cls.thread = threading.Thread(target=cls.server.serve_forever, daemon=True)
        cls.thread.start()
        cls.playwright = sync_playwright().start()
        cls.browser = cls.playwright.chromium.launch(headless=True)
        cls.base = f"http://127.0.0.1:{cls.port}"

    @classmethod
    def tearDownClass(cls):
        cls.browser.close()
        cls.playwright.stop()
        cls.server.shutdown()
        cls.thread.join(timeout=3)

    def setUp(self):
        self.context = self.browser.new_context(
            viewport={"width": 1366, "height": 900},
            accept_downloads=True,
            permissions=["clipboard-read", "clipboard-write"],
        )
        self.page = self.context.new_page()
        self.errors = []
        self.page.on("pageerror", lambda error: self.errors.append(str(error)))
        self.page.goto(f"{self.base}/lab.html")

    def tearDown(self):
        self.assertEqual(self.errors, [], f"Browser JavaScript errors: {self.errors}")
        self.context.close()


    def test_human_decisions_in_workshop_and_scorm(self):
        p = self.page
        p.set_default_timeout(5000)
        p.goto(self.base + "/#human")
        p.fill('[data-reflection="riskPlan"]', 'Sprawdzę w parach')
        p.reload()
        p.wait_for_selector('.human-grid')
        self.assertEqual(p.input_value('[data-reflection="riskPlan"]'), 'Sprawdzę w parach')
        p.click(".human-work .study-open")
        p.locator(".study-actions button").last.click()
        self.assertEqual(p.locator(".study-row").count(), 4)
        self.assertEqual(p.locator(".study-row button").count(), 3)
        p.locator(".study-row button").first.click()
        self.assertIn('zerem',p.input_value('[data-reflection="ownIdea"]'))
        p.set_viewport_size({"width":360,"height":800})
        p.goto(self.base + "/scorm?demo=marta")
        p.evaluate("render(12)")
        self.assertIn("prezentem",p.input_value('[data-k="care"]'))
        self.assertTrue(p.evaluate("document.querySelector('main').scrollWidth<=innerWidth"))
        self.assertEqual(p.evaluate("source.human.length"),4)
        p.goto(self.base + "/evidence.html")
        p.select_option("#group",label="Człowiek i AI")
        p.wait_for_selector("#pew-2025")
        self.assertEqual(p.locator(".study").count(),3)

    def test_case_demos_do_not_replace_participant_data(self):
        p = self.page
        p.set_default_timeout(4500)
        p.goto(self.base + "/experiment.html")
        p.fill("#task-name", "Moje zadanie")
        p.click(".study-bar .study-open")
        p.click(".study-actions button:last-child")
        p.locator(".study-row button").first.click()
        self.assertEqual(p.input_value("#task-name"), "Moje zadanie")
        self.assertIn("zero", p.input_value("#task-goal"))
        snapshot = p.evaluate("JSON.stringify(localStorage)")
        for name, expected in [("marta", "+4 min"), ("adam", "-6 min")]:
            p.goto(self.base + "/experiment.html?demo=" + name)
            p.click('[data-go="4"]')
            self.assertTrue(p.input_value("#ai-output"))
            self.assertEqual(p.locator("[data-review]:checked").count(), 0)
            for box in p.locator("[data-review]").all():
                box.check()
            p.click('[data-next="5"]')
            p.click("#calculate-result")
            self.assertIn(expected, p.inner_text("#result-card"))
            p.click('[data-next="6"]')
            self.assertTrue(p.input_value("#next-step"))
            self.assertEqual(snapshot, p.evaluate("JSON.stringify(localStorage)"))
        p.click(".study-exit")
        self.assertEqual(p.input_value("#task-name"), "Moje zadanie")

    def test_case_tool_templates_and_course_switching(self):
        p = self.page
        p.set_default_timeout(4500)
        p.goto(self.base + "/scorm")
        p.evaluate("render(2)")
        p.fill('[data-k="f0"]', 'Moja prywatna notatka')
        for index, result in [(0, '10 min'), (1, '-40 min')]:
            p.click(".study-bar .study-open")
            p.locator(".study-actions button").nth(index).click()
            p.click(".study-launch")
            self.assertNotIn("prywatna", p.input_value('[data-k="f0"]'))
            p.evaluate("render(25)")
            self.assertEqual(p.inner_text("#calc .big"),result)
            for j in range(12):
                p.evaluate("i=>openTool(i)", j)
                self.assertTrue(p.evaluate("[...document.querySelectorAll('#tf textarea')].every(el=>el.value.trim())"))
                p.evaluate("document.querySelector('#panel').close()")
            p.click(".study-exit")
            self.assertEqual(p.input_value('[data-k="f0"]'), "Moja prywatna notatka")

    def test_case_mobile_modules(self):
        p = self.page
        p.set_default_timeout(5000)
        p.set_viewport_size({"width": 360, "height": 800})
        for path in ("", "system.html", "lab.html", "ai-tools.html", "evidence.html", "scorm"):
            p.goto(self.base + "/" + path + "?demo=adam")
            if not path:
                p.wait_for_selector("#hero-title:not(:empty)")
                p.click(".extras-nav summary")
                p.click('[data-view-target="toolbox"]')
                p.locator(".toolbox-core [data-tool-start]").first.click()
                self.assertTrue(p.locator("#toolbox-entry-form textarea").first.input_value())
            if path == "system.html":
                self.assertIn("zero",p.input_value("#goal"))
            if path == "lab.html":
                self.assertIn("raportu",p.input_value("#tasks"))
            p.click(".study-bar .study-open")
            self.assertIn("METR",p.inner_text(".study-dialog"))
            self.assertTrue(p.evaluate("document.documentElement.scrollWidth <= innerWidth + 2 && document.querySelector('.study-dialog').scrollWidth <= innerWidth"))
            p.keyboard.press('Escape')


    def test_admin_editor_edits_nested_fields_and_escapes_titles(self):
        content = json.loads((ROOT / 'static/content/default.json').read_text(encoding='utf-8'))
        content['exercises']['items'][0]['title'] = '<img src=x onerror=alert(1)>'
        self.page.route('**/api/admin/status', lambda route: route.fulfill(json={'enabled': True, 'admin': True}))
        saved = []
        def content_api(route):
            if route.request.method == 'GET':
                route.fulfill(json={'content': content, 'storage': 'local', 'stale': False, 'savedVersion': 3, 'defaultVersion': 3})
            else:
                payload = route.request.post_data_json
                saved.append(payload['content'])
                route.fulfill(json={'content': payload['content'], 'storage': 'local', 'stale': False, 'savedVersion': 3, 'defaultVersion': 3})
        self.page.route('**/api/admin/content', content_api)
        self.page.goto(f'{self.base}/admin')
        self.page.locator('#facilitator-guide').wait_for(state='visible')
        self.assertTrue(self.page.locator('#facilitator-guide').is_visible())
        self.assertEqual(self.page.locator('#content-editor img').count(), 0)
        self.page.locator('#field-hero-title').fill('Nowy tytuł')
        self.assertIn('Niezapisane zmiany', self.page.locator('#dirty-label').inner_text())
        self.page.locator('#save-content').click()
        self.page.wait_for_function("document.querySelector('#dirty-label').textContent === 'Treść aktualna'")
        self.assertEqual(saved[0]['hero']['title'], 'Nowy tytuł')

    def test_workshop_recovers_from_wrong_local_state_types(self):
        self.page.evaluate("localStorage.setItem('navi-attention-workshop-v1', JSON.stringify({fixed: null, reflections: null, toolEntries: 'bad'}))")
        self.page.goto(f'{self.base}/')
        self.page.wait_for_selector('#hero-title:not(:empty)')
        self.assertNotIn('Nie udało się wczytać warsztatu', self.page.locator('main').inner_text())

    def test_first_step_validation_and_navigation_is_guarded(self):
        self.assertTrue(self.page.locator('[data-go="5"]').is_disabled())
        self.page.locator('[data-next="1"]').click()
        self.assertIn("przynajmniej jedno zadanie", self.page.locator("#status-banner").inner_text())
        self.page.locator("#tasks").fill("Dokończyć raport\nOdpisać klientowi")
        self.page.locator("#minutes").fill("0")
        self.page.locator('[data-next="1"]').click()
        self.assertIn("od 10 do 480 minut", self.page.locator("#status-banner").inner_text())
        self.page.locator("#minutes").fill("80")
        self.page.locator('[data-next="1"]').click()
        self.assertTrue(self.page.locator('[data-stage="2"]').is_visible())
        self.assertTrue(self.page.locator('[data-go="5"]').is_disabled())
        self.page.locator('[data-next="2"]').click()
        self.assertIn("Wybierz jedną", self.page.locator("#status-banner").inner_text())

    def test_complete_flow_persists_and_exports_card(self):
        self.page.locator("#tasks").fill(
            "Przygotować ofertę\nOdpisać na wiadomości\nSprawdzić rachunki"
        )
        self.page.locator("#minutes").fill("90")
        self.page.locator("#energy").select_option("średnia")
        self.page.locator("#clarity-before").select_option("3")
        self.page.locator('[data-next="1"]').click()
        self.assertEqual(self.page.locator("#task-count").inner_text(), "3")
        self.page.locator(".priority-option").first.focus()
        self.page.locator(".priority-option").first.press("Enter")
        self.assertIn("Przygotować ofertę", self.page.locator("#priority-message").inner_text())
        self.assertTrue(
            self.page.evaluate("document.activeElement === document.querySelector('.priority-option.selected')"),
            "Keyboard focus should remain on the selected priority"
        )

        self.page.locator('[data-copy-role="strateg"]').click()
        clipboard = self.page.evaluate("navigator.clipboard.readText()")
        self.assertIn("STRATEG", clipboard)
        self.assertIn("Przygotować ofertę", clipboard)

        self.page.locator('[data-next="2"]').click()
        self.assertTrue(self.page.locator('[data-stage="3"]').is_visible())
        self.page.locator("#estimate").fill("160")
        self.page.locator("#definition").fill("Szkic oferty w trzech punktach")
        self.assertIn("tylko fragment", self.page.locator("#plan-suggestion").inner_text())
        self.page.locator('[data-next="3"]').click()

        self.page.locator("#fact").fill("Nie mam jeszcze dokumentu")
        self.page.locator("#interpretation").fill("I tak nie zdążę")
        self.page.locator("#first-step").fill("Otworzę edytor i wpiszę tytuł")
        self.page.locator("#timer-toggle").click()
        self.assertEqual(self.page.locator("#timer-toggle").inner_text(), "Pauza")
        self.page.locator("#timer-toggle").click()
        self.page.locator("#step-done").check()
        self.page.locator('[data-next="4"]').click()

        self.page.locator("#start-when").fill("Jutro o 9:00")
        self.page.locator("#if-barrier").fill("Rozproszę się powiadomieniami")
        self.page.locator("#then-action").fill("Wyłączę powiadomienia na 10 minut")
        self.page.locator("#measure").fill("Liczba dni, w których zacząłem")
        self.page.locator("#clarity-after").select_option("4")
        self.assertTrue(self.page.locator('[data-stage="5"]').is_visible())
        self.assertEqual(self.page.locator("#before-summary").inner_text(), "3/5")
        self.assertIn("Plan gotowy", self.page.locator("#plan-readiness").inner_text())
        self.assertIn("Pobierz gotowy plan", self.page.locator("#download-button").inner_text())
        self.page.screenshot(path=str(ARTIFACTS / "desktop-complete.png"), full_page=True)

        with self.page.expect_download() as download_info:
            self.page.locator("#download-button").click()
        download = download_info.value
        self.assertTrue(download.suggested_filename.endswith(".txt"))
        card_text = Path(download.path()).read_text(encoding="utf-8")
        self.assertIn("Przygotować ofertę", card_text)
        self.assertIn("Otworzę edytor i wpiszę tytuł", card_text)
        self.assertIn("Wyłączę powiadomienia na 10 minut", card_text)
        self.assertIn("Krok faktycznie wykonany podczas ćwiczenia: TAK", card_text)
        self.assertFalse(card_text.startswith("#"), "TXT version should not show Markdown headings")
        with self.page.expect_download() as markdown_info:
            self.page.locator("#download-markdown-button").click()
        markdown_download = markdown_info.value
        self.assertTrue(markdown_download.suggested_filename.endswith(".md"))
        markdown_text = Path(markdown_download.path()).read_text(encoding="utf-8")
        self.assertTrue(markdown_text.startswith("# Mój eksperyment produktywności"))

        self.page.reload()
        self.assertTrue(self.page.locator('[data-stage="5"]').is_visible())
        self.assertIn("Jutro o 9:00", self.page.locator("#final-card").inner_text())
        self.page.once("dialog", lambda dialog: dialog.accept())
        self.page.locator("#clear-button").click()
        self.assertTrue(self.page.locator('[data-stage="1"]').is_visible())
        self.assertEqual(self.page.locator("#tasks").input_value(), "")
        self.assertTrue(self.page.locator('[data-go="5"]').is_disabled())


    def test_23_tasks_are_supported_and_31_is_reported(self):
        self.page.locator("#tasks").fill(
            "\n".join(f"Zadanie {i}" for i in range(1, 32))
        )
        self.assertIn("31 z maksymalnie 30", self.page.locator("#task-limit").inner_text())
        self.page.locator('[data-next="1"]').click()
        self.assertTrue(self.page.locator('[data-stage="1"]').is_visible())
        self.assertIn("więcej niż 30", self.page.locator("#status-banner").inner_text())

        self.page.locator("#tasks").fill(
            "\n".join(f"Zadanie {i}" for i in range(1, 24))
        )
        self.page.locator('[data-next="1"]').click()
        self.assertTrue(self.page.locator('[data-stage="2"]').is_visible())
        self.assertEqual(self.page.locator("#task-count").inner_text(), "23")
        self.assertEqual(self.page.locator(".priority-option").count(), 23)
        self.page.locator(".priority-option").nth(22).click()
        self.assertIn("Zadanie 23", self.page.locator("#priority-message").inner_text())

    def test_final_step_distinguishes_draft_from_ready_plan(self):
        self.page.locator("#demo-button").click()
        self.page.locator('[data-next="1"]').click()
        self.page.locator(".priority-option").first.click()
        self.page.locator('[data-next="2"]').click()
        self.page.locator('[data-next="3"]').click()
        self.page.locator("#first-step").fill("Zapiszę temat")
        self.page.locator('[data-next="4"]').click()

        self.assertEqual(self.page.locator("#before-summary").inner_text(), "Nie oceniono")
        self.assertIn("szkic", self.page.locator("#plan-readiness").inner_text().lower())
        self.assertIn("Pobierz szkic", self.page.locator("#download-button").inner_text())
        self.page.locator("#start-when").fill("Piątek rano")
        self.page.locator("#if-barrier").fill("Nie mam czasu")
        self.page.locator("#then-action").fill("Otworzę notatki na minutę")
        self.page.locator("#measure").fill("Liczba wykonanych mikrostartów")
        self.assertIn("Plan gotowy", self.page.locator("#plan-readiness").inner_text())


    def test_ai_tools_catalog_search_and_recipe_copy(self):
        self.page.goto(f"{self.base}/ai-tools.html")
        self.page.locator(".tool-card").first.wait_for(state="visible")
        self.page.locator(".workflow-card").first.wait_for(state="visible")
        self.assertTrue(self.page.locator("#tools-heading").is_visible())
        self.assertEqual(self.page.locator(".tool-card").count(), 15)
        self.assertEqual(self.page.locator(".workflow-card").count(), 8)
        self.page.locator("#tool-search").fill("NotebookLM")
        self.assertGreaterEqual(self.page.locator(".tool-card").count(), 1)
        self.assertTrue(
            all("notebooklm" in item.inner_text().lower()
                for item in self.page.locator(".tool-card").all()),
            "Search results should be relevant across title, scope or integration text"
        )
        self.page.locator("#tool-search").fill("")
        self.page.get_by_role("button", name="Automatyzacje").click()
        self.assertEqual(self.page.locator(".tool-card").count(), 3)
        self.page.get_by_role("button", name="Wszystkie").click()

        self.page.locator("#workflow-level").select_option("Start")
        self.assertTrue(0 < self.page.locator(".workflow-card").count() < 8)
        self.page.locator("#workflow-level").select_option("all")
        first = self.page.locator(".workflow-card").first
        first.locator("summary").click()
        self.assertTrue(first.locator(".workflow-content").is_visible())
        first.get_by_role("button", name="Kopiuj cały workflow").click()
        value = self.page.evaluate("navigator.clipboard.readText()")
        self.assertIn("Problem:", value)
        self.assertIn("Kontrola", first.inner_text())

        self.page.screenshot(path=str(ARTIFACTS / "catalog-desktop.png"), full_page=True)

    def test_ai_tools_catalog_mobile_and_no_overflow(self):
        self.context.close()
        self.context = self.browser.new_context(
            viewport={"width": 390, "height": 844},
            is_mobile=True, has_touch=True, device_scale_factor=2
        )
        self.page = self.context.new_page()
        self.errors = []
        self.page.on("pageerror", lambda error: self.errors.append(str(error)))
        self.page.goto(f"{self.base}/ai-tools.html")
        self.page.locator(".tool-card").first.wait_for(state="visible")
        self.assertTrue(self.page.locator(".tool-card").first.is_visible())
        self.assertTrue(
            self.page.evaluate("document.documentElement.scrollWidth <= window.innerWidth + 2"),
            "AI tools catalog has horizontal overflow"
        )
        self.page.locator("#workflow-search").fill("spotkanie")
        self.assertGreaterEqual(self.page.locator(".workflow-card").count(), 1)
        self.page.screenshot(path=str(ARTIFACTS / "catalog-mobile.png"), full_page=True)

    def test_personal_system_complete_flow_and_export(self):
        self.page.goto(f"{self.base}/system.html")
        self.assertTrue(self.page.locator('[data-step="6"]').is_disabled())
        self.page.locator('[data-next="1"]').click()
        self.assertIn("osiągnąć", self.page.locator("#feedback").inner_text())

        self.page.locator("#example-button").click()
        self.page.locator('[data-next="1"]').click()
        self.assertTrue(self.page.locator('[data-panel="2"]').is_visible())
        self.assertEqual(self.page.locator("#hub").input_value(), "Notion")
        self.assertIn("Praca", self.page.locator("#preview-area-1").inner_text())

        self.page.locator("#area1").fill("Zawód")
        self.assertIn("Zawód", self.page.locator("#preview-area-1").inner_text())
        self.page.locator('[data-next="2"]').click()
        self.assertTrue(self.page.locator('[data-panel="3"]').is_visible())

        self.page.locator('[data-next="3"]').click()
        self.assertTrue(self.page.locator('[data-panel="4"]').is_visible())
        self.page.locator("#to-be").fill("FAQ → szkic AI → sprawdzenie przez człowieka")
        self.page.locator("#copy-process-prompt").click()
        process_prompt = self.page.evaluate("navigator.clipboard.readText()")
        self.assertIn("AS-IS", process_prompt)
        self.assertIn("FAQ → szkic AI", process_prompt)
        self.assertIn("bez AI", process_prompt)
        self.page.locator('[data-next="4"]').click()
        self.assertTrue(self.page.locator('[data-panel="5"]').is_visible())

        self.page.get_by_role("radio", name="Poziom 2").check()
        self.assertIn("odczytu, zapisu", self.page.locator("#mode-explainer").inner_text())
        self.page.locator('[data-next="5"]').click()
        self.assertTrue(self.page.locator('[data-panel="6"]').is_visible())
        self.assertIn("Karta zawiera wszystkie", self.page.locator("#ready-state").inner_text())
        self.assertIn("Zawód / Dom", self.page.locator("#summary-content").inner_text())
        self.assertIn("FAQ → szkic AI", self.page.locator("#summary-content").inner_text())
        self.page.screenshot(path=str(ARTIFACTS / "system-complete-desktop.png"), full_page=True)

        with self.page.expect_download() as data:
            self.page.locator("#download-txt").click()
        download = data.value
        self.assertTrue(download.suggested_filename.endswith(".txt"))
        card = Path(download.path()).read_text(encoding="utf-8")
        self.assertIn("FAQ → szkic AI", card)
        self.assertIn("Zawód / Dom", card)
        self.assertIn("Sprawdzę", card)

        with self.page.expect_download() as data_md:
            self.page.locator("#download-md").click()
        markdown = Path(data_md.value.path()).read_text(encoding="utf-8")
        self.assertIn("## 06 · Mój eksperyment 7 dni", markdown)

        self.page.reload()
        self.assertTrue(self.page.locator('[data-panel="6"]').is_visible())
        self.assertIn("Zawód / Dom", self.page.locator("#summary-content").inner_text())
        self.page.once("dialog", lambda dialog: dialog.accept())
        self.page.locator("#clear-system").click()
        self.assertTrue(self.page.locator('[data-panel="1"]').is_visible())
        self.assertEqual(self.page.locator("#goal").input_value(), "")
        self.assertTrue(self.page.locator('[data-step="6"]').is_disabled())

    def test_personal_system_validation_and_draft_behavior(self):
        self.page.goto(f"{self.base}/system.html")
        self.page.locator("#goal").fill("Jeden cel")
        self.page.locator("#problem").fill("Jeden problem")
        self.page.locator('[data-next="1"]').click()
        self.page.locator("#area1").fill("Dom")
        self.page.locator("#area2").fill("Dom")
        self.page.locator("#hub").select_option("Notion")
        self.page.locator('[data-next="2"]').click()
        self.assertIn("różne nazwy", self.page.locator("#feedback").inner_text())
        self.page.locator("#area1").fill("Praca")
        self.page.locator('[data-next="2"]').click()
        self.page.locator("#morning").fill("Jeden priorytet")
        self.page.locator('[data-next="3"]').click()
        self.assertIn("zakończenie dnia", self.page.locator("#feedback").inner_text())
        self.assertTrue(self.page.locator('[data-panel="3"]').is_visible())

    def test_optional_reset_knowledge_rules_and_dot_progress_partner(self):
        self.page.goto(f"{self.base}/system.html")
        self.page.locator("#example-button").click()
        self.page.locator('[data-next="1"]').click()
        self.page.locator("#area1").fill("Zlecenia")
        self.page.locator("#copy-knowledge").click()
        rules = self.page.evaluate("navigator.clipboard.readText()")
        self.assertIn("START TUTAJ", rules)
        self.assertIn("Zlecenia", rules)
        self.assertIn("Notion", rules)
        self.assertIn("Nie nadpisuj ani nie usuwaj", rules)
        self.assertIn("nie twierdź, że zapis się udał", rules)
        self.page.locator('[data-next="2"]').click()

        self.assertFalse(self.page.locator("#reset-done").is_checked())
        self.assertEqual(self.page.locator("#reset-clock").inner_text(), "01:00")
        self.page.locator("#reset-start").click()
        self.page.wait_for_timeout(300)
        self.assertFalse(self.page.locator("#reset-done").is_checked())
        self.page.locator("#reset-stop").click()
        self.assertEqual(self.page.locator("#reset-clock").inner_text(), "01:00")
        self.page.locator("#reset-need").select_option("Przerwa i regeneracja")
        self.page.locator("#rest-rule").fill("Nie sprawdzam zadań po godzinach")
        self.page.locator("#reset-done").check()
        self.page.locator('[data-next="3"]').click()
        self.page.locator('[data-next="4"]').click()

        self.assertTrue(self.page.locator("#partner-setup").is_hidden())
        self.page.get_by_role("radio", name="DOT w ChatGPT").check()
        self.assertTrue(self.page.locator("#partner-setup").is_visible())
        self.page.locator("#partner-cadence").select_option("weekly")
        self.page.locator("#copy-partner").click()
        prompt = self.page.evaluate("navigator.clipboard.readText()")
        self.assertIn("PARTNER POSTĘPU", prompt)
        self.assertIn("raz w tygodniu", prompt)
        self.assertIn("Nie inicjuj kontaktu poza uzgodnioną porą", prompt)
        self.assertIn("nie zakładaj dostępu", prompt.lower())
        self.assertIn("Nie sprawdzam zadań po godzinach", prompt)
        self.assertIn("Szybciej i spójniej", prompt)
        self.assertIn("DOT", prompt)
        self.assertIn("harmonogram", self.page.locator("#partner-explainer").inner_text().lower())

        self.page.locator('[data-next="5"]').click()
        card = self.page.locator("#summary-content").inner_text()
        self.assertIn("DOT (konfiguracja oddzielnie)", card)
        self.assertIn("Wypróbowany i potwierdzony", card)
        self.assertIn("Przerwa i regeneracja", card)
        with self.page.expect_download() as saved:
            self.page.locator("#download-md").click()
        export = Path(saved.value.path()).read_text(encoding="utf-8")
        self.assertIn("## START TUTAJ", export)
        self.assertIn("## Partner Postępu", export)
        self.assertIn("Nie sprawdzam zadań po godzinach", export)

        self.page.reload()
        self.assertTrue(self.page.locator('[data-panel="6"]').is_visible())
        self.assertIn("DOT (konfiguracja oddzielnie)", self.page.locator("#summary-content").inner_text())
        self.page.locator('[data-step="5"]').click()
        self.page.get_by_role("radio", name="Zwykła rozmowa").check()
        self.page.locator("#copy-partner").click()
        chat_prompt = self.page.evaluate("navigator.clipboard.readText()")
        self.assertIn("Nie twierdź, że będziesz samodzielnie monitorować", chat_prompt)

    def test_personal_system_mobile_responsiveness(self):
        self.context.close()
        self.context = self.browser.new_context(
            viewport={"width": 390, "height": 844},
            is_mobile=True, has_touch=True, device_scale_factor=2,
            accept_downloads=True
        )
        self.page = self.context.new_page()
        self.errors = []
        self.page.on("pageerror", lambda error: self.errors.append(str(error)))
        self.page.goto(f"{self.base}/system.html")
        self.assertTrue(self.page.locator("#goal").is_visible())
        self.assertTrue(
            self.page.evaluate("document.documentElement.scrollWidth <= window.innerWidth + 2"),
            "Personal system mobile first step has horizontal overflow"
        )
        self.page.locator("#example-button").click()
        for step in range(1, 6):
            self.page.locator(f'[data-next="{step}"]').click()
        self.assertTrue(self.page.locator('[data-panel="6"]').is_visible())
        self.assertTrue(
            self.page.evaluate("document.documentElement.scrollWidth <= window.innerWidth + 2"),
            "Personal system mobile summary has horizontal overflow"
        )
        self.page.screenshot(path=str(ARTIFACTS / "system-complete-mobile.png"), full_page=True)

    def test_ai_experiment_measures_full_task_and_exports_complete_card(self):
        self.page.goto(f"{self.base}/experiment.html")
        self.page.locator("#load-sample").click()
        self.assertIn("odpowiedzi na pytanie klienta", self.page.locator("#task-name").input_value())
        self.page.locator('[data-next="2"]').click()
        self.assertTrue(self.page.locator('[data-stage="2"]').is_visible())
        self.page.locator('[data-next="3"]').click()
        self.assertTrue(self.page.locator('[data-stage="3"]').is_visible())
        self.page.locator("#build-prompt").click()
        prompt = self.page.locator("#prompt-output").input_value()
        self.assertIn("Nie wymyślaj", prompt)
        self.assertIn("1 899 PLN", prompt)
        self.page.locator('[data-next="4"]').click()
        self.page.locator("#ai-output").fill("Szkic odpowiedzi klienta: potwierdzamy model Luma 7 i cenę zgodną z materiałem.")
        for key in ["facts", "unknowns", "completeness", "format", "privacy"]:
            self.page.locator(f'[data-review="{key}"]').check()
        self.page.locator('[data-next="5"]').click()
        self.assertIn("Wpisz rzeczywisty czas", self.page.locator("#status").inner_text())
        self.assertTrue(self.page.locator('[data-stage="4"]').is_visible())
        self.page.locator("#ai-prep-minutes").fill("2")
        self.page.locator("#ai-generation-minutes").fill("1")
        self.page.locator("#ai-review-minutes").fill("3")
        self.page.locator("#ai-fix-minutes").fill("2")
        self.page.locator('[data-next="5"]').click()
        self.page.locator("#ai-quality").select_option("4")
        self.page.locator("#ai-ready").select_option("yes")
        self.page.locator("#calculate-result").click()
        self.assertIn("realną oszczędność", self.page.locator("#result-card").inner_text())
        self.assertIn("8 min", self.page.locator("#result-card").inner_text())
        self.assertIn("4 min", self.page.locator("#result-card").inner_text())
        self.page.locator('[data-next="6"]').click()
        self.page.locator("#next-step").fill("Przetestuję prompt przy kolejnym podobnym zapytaniu.")
        self.page.locator("#test-frequency").select_option("Trzy razy w tym tygodniu")
        self.page.locator("#success-criteria").fill("Jakość co najmniej 4/5 i brak błędów w faktach.")
        self.page.locator("#review-date").fill("2026-12-23")
        self.page.locator("#human-boundary").fill("Człowiek zatwierdza odpowiedź przed wysłaniem.")
        self.page.locator("#build-partner-prompt").click()
        self.assertIn("Partnera Postępu", self.page.locator("#partner-prompt").input_value())
        self.assertIn("siedmiodniowego testu", self.page.locator("#partner-prompt").input_value())
        with self.page.expect_download() as download_info:
            self.page.locator("#download-report").click()
        download = download_info.value
        target = ARTIFACTS / "ai-experiment-report.md"
        download.save_as(str(target))
        report = target.read_text(encoding="utf-8")
        self.assertIn("Punkt wyjścia", report)
        self.assertIn("Weryfikacja", report)
        self.assertIn("Eksperyment na 7 dni", report)
        self.page.reload()
        self.assertEqual(self.page.locator("#task-name").input_value(), "Przygotowanie odpowiedzi na pytanie klienta o rower Luma 7")

    def test_ai_experiment_risk_gate_and_three_error_exercise(self):
        self.page.goto(f"{self.base}/experiment.html")
        self.page.locator("#task-name").fill("Test zadania z danymi kadrowymi")
        self.page.locator("#task-goal").fill("Przygotować syntetyczny przykład")
        self.page.locator("#risk-level").select_option("red")
        self.assertTrue(self.page.locator("#risk-confirm-wrap").is_visible())
        self.page.locator('[data-next="2"]').click()
        self.assertIn("zatwierdzone środowisko", self.page.locator("#status").inner_text())
        self.page.locator("#risk-confirm").check()
        self.page.locator('[data-next="2"]').click()
        self.page.locator("#baseline-minutes").fill("10")
        self.page.locator("#baseline-quality").select_option("3")
        self.page.locator("#done-criteria").fill("Wynik zgodny z kryteriami.")
        self.page.locator('[data-next="3"]').click()
        self.page.locator("#source-context").fill("Tylko dane fikcyjne.")
        self.page.locator("#task-constraints").fill("Nie używaj danych prawdziwych.")
        self.page.locator("#build-prompt").click()
        self.page.locator('[data-next="4"]').click()
        self.page.locator(".error-exercise summary").click()
        for key in ["price", "delivery", "warranty"]:
            self.page.locator(f'[data-error="{key}"]').check()
        self.page.locator("#check-errors").click()
        self.assertIn("Wszystkie trzy", self.page.locator("#error-feedback").inner_text())

    def test_ai_experiment_mobile_has_no_horizontal_overflow(self):
        self.context.close()
        self.context = self.browser.new_context(
            viewport={"width": 390, "height": 844},
            is_mobile=True, has_touch=True, device_scale_factor=2
        )
        self.page = self.context.new_page()
        self.errors = []
        self.page.on("pageerror", lambda error: self.errors.append(str(error)))
        self.page.goto(f"{self.base}/experiment.html")
        self.assertTrue(self.page.locator("#task-name").is_visible())
        self.assertTrue(
            self.page.evaluate("document.documentElement.scrollWidth <= window.innerWidth + 2"),
            "AI experiment page should not overflow horizontally on mobile"
        )
        self.page.locator("#load-sample").click()
        self.page.locator('[data-next="2"]').click()
        self.assertTrue(self.page.locator('[data-stage="2"]').is_visible())
        self.assertTrue(
            self.page.evaluate("document.documentElement.scrollWidth <= window.innerWidth + 2"),
            "AI experiment second step should not overflow horizontally on mobile"
        )

    def test_evidence_library_filters_sources_and_mobile(self):
        self.page.goto(f"{self.base}/evidence.html")
        self.page.locator(".study").first.wait_for(state="visible")
        self.assertEqual(self.page.locator(".study").count(), 14)
        self.assertIn("Źródła pierwotne", self.page.locator(".hero").inner_text())

        self.page.locator("#group").select_option("Mental i regeneracja")
        self.assertEqual(self.page.locator(".study").count(), 2)
        self.page.locator("#group").select_option("all")
        self.page.locator("#search").fill("METR")
        self.assertEqual(self.page.locator(".study").count(), 1)
        self.assertIn("Poczucie przyspieszenia", self.page.locator(".study").inner_text())
        self.page.locator("#search").fill("")

        self.page.goto(f"{self.base}/evidence.html#albulescu-2022")
        target = self.page.locator("#albulescu-2022")
        target.wait_for(state="visible")
        target.locator("summary").click()
        self.assertIn("nie dowodzi", target.inner_text().lower())
        self.assertIn("badano", target.inner_text().lower())
        self.assertEqual(
            target.locator('a[href^="https://"]').count(), 1,
            "Each study should have one verified publication link"
        )
        self.page.screenshot(path=str(ARTIFACTS / "evidence-desktop.png"), full_page=True)

        self.context.close()
        self.context = self.browser.new_context(
            viewport={"width": 390, "height": 844},
            is_mobile=True, has_touch=True, device_scale_factor=2
        )
        self.page = self.context.new_page()
        self.errors = []
        self.page.on("pageerror", lambda error: self.errors.append(str(error)))
        self.page.goto(f"{self.base}/evidence.html")
        self.page.locator(".study").first.wait_for(state="visible")
        self.assertTrue(
            self.page.evaluate("document.documentElement.scrollWidth <= window.innerWidth + 2"),
            "Evidence library should not overflow on a 390px mobile viewport"
        )
        self.page.screenshot(path=str(ARTIFACTS / "evidence-mobile.png"), full_page=True)


    def test_home_opens_interactive_course(self):
        self.page.goto(self.base)
        self.page.locator('.hero-actions a[href="/scorm"]').click()
        self.page.locator('.hero .start button').click()
        self.assertIn("Co zabierzesz", self.page.locator("h1").inner_text())

    def test_workshop_primary_path_and_toolbox_are_simplified(self):
        self.page.goto(f"{self.base}/")
        self.page.wait_for_selector('#hero-title:not(:empty)')
        self.assertEqual(self.page.locator(".entry-card").count(), 4)
        self.assertEqual(self.page.locator(".hero-actions a.button-primary").get_attribute("href"), "/experiment.html")
        self.page.locator(".extras-nav summary").click()
        self.page.locator('button[data-view-target="toolbox"]').click()
        self.page.locator(".toolbox-core").wait_for(state="visible")
        self.assertEqual(self.page.locator(".toolbox-core .toolbox-tool-tile").count(), 3)
        self.assertFalse(self.page.locator(".toolbox-extra").evaluate("(node) => node.open"))
        self.page.locator(".toolbox-extra summary").click()
        self.assertEqual(self.page.locator(".toolbox-extra .toolbox-tool-tile").count(), 10)

    def test_workshop_export_includes_auction_first_step_and_toolbox_entries(self):
        self.page.goto(f"{self.base}/")
        state = {
            "fixed": ["Sen i podstawowe potrzeby"],
            "desired": {"relacje": 3, "zdrowie": 2, "odpoczynek": 2, "praca": 2, "obowiazki": 1, "rozwoj": 0},
            "current": {"relacje": 1, "zdrowie": 1, "odpoczynek": 1, "praca": 4, "obowiazki": 2, "rozwoj": 1},
            "reflections": {"woop": "Jeśli zabraknie czasu, ograniczę zakres."},
            "devilAnswer": "Czy to zadanie rzeczywiście musi być zrobione dziś?",
            "delegateOne": "Przygotowanie szkicu odpowiedzi",
            "firstAction": "Otworzę plik z FAQ i wybiorę trzy fakty.",
            "finalDelegate": "Pierwszy szkic odpowiedzi",
            "finalVerify": "Fakty i ton",
            "finalTime": "Czas z rodziną",
            "toolEntries": [{
                "id": "test-pdca",
                "toolId": "pdca",
                "title": "Uproszczenie raportu",
                "data": {"plan": "Skrócić przygotowanie raportu", "do": "Przetestować szablon", "check": "Czas spadł o 5 minut", "act": "Powtórzyć test"},
                "updatedAt": "2026-12-16T10:00:00Z"
            }]
        }
        self.page.evaluate("(state) => localStorage.setItem('navi-attention-workshop-v1', JSON.stringify(state))", state)
        self.page.reload()
        self.page.wait_for_selector('#hero-title:not(:empty)')
        self.page.locator(".extras-nav summary").click()
        self.page.locator('.extras-nav .extras-panel button[data-view-target="commit"]').click()
        with self.page.expect_download() as download_info:
            self.page.locator("#download-notes").click()
        download = download_info.value
        target = ARTIFACTS / "workshop-complete-card.txt"
        download.save_as(str(target))
        report = target.read_text(encoding="utf-8")
        self.assertIn("Aukcja uwagi", report)
        self.assertIn("Pierwszy krok: Otworzę plik z FAQ", report)
        self.assertIn("Uproszczenie raportu", report)
        self.assertIn("Skrócić przygotowanie raportu", report)
        self.assertIn("Czas z rodziną", report)

    def test_workslop_and_woop_sources_are_searchable(self):
        self.page.goto(f"{self.base}/evidence.html")
        self.page.locator(".study").first.wait_for(state="visible")
        self.page.locator("#search").fill("workslop")
        self.assertEqual(self.page.locator(".study").count(), 1)
        self.page.locator(".study").first.locator("summary").click()
        self.assertIn("1 150", self.page.locator(".study").first.inner_text())
        self.page.locator("#search").fill("WOOP")
        self.assertEqual(self.page.locator(".study").count(), 1)
        self.assertIn("g = 0,336", self.page.locator(".study").first.inner_text())
        self.page.locator("#search").fill("METR")
        self.page.locator(".study").first.locator("summary").click()
        self.assertIn("2026", self.page.locator(".study").first.inner_text())
        self.assertIn("słaby", self.page.locator(".study").first.inner_text().lower())

    def test_mobile_viewport_has_no_horizontal_overflow(self):
        self.context.close()
        self.context = self.browser.new_context(
            viewport={"width": 390, "height": 844},
            is_mobile=True, has_touch=True, device_scale_factor=2
        )
        self.page = self.context.new_page()
        self.errors = []
        self.page.on("pageerror", lambda error: self.errors.append(str(error)))
        self.page.goto(f"{self.base}/lab.html")
        self.assertTrue(self.page.locator("#tasks").is_visible())
        self.assertTrue(
            self.page.evaluate("document.documentElement.scrollWidth <= window.innerWidth + 2"),
            "Mobile page extends horizontally beyond the viewport"
        )
        self.page.locator("#demo-button").click()
        self.page.locator('[data-next="1"]').click()
        self.assertTrue(self.page.locator('[data-stage="2"]').is_visible())
        self.assertTrue(
            self.page.evaluate("document.documentElement.scrollWidth <= window.innerWidth + 2"),
            "Mobile second step extends beyond the viewport"
        )
        self.page.screenshot(path=str(ARTIFACTS / "mobile-strateg.png"), full_page=True)


if __name__ == "__main__":
    unittest.main()
