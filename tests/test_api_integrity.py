"""Checks for admin input and concurrent voting."""
import tempfile
import threading
import unittest
from pathlib import Path
from unittest.mock import patch

import app as project


class ApiIntegrityTests(unittest.TestCase):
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
