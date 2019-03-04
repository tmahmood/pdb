import json

import faker

try:
    from ftest.base_test_class import BaseTestClass
    from ftest.participants import EditingParticipant
    from ftest.common import BASE_URL, PART_URL, APRV_URL
except ModuleNotFoundError:
    from base_test_class import BaseTestClass
    from participants import EditingParticipant
    from common import BASE_URL, PART_URL, APRV_URL


class TestParticipantLog(BaseTestClass):
    """do some testing now"""

    def test_participant_change_log_on_create(self):
        """create/update a participant and check if it was logged correctly"""
        req = self.session_dhak
        self.phelper.create_a_participant(req)
        log_url = f"{BASE_URL}api/participantlogs/1"
        jdata = req.get(log_url).json()
        self.assertEqual(jdata['action'], 'NEW')

    def test_participant_change_log_on_update(self):
        """create/update a participant and check if it was logged correctly"""
        req = self.session_dhak
        response, participant, pid = self.phelper.create_a_participant(req)
        resp_json = response.json()
        participant = EditingParticipant(resp_json, 1)
        req.post(
            f'{BASE_URL}api/participants/save?participantId={participant.id}',
            json=participant.data
        )
        log_url = f"{BASE_URL}api/participantlogs/2"
        jdata = req.get(log_url).json()
        self.assertEqual(jdata['action'], 'UPDATE')

    def test_participant_change_log_on_approve(self):
        """create/approve a participant and check if it was logged correctly"""
        req = self.session_dhak
        req_mngt = self.session_mngt
        self.phelper.create_a_participant(req)
        req_mngt.get(f'{PART_URL}1/good')
        log_url = f"{BASE_URL}api/participantlogs/2"
        jdata = req.get(log_url).json()
        self.assertEqual(jdata['action'], 'APPROVED')

    def test_participant_change_log_on_reject(self):
        """create/reject a participant and check if it was logged correctly"""
        req = self.session_dhak
        req_mngt = self.session_mngt
        self.phelper.create_a_participant(req)
        url = f'{APRV_URL}update'
        data = dict(
            zip([int(1)], [{'rejected': {
                'ward': 'Check WRD',
                'gender': 'Check GNDR'
            }}]))
        req_mngt.post(
            url, json.dumps(data),
            headers={'Content-Type': 'application/json'})
        log_url = f"{BASE_URL}api/participantlogs/2"
        jdata = req.get(log_url).json()
        self.assertEqual(jdata['action'], 'REJECTED')
