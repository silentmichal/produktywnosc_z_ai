"""Checks for admin input and concurrent voting."""
import copy
import json
import tempfile
import threading
import unittest
from pathlib import Path
from unittest.mock import patch

import app as project


class ApiIntegrityTests(unittest.TestCase):
    def test_workshop_api_returns_current_json_with_revision(self):
        client = project.app.test_client()
        response = client.get("/api/workshop")
        self.assertEqual(response.status_code, 200)
        payload = response.get_json()
        self.assertIsInstance(payload, dict)
        self.assertIn("hero", payload["content"])
        self.assertEqual(payload["contentVersion"], int(project._read_default()["contentVersion"]))
        static_response = client.get("/content/default.json")
        self.assertEqual(static_response.status_code, 200)
        self.assertIsInstance(static_response.get_json(), dict)

    def test_non_object_json_returns_400(self):
        with patch.object(project, 'ADMIN_ENABLED', True), patch.object(project, 'ADMIN_PASSWORD', 'test'):
            client = project.app.test_client()
            self.assertEqual(client.post('/api/admin/login', json=['bad']).status_code, 400)
            self.assertEqual(client.post('/api/poll/vote', json=['bad']).status_code, 400)
            with client.session_transaction() as session:
                session['admin'] = True
            self.assertEqual(client.put('/api/admin/content', json=['bad']).status_code, 400)

    def test_simultaneous_local_votes_are_not_lost(self):
        option = project._read_default()['poll']['options'][0]['id']
        with tempfile.TemporaryDirectory() as directory, patch.object(project, 'LOCAL_POLL_PATH', Path(directory) / 'poll.json'), patch.object(project, 'storage_mode', return_value='local'):
            threads = [threading.Thread(target=project.cast_poll_vote, args=(str(i), option)) for i in range(20)]
            for thread in threads:
                thread.start()
            for thread in threads:
                thread.join()
            self.assertEqual(project.poll_results()['total'], 20)

    @patch.object(project, "ADMIN_ENABLED", True)
    def test_stale_saved_content_does_not_override_repository_default(self):
        default = project._read_default()
        stale = copy.deepcopy(default)
        stale["contentVersion"] = 0
        stale["hero"]["title"] = "Stary tytuł zapisany w Redis"
        with tempfile.TemporaryDirectory() as directory:
            saved_path = Path(directory) / "workshop.json"
            saved_path.write_text(json.dumps(stale, ensure_ascii=False), encoding="utf-8")
            with patch.object(project, "LOCAL_CONTENT_PATH", saved_path), patch.object(project, "storage_mode", return_value="local"):
                public_content, mode = project.load_content()
                self.assertEqual(mode, "local-stale")
                self.assertEqual(public_content["hero"]["title"], default["hero"]["title"])

                client = project.app.test_client()
                with client.session_transaction() as session:
                    session["admin"] = True
                admin_payload = client.get("/api/admin/content").get_json()
                self.assertTrue(admin_payload["stale"])
                self.assertEqual(admin_payload["content"]["hero"]["title"], "Stary tytuł zapisany w Redis")
                public_payload = client.get("/api/workshop").get_json()
                self.assertEqual(public_payload["content"]["hero"]["title"], default["hero"]["title"])

    def test_stale_content_cannot_be_saved_as_current_revision(self):
        stale = copy.deepcopy(project._read_default())
        stale["contentVersion"] = 0
        with tempfile.TemporaryDirectory() as directory, patch.object(project, "LOCAL_CONTENT_PATH", Path(directory) / "workshop.json"), patch.object(project, "storage_mode", return_value="local"):
            with self.assertRaises(ValueError):
                project.save_content(stale)

    def test_redis_vote_uses_one_atomic_operation(self):
        option = project._read_default()['poll']['options'][0]['id']
        with patch.object(project, 'storage_mode', return_value='redis'), patch.object(project, '_redis_command', return_value=1) as command:
            project.cast_poll_vote('voter', option)
            self.assertEqual(command.call_count, 1)
            self.assertEqual(command.call_args.args[0], 'EVAL')
            self.assertIn('SADD', command.call_args.args[1])
            self.assertIn('HINCRBY', command.call_args.args[1])


if __name__ == '__main__':
    unittest.main()
