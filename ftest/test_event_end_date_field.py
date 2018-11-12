try:
    from ftest.base_test_class import BaseTestClass
    from ftest.participants import EditingParticipant
    from ftest.common import BASE_URL
except ModuleNotFoundError:
    from base_test_class import BaseTestClass
    from participants import EditingParticipant
    from common import BASE_URL


class TestEventEndDateField(BaseTestClass):
    """do some testing now"""

    def test_create_participant_with_end_date_field(self):
        response, participant, _ = self.phelper.create_a_participant(self.session_bari, extra_data={
            'eventDate': '2018-3-4',
            'eventEndDate': '2018-3-7'
        })
        jsn = response.json()
        self.assertEqual(response.status_code, 200, jsn)
        self.assertIn('eventEndDate', jsn)
