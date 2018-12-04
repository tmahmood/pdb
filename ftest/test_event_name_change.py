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

    def setUp(self):
        super(TestEventNameChanging, self).setUp()
        self.phelper.create_participants(self.session_bari, n=5, data={
            'eventName': 'Some wevent with wrong name',
            'eventDate': '2018-02-02',
        })
        self.phelper.create_participants(self.session_bari, n=5, data={
            'eventName': 'Same event with correct name',
            'eventDate': '2018-02-02',
        })

    def test_event_name_change(self):
        """change event name"""
        # update wrong name to correct name
        self.session_bari.post(
            f'{BASE_URL}api/events/rename/1',
            json={'eventName': 'Some event with wrong name'}
        )
        jsn = self.session_bari.get(f'{EVNT_URL}1').json()
        self.assertEqual('Some event with wrong name', jsn['eventName'])

    def test_moving_participants(self):
        """test moving participants from one event to other"""
        # should have 5 participants
        jsn = self.session_bari.get(f'{EVNT_URL}2/participants').json()
        self.assertEqual(5, len(jsn['_embedded']['participants']))
        # update wrong name to correct name
        self.session_bari.post(f'{BASE_URL}api/participants/move_to_event?src_event_id=1&dest_event_id=2')
        jsn = self.session_bari.get(f'{EVNT_URL}2/participants').json()
        self.assertEqual(10, len(jsn['_embedded']['participants']))

    def test_rejecting_event_name_change(self):
        """change event name"""
        # update wrong name to correct name
        jsn = self.session_bari.post(
            f'{BASE_URL}api/events/rename/1',
            json={'eventName': 'Same event with correct name'}
        ).json()
        self.assertIn('error', jsn, jsn)
        jsn = self.session_bari.get(f'{EVNT_URL}1').json()
        self.assertEqual('Some wevent with wrong name', jsn['eventName'])
