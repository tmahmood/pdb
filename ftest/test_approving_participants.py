import json

try:
    from ftest.base_test_class import BaseTestClass
    from ftest.common import PART_URL, APRV_URL
except ModuleNotFoundError:
    from base_test_class import BaseTestClass
    from common import PART_URL, APRV_URL

REJECTED = 0
NEW = 1
REVISED = 2
REGIONAL = 3
TEAM = 4
FINAL = 5


class TestApprovingParticipants(BaseTestClass):
    """do some testing now"""

    def _do_approval_things(self, req, req_next, from_level, after_level, should_fail=False):
        # create a participant
        response, p, pid = self.phelper.create_a_participant(self.session_bari)
        purl = f"{PART_URL}{pid}"
        # patch the participant to current level we need the participant to have
        response = self.session_admin.patch(purl, json={"approvalStatus": from_level})
        self.assertEqual(response.json()['approvalStatus'], from_level)
        # proceed with approval using the given user
        approve_url = f"{PART_URL}{pid}/good"
        response = req.get(approve_url)
        if should_fail:
            self.assertEqual(response.status_code, 403, response.content)
        else:
            self.assertEqual(response.status_code, 202, response.content)
            # check if the approved entry is available under target user
            old_resp = response
            if req_next is None:
                response = req.get(PART_URL)
            else:
                response = req_next.get(f"{PART_URL}pending")
            _json = response.json()
            self.assertIn('_embedded', _json, (_json, from_level, after_level, old_resp.json()))
            d = _json["_embedded"]['participants']
            self.assertEqual(d[0]["approvalStatus"], after_level)

    def test_approving_participant_stage_ENTRY_deny(self):
        self._do_approval_things(self.session_bari, self.session_team, from_level=NEW, after_level=REGIONAL,
                                 should_fail=True)

    def test_approving_participant_stage_WYC(self):
        self._do_approval_things(self.session_wyc_bari, self.session_team, from_level=NEW, after_level=REGIONAL)

    def test_approving_participant_stage_TEAM(self):
        self._do_approval_things(self.session_team, self.session_mngt, from_level=REGIONAL, after_level=TEAM)

    def test_approving_participant_stage_FINAL(self):
        self._do_approval_things(self.session_mngt, None, from_level=TEAM, after_level=FINAL)

    def test_approving_participant_deny_entry_user(self):
        self._do_approval_things(self.session_bari, self.session_mngt, from_level=TEAM, after_level=FINAL,
                                 should_fail=True)

    def test_approving_multiple_participants(self):
        """approve multiple participants at once"""
        self.phelper.create_participants(self.session_dhak, 5)
        approve_url = f'{PART_URL}approveAll'
        response = self.session_wyc_dhak.post(
            approve_url,
            data=json.dumps(self.phelper.dummies),
            headers={'Content-Type': 'application/json'}
        )
        self.assertEqual(response.status_code, 200)
        url = PART_URL
        response = self.session_mngt.get(url)
        self.assertEqual(response.status_code, 200)
        self.assertIn('_embedded', response.json(), response.json())
        data = response.json()['_embedded']['participants']
        self.assertIsNotNone(data)
        self.assertEqual(len(data), 5)

    def test_participant_rejection(self):
        """reject participant with note"""
        response, p, pid = self.phelper.create_a_participant(self.session_dhak)
        url = f'{APRV_URL}update'
        data = dict(
            zip([int(pid)], [{'rejected': {
                'ward': 'Check WRD',
                'gender': 'Check GNDR'

            }}]))
        response = self.session_wyc_dhak.post(
            url, json.dumps(data),
            headers={'Content-Type': 'application/json'})
        jdata = response.json()
        self.assertIsNotNone(jdata)
        self.assertIn(f'{pid}', jdata)
        for note_id in jdata:
            url = f'{APRV_URL}{jdata[note_id]}'
            response = self.session_dhak.get(url)
            self.assertEqual(response.status_code, 200)
            note_data = response.json()
            self.assertIn(note_data['note'], ['Check WRD', 'Check GNDR'])
            self.assertIn(note_data['fieldName'], ['ward', 'gender'])

    def test_approval_notes(self):
        """we need better way to handle rejections (LOL)"""
        pass

