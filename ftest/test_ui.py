import unittest
from time import sleep

from ftest import BASE_URL
from ftest.base_test_class import BaseTestClass
from ftest.participants import NewParticipantDistrictCommittee
from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.common.keys import Keys
from selenium.webdriver.support import expected_conditions as EC
from selenium.webdriver.support.ui import WebDriverWait


class TestUserInterface(BaseTestClass):
    """do some testing now"""

    def setUp(self):
        """setting it up
        :returns: @todo
        """
        super(TestUserInterface, self).setUp()
        # login using selenium
        self.driver = webdriver.Firefox()
        self.driver.get(f"{BASE_URL}login")
        elem = self.driver.find_element_by_name("username")
        elem.clear()
        elem.send_keys("entry_raj")
        elem = self.driver.find_element_by_name("password")
        elem.send_keys("entry")
        elem.send_keys(Keys.RETURN)
        WebDriverWait(self.driver, 10).until(
            EC.url_changes(f'{BASE_URL}login')
        )

    def tearDown(self):
        """ends"""
        super(TestUserInterface, self).tearDown()
        self.driver.close()

    def test_ui_table_loading(self):
        """test browser based login"""
        self.driver.get(f"{BASE_URL}all")
        WebDriverWait(self.driver, 10).until(
            EC.presence_of_element_located(
                (By.CLASS_NAME, "nav-link")
            )
        )
        element = self.driver.find_element(
            By.XPATH,
            '//div[@class="rt-tr-group"]'
        )
        self.assertIsNotNone(element)

    def test_form_entry(self):
        """data entry form"""
        keys = ['eventName', 'eventDate', 'participantName', 'participantRoleName', 'participantEmail',
                'participantPartyId', 'participantPhone', 'participantGender', 'participantAge',
                'participantOrganization', 'participantDesignation', 'participantCommittee',
                'participantWhichCommittee', 'participantDivision', 'participantDistrict', 'participantUpazila',
                'whichAdministration', 'participantMunicipality', 'participantCityCorporation', 'participantUnion',
                'participantThana', 'participantWard']
        participant = NewParticipantDistrictCommittee()
        org_data = {
            'name': participant.data['participantOrganization'],
            'party': f"{BASE_URL}api/parties/{participant.data['participantPartyId']}"
        }
        response = self.session_mngt.post(f"{BASE_URL}api/organizations", json=org_data)
        self.assertEqual(response.status_code, 201, response.content)

        response = self.session_mngt.get(f"{BASE_URL}api/organizations")
        self.assertEqual(response.status_code, 200, response.content)
        self.assertEqual(1, len(response.json()['_embedded']['organizations']), response.content)

        response = self.session_mngt.get(f"{BASE_URL}api/divisions/{participant.data['participantDivision']}")
        division = response.json()['name']

        response = self.session_mngt.get(f"{BASE_URL}api/districts/{participant.data['participantDistrict']}")
        district = response.json()['name']
        self.driver.get(f"{BASE_URL}api/organizations")
        sleep(10)
        self.driver.get(f"{BASE_URL}create")
        WebDriverWait(self.driver, 10).until(
            EC.presence_of_element_located(
                (By.CLASS_NAME, "form-control")
            )
        )
        save_btn = self.driver.find_element(
            By.XPATH,
            '//button[@class="btn btn-success btn-lg"]'
        )
        parties = {
            1201: "AL",
            1251: "BNP",
            1301: "JP",
            1351: "NonParty",
        }
        roles = {
            "ROLE_TEAM_NJSJ": "Narir Joy",
            "ROLE_TEAM_PARTY_TRAINING": "Political",
            "ROLE_TEAM_FELLOWSHIP": "Fellowship",
            "ROLE_TEAM_MNE": "Research",
        }
        self.assertIsNotNone(save_btn)
        self.assertEqual(save_btn.text, 'Save Participant')
        data = participant.data
        for key in keys:
            if data[key] is None:
                continue
            elm = self.driver.find_element_by_id(key)
            if key in ['participantDesignation', 'participantCommittee',
                       'participantGender', 'participantRoleName',
                       'participantUpazila', 'participantUnion',
                       'participantThana', 'participantDivision',
                       'participantDistrict', 'participantPartyId',
                       'participantOrganization']:
                elm.click()
                sleep(1)
                txt = elm.find_elements_by_tag_name('input')[0]
                if key == 'participantPartyId':
                    chars = parties[data[key]]
                elif key == 'participantRoleName':
                    chars = roles[data[key]]
                elif key == 'participantDivision':
                    chars = division
                elif key == 'participantDistrict':
                    chars = district
                else:
                    chars = data[key]

                for char in chars:
                    txt.send_keys(char)
                txt.send_keys(Keys.ENTER)
                sleep(1)
            else:
                elm.send_keys(data[key])
                sleep(1)
        save_btn.click()


if __name__ == '__main__':
    unittest.main()
