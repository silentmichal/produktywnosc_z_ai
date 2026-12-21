"""Tests for the "Zapytaj asystenta" endpoint, limits and the generated n8n workflow."""
import json
import os
import unittest
from pathlib import Path
from unittest import mock

import app as app_module

ROOT = Path(__file__).resolve().parents[1]
VOTER = "0123456789abcdef0123456789abcdef"


class AskEndpointTests(unittest.TestCase):
    def setUp(self):
        self.client = app_module.app.test_client()
        app_module._ASK_MEMORY["enabled"] = True
        app_module._ASK_MEMORY["counters"].clear()
        self.env = mock.patch.dict(os.environ, {"N8N_ASK_WEBHOOK_URL": "https://n8n.example.test/webhook/navi-ask"})
        self.env.start()
        self.redis = mock.patch.object(app_module, "_redis_config", return_value=None)
        self.redis.start()

    def tearDown(self):
        self.redis.stop()
        self.env.stop()

    def post(self, **payload):
        payload.setdefault("voter", VOTER)
        return self.client.post("/api/ask", json=payload)

    def test_page_is_served_and_linked(self):
        self.assertEqual(self.client.get("/ask.html").status_code, 200)
        self.assertEqual(self.client.get("/ask.js").status_code, 200)
        self.assertIn("/ask.html", self.client.get("/").get_data(as_text=True))

    def test_not_configured_returns_503_and_status_disabled(self):
        with mock.patch.dict(os.environ, {"N8N_ASK_WEBHOOK_URL": ""}):
            self.assertEqual(self.post(question="Cześć").status_code, 503)
            self.assertFalse(self.client.get("/api/ask/status").json["enabled"])

    def test_validation(self):
        self.assertEqual(self.post(question="").status_code, 400)
        self.assertEqual(self.post(question="x" * 601).status_code, 400)
        self.assertEqual(self.post(question="ok", voter="zly").status_code, 400)
        self.assertEqual(self.client.post("/api/ask", data="nie json", content_type="text/plain").status_code, 400)

    def test_cross_origin_is_rejected(self):
        response = self.client.post("/api/ask", json={"question": "ok", "voter": VOTER}, headers={"Origin": "https://obcy.example"})
        self.assertEqual(response.status_code, 403)

    def test_success_passes_clean_history(self):
        history = [{"role": "assistant", "content": "x"}, {"role": "user", "content": "a"}, {"role": "bad", "content": "z"}, {"role": "assistant", "content": "b"}]
        with mock.patch.object(app_module, "call_n8n_ask", return_value="Odpowiedź") as call:
            response = self.post(question="  Co to AS-IS?  ", history=history)
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json, {"answer": "Odpowiedź"})
        call.assert_called_once_with("Co to AS-IS?", [{"role": "user", "content": "a"}, {"role": "assistant", "content": "b"}])

    def test_upstream_failure_gives_generic_error(self):
        with mock.patch.object(app_module, "call_n8n_ask", side_effect=RuntimeError("tajny szczegół")):
            response = self.post(question="ok")
        self.assertEqual(response.status_code, 502)
        self.assertNotIn("tajny", response.json["message"])

    def test_disabled_toggle_blocks_questions(self):
        app_module._ASK_MEMORY["enabled"] = False
        with mock.patch.object(app_module, "call_n8n_ask") as call:
            response = self.post(question="ok")
        self.assertEqual(response.status_code, 503)
        call.assert_not_called()
        self.assertFalse(self.client.get("/api/ask/status").json["enabled"])

    def test_per_voter_and_daily_limits(self):
        with mock.patch.object(app_module, "call_n8n_ask", return_value="ok"), mock.patch.dict(os.environ, {"ASK_VOTER_LIMIT": "2", "ASK_DAILY_LIMIT": "3"}):
            self.assertEqual(self.post(question="1").status_code, 200)
            self.assertEqual(self.post(question="2").status_code, 200)
            self.assertEqual(self.post(question="3").status_code, 429)
            other = "fedcba9876543210fedcba9876543210"
            self.assertEqual(self.post(question="4", voter=other).status_code, 200)
            self.assertEqual(self.post(question="5", voter=other).status_code, 429)

    def test_admin_endpoints_require_login(self):
        self.assertEqual(self.client.get("/api/admin/ask").status_code, 403)
        self.assertEqual(self.client.put("/api/admin/ask", json={"enabled": False}).status_code, 403)


class WorkflowTests(unittest.TestCase):
    def test_workflow_is_valid_and_embeds_current_knowledge_base(self):
        workflow = json.loads((ROOT / "n8n" / "navi-ask-workflow.json").read_text(encoding="utf-8"))
        names = {node["name"] for node in workflow["nodes"]}
        for source, targets in workflow["connections"].items():
            self.assertIn(source, names)
            for branch in targets["main"]:
                for link in branch:
                    self.assertIn(link["node"], names)
        kb = (ROOT / "knowledge" / "baza-wiedzy-asystenta.md").read_text(encoding="utf-8")
        code = next(n for n in workflow["nodes"] if n["name"] == "Przygotuj zapytanie")["parameters"]["jsCode"]
        self.assertIn(json.dumps(kb[:200], ensure_ascii=False)[1:-1], code, "Baza w workflow jest nieaktualna: uruchom scripts/build_n8n_workflow.py")
        self.assertEqual(workflow["settings"]["saveDataSuccessExecution"], "none")


if __name__ == "__main__":
    unittest.main()
