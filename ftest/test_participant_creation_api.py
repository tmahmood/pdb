import faker

try:
    from ftest.base_test_class import BaseTestClass
    from ftest.common import BASE_URL, PART_URL
except ModuleNotFoundError:
    from base_test_class import BaseTestClass
    from common import BASE_URL, PART_URL
    from participants import NewParticipantDistrictCommittee


class TestCreatingParticipants(BaseTestClass):
    """do some testing now"""

    def test_create_event(self):
        """create a participant check date issue"""
        participant = NewParticipantDistrictCommittee()
        event_data = participant.event_data
        participant.event_data['eventName'] = "A new event"
        response = self.session_dhak.post(
            f'{BASE_URL}api/events/',
            json=event_data
        )
        event = response.json()
        self.assertEqual('a new event', event['eventNameLower'], event)

    def test_creating_participant(self):
        participant = NewParticipantDistrictCommittee()
        event_data = participant.event_data
        participant.event_data['eventName'] = "A new event"
        response = self.session_dhak.post(
            f'{BASE_URL}api/events/',
            json=event_data
        )
        participant_data = participant.data
        participant_data['event'] = response.json()['_links']['self']['href']
        response = self.session_bari.post(
            PART_URL, json=participant_data,
            verify=False)
        jsn = response.json()
        print(jsn)
        self.assertEqual(jsn['eventName'], 'A new event', jsn)
