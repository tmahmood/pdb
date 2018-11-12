import unittest
from time import sleep

from selenium import webdriver
from selenium.common.exceptions import NoSuchElementException
from selenium.webdriver.common.by import By
from selenium.webdriver.common.keys import Keys
from selenium.webdriver.support import expected_conditions as EC
from selenium.webdriver.support.ui import WebDriverWait

try:
    from common import BASE_URL
    from base_test_class import BaseTestClass
    from participants import NewParticipantDistrictCommittee
except ModuleNotFoundError:
    from ftest.common import BASE_URL
    from ftest.base_test_class import BaseTestClass
    from ftest.participants import NewParticipantDistrictCommittee

PARTIES = {1201: "AL", 1251: "BNP", 1301: "JP", 1351: "NonParty", 1352: "WPB", 1353: "JASAD", 1354: "CPB",}
ROLES = {
    "ROLE_TEAM_NJSJ": "Narir Joy",
    "ROLE_TEAM_PARTY_TRAINING": "Political",
    "ROLE_TEAM_FELLOWSHIP": "Fellowship",
    "ROLE_TEAM_MNE": "Research",
}

ENTRY_KEYS = ['eventName', 'eventDate', 'participantName', 'participantRoleName', 'participantEmail',
              'participantPartyId', 'participantPhone', 'participantGender', 'participantAge',
              'participantOrganization', 'participantDesignation', 'participantCommittee',
              'participantWhichCommittee', 'participantDivision', 'participantDistrict', 'participantUpazila',
              'whichAdministration', 'participantMunicipality', 'participantCityCorporation', 'participantUnion',
              'participantThana', 'participantWard']


class TestUserInterface(BaseTestClass):
    """do some testing now"""

    def test_filter_by_team(self):
        self.driver.get(f'{BASE_URL}all')
        filter_btn = self.driver.find_element_by_xpath("id('SearchFilterBtn')")
        filter_btn.click()

    """ --------------------------------------------- """
    def setUp(self):
        super(TestUserInterface, self).setUp()
        # login using selenium
        self.driver = webdriver.Firefox()
        self.driver.get(f"{BASE_URL}login")
        elem = self.driver.find_element_by_name("username")
        elem.clear()
        elem.send_keys("region_bari")
        elem = self.driver.find_element_by_name("password")
        elem.send_keys("irab_entry")
        elem.send_keys(Keys.RETURN)
        WebDriverWait(self.driver, 10).until(
            EC.url_changes(f'{BASE_URL}login')
        )
        self.saved_participants = self._create_test_participants()

    def tearDown(self):
        """ends"""
        super(TestUserInterface, self).tearDown()
        self.driver.close()

    def _create_test_participants(self):
        participants = []
        _, p, _ = self.phelper.create_a_participant(self.session_bari, extra_data={
            "participantName": "Dr. Strange",
            'participantRoleTeam': "ROLE_TEAM_NJSJ",
        })
        participants.append(p)
        _, p, _ = self.phelper.create_a_participant(self.session_bari, extra_data={
            "participantName": "T. Stark",
            'participantRoleTeam': "ROLE_TEAM_NJSJ"
        })
        participants.append(p)
        _, p, _ = self.phelper.create_a_participant(self.session_bari, extra_data={
            "eventName": "Snap!",
            'participantRoleTeam': "ROLE_TEAM_NJSJ"
        })
        participants.append(p)
        _, p, _ = self.phelper.create_a_participant(self.session_bari, extra_data={
            "eventName": "Thanos Snapped!",
            'participantRoleTeam': "ROLE_TEAM_NJSJ"
        })
        participants.append(p)
        _, p, _ = self.phelper.create_a_participant(self.session_bari, extra_data={
            "participantName": "P. Parker",
            'participantRoleTeam': "ROLE_TEAM_NJSJ"
        })
        participants.append(p)
        _, p, _ = self.phelper.create_a_participant(self.session_bari, extra_data={
            "participantName": "Banner",
            'participantRoleTeam': "ROLE_TEAM_NJSJ"
        })
        participants.append(p)
        _, p, _ = self.phelper.create_a_participant(self.session_bari, extra_data={
            "participantName": "Thor",
            'participantRoleTeam': "ROLE_TEAM_NJSJ"
        })
        participants.append(p)
        _, p, _ = self.phelper.create_a_participant(self.session_bari, extra_data={
            "participantName": "Thanos",
            'participantRoleTeam': "ROLE_TEAM_NJSJ"
        })
        participants.append(p)
        _, p, _ = self.phelper.create_a_participant(self.session_bari, extra_data={
            "participantName": "CaptainUnderpant",
            'participantRoleTeam': "ROLE_TEAM_NJSJ"
        })
        participants.append(p)
        _, p, _ = self.phelper.create_a_participant(self.session_bari, extra_data={
            "participantName": "Captain",
            'participantRoleTeam': "ROLE_TEAM_NJSJ"
        })
        participants.append(p)
        _, p, _ = self.phelper.create_a_participant(self.session_bari, extra_data={
            "participantName": "AntMan",
            'participantRoleTeam': "ROLE_TEAM_NJSJ"
        })
        participants.append(p)
        _, p, _ = self.phelper.create_a_participant(self.session_bari, extra_data={
            "participantName": "Dr. Strange",
            "participantRoleName": "ROLE_TEAM_PARTY_TRAINING"
        })
        participants.append(p)
        _, p, _ = self.phelper.create_a_participant(self.session_bari, extra_data={
            "participantName": "T. Stark",
            "participantRoleName": "ROLE_TEAM_PARTY_TRAINING"
        })
        participants.append(p)
        _, p, _ = self.phelper.create_a_participant(self.session_bari, extra_data={
            "participantName": "P. Parker",
            "participantRoleName": "ROLE_TEAM_PARTY_TRAINING"
        })
        participants.append(p)
        _, p, _ = self.phelper.create_a_participant(self.session_bari, extra_data={
            "participantName": "Banner",
            "participantRoleName": "ROLE_TEAM_PARTY_TRAINING"
        })
        participants.append(p)
        _, p, _ = self.phelper.create_a_participant(self.session_bari, extra_data={
            "participantName": "Thor",
            "participantRoleName": "ROLE_TEAM_PARTY_TRAINING"
        })
        participants.append(p)
        return participants
