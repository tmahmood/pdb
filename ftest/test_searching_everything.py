from time import sleep

import faker
from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.common.keys import Keys
from selenium.webdriver.support.wait import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC

try:
    from ftest.base_test_class import BaseTestClass
    from ftest.participants import EditingParticipant
    from ftest.common import BASE_URL
except ModuleNotFoundError:
    from base_test_class import BaseTestClass
    from participants import EditingParticipant
    from common import BASE_URL


class TestSearchByEverything(BaseTestClass):
    """do some testing now"""

    def setUp(self):
        super(TestSearchByEverything, self).setUp()
        self.driver = None
        self.phelper.create_a_participant(self.session_bari, extra_data={
            "participantName": "Dr. Strange",
            'participantRoleTeam': "ROLE_TEAM_NJSJ"
        })
        self.phelper.create_a_participant(self.session_bari, extra_data={
            "participantName": "T. Stark",
            'participantRoleTeam': "ROLE_TEAM_NJSJ"
        })
        self.phelper.create_a_participant(self.session_bari, extra_data={
            "eventName": "Snap!",
            'participantRoleTeam': "ROLE_TEAM_NJSJ"
        })
        self.phelper.create_a_participant(self.session_bari, extra_data={
            "eventName": "Thanos Snapped!",
            'participantRoleTeam': "ROLE_TEAM_NJSJ"
        })
        self.phelper.create_a_participant(self.session_bari, extra_data={
            "participantName": "P. Parker",
            'participantRoleTeam': "ROLE_TEAM_NJSJ"
        })
        self.phelper.create_a_participant(self.session_bari, extra_data={
            "participantName": "Banner",
            'participantRoleTeam': "ROLE_TEAM_NJSJ"
        })
        self.phelper.create_a_participant(self.session_bari, extra_data={
            "participantName": "Thor",
            'participantRoleTeam': "ROLE_TEAM_NJSJ"
        })
        self.phelper.create_a_participant(self.session_bari, extra_data={
            "participantName": "Thanos",
            'participantRoleTeam': "ROLE_TEAM_NJSJ"
        })
        _, _, pid = self.phelper.create_a_participant(self.session_bari, extra_data={
            "participantName": "CaptainUnderpant",
            'participantRoleTeam': "ROLE_TEAM_NJSJ"
        })
        # approved, so should not be visible in pending for region officer
        _, _, pid = self.phelper.create_a_participant(self.session_bari, extra_data={
            "participantName": "Captain",
            'participantRoleTeam': "ROLE_TEAM_NJSJ"
        })
        resp = self.session_mngt.patch(
            f'{BASE_URL}api/participants/{pid}',
            json={"approvalStatus": 3})
        _, _, pid = self.phelper.create_a_participant(self.session_bari, extra_data={
            "participantName": "AntMan",
            'participantRoleTeam': "ROLE_TEAM_NJSJ"
        })
        resp = self.session_mngt.patch(
            f'{BASE_URL}api/participants/{pid}',
            json={"approvalStatus": 3})
        # from other team
        self.phelper.create_a_participant(self.session_bari, extra_data={
            "participantName": "Dr. Strange",
            "participantRoleName": "ROLE_TEAM_PARTY_TRAINING"
        })
        self.phelper.create_a_participant(self.session_bari, extra_data={
            "participantName": "T. Stark",
            "participantRoleName": "ROLE_TEAM_PARTY_TRAINING"
        })
        self.phelper.create_a_participant(self.session_bari, extra_data={
            "participantName": "P. Parker",
            "participantRoleName": "ROLE_TEAM_PARTY_TRAINING"
        })
        self.phelper.create_a_participant(self.session_bari, extra_data={
            "participantName": "Banner",
            "participantRoleName": "ROLE_TEAM_PARTY_TRAINING"
        })
        self.phelper.create_a_participant(self.session_bari, extra_data={
            "participantName": "Thor",
            "participantRoleName": "ROLE_TEAM_PARTY_TRAINING"
        })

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

    def _login(self, username='manager', password="F4R2uunztGLGikY8iDb"):
        # login using selenium
        self.driver = webdriver.Firefox()
        self.driver.get(f"{BASE_URL}login")
        elem = self.driver.find_element_by_name("username")
        elem.clear()
        elem.send_keys(username)
        elem = self.driver.find_element_by_name("password")
        elem.send_keys(password)
        elem.send_keys(Keys.RETURN)
        WebDriverWait(self.driver, 10).until(
            EC.url_changes(f'{BASE_URL}login')
        )

    def test_do_search_anything(self):
        self._login()
        self.driver.get(f"{BASE_URL}all")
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
        self.driver.get(f"{BASE_URL}pending")
        elm = self.driver.find_element_by_xpath("id('SearchField')")
        elm.find_element_by_tag_name('input') \
            .send_keys("Captain")
        self.assertEqual(elm.find_element_by_tag_name('input').get_attribute('value'), 'Captain')
        elm.find_element_by_tag_name("button").click()
        sleep(3)
        element = self.driver.find_element_by_xpath('//span[@class="statusOnRight"]')
        self.assertIsNotNone(element)
        self.assertEqual(element.text, 'TOTAL PARTICIPANTS FOUND: 1')

    def tearDown(self):
        super(TestSearchByEverything, self).tearDown()
        if self.driver:
            self.driver.close()

    def test_ui_table_loading(self):
        self._login()
        self.driver.get(f"{BASE_URL}all")
        WebDriverWait(self.driver, 10).until(
            EC.presence_of_element_located(
                (By.CLASS_NAME, "nav-link")
            )
        )
        element = self.driver.find_element(By.XPATH, '//div[@class="rt-tr-group"]')
        self.assertIsNotNone(element)
