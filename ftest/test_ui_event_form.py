from collections import namedtuple
from time import sleep

import selenium
from selenium.common.exceptions import NoSuchElementException

try:
    from common import BASE_URL, UI_PENDING_PARTICIPANTS, UI_ALL_PARTICIPANTS, UI_CREATE_PARTICIPANT, \
        UI_CREATE_EVENT_FORM, EVNT_URL, select_in_field
    from test_ui import TestUserInterface
except ModuleNotFoundError:
    from ftest.common import BASE_URL, UI_PENDING_PARTICIPANTS, UI_ALL_PARTICIPANTS, UI_CREATE_PARTICIPANT, \
        UI_CREATE_EVENT_FORM, EVNT_URL, select_in_field
    from ftest.test_ui import TestUserInterface

ALERT_CLASS = '//*[@class="fixed-top alert alert-danger fade show"]'
NOTICE_CLASS = '//*[@class="fixed-top alert alert-secondary fade show"]'
NOTICE_SUCCESS_CLASS = '//*[@class="fixed-top alert alert-success fade show"]'
PARTICIPANT_ALERT_CLASS = '//*[@class="fixed-bottom alert alert-danger fade show"]'
PARTICIPANT_NOTICE_SUCCESS_CLASS = '//*[@class="alert alert-secendary fade show"]'
PARTICIPANT_NOTICE_SUCCESS_CLASS_BOT = '//*[@class="fixed-bottom alert alert-secendary fade show"]'

User = namedtuple('User', 'name pswd')

TEST_EVENT = {
    'eventName': 'A new event',
    'eventDate': '2014-04-01',
    'eventEndDate': '2014-04-02',
    'roleName': 'ROLE_TEAM_NJSJ',
    'district': 'Dhaka',
    'party': 'Al',
    'organizer': 'DI'
}

TEST_EVENT_ANOTHER = {
    'eventName': 'Another new event',
    'eventDate': '2014-04-01',
    'eventEndDate': '2014-04-02',
    'roleName': 'ROLE_TEAM_NJSJ',
    'district': 'Barishal',
    'party': 'Al',
    'organizer': 'DI'
}

TEST_EVENT_DIS1 = {
    'eventName': 'A new event',
    'eventDate': '2014-06-01',
    'eventEndDate': '2014-06-02',
    'roleName': 'ROLE_TEAM_NJSJ',
    'district': 'Chattogram North',
    'party': 'Al',
    'organizer': 'DI'
}

TEST_EVENT_DIS2 = {
    'eventName': 'A new event',
    'eventDate': '2014-06-01',
    'eventEndDate': '2014-06-02',
    'roleName': 'ROLE_TEAM_NJSJ',
    'district': 'Chattogram South',
    'party': 'Al',
    'organizer': 'DI'
}


