import json

from ftest.base_test_class import BaseTestClass
from ftest.test import PART_URL, APRV_URL


class TestApprovingParticipants(BaseTestClass):
    """do some testing now"""

    def test_approving_single_participant(self):
        """approve participants"""
        response, p, pid = self.phelper.create_a_participant(
            self.session_entry)
        approve = f"{PART_URL}{pid}/good"
        # approve it
        response = self.session_team.get(approve)
        self.assertEqual(response.status_code, 202)
        json_d = response.json()
        self.assertEqual(json_d, 'Success')
        #
        response = self.session_mngt.get(approve)
        json_d = response.json()
        self.assertIsNotNone(response.status_code == 202)
        self.assertEqual(json_d, 'Success')
        response = self.session_team.get(f'{PART_URL}{pid}')
        self.assertEqual(response.json()['approvalStatus'], 4)

    def test_approving_multiple_participants(self):
        """approve multiple participants at once"""
        self.phelper.create_participants(self.session_entry, 5)
        approve_url = f'{PART_URL}approveAll'
        response = self.session_team.post(
            approve_url,
            data=json.dumps(self.phelper.dummies),
            headers={
                'Content-Type': 'application/json'
            }
        )
        self.assertEqual(response.status_code, 200)
        url = f'{PART_URL}/?page=0&size=1000'
        response = self.session_mngt.get(url)
        self.assertEqual(response.status_code, 200)
        self.assertIn('_embedded', response.json())
        data = response.json()['_embedded']['participants']
        self.assertIsNotNone(data)
        self.assertEqual(len(data), 5)

    def test_participant_rejection(self):
        """reject participant with note"""
        response, p, pid = self.phelper.create_a_participant(
            self.session_entry)
        url = f'{APRV_URL}update'
        data = dict(
            zip([int(pid)], [{'rejected': {
                'ward': 'Check WRD',
                'gender': 'Check GNDR'

            }}]))
        response = self.session_team.post(
            url, json.dumps(data),
            headers={
                'Content-Type': 'application/json'
            })
        jdata = response.json()
        self.assertIsNotNone(jdata)
        self.assertIn(f'{pid}', jdata)
        for note_id in jdata:
            url = f'{APRV_URL}{jdata[note_id]}'
            response = self.session_mngt.get(url)
            self.assertEqual(response.status_code, 200)
            note_data = response.json()
            self.assertIn(note_data['note'], ['Check WRD', 'Check GNDR'])
            self.assertIn(note_data['fieldName'], ['ward', 'gender'])

    def test_approval_notes(self):
        """we need better way to handle rejections (LOL)"""
        pass

