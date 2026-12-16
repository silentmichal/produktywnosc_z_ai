"""Smoke tests for evidence-based workshop cards and source fidelity."""
import json
import unittest
from pathlib import Path

from app import app


ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "static" / "content" / "evidence.json"


class EvidenceLibraryTests(unittest.TestCase):
    def setUp(self):
        self.client = app.test_client()
        self.document = json.loads(DATA.read_text(encoding="utf-8"))

    def test_library_page_assets_and_data_are_served(self):
        for path in ("/evidence.html", "/evidence.css", "/evidence.js", "/content/evidence.json"):
            with self.subTest(path=path):
                self.assertEqual(self.client.get(path).status_code, 200)
        page = self.client.get("/evidence.html").get_data(as_text=True)
        self.assertIn("Zobacz badania", page.replace("Sprawdź badania", "Zobacz badania"))
        self.assertIn("To nie są obietnice", page)

    def test_research_cards_have_verifiable_source_and_limitations(self):
        entries = self.document["studies"]
        self.assertEqual(len(entries), 9)
        self.assertEqual(len({entry["id"] for entry in entries}), len(entries))
        self.assertEqual(self.document["revision"], "2026-12-16")
        for study in entries:
            with self.subTest(study=study["id"]):
                for key in ("title", "authors", "publication", "type", "sample",
                            "stat", "finding", "limit", "practice", "question", "url", "note"):
                    self.assertTrue(str(study[key]).strip(), key)
                self.assertTrue(study["url"].startswith("https://"))
                self.assertIn(study["stage"], (1, 2, 3, 4, 5, 6))

    def test_specific_research_corrections_are_preserved(self):
        indexed = {entry["id"]: entry for entry in self.document["studies"]}
        bry = indexed["brynjolfsson-2025"]
        self.assertIn("5172", bry["sample"])
        self.assertIn("15%", bry["stat"])
        jagged = indexed["dellacqua-2026"]
        self.assertEqual(jagged["year"], 2026)
        self.assertIn("19%", jagged["stat"])
        self.assertIn("nie 19 punktów procentowych", jagged["limit"])
        meta = indexed["harkin-2016"]
        self.assertIn("nie 40%", meta["note"])
        self.assertIn("nie 65%", indexed["gollwitzer-2006"]["limit"])

    def test_system_is_short_and_references_evidence_only_as_optional(self):
        home = self.client.get("/").get_data(as_text=True)
        system = self.client.get("/system.html").get_data(as_text=True)
        self.assertIn('href="/evidence.html"', home)
        self.assertIn('href="/evidence.html"', system)
        self.assertEqual(system.count('class="evidence-inline"'), 5)
        for anchor in ("harkin-2016", "albulescu-2022", "dellacqua-2026", "lee-2025", "gollwitzer-2006"):
            self.assertIn("/evidence.html#" + anchor, system)


if __name__ == "__main__":
    unittest.main()
