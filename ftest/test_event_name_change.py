import faker
import json

try:
    from ftest.base_test_class import BaseTestClass
    from ftest.participants import EditingParticipant
    from ftest.common import BASE_URL, PART_URL, EVNT_URL
except ModuleNotFoundError:
    from base_test_class import BaseTestClass
    from participants import EditingParticipant
    from common import BASE_URL, PART_URL, EVNT_URL


class TestEventNameChanging(BaseTestClass):
    """do some testing now"""

    def test_event_should_be_in_same_date(self):
        """change event name
        """
        self.phelper.create_participants(self.session_bari, n=5, data={
            'eventName': 'Some wevent with wrong name',
        })
        response = self.session_bari.get(EVNT_URL)
        print(response.content)
        jsn = response.json()
        self.assertEqual(len(jsn['_embedded']['events']), 1)
