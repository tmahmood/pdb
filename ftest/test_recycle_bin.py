try:
    from ftest.base_test_class import BaseTestClass
    from ftest.common import PART_URL
except ModuleNotFoundError:
    from base_test_class import BaseTestClass
    from common import PART_URL


class TestRecycleBin(BaseTestClass):

    def setUp(self):
        super(TestRecycleBin, self).setUp()
        _, _, pid = self.phelper.create_a_participant(self.session_dhak)
        self.pid = pid

    def test_deleting_to_trash(self):
        # do a soft delete
        url = f'{PART_URL}{self.pid}/trash'
        response = self.session_mngt.get(url)
        # must be accepted
        self.assertEqual(response.status_code, 202, f"url: {url}")

    def test_restoring_from_trash(self):
        # do a soft delete
        url = f'{PART_URL}{self.pid}/trash'
        self.session_mngt.get(url)
        url = f'{PART_URL}{self.pid}/restore'
        self.session_mngt.get(url)
        # must be restored
        url = f'{PART_URL}{self.pid}'
        response = self.session_mngt.get(url)
        participant = response.json()
        self.assertFalse(participant['deleted'])

    def test_if_participant_is_trashed(self):
        url = f'{PART_URL}{self.pid}/trash'
        self.session_mngt.get(url)
        # check if the item is 'deleted'
        url = f'{PART_URL}{self.pid}'
        response = self.session_mngt.get(url)
        participant = response.json()
        self.assertTrue(participant['deleted'])

    def test_if_empty_listing(self):
        url = f'{PART_URL}{self.pid}/trash'
        self.session_mngt.get(url)
        url = PART_URL
        response = self.session_mngt.get(url)
        self.assertNotIn('_embedded', response.json())

    def test_loading_from_trash(self):
        url = f'{PART_URL}{self.pid}/trash'
        self.session_mngt.get(url)
        url = f'{PART_URL}trash'
        response = self.session_mngt.get(url)
        self.assertIn('_embedded', response.json())
        self.assertEqual(1, len(response.json()['_embedded']['participants']))
