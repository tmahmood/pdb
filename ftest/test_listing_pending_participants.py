from ftest import build_search_str
from ftest.base_test_class import BaseTestClass
from ftest.test import PART_URL, BASE_URL, PEND_URL


class TestListingPendingParticipants(BaseTestClass):
    """do some testing now"""

    def test_pending_participants_by_teams(self):
        """newly/rptsed entries"""
        self.phelper.create_participants_for_team(
            self.session_entry, 'ROLE_TEAM_NJSJ', n=5)
        self.phelper.create_participants_for_team(
            self.session_entry, 'ROLE_TEAM_MNE', n=5)
        self.phelper.create_participants_for_team(
            self.session_entry, 'ROLE_TEAM_FELLOWSHIP', n=5)
        search_param = {
            'teams': [
                {"value": 'ROLE_TEAM_NJSJ'},
            ],
            'userName': [
                {"value": 'entry_raj'},
            ]
        }
        # build URLs
        search_str = build_search_str(search_param)
        url = PART_URL + '/pending?page=0&size=1000'
        all_url = PART_URL + '?page=0&size=1000'
        search_url = PART_URL + '?page=0&size=1000&filter=%s' % search_str
        # see data for team
        response = self.session_team.get(url)
        self.assertEqual(response.status_code, 200)
        self.assertIsNotNone(response.json()['_embedded'])
        data = response.json()['_embedded']['participants']
        self.assertIsNotNone(data)
        self.assertEqual(len(data), 5)
        # see data for manager
        response = self.session_mngt.get(all_url)
        self.assertEqual(response.status_code, 200)
        self.assertIn('_embedded', response.json())
        data = response.json()['_embedded']['participants']
        self.assertIsNotNone(data)
        self.assertEqual(len(data), 15)
        response = self.session_mngt.get(search_url)
        self.assertEqual(response.status_code, 200)
        self.assertIsNotNone(response.json()['_embedded'])
        data = response.json()['_embedded']['participants']
        self.assertIsNotNone(data)
        self.assertEqual(len(data), 5)
        for parti in data:
            self.assertEqual(parti['roleName'], search_param['teams'][0]['value'])
            self.assertEqual(parti['userName'], search_param['userName'][0]['value'])
            self.assertIn(parti['approvalStatus'], [1, 2])

    def test_pending_participant_for_management(self):
        """pending participants approved by teams"""
        responses = self.phelper.create_participants(self.session_entry, n=10)
        for res, p, pid in responses:
            approve = PART_URL + pid + '/good'
            self.session_team.get(approve)
        search_param = {
            'userName': [
                {"value": 'entry_raj'},
            ]
        }
        search_str = build_search_str(search_param)
        url = PART_URL + '/pending?page=0&size=1000&filter=%s' % search_str
        response = self.session_mngt.get(url)
        self.assertEqual(response.status_code, 200)
        self.assertIsNotNone(response.json()['_embedded'])
        data = response.json()['_embedded']['participants']
        self.assertIsNotNone(data)
        self.assertEqual(len(data), 10)
        for parti in data:
            self.assertEqual(parti['approvalStatus'], 3)

    def test_pending_participant_listing(self):
        """
        load pending participants, make sure team name is same as user and
        approval status is either 1 or 2
        """
        self.phelper.create_participants_for_team(
            self.session_entry, 'ROLE_TEAM_NJSJ', n=10)
        url = BASE_URL + 'user'
        response = self.session_team.get(url)
        self.assertIn('ROLE_PARTICIPANT_TEAM_APPROVAL', response.json()['roles'])
        url = PEND_URL + '?page=0&size=1000'
        response = self.session_team.get(url)
        self.assertEqual(response.status_code, 200)
        self.assertIn('_embedded', response.json())
        data = response.json()['_embedded']['participants']
        self.assertIsNotNone(data)
        for parti in data:
            self.assertIn(parti['approvalStatus'], [1, 2])

    def test_pending_participant_for_entry(self):
        """
        test loading pending participants for data entry user, this user can
        only see rejected, new and rptsed entries in their pending list
        """
        self.phelper.create_participants(self.session_bari, n=10)
        url = BASE_URL + 'user'
        response = self.session_bari.get(url)
        self.assertIn('ROLE_DATA_ENTRY', response.json()['roles'])
        url = PEND_URL + '?page=0&size=1000'
        response = self.session_bari.get(url)
        self.assertEqual(response.status_code, 200)
        self.assertIsNotNone(response.json()['_embedded'])
        data = response.json()['_embedded']['participants']
        self.assertIsNotNone(data)
        for parti in data:
            self.assertIn(parti['approvalStatus'], [0, 1, 2])


if __name__ == "__main__":
    unittest.main()
