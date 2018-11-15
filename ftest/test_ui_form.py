from selenium.common.exceptions import NoSuchElementException

try:
    from common import BASE_URL
    from test_ui import TestUserInterface
except ModuleNotFoundError:
    from ftest.common import BASE_URL
    from ftest.test_ui import TestUserInterface


class TestUiForm(TestUserInterface):

    def test_form_entry(self):
        """data entry form"""
        self.do_entry_things()
        self.assertEqual(self.driver.current_url, f'{BASE_URL}create')
        try:
            elm = self.driver.find_element_by_xpath('//*[@class="alert alert-danger fade show"]')
            self.assertIsNone(elm)
        except NoSuchElementException:
            pass

    def test_form_entry_more_than_one_event(self):
        """entering more than own participants of more than one event"""
        self.do_entry_things(extra_data={"eventName": "A test event", "eventDate": "2014-12-03"})
        for k in range(1, 2):
            self.do_entry_things(skip_event=True)
        self.do_entry_things(extra_data={"eventName": "Another test event", "eventDate": "2014-10-08"})
        for k in range(1, 3):
            self.do_entry_things(skip_event=True)
        self.driver.get(f'{BASE_URL}all')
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
        self.do_entry_things(extra_data={"participantGender": "Other"})
        self.assertEqual(self.driver.current_url, f'{BASE_URL}create')
        try:
            elm = self.driver.find_element_by_xpath('//*[@class="alert alert-danger fade show"]')
            self.assertIsNone(elm)
        except NoSuchElementException:
            return
        self.driver.get(f'{BASE_URL}all')
        pth = '/html/body/div/div/div/div/div[4]/div/div/div[1]/div[2]/div[1]/div/div[23]/span'
        elm = self.driver.find_element_by_xpath(pth)
        self.assertEqual('Other', elm.text)

    def test_form_entry_refused_gender(self):
        """data entry form gender selection"""
        self.do_entry_things(extra_data={"participantGender": "Refused"})
        self.assertEqual(self.driver.current_url, f'{BASE_URL}create')
        try:
            elm = self.driver.find_element_by_xpath('//*[@class="alert alert-danger fade show"]')
            self.assertIsNone(elm)
        except NoSuchElementException:
            pass
        self.driver.get(f'{BASE_URL}all')
        pth = '/html/body/div/div/div/div/div[4]/div/div/div[1]/div[2]/div[1]/div/div[23]/span'
        elm = self.driver.find_element_by_xpath(pth)
        self.assertEqual('Refused', elm.text)
