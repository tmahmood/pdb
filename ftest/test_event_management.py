import faker

try:
    from ftest.base_test_class import BaseTestClass
    from ftest.participants import EditingParticipant
    from ftest.common import BASE_URL, EVNT_URL
except ModuleNotFoundError:
    from base_test_class import BaseTestClass
    from participants import EditingParticipant
    from common import BASE_URL, EVNT_URL


class TestCreatingEvent(BaseTestClass):
    """do some testing now"""

    def test_creating_event(self):
        """Create event"""
        self.session_bari.post(
            f'{BASE_URL}api/events',
            json={
                "eventName": "A test event",
                "eventDate": "2014-03-04",
                "eventEndDate": "2014-03-04",
                "roleName": "ROLE_BARI_ENTRY",
                "district": f"{BASE_URL}api/districts/1",
                "party": f"{BASE_URL}api/parties/1201",
                "region": "ROLE_ENTRY_BARI"
            }
        )
        response = self.session_bari.get(f'{BASE_URL}api/events/1')
        loaded = response.json()
        self.assertEqual('a test event', loaded['eventNameLower'], response.text)

    def test_event_find_or_create(self):
        response = self.session_bari.post(
            f'{BASE_URL}api/events/findOrCreate',
            json={
                "eventName": "A test event",
                "eventDate": "2014-03-04",
                "roleName": "ROLE_BARI_ENTRY",
                "eventEndDate": "2014-03-04",
                "district": {"id": 1},
                "party": {"id": 1201},
                "region": "ROLE_ENTRY_BARI"
            }
        )
        event = response.json()
        self.assertIsNotNone(event["_links"]['self']['href'])
        self.assertIsNotNone(event["eventName"], event)

    def test_event_with_same_name(self):
        """What to do when event with same name and date exists
        Will return the event instead of error
        """
        # create an event
        response = self.session_bari.post(
            f'{BASE_URL}api/events',
            json={
                "eventName": "A test event",
                "eventDate": "2014-03-04",
                "roleName": "ROLE_DHAK_ENTRY",
                "eventEndDate": "2014-03-04",
                "district": f"{BASE_URL}api/districts/1",
                "party": f"{BASE_URL}api/parties/1201",
            }
        )
        # create again
        response = self.session_bari.get(f'{BASE_URL}api/events/1')
        already_created = response.json()
        created_again = self.session_bari.post(
            f'{BASE_URL}api/events/findOrCreate',
            json={
                "eventName": "A test event",
                "eventDate": "2014-03-04",
                "roleName": "ROLE_DHAK_ENTRY",
                "eventEndDate": "2014-03-04",
                "district": {"id": 1},
                "party": {"id": 1201},
            }
        ).json()
        self.assertEqual(already_created, created_again)

    def test_filtering_by_date_range(self):
        """filter event by date range"""
        # create participants for 2 events in same month
        self.phelper.create_participants(
            self.session_dhak,
            n=2,
            data={'eventName': 'Event032', 'eventDate': '2018-3-4'}
        )
        self.phelper.create_participants(
            self.session_dhak,
            n=2,
            data={'eventName': 'Event043', 'eventDate': '2018-3-10'}
        )
        self.phelper.create_participants(
            self.session_dhak,
            n=2,
            data={'eventName': 'Event049', 'eventDate': '2018-5-10'}
        )
        self.session_mngt.get(EVNT_URL)
        url = EVNT_URL + 'search/forDateRange?startDate=2018-03-04&endDate=2018-03-10'
        response = self.session_mngt.get(url)
        self.assertEqual(response.status_code, 200, response.json())
        self.assertIn('_embedded', response.json())
        data = response.json()['_embedded']['events']
        self.assertIsNotNone(data)
        self.assertEqual(len(data), 2)

    def test_create_participant_with_end_date_field(self):
        response, participant, _ = self.phelper.create_a_participant(self.session_bari, extra_data={
            'eventDate': '2018-3-4',
            'eventEndDate': '2018-3-7'
        })
        jsn = response.json()
        self.assertEqual(response.status_code, 200, jsn)
        self.assertIn('eventEndDate', jsn)
