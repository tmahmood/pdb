import json

from ftest.base_test_class import BaseTestClass
from ftest.test import PART_URL, BASE_URL


class TestListingParticipants(BaseTestClass):
    """do some testing now"""

    def test_patching_participant(self):
        """patch a participant"""
        # create a participant added a long time ago
        response, _, pid = self.phelper.create_a_participant(
            self.session_entry,
            {'eventDate': '2017-1-4'}
        )
        url = BASE_URL + "api/participants/" + pid
        response = self.session_entry.patch(
            url, data=json.dumps({'approvalStatus': 4}),
            headers={
                'Content-Type': 'application/json'
            })
        self.assertEqual(response.status_code, 200)
        response = self.session_entry.get(url, data={'approvalStatus': 4})
        self.assertEqual(response.json()["approvalStatus"], 4)

    def test_all_participants(self):
        """load entries made by the current user"""
        self.phelper.create_participants(self.session_entry, n=10)
        url = PART_URL + '?page=0&size=1000'
        response = self.session_mngt.get(url)
        self.assertEqual(response.status_code, 200)
        self.assertIn('_embedded', response.json())
        data = response.json()['_embedded']['participants']
        self.assertEqual(len(data), 10)

    def test_with_my_entries(self):
        """load entries made by the current user"""
        self.phelper.create_participants(self.session_entry, n=10)
        url = PART_URL + '?page=0&size=1000'
        response = self.session_entry.get(url)
        self.assertEqual(response.status_code, 200)
        data = response.json()['_embedded']['participants']
        for parti in data:
            self.assertEqual(parti['userName'], 'entry_raj')

    def test_all_participant_list_team_leader(self):
        """load all participants belonging to team,
        regardless approval status"""
        # create test data
        self.phelper.create_participants_for_team(
            self.session_entry,
            'ROLE_TEAM_NJSJ', n=10)
        url = BASE_URL + 'user'
        # find user role
        response = self.session_team.get(url)
        self.assertIn('ROLE_PARTICIPANT_TEAM_APPROVAL', response.json()['roles'])
        url = PART_URL + '?page=0&size=1000'
        response = self.session_team.get(url)
        self.assertIsNotNone(response.json()['_embedded'])
        data = response.json()['_embedded']['participants']
        self.assertIsNotNone(data)
        for parti in data:
            self.assertEqual(parti['roleName'], 'ROLE_TEAM_NJSJ')
            self.assertIn(parti['approvalStatus'], [0, 1, 2, 3, 4])

    def test_all_participant_list_manager(self):
        """
        load all participants belonging to multiple team, regardless
        approval status
        """
        responses = self.phelper.create_participants(self.session_entry, n=30)
        for _, _, pid in responses:
            approve = PART_URL + pid + '/good'
            self.session_team.get(approve)
        url = BASE_URL + 'user'
        response = self.session_mngt.get(url)
        self.assertIn('ROLE_MANAGER', response.json()['roles'])
        url = PART_URL + '?page=0&size=1000'
        response = self.session_mngt.get(url)
        self.assertIn('_embedded', response.json())
        data = response.json()['_embedded']['participants']
        self.assertEqual(len(data), 30)
        for parti in data:
            self.assertIn(parti['roleName'], ['ROLE_TEAM_NJSJ',
                                              'ROLE_TEAM_FELLOWSHIP',
                                              'ROLE_TEAM_PARTY_TRAINING',
                                              'ROLE_TEAM_MNE'])
            self.assertIn(parti['approvalStatus'], [0, 1, 2, 3, 4])


if __name__ == "__main__":
    unittest.main()
