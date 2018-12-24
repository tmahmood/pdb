from time import sleep

import faker
from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.common.keys import Keys
from selenium.webdriver.support.wait import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC

try:
    from base_test_class import BaseTestClass
    from participants import EditingParticipant
    from common import BASE_URL, UI_PENDING_PARTICIPANTS, UI_ALL_PARTICIPANTS, UI_CREATE_PARTICIPANT
    from test_ui import TestUserInterface
except ModuleNotFoundError:
    from ftest.base_test_class import BaseTestClass
    from ftest.participants import EditingParticipant
    from ftest.common import BASE_URL, UI_PENDING_PARTICIPANTS, UI_ALL_PARTICIPANTS, UI_CREATE_PARTICIPANT
    from ftest.test_ui import TestUserInterface


class TestSearchByEverything(TestUserInterface):
    """do some testing now"""

    def setUp(self):
        super(TestSearchByEverything, self).setUp()
        self._create_dummy_data()

    def test_finding_by_name(self):
        response = self.session_team.get(f'{BASE_URL}api/participants/?search=Thor&page=0&size=20')
        self.assertIsNotNone(response.json()['_embedded'], response.content)
        self.assertEqual(
            len(response.json()['_embedded']['participants']),
            1
        )

    def test_finding_by_name_case_insensitive(self):
        # should be case insensitive
        response = self.session_team.get(f'{BASE_URL}api/participants/?search=banner&page=0&size=20')
        self.assertIsNotNone(response.json()['_embedded'], response.content)
        self.assertEqual(
            len(response.json()['_embedded']['participants']),
            1
        )

    def test_finding_by_name_part_anywhere(self):
        response = self.session_team.get(f'{BASE_URL}api/participants/?search=stark&page=0&size=20')
        self.assertIsNotNone(response.json()['_embedded'], response.content)
        self.assertEqual(
            len(response.json()['_embedded']['participants']),
            1
        )

    def test_finding_by_event_name(self):
        response = self.session_team.get(f'{BASE_URL}api/participants/?search=snap&page=0&size=20')
        self.assertIsNotNone(response.json()['_embedded'], response.content)
        self.assertEqual(
            len(response.json()['_embedded']['participants']),
            2
        )

    def test_finding_by_multiple_places(self):
        response = self.session_team.get(f'{BASE_URL}api/participants/?search=thanos&page=0&size=20')
        self.assertIsNotNone(response.json()['_embedded'], response.content)
        self.assertEqual(
            len(response.json()['_embedded']['participants']),
            2
        )

    def test_pending_search_should_return_no_result(self):
        response = self.session_mngt.get(f'{BASE_URL}api/participants/pending?search=Thanos&page=0&size=20')
        self.assertNotIn('_embedded', response.json(), response.content)

    def test_pending_search_should_return_result(self):
        response = self.session_team.get(f'{BASE_URL}api/participants/pending?search=Captain&page=0&size=20')
        jsn = response.json()
        self.assertIn('_embedded', jsn, jsn)
        self.assertEqual(
            len(jsn['_embedded']['participants']),
            1, jsn
        )

    def test_must_get_all_when_listing_all(self):
        response = self.session_mngt.get(f'{BASE_URL}api/participants/?search=Captain&page=0&size=20')
        self.assertEqual(
            len(response.json()['_embedded']['participants']),
            2
        )

    def test_do_search_anything(self):
        self._login()
        self.driver.get(UI_ALL_PARTICIPANTS)
        elm = self.driver.find_element_by_xpath("id('SearchField')")
        elm.find_element_by_tag_name('input') \
            .send_keys("Captain")
        self.assertEqual(elm.find_element_by_tag_name('input').get_attribute('value'), 'Captain')
        elm.find_element_by_tag_name("button").click()
        sleep(3)
        element = self.driver.find_element_by_xpath('//span[@class="statusOnRight"]')
        self.assertIsNotNone(element)
        self.assertEqual(element.text, 'TOTAL PARTICIPANTS FOUND: 2')

    def test_do_search_pending(self):
        self._login(username='region_bari', password='irab_entry')
        self.driver.get(UI_PENDING_PARTICIPANTS)
        elm = self.driver.find_element_by_xpath("id('SearchField')")
        elm.find_element_by_tag_name('input') \
            .send_keys("Captain")
        self.assertEqual(elm.find_element_by_tag_name('input').get_attribute('value'), 'Captain')
        elm.find_element_by_tag_name("button").click()
        sleep(3)
        element = self.driver.find_element_by_xpath('//span[@class="statusOnRight"]')
        self.assertIsNotNone(element)
        self.assertEqual(element.text, 'TOTAL PARTICIPANTS FOUND: 1')

    def test_ui_table_loading(self):
        self._login()
        self.driver.get(UI_ALL_PARTICIPANTS)
        WebDriverWait(self.driver, 10).until(
            EC.presence_of_element_located(
                (By.CLASS_NAME, "nav-link")
            )
        )
        element = self.driver.find_element(By.XPATH, '//div[@class="rt-tr-group"]')
        self.assertIsNotNone(element)
