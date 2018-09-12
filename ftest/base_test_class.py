import os
import requests
import unittest
import urllib3
from ftest.create_dummy_users import ParticipantCreateHelper
from ftest.test import BASE_URL


class BaseTestClass(unittest.TestCase):
    """
    base test class
    """

    def setUp(self):
        urllib3.disable_warnings(urllib3.exceptions.InsecureRequestWarning)
        self.session_entry = requests.Session()
        self.phelper = ParticipantCreateHelper(BASE_URL)
        self.session_entry.post(
            BASE_URL + 'login',
            data={"username": "entry_raj", "password": "entry"},
            verify=False
        )
        self.session_team = requests.Session()
        self.session_team.post(
            BASE_URL + 'login',
            data={"username": "lipika", "password": "TUqd6Nxz82Ja"},
            verify=False
        )
        self.session_mngt = requests.Session()
        self.session_mngt.post(
            BASE_URL + 'login',
            data={"username": "manager", "password": "F4R2uunztGLGikY8iDb"},
            verify=False
        )
        self.session_bari = requests.Session()
        self.session_bari.post(
            BASE_URL + 'login',
            data={"username": "region_bari", "password": "irab_entry"},
            verify=False
        )

    def tearDown(self):
        """close stuffs"""
        self.session_entry.close()
        self.session_team.close()
        self.session_mngt.close()
        self.session_bari.close()
        os.system('ftest/clean_test_data > /dev/null')

    def test_logged_in_user(self):
        """check if we have logged in correctly"""
        response = self.session_entry.get(
            BASE_URL + 'user',
            verify=False
        )
        json_data = response.json()
        self.assertEqual(json_data['name'], 'entry_raj')