class TestUiEventForm(TestUserInterface):

    def _fill_event_form(self, user, data, save=True, login=True):
        if login:
            self._login(user.name, user.pswd)
        self.driver.get(UI_CREATE_EVENT_FORM)
        for key in data:
            try:
                self.driver.find_element_by_xpath(
                    f'id("{key}")'
                ).send_keys(data[key])
            except selenium.common.exceptions.ElementNotInteractableException:
                elm = self.driver.find_element_by_xpath(
                    f'id("{key}")'
                )
                select_in_field(elm, data[key])
        if save:
            self.driver.find_element_by_xpath('//button[@class="btn btn-success btn-lg"]').click()

    def test_event_form_loading(self):
        """data entry form"""
        self._login('region_dhak', 'khad_entry')
        self.driver.get(UI_CREATE_EVENT_FORM)
        elm = self.driver.find_element_by_xpath('//input')
        self.assertIsNotNone(elm)

    def test_alerts_are_not_visible_unless_error(self):
        """Alerts should not be shown by default"""
        self._login('region_dhak', 'khad_entry')
        self.driver.get(UI_CREATE_EVENT_FORM)
        try:
            self.driver.find_element_by_xpath(ALERT_CLASS)
        except NoSuchElementException:
            pass
        try:
            self.driver.find_element_by_xpath(NOTICE_CLASS)
        except NoSuchElementException:
            pass
        # lets click save button, now we should have error notice
        self.driver.find_element_by_xpath('//button[@class="btn btn-success btn-lg"]').click()
        elm = self.driver.find_element_by_xpath(ALERT_CLASS)
        self.assertIsNotNone(elm)
        self.assertEqual("Missing Event name, Event Date, Event End Date, Team, District, Party", elm.text)

    def test_event_date_constraints(self):
        self._login('region_dhak', 'khad_entry')
        # noinspection PyDictCreation
        test_event = {**TEST_EVENT}
        test_event['eventEndDate'] = '2014-03-02'
        self._fill_event_form(User('region_dhak', 'khad_entry'), test_event)
        elm = self.driver.find_element_by_xpath(ALERT_CLASS)
        self.assertEqual("Event End date is set to earlier then starting date", elm.text)

    def test_if_all_fields_exists(self):
        self._login('region_dhak', 'khad_entry')
        self.driver.get(UI_CREATE_EVENT_FORM)
        self.assertIsNotNone(self.driver.find_element_by_xpath('id("eventName")'))
        self.assertIsNotNone(self.driver.find_element_by_xpath('id("eventDate")'))
        self.assertIsNotNone(self.driver.find_element_by_xpath('id("eventEndDate")'))
        self.assertIsNotNone(self.driver.find_element_by_xpath('id("roleName")'))
        self.assertIsNotNone(self.driver.find_element_by_xpath('id("district")'))
        self.assertIsNotNone(self.driver.find_element_by_xpath('id("party")'))
        self.assertIsNotNone(self.driver.find_element_by_xpath('id("organizer")'))

    def test_save_event(self):
        self._fill_event_form(User('region_dhak', 'khad_entry'), TEST_EVENT)
        sleep(1)
        elm = self.driver.find_element_by_xpath(NOTICE_SUCCESS_CLASS)
        self.assertEqual("New event created", elm.text)
        events = self.session_dhak.get(EVNT_URL).json()
        self.assertEqual(events['_embedded']['events'][0]['eventNameLower'], 'a new event')
        self.assertEqual(events['_embedded']['events'][0]['eventDate'], '2014-04-01')
        self.assertEqual(events['_embedded']['events'][0]['eventEndDate'], '2014-04-02')
        self.assertEqual(events['_embedded']['events'][0]['roleName'], 'ROLE_TEAM_NJSJ')
        self.assertEqual(events['_embedded']['events'][0]['region'], 'ROLE_ENTRY_DHAK')

    def test_check_district(self):
        self._fill_event_form(User('region_dhak', 'khad_entry'), TEST_EVENT)
        events = self.session_dhak.get(EVNT_URL).json()
        event = events['_embedded']['events'][0]
        district = self.session_dhak.get(event['_links']['district']['href']).json()
        self.assertEqual('Dhaka', district['name'])

    def test_check_party(self):
        self._fill_event_form(User('region_dhak', 'khad_entry'), TEST_EVENT)
        events = self.session_dhak.get(EVNT_URL).json()
        event = events['_embedded']['events'][0]
        party = self.session_dhak.get(event['_links']['party']['href']).json()
        self.assertEqual('AL', party['name'])

    def test_event_full_name(self):
        self._fill_event_form(User('region_dhak', 'khad_entry'), TEST_EVENT)
        events = self.session_dhak.get(EVNT_URL).json()
        event = events['_embedded']['events'][0]
        self.assertEqual('A new event_Dhaka_AL_DI', event['eventFullName'])

    def test_event_organizer(self):
        self._fill_event_form(User('region_dhak', 'khad_entry'), TEST_EVENT)
        events = self.session_dhak.get(EVNT_URL).json()
        event = events['_embedded']['events'][0]
        self.assertEqual('DI', event['organizer'])

    def test_event_optional_field_handling(self):
        # handling optional fields
        # noinspection PyDictCreation
        test_event = {**TEST_EVENT}
        test_event['organizer'] = ''
        self._fill_event_form(User('region_dhak', 'khad_entry'), test_event)
        events = self.session_dhak.get(EVNT_URL).json()
        event = events['_embedded']['events'][0]
        self.assertEqual('', event['organizer'])
        self.assertEqual('A new event_Dhaka_AL', event['eventFullName'])

    def test_event_with_same_name_and_date_different_party(self):
        # what should happen when we enter same event twice
        test_event = {**TEST_EVENT}
        self._fill_event_form(User('region_dhak', 'khad_entry'), test_event)
        test_event['party'] = 'BNP'
        self._fill_event_form(User('region_dhak', 'khad_entry'), test_event, login=False)
        elm = self.driver.find_element_by_xpath(NOTICE_SUCCESS_CLASS)
        self.assertIsNotNone(elm)

    def test_event_with_same_name_and_date_same_party_different_district(self):
        # what should happen when we enter same event twice
        test_event = {**TEST_EVENT_DIS1}
        self._fill_event_form(User('region_dhak', 'khad_entry'), TEST_EVENT_DIS1)
        self._fill_event_form(User('region_dhak', 'khad_entry'), TEST_EVENT_DIS2, login=False)
        elm = self.driver.find_element_by_xpath(NOTICE_SUCCESS_CLASS)
        self.assertIsNotNone(elm)

    def test_duplicate_event_handling(self):
        # what should happen when we enter same event twice
        self._fill_event_form(User('region_dhak', 'khad_entry'), TEST_EVENT)
        self._fill_event_form(User('region_dhak', 'khad_entry'), TEST_EVENT, login=False)
        elm = self.driver.find_element_by_xpath('id("eventName")')
        self.assertEqual(TEST_EVENT['eventName'], elm.get_attribute('value'))
        elm = self.driver.find_element_by_xpath(ALERT_CLASS)
        self.assertEqual("Event with same name and date exists, Please check.", elm.text)

    def test_duplicate_event_region_wise_handling(self):
        # what should happen when we enter same event twice
        self._fill_event_form(User('region_dhak', 'khad_entry'), TEST_EVENT)
        self._fill_event_form(User('region_bari', 'irab_entry'), TEST_EVENT)
        #
        self._fill_event_form(User('region_dhak', 'khad_entry'), TEST_EVENT)
        elm = self.driver.find_element_by_xpath('id("eventName")')
        #
        self.assertEqual(TEST_EVENT['eventName'], elm.get_attribute('value'))
        elm = self.driver.find_element_by_xpath(ALERT_CLASS)
        self.assertEqual("Event with same name and date exists, Please check.", elm.text)

    def test_event_user_isolation(self):
        # event for one region should not be visible to other region
        self._fill_event_form(User('region_dhak', 'khad_entry'), TEST_EVENT)
        self._fill_event_form(User('region_bari', 'irab_entry'), TEST_EVENT_ANOTHER)
        self._login('region_dhak', 'khad_entry')
        self.do_entry_things(extra_data={
            'event': TEST_EVENT_ANOTHER['eventName']
        }, event_selected=False, req=self.session_dhak, should_add=False)
        elm = self.driver.find_element_by_xpath(PARTICIPANT_ALERT_CLASS)
        self.assertEqual("Missing following fields: Events", elm.text)
        # now with correct event
        self.driver.get(UI_CREATE_PARTICIPANT)
        self.do_entry_things(extra_data={
            'event': TEST_EVENT['eventName']
        }, event_selected=False, req=self.session_dhak, should_add=False)
        elm = self.driver.find_element_by_xpath(PARTICIPANT_NOTICE_SUCCESS_CLASS)
        self.assertIsNotNone(elm)
