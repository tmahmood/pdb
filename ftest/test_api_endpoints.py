try:
    from ftest.base_test_class import BaseTestClass
    from ftest.common import PART_URL, BASE_URL
except ModuleNotFoundError:
    from base_test_class import BaseTestClass
    from common import PART_URL, BASE_URL


class TestEndPoints(BaseTestClass):

    def setUp(self):
        super(TestEndPoints, self).setUp()
        _, _, pid = self.phelper.create_a_participant(self.session_dhak)
        self.pid = pid

    def test_division_endpoint(self):
        resp = self.session_team.get(f'{BASE_URL}api/divisions')
        self.assertIsNotNone(resp.json())

    def test_district_endpoint(self):
        resp = self.session_team.get(f'{BASE_URL}api/districts')
        self.assertIsNotNone(resp.json())

    def test_upazila_endpoint(self):
        resp = self.session_team.get(f'{BASE_URL}api/upazilas')
        self.assertIsNotNone(resp.json())

    def test_participant_endpoint(self):
        resp = self.session_team.get(f'{BASE_URL}api/participants')
        self.assertIsNotNone(resp.json())
