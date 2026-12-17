"""Smoke and editorial-integrity checks for the AI productivity catalogue."""
import unittest
from pathlib import Path
import json

from app import app


ROOT = Path(__file__).resolve().parents[1]
DATA_FILE = ROOT / "static" / "content" / "ai-tools.json"


class AIToolsCatalogTests(unittest.TestCase):
    def setUp(self):
        self.client = app.test_client()
        self.catalog = json.loads(DATA_FILE.read_text(encoding="utf-8"))

    def test_page_and_assets_are_available(self):
        self.assertEqual(self.client.get("/ai-tools.html").status_code, 200)
        self.assertEqual(self.client.get("/ai-tools.js").status_code, 200)
        self.assertEqual(self.client.get("/ai-tools.css").status_code, 200)
        response = self.client.get("/content/ai-tools.json")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json["updated"], "2026-12-03")

    def test_workshop_and_lab_link_to_catalog(self):
        self.assertIn('href="/ai-tools.html"', self.client.get("/").get_data(as_text=True))
        self.assertIn('href="/ai-tools.html"', self.client.get("/lab.html").get_data(as_text=True))

    def test_all_tools_have_practical_fields_and_official_sources(self):
        self.assertGreaterEqual(len(self.catalog["tools"]), 15)
        unique = set()
        categories = {item["id"] for item in self.catalog["categories"]}
        for tool in self.catalog["tools"]:
            with self.subTest(tool=tool.get("id")):
                self.assertNotIn(tool["id"], unique)
                unique.add(tool["id"])
                self.assertIn(tool["category"], categories)
                for key in ("name","type","summary","best","input","output","connect","risk","url","source"):
                    self.assertTrue(tool[key].strip(), f"{tool['id']}.{key} missing")
                self.assertTrue(tool["url"].startswith("https://"))
                self.assertTrue(tool["source"].startswith("https://"))

    def test_workflows_have_sequence_result_and_human_checkpoint(self):
        self.assertGreaterEqual(len(self.catalog["workflows"]), 8)
        unique = set()
        for workflow in self.catalog["workflows"]:
            with self.subTest(workflow=workflow.get("id")):
                self.assertNotIn(workflow["id"], unique)
                unique.add(workflow["id"])
                self.assertGreaterEqual(len(workflow["steps"]), 3)
                for step in workflow["steps"]:
                    self.assertTrue(step["tool"].strip())
                    self.assertTrue(step["action"].strip())
                for key in ("title","need","mode","outcome","check","prompt"):
                    self.assertTrue(workflow[key].strip())

    def test_catalog_is_educational_not_an_unapproved_integration(self):
        page = self.client.get("/ai-tools.html").get_data(as_text=True)
        self.assertIn("Nie myl instrukcji z wykonaną akcją", page)
        self.assertIn("nie wykonuje zewnętrznych działań", page)
        script = self.client.get("/ai-tools.js").get_data(as_text=True)
        self.assertIn("textContent", script)
        self.assertIn("clipboard.writeText", script)
        self.assertNotIn("innerHTML =", script)


if __name__ == "__main__":
    unittest.main()
