import requests
import urllib3

import unittest


class TestParticipantDatabaseSystems(unittest.TestCase):
    """do some testing now"""
    
    def setUp(self):
        urllib3.disable_warnings(urllib3.exceptions.InsecureRequestWarning)
        self.session = requests.Session()
        self.session.post(
            'https://localhost:8094/login',
            data={"username": "entry_raj", "password": "entry"},
            verify=False
            )

    def tearDown(self):
        """close stuffs"""
        self.session.close()

    def test_logged_in_user(self):
        """check if we have logged in correctly"""
        response = self.session.get(
            'https://localhost:8094/pdb/user',
            verify=False
        )
        json = response.json()
        assert(json['name'] == 'entry_raj')

    def test_create_new_participant(self):
        """lets create a participant"""

        


unittest.main()
