from time import sleep

from selenium.common.exceptions import NoSuchElementException

try:
    from common import BASE_URL, UI_PENDING_PARTICIPANTS, UI_ALL_PARTICIPANTS, UI_CREATE_PARTICIPANT
    from test_ui import TestUserInterface
except ModuleNotFoundError:
    from ftest.common import BASE_URL, UI_PENDING_PARTICIPANTS, UI_ALL_PARTICIPANTS, UI_CREATE_PARTICIPANT
    from ftest.test_ui import TestUserInterface

'//*[@class="alert alert-danger fade show"]'
ALERT_CLASS = '//*[@class="fixed-top alert alert-danger fade show"]'


class TestUiForm(TestUserInterface):

    def test_form_entry_without_event_selected(self):
        """data entry form"""
        self._login('region_dhak', 'khad_entry')
        self.do_entry_things(skip_event=True)
        self.assertEqual(self.driver.current_url, UI_CREATE_PARTICIPANT)
        try:
            elm = self.driver.find_element_by_xpath(ALERT_CLASS)
            self.assertIsNotNone(elm)
        except NoSuchElementException:
            pass

    def test_form_entry(self):
        """data entry form"""
        self._login('region_dhak', 'khad_entry')
        self.do_entry_things()
        self.assertEqual(self.driver.current_url, UI_CREATE_PARTICIPANT)
        try:
            elm = self.driver.find_element_by_xpath(ALERT_CLASS)
            self.assertIsNone(elm)
        except NoSuchElementException:
            pass

    def test_form_entry_more_than_one_event(self):
        """entering more than own participants of more than one event"""
        self._login('region_dhak', 'khad_entry')
        self.do_entry_things(extra_data={"eventName": "A test event", "eventDate": "2014-12-03"})
        for k in range(1, 2):
            self.do_entry_things(skip_event=True)
        self.do_entry_things(extra_data={"eventName": "Another test event", "eventDate": "2014-10-08"})
        for k in range(1, 3):
            self.do_entry_things(skip_event=True)
        self.driver.get(UI_ALL_PARTICIPANTS)
        elm = self.driver.find_element_by_xpath("id('SearchField')")
        btn = elm.find_element_by_tag_name("button")
        search_field = elm.find_element_by_tag_name('input')
        search_field.send_keys("A test event")
        btn.click()
        element = self.driver.find_element_by_xpath('//span[@class="statusOnRight"]')
        self.assertIsNotNone(element)
        self.assertEqual(element.text, 'TOTAL PARTICIPANTS FOUND: 2')
        search_field.clear()
        search_field.send_keys("Another test event")
        btn.click()
        self.assertEqual(element.text, 'TOTAL PARTICIPANTS FOUND: 3')

    def test_form_entry_gender_selection(self):
        """data entry form gender selection"""
        self._login('region_dhak', 'khad_entry')
        self.do_entry_things(extra_data={"participantGender": "Other"})
        self.assertEqual(self.driver.current_url, UI_CREATE_PARTICIPANT)
        try:
            elm = self.driver.find_element_by_xpath(ALERT_CLASS)
            self.assertIsNone(elm)
        except NoSuchElementException:
            return
        self.driver.get(UI_ALL_PARTICIPANTS)
        pth = '/html/body/div/div/div/div/div[4]/div/div/div[1]/div[2]/div[1]/div/div[23]/span'
        elm = self.driver.find_element_by_xpath(pth)
        self.assertEqual('Other', elm.text)

    def test_form_entry_refused_gender(self):
        """data entry form gender selection"""
        self._login('region_dhak', 'khad_entry')
        self.do_entry_things(extra_data={"participantGender": "Refused"})
        self.assertEqual(self.driver.current_url, UI_CREATE_PARTICIPANT)
        try:
            elm = self.driver.find_element_by_xpath(ALERT_CLASS)
            self.assertIsNone(elm)
        except NoSuchElementException:
            pass
        self.driver.get(UI_ALL_PARTICIPANTS)
        pth = '/html/body/div/div/div/div/div[4]/div/div/div[1]/div[2]/div[1]/div/div[23]/span'
        elm = self.driver.find_element_by_xpath(pth)
        self.assertEqual('Refused', elm.text)

    def test_editing_form(self):
        self._login('region_dhak', 'khad_entry')
        self.do_entry_things(extra_data={'eventRegion': 'ROLE_ENTRY_DHAK'})
        self.driver.get(UI_PENDING_PARTICIPANTS)
        pth = "id('ParticipantEditBtn0')"
        self.driver.find_element_by_xpath(pth).click()
        elm = self.driver.find_element_by_xpath('id("participantAge")')
        elm.clear()
        elm.send_keys(43)
        self.driver.find_element_by_xpath(
            '//button[@class="btn btn-success btn-lg"]'
        ).click()
        sleep(5)
        elm = self.driver.find_element_by_xpath(
            "/html/body/div/div/div/div/div[4]/div/div/div[1]/div[2]/div[1]/div/div[22]/span"
        )
        self.assertEqual('43', elm.text)
