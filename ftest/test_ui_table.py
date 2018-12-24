from time import sleep

from selenium.webdriver.support.wait import WebDriverWait

try:
    from test_ui import TestUserInterface
    from common import BASE_URL, UI_PENDING_PARTICIPANTS, UI_ALL_PARTICIPANTS, UI_CREATE_PARTICIPANT, \
        UI_REPORT_PARTICIPANTS
except ModuleNotFoundError:
    from ftest.common import BASE_URL, UI_PENDING_PARTICIPANTS, UI_ALL_PARTICIPANTS, UI_CREATE_PARTICIPANT, \
        UI_REPORT_PARTICIPANTS
    from ftest.test_ui import TestUserInterface

from selenium.webdriver.common.by import By
from selenium.webdriver.support import expected_conditions as EC


class TestUiTable(TestUserInterface):

    def setUp(self):
        super(TestUiTable, self).setUp()
        self._create_dummy_data()

    def test_ui_table_loading(self):
        """Check if table is loading correctly"""
        self._login()
        self.driver.get(UI_ALL_PARTICIPANTS)
        WebDriverWait(self.driver, 10).until(
            EC.presence_of_element_located(
                (By.CLASS_NAME, "nav-link")
            )
        )
        element = self.driver.find_element(By.XPATH, '//div[@class="rt-tr-group"]')
        self.assertIsNotNone(element)

    def test_report_display(self):
        self.create_event_data_for_reporting()
        self._login('region_dhak', 'khad_entry')
        self.driver.get(UI_REPORT_PARTICIPANTS)
        self.click_select_box('reportMonth', 'Jan')
        self.click_select_box('reportYear', '2017')
        btn = self.driver.find_element_by_xpath(
            '//button[@class="btn btn-primary"]'
        )
        btn.click()
        sleep(2)
        # get the last table
        table = self.driver.find_elements_by_xpath("//div[@class='row']//table").pop(1)
        last_row = table.find_elements_by_tag_name('tr').pop()
        th = last_row.find_elements_by_tag_name('th').pop()
        self.assertEqual(th.text, '32')
