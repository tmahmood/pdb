import unittest
from selenium import webdriver
from selenium.webdriver.common.keys import Keys
from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC
from __tests__.participants import NewParticipantDistrictCommittee
from __tests__.participants import EditingParticipant
from time import sleep


class TestUserInterface(unittest.TestCase):
    """do some testing now"""

    def setUp(self):
        """setting it up
        :returns: @todo
        """
        # login using selenium
        self.driver = webdriver.Firefox()
        self.driver.get("https://localhost:8094/login")
        elem = self.driver.find_element_by_name("username")
        elem.clear()
        elem.send_keys("entry_raj")
        elem = self.driver.find_element_by_name("password")
        elem.send_keys("entry")
        elem.send_keys(Keys.RETURN)
        WebDriverWait(self.driver, 10).until(
            EC.url_changes('https://localhost:8094/login')
        )

    def tearDown(self):
        """ends"""
        # self.driver.close()

    def test_ui_table_loading(self):
        """test browser based login"""
        self.driver.get("https://localhost:8094/pdb/all")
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
        self.driver.get("https://localhost:8094/pdb/create")
        WebDriverWait(self.driver, 10).until(
            EC.presence_of_element_located(
                (By.CLASS_NAME, "form-control")
            )
        )
        save_btn = self.driver.find_element(
            By.XPATH,
            '//button[@class="btn btn-success btn-lg"]'
        )
        self.assertIsNotNone(save_btn)
        self.assertEqual(save_btn.text, 'Save Participant')
        participant = NewParticipantDistrictCommittee()
        data = participant.data
        for key in data:
            if data[key] is None:
                continue
            elm = self.driver.find_element_by_id(key)
            if key in ['participantDesignation', 'participantCommittee',
                       'participantGender', 'participantRoleName',
                       'participantUpazila', 'participantUnion',
                       'participantThana', 'participantDivision',
                       'participantDivision', 'participantPartyId',
                       'participantOrganization', ]:
                elm.click()
                print("Clicked ...")
                sleep(2)
                txt = elm.find_elements_by_css('input')[0]
                for char in data[key]:
                    txt.send_keys(char)
                    sleep(1)
                txt.send_keys(Keys.ENTER)
            else:
                elm.send_keys(data[key])
        save_btn.click()


unittest.main()
