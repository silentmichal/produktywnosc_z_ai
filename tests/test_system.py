"""Checks for the coherent six-stage personal productivity system."""
import unittest
from app import app


class PersonalSystemTests(unittest.TestCase):
    def setUp(self):
        self.client = app.test_client()

    def test_system_page_assets_and_six_step_structure(self):
        response = self.client.get("/system.html")
        self.assertEqual(response.status_code, 200)
        page = response.get_data(as_text=True)
        self.assertIn('src="/system.js"', page)
        self.assertIn('href="/system.css"', page)
        for number in range(1, 7):
            self.assertIn(f'data-panel="{number}"', page)
            self.assertIn(f'data-step="{number}"', page)
        self.assertIn('id="summary-content"', page)
        self.assertIn('id="clear-system"', page)
        self.assertIn('id="copy-knowledge"', page)
        self.assertIn('id="reset-clock"', page)
        self.assertIn('id="copy-partner"', page)
        self.assertIn('value="dot"', page)
        self.assertEqual(self.client.get("/system.js").status_code, 200)
        self.assertEqual(self.client.get("/system.css").status_code, 200)

    def test_main_home_prioritizes_system_and_preserves_optional_exercises(self):
        content = self.client.get("/").get_data(as_text=True)
        self.assertIn('href="/system.html"', content)
        self.assertIn('class="extras-nav"', content)
        self.assertIn('data-view-target="auction"', content)
        self.assertIn('data-view-target="delegate"', content)
        self.assertIn('href="/lab.html"', content)
        self.assertIn('href="/ai-tools.html"', content)

    def test_no_claims_of_automatic_sync_or_external_actions(self):
        page = self.client.get("/system.html").get_data(as_text=True)
        self.assertIn('Bez konta, bez wysyłania odpowiedzi do AI', page)
        self.assertIn('nie łączy kont ani nie zapisuje wyników', page)
        self.assertIn('kontroli człowieka', page)
        script = self.client.get("/system.js").get_data(as_text=True)
        self.assertIn('localStorage', script)
        self.assertIn('cardMarkdown', script)
        self.assertIn('knowledgeInstruction', script)
        self.assertIn('partnerInstruction', script)
        self.assertIn("Nie inicjuj kontaktu poza uzgodnioną porą", script)
        self.assertIn('print()', script)
        self.assertNotIn('innerHTML', script)


if __name__ == "__main__":
    unittest.main()
