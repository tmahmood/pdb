from time import sleep

from selenium.common.exceptions import NoSuchElementException

try:
    from common import BASE_URL, UI_PENDING_PARTICIPANTS, UI_ALL_PARTICIPANTS, UI_CREATE_PARTICIPANT, \
        UI_CREATE_EVENT_FORM
    from test_ui import TestUserInterface
except ModuleNotFoundError:
    from ftest.common import BASE_URL, UI_PENDING_PARTICIPANTS, UI_ALL_PARTICIPANTS, UI_CREATE_PARTICIPANT, \
        UI_CREATE_EVENT_FORM
    from ftest.test_ui import TestUserInterface

ALERT_CLASS = '//*[@class="fixed-top alert alert-danger fade show"]'


class TestUiEventForm(TestUserInterface):

    def test_form_event_creation(self):
        """data entry form"""
        self._login('region_dhak', 'khad_entry')
        self.driver.get(UI_CREATE_EVENT_FORM)
        self.assertEqual(self.driver.current_url, UI_CREATE_EVENT_FORM)
