from collections import namedtuple
from time import sleep

import selenium
from selenium.common.exceptions import NoSuchElementException
from selenium.webdriver.common.by import By

try:
    from common import BASE_URL, UI_PENDING_PARTICIPANTS, UI_ALL_PARTICIPANTS, UI_CREATE_PARTICIPANT, \
        UI_CREATE_EVENT_FORM, EVNT_URL, select_in_field, UI_EVENTS_LIST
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

TEST_EVENT_JSON = {
    "eventName": "A test event",
    "eventDate": "2014-03-04",
    "eventEndDate": "2014-03-04",
    "roleName": "ROLE_TEAM_NJSJ",
    "district": f"{BASE_URL}api/districts/1",
    "party": f"{BASE_URL}api/parties/1201",
}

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


class TestUiEventManagement(TestUserInterface):

    def setUp(self):
        super(TestUiEventManagement, self).setUp()
        print(self.session_bari.post(
            f'{BASE_URL}api/events',
            json=TEST_EVENT_JSON
        ).json())

    def test_event_listing_page(self):
        self._login('region_bari', 'irab_entry')
        self.driver.get(UI_EVENTS_LIST)
        element = self.driver.find_element(By.XPATH, '//div[@class="rt-tr-group"]')
        self.assertIsNotNone(element)
        try:
            self.driver.find_element(By.XPATH, '//div[@class="rt-noData"]')
            self.fail("Element should not be found")
        except NoSuchElementException:
            pass
