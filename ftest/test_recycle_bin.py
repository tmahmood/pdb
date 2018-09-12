from ftest.base_test_class import BaseTestClass
from ftest.test import PART_URL


class TestRecycleBin(BaseTestClass):

    def test_deleting_to_bin(self):
        _, _, pid = self.phelper.create_a_participant(self.session_entry)
        response = self.session_mngt.get(PART_URL)
        data = response.json()
        self.assertIn('_embedded', data, PART_URL)
        # do a soft delete
        url = f'{PART_URL}{pid}/bin'
        response = self.session_mngt.get(url)
        # must be accepted
        self.assertEqual(response.status_code, 202, f"url: {url}")
        # now there should be no data
        response = self.session_mngt.get(PART_URL)
        data = response.json()
        self.assertNotIn('_embedded', data)


