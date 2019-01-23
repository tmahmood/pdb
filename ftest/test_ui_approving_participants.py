from collections import namedtuple
from random import randint
from time import sleep

import selenium
from selenium.common.exceptions import NoSuchElementException, TimeoutException
from selenium.webdriver.common.by import By
from selenium.webdriver.support import expected_conditions
from selenium.webdriver.support.wait import WebDriverWait

try:
    from common import BASE_URL, UI_PENDING_PARTICIPANTS, UI_ALL_PARTICIPANTS, UI_CREATE_PARTICIPANT, \
        UI_CREATE_EVENT_FORM, EVNT_URL, select_in_field
    from test_ui import TestUserInterface
except ModuleNotFoundError:
    from ftest.common import BASE_URL, UI_PENDING_PARTICIPANTS, UI_ALL_PARTICIPANTS, UI_CREATE_PARTICIPANT, \
        UI_CREATE_EVENT_FORM, EVNT_URL, select_in_field
    from ftest.test_ui import TestUserInterface

User = namedtuple('User', 'name pswd')


class TestUiApprovingParticipants(TestUserInterface):

    def test_approving_participants(self):
        """test approving participant"""
        response, participant, _ = self.phelper.create_a_participant(self.session_dhak)
        # participant_id = response.json()["id"]
        self._login('rc_dhak', 'kahd_wyc')
        self.driver.get('https://localhost:8094/participants-pending')
        self.driver.find_element_by_xpath("id('ParticipantReviewBtn0')").click()
        # find the approval buttons (1), click random one to reject  (2-3),
        # save the one that was clicked (4), save the status (5)
        btns = self.driver.find_elements_by_css_selector('.popover-body .btn.btn-success.btn-sm')
        which_one = btns[randint(1, len(btns) - 1)]  # not the save btn!
        which_one.click()
        txt = which_one.find_element_by_xpath('../../th').text
        btns[-1].click()
        # login as entry user to check rejected
        self._login('region_dhak', 'khad_entry')
        self.driver.get('https://localhost:8094/participants-pending')
        try:
            element = WebDriverWait(self.driver, 2).until(
                expected_conditions.presence_of_element_located((By.ID, "ParticipantReviewBtn0"))
            )
            element.click()
            rejected_fields = self.driver.find_elements_by_css_selector(".popover-body .btn.btn-danger.btn-sm")
            self.assertEqual(1, len(rejected_fields) - 1)
            self.assertEqual(txt, rejected_fields[0].find_element_by_xpath('../../th').text)
        except TimeoutException:
            self.fail()
