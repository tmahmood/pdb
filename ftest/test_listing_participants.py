import json
import unittest

try:
    from ftest.base_test_class import BaseTestClass
    from ftest.common import PART_URL, BASE_URL
except ModuleNotFoundError:
    from base_test_class import BaseTestClass
    from common import PART_URL, BASE_URL


class TestListingParticipants(BaseTestClass):
    """do some testing now"""

    def test_patching_participant(self):
        """patch a participant"""
        # create a participant added a long time ago
        response, _, pid = self.phelper.create_a_participant(
            self.session_dhak,
            {'eventDate': '2017-1-4'}
        )
        url = f'{BASE_URL}api/participants/{pid}'
        response = self.session_dhak.patch(
            url, data=json.dumps({'approvalStatus': 4}),
            headers={
                'Content-Type': 'application/json'
            })
        self.assertEqual(response.status_code, 200)
        response = self.session_dhak.get(url, data={'approvalStatus': 4})
        self.assertEqual(response.json()["approvalStatus"], 4)

    def test_all_participants(self):
        """load entries made by the current user"""
        self.phelper.create_participants(self.session_dhak, n=10)
        url = PART_URL + '?page=0&size=1000'
        response = self.session_mngt.get(url)
        self.assertEqual(response.status_code, 200)
        self.assertIn('_embedded', response.json())
        data = response.json()['_embedded']['participants']
        self.assertEqual(len(data), 10)

    def test_with_my_entries(self):
        """load entries made by the current user"""
        self.phelper.create_participants(self.session_dhak, n=10)
        url = PART_URL + '?page=0&size=1000'
        response = self.session_dhak.get(url)
        self.assertEqual(response.status_code, 200)
        data = response.json()['_embedded']['participants']
        for parti in data:
            self.assertEqual(parti['userName'], 'region_dhak')

    def test_all_participant_list_team_leader(self):
        """load all participants belonging to team,
        regardless approval status"""
        # create test data
        self.phelper.create_participants_for_team(
            self.session_dhak,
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
        responses = self.phelper.create_participants(self.session_dhak, n=30)
        for _, _, pid in responses:
            approve = f'{PART_URL}{pid}/good'
            self.session_team.get(approve)
        url = f'{BASE_URL}user'
        response = self.session_mngt.get(url)
        self.assertIn('ROLE_MANAGER', response.json()['roles'])
        url = f'{PART_URL}?page=0&size=1000'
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

    def test_all_participant_regional_coordinators(self):
        """load all participants belonging to specified region,
        regardless approval status"""
        # create test data
        self.phelper.create_participants(self.session_dhak, n=10)
        url = PART_URL + '?page=0&size=1000'
        response = self.session_wyc_dhak.get(url)
        self.assertIsNotNone(response.json()['_embedded'])
        data = response.json()['_embedded']['participants']
        self.assertIsNotNone(data)
        self.assertTrue(len(data), 10)
        for participant in data:
            self.assertIn(participant['region'], 'ROLE_ENTRY_DHAK')

    def test_bd_phone_gen(self):
        self.phelper.create_a_participant(self.session_dhak, extra_data={"participantPhone": "017625215263,0362726373"})
        response = self.session_dhak.get(f'{PART_URL}1')
        participant = response.json()
        self.assertEqual('=\"+88017625215263,+880362726373\"', participant["phoneWithBDCode"], participant)


if __name__ == "__main__":
    unittest.main()
