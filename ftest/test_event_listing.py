try:
    from ftest.base_test_class import BaseTestClass
    from ftest.common import EVNT_URL
except ModuleNotFoundError:
    from base_test_class import BaseTestClass
    from common import EVNT_URL


class TestEventListing(BaseTestClass):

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


