import unittest
from time import sleep

from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.common.keys import Keys
from selenium.webdriver.support import expected_conditions as EC
from selenium.webdriver.support.ui import WebDriverWait

try:
    from ftest.common import BASE_URL
    from ftest.base_test_class import BaseTestClass
    from ftest.participants import NewParticipantDistrictCommittee
except ModuleNotFoundError:
    from common import BASE_URL
    from base_test_class import BaseTestClass
    from participants import NewParticipantDistrictCommittee

PARTIES = {1201: "AL", 1251: "BNP", 1301: "JP", 1351: "NonParty", 1352: "WPB", 1353: "JASAD", 1354: "CPB", }
ROLES = {
    "ROLE_TEAM_NJSJ": "Narir Joy",
    "ROLE_TEAM_PARTY_TRAINING": "Political",
    "ROLE_TEAM_FELLOWSHIP": "Fellowship",
    "ROLE_TEAM_MNE": "Research",
}

ENTRY_KEYS = ['eventName', 'eventDate', 'eventEndDate', 'participantName', 'participantRoleName', 'participantEmail',
              'participantPartyId', 'participantPhone', 'participantGender', 'participantAge',
              'participantOrganization', 'participantDesignation', 'participantCommittee',
              'participantWhichCommittee', 'participantDivision', 'participantDistrict', 'participantUpazila',
              'whichAdministration', 'participantMunicipality', 'participantCityCorporation', 'participantUnion',
              'participantThana', 'participantWard']


class TestUserInterface(BaseTestClass):
    """do some testing now"""

    def setUp(self):
        super(TestUserInterface, self).setUp()
        # login using selenium
        self.driver = webdriver.Firefox()
        self.driver.get(f"{BASE_URL}login")
        elem = self.driver.find_element_by_name("username")
        elem.clear()
        elem.send_keys("region_dhak")
        elem = self.driver.find_element_by_name("password")
        elem.send_keys("khad_entry")
        elem.send_keys(Keys.RETURN)
        WebDriverWait(self.driver, 10).until(
            EC.url_changes(f'{BASE_URL}login')
        )

    def tearDown(self):
        """ends"""
        super(TestUserInterface, self).tearDown()
        self.driver.close()

    def click_select_box(self, elm_id, inp):
        elm = self.driver.find_element_by_id(elm_id)
        elm.click()
        txt = elm.find_element_by_tag_name('input')
        txt.send_keys(inp)
        txt.send_keys(Keys.ENTER)

    def do_entry_things(self, extra_data=None, skip_event=False):
        if extra_data is None:
            extra_data = {}
        participant = NewParticipantDistrictCommittee()
        org_data = {
            'name': participant.data['participantOrganization'],
            'party': f"{BASE_URL}api/parties/{participant.data['participantPartyId']}"
        }
        response = self.session_mngt.post(f"{BASE_URL}api/organizations", json=org_data)
        self.assertEqual(response.status_code, 201, response.content)
        response = self.session_mngt.get(f"{BASE_URL}api/divisions/{participant.data['participantDivision']}")
        division = response.json()['name']
        response = self.session_mngt.get(f"{BASE_URL}api/districts/{participant.data['participantDistrict']}")
        district = response.json()['name']
        self.driver.get(f"{BASE_URL}create")
        WebDriverWait(self.driver, 3).until(
            EC.presence_of_element_located(
                (By.CLASS_NAME, "form-control")
            )
        )
        save_btn = self.driver.find_element(By.XPATH, '//button[@class="btn btn-success btn-lg"]')
        self.assertIsNotNone(save_btn)
        self.assertEqual(save_btn.text, 'Save Participant')
        data = participant.data
        if extra_data != {}:
            data = {**data, **extra_data}
        for key in ENTRY_KEYS:
            if data[key] is None:
                continue
            elm = self.driver.find_element_by_id(key)
            if key in ['participantDesignation', 'participantCommittee', 'participantGender', 'participantRoleName',
                       'participantUpazila', 'participantUnion', 'participantThana', 'participantDivision',
                       'participantDistrict', 'participantPartyId', 'participantOrganization']:
                elm.click()
                txt = elm.find_elements_by_tag_name('input')[0]
                if key == 'participantPartyId':
                    chars = PARTIES[data[key]]
                elif key == 'participantRoleName':
                    chars = ROLES[data[key]]
                elif key == 'participantDivision':
                    chars = division
                elif key == 'participantDistrict':
                    chars = district
                else:
                    chars = data[key]
                for char in chars:
                    txt.send_keys(char)
                txt.send_keys(Keys.ENTER)
            else:
                if skip_event and key in ['eventName', 'eventDate', 'eventEndDate']:
                    continue
                elm.clear()
                elm.send_keys(data[key])
        save_btn.click()
        sleep(3)
