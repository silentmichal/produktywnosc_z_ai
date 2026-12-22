"""Smoke tests for the storytelling library and SCORM disconnection."""
import unittest
from html.parser import HTMLParser
from app import app

class StoriesParser(HTMLParser):
    def __init__(self):
        super().__init__()
        self.story_ids = []
        self.categories = set()
    def handle_starttag(self, tag, attrs):
        values = dict(attrs)
        if tag == "article" and "story" in values.get("class", "").split():
            self.story_ids.append(values["id"])
            self.categories.add(values["data-category"])

class StoriesTests(unittest.TestCase):
    def setUp(self):
        self.client = app.test_client()

    def test_library_page_assets_and_content(self):
        for path in ("/stories.html", "/stories.css", "/stories.js"):
            with self.subTest(path=path):
                self.assertEqual(self.client.get(path).status_code, 200)
        page = self.client.get("/stories.html").get_data(as_text=True)
        parser = StoriesParser()
        parser.feed(page)
        self.assertEqual(len(parser.story_ids), 10)
        self.assertEqual(len(set(parser.story_ids)), 10)
        self.assertEqual(parser.categories, {"czas", "uwaga", "ai"})
        self.assertIn('id="attention-test"', page)
        self.assertIn('id="presenter"', page)
        self.assertIn("5172", page)
        self.assertIn("nie punkty procentowe", page)

    def test_navigation_and_disconnected_scorm(self):
        home = self.client.get("/").get_data(as_text=True)
        evidence = self.client.get("/evidence.html").get_data(as_text=True)
        self.assertIn('href="/stories.html"', home)
        self.assertIn('href="/stories.html"', evidence)
        self.assertNotIn('href="/scorm"', home)
        self.assertNotIn("Rozpocznij interaktywny kurs", home)
        for path in ("/scorm", "/scorm/"):
            self.assertEqual(self.client.get(path).status_code, 404)

if __name__ == "__main__":
    unittest.main()
