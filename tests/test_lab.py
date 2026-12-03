"""Smoke tests for the guided local-first Productivity Lab.

Run with: python -m unittest discover -s tests -v
"""
import unittest

from app import app


class ProductivityLabTests(unittest.TestCase):
    def setUp(self):
        self.client = app.test_client()

    def test_lab_page_is_served(self):
        response = self.client.get("/lab.html")
        self.assertEqual(response.status_code, 200)
        page = response.get_data(as_text=True)
        self.assertIn("Od chaosu", page)
        self.assertIn('src="/lab.js"', page)
        self.assertIn('href="/lab.css"', page)
        for step in range(1, 6):
            self.assertIn(f'data-stage="{step}"', page)

    def test_lab_assets_are_served(self):
        script = self.client.get("/lab.js")
        style = self.client.get("/lab.css")
        self.assertEqual(script.status_code, 200)
        self.assertEqual(style.status_code, 200)
        js = script.get_data(as_text=True)
        self.assertIn("localStorage", js)
        self.assertIn("rolePrompt", js)
        self.assertIn("makeFinalMarkdown", js)
        self.assertIn("timerRemaining", js)

    def test_landing_page_links_to_lab(self):
        response = self.client.get("/")
        self.assertEqual(response.status_code, 200)
        self.assertIn('href="/lab.html"', response.get_data(as_text=True))

    def test_local_exercise_does_not_require_api_or_login(self):
        response = self.client.get("/lab.html")
        page = response.get_data(as_text=True)
        self.assertIn("Bez konta", page)
        self.assertIn("nie wykonuje automatycznie", page)
        self.assertIn("Nie wpisuj danych klientów", page)

    def test_existing_workshop_content_is_unaffected(self):
        response = self.client.get("/api/workshop")
        self.assertEqual(response.status_code, 200)
        payload = response.get_json()
        self.assertIn("hero", payload["content"])
        self.assertIn("live", payload["content"])
        self.assertIn("exercises", payload["content"])


if __name__ == "__main__":
    unittest.main()
