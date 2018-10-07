import unittest
from time import sleep

from selenium import webdriver
from selenium.common.exceptions import NoSuchElementException
from selenium.webdriver.common.by import By
from selenium.webdriver.common.keys import Keys
from selenium.webdriver.support import expected_conditions as EC
from selenium.webdriver.support.ui import WebDriverWait

try:
    from ftest import BASE_URL
    from ftest.base_test_class import BaseTestClass
    from ftest.participants import NewParticipantDistrictCommittee
except ModuleNotFoundError:
    import BASE_URL
    import BaseTestClass
    import NewParticipantDistrictCommittee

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

    def test_ui_table_loading(self):
        """Check if table is loading correctly"""
        self.driver.get(f"{BASE_URL}all")
        WebDriverWait(self.driver, 10).until(
            EC.presence_of_element_located(
                (By.CLASS_NAME, "nav-link")
            )
        )
        element = self.driver.find_element(By.XPATH, '//div[@class="rt-tr-group"]')
        self.assertIsNotNone(element)

    def do_entry_things(self, extra_data={}, skip_event=False):
        participant = NewParticipantDistrictCommittee()
        org_data = {
            'name': participant.data['participantOrganization'],
            'party': f"{BASE_URL}api/parties/{participant.data['participantPartyId']}"
        }
        response = self.session_mngt.post(f"{BASE_URL}api/organizations", json=org_data)
        self.assertEqual(response.status_code, 201, response.content)
        response = self.session_mngt.get(f"{BASE_URL}api/divisions/{participant.data['participantDivision']}")
        print(response.content)
        division = response.json()['name']
        response = self.session_mngt.get(f"{BASE_URL}api/districts/{participant.data['participantDistrict']}")
        print(response.content)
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
                if skip_event and key in ['eventName', 'eventDate']:
                    continue
                elm.clear()
                elm.send_keys(data[key])
        save_btn.click()

    def test_form_entry(self):
        """data entry form"""
        self.do_entry_things()
        self.assertEqual(self.driver.current_url, f'{BASE_URL}create')
        try:
            self.assertFalse(
                self.driver.find_element_by_class_name('alert alert-danger fade show').is_displayed()
            )
        except NoSuchElementException:
            pass

    def test_form_entry_more_than_one_event(self):
        """entering more than own participants of more than one event"""
        self.do_entry_things(extra_data={"eventName": "A test event", "eventDate": "2014-12-03"})
        for k in range(1, 4):
            self.do_entry_things(skip_event=True)
        self.do_entry_things(extra_data={"eventName": "Another test event", "eventDate": "2014-10-08"})
        for k in range(1, 6):
            self.do_entry_things(skip_event=True)
        self.driver.get(f'{BASE_URL}all')
        elm = self.driver.find_element_by_xpath("id('SearchField')")
        btn = elm.find_element_by_tag_name("button")
        search_field = elm.find_element_by_tag_name('input')
        search_field.send_keys("A test event")
        btn.click()
        element = self.driver.find_element_by_xpath('//span[@class="statusOnRight"]')
        self.assertIsNotNone(element)
        self.assertEqual(element.text, 'TOTAL PARTICIPANTS FOUND: 4')
        search_field.clear()
        search_field.send_keys("Another test event")
        btn.click()
        self.assertEqual(element.text, 'TOTAL PARTICIPANTS FOUND: 6')

    def test_report_display(self):
        self.create_event_data_for_reporting()
        self.driver.get(f'{BASE_URL}report')
        self.click_select_box('reportMonth', 'Jan')
        self.click_select_box('reportYear', '2017')
        btn = self.driver.find_element_by_tag_name('button')
        btn.click()
        sleep(2)
        # get the last table
        table = self.driver.find_elements_by_xpath("//div[@class='row']//table").pop(1)
        last_row = table.find_elements_by_tag_name('tr').pop()
        th = last_row.find_elements_by_tag_name('th').pop()
        self.assertEqual(th.text, '32')


==== BASE ====
    def click_select_box(self, elm_id, inp):
        elm = self.driver.find_element_by_id(elm_id)
        elm.click()
        txt = elm.find_element_by_tag_name('input')
        txt.send_keys(inp)
        txt.send_keys(Keys.ENTER)


if __name__ == '__main__':
    unittest.main()
