import faker
import json

try:
    import build_search_str
    from base_test_class import BaseTestClass
    import PART_URL
except ModuleNotFoundError:
    from ftest import build_search_str
    from ftest.base_test_class import BaseTestClass
    from ftest.test import PART_URL


class TestParticipantFiltering(BaseTestClass):

    def test_filtering_by_phone(self):
        """filter by phone"""
        _faker = faker.Faker()
        for i in range(30):
            data = {'participantPhone':  _faker.numerify('01823232##')}
            self.phelper.create_a_participant(self.session_entry, data)
        self.phelper.create_participants(self.session_entry, 30)
        search_param = {
            'phone': '01823232'
        }
        # search pending data from management, which should be 0
        search_str = build_search_str(search_param)
        url = PART_URL + '/?page=0&size=1000&filter=%s' % search_str
        response = self.session_mngt.get(url)
        self.assertEqual(response.status_code, 200)
        self.assertIn('_embedded', response.json())
        # management will get participants up to team approved
        # search pending data from management, which now should be 10
        pat = response.json()['_embedded']['participants']
        self.assertEqual(len(pat), 30)
        url = PART_URL + '/?page=0&size=1000'
        response = self.session_mngt.get(url)
        self.assertEqual(len(response.json()['_embedded']['participants']), 60)

    def test_filtering_by_gender(self):
        """filter by gender"""
        self.phelper.create_participants(self.session_entry, 30)
        search_param = {
            'gender': [
                {"value": 'Female'},
            ]
        }
        # search pending data from management, which should be 0
        search_str = build_search_str(search_param)
        url = PART_URL + '/?page=0&size=1000&filter=%s' % search_str
        response = self.session_mngt.get(url)
        self.assertEqual(response.status_code, 200)
        self.assertIn('_embedded', response.json())
        # manamgement will get participants upto team approved
        # search pending data from management, which now should be 10
        data = response.json()['_embedded']['participants']
        for participant in data:
            self.assertEqual(participant['gender'], 'Female')

    def test_filtering_by_event(self):
        """filter by event"""
        event_info_1 = {
            'eventName': 'A Event For Test Pt-1',
            'eventDate': '2017-1-4'
        }
        event_info_2 = {
            'eventName': 'A Event For Test Pt-2',
            'eventDate': '2017-1-10'
        }
        self.phelper.create_participants(self.session_entry, 5, event_info_1)
        self.phelper.create_participants(self.session_entry, 5, event_info_2)
        search_param = {
            'events': [
                {"value": 'A Event For Test Pt-1'},
                {"value": 'A Event For Test Pt-2'}
            ],
        }
        search_str = build_search_str(search_param)
        url = PART_URL + '?page=0&size=1000&filter=%s' % search_str
        response = self.session_mngt.get(url)
        self.assertEqual(response.status_code, 200)
        self.assertIn('_embedded', response.json())
        data = response.json()['_embedded']['participants']
        self.assertIsNotNone(data)
        for parti in data:
            a1 = parti['eventName'] \
                 == search_param['events'][0]['value']
            a2 = parti['eventName'] \
                 == search_param['events'][1]['value']
            assert a1 or a2

    def test_filtering_by_event_and_pending(self):
        """filter by event, pending"""
        event_info_1 = {
            'eventName': 'A Event For Test Pt-1',
            'eventDate': '2017-1-4'
        }
        event_info_2 = {
            'eventName': 'A Event For Test Pt-2',
            'eventDate': '2017-1-10'
        }
        self.phelper.create_participants(self.session_entry, 5, event_info_1)
        self.phelper.create_participants(self.session_entry, 5, event_info_2)
        search_param = {
            'events': [
                {"value": 'A Event For Test Pt-1'},
                {"value": 'A Event For Test Pt-2'},
            ]
        }
        search_str = build_search_str(search_param)
        url = PART_URL + '/pending?page=0&size=1000&filter=%s' % search_str
        response = self.session_team.get(url)
        self.assertEqual(response.status_code, 200)
        jsn = response.json()
        self.assertIn('_embedded', jsn)
        data = jsn['_embedded']['participants']
        self.assertEqual(len(data), 10)
        for parti in data:
            a1 = parti['eventName'] == search_param['events'][0]['value']
            a2 = parti['eventName'] == search_param['events'][1]['value']
            assert a1 or a2
            assert parti['approvalStatus'] in [1, 2]
        approve_url = PART_URL + 'approveAll'
        response = self.session_team.post(
            approve_url,
            data=json.dumps(self.phelper.dummies),
            headers={
                'Content-Type': 'application/json'
            }
        )
        self.assertEqual(response.status_code, 200)
        # after approval, pending page should not return any data
        response = self.session_team.get(url)
        self.assertEqual(response.status_code, 200)
        # no data here
        self.assertNotIn('_embedded', response.json())

    def test_filtering_by_role(self):
        """filter by event, pending"""
        event_info_1 = {
            'eventName': 'A Event For Test Pt-1',
            'eventDate': '2017-1-4'
        }
        event_info_2 = {
            'eventName': 'A Event For Test Pt-2',
            'eventDate': '2017-1-10'
        }
        self.phelper.create_participants(self.session_entry, 5, event_info_1)
        self.phelper.create_participants(self.session_entry, 5, event_info_2)
        search_param = {
            'events': [
                {"value": 'A Event For Test Pt-1'},
                {"value": 'A Event For Test Pt-2'},
            ]
        }
        # search pending data from management, which should be 0
        search_str = build_search_str(search_param)
        url = PART_URL + '/pending?page=0&size=1000&filter=%s' % search_str
        response = self.session_mngt.get(url)
        self.assertEqual(response.status_code, 200)
        self.assertNotIn('_embedded', response.json())
        # Now approve
        approve_url = PART_URL + 'approveAll'
        response = self.session_team.post(
            approve_url,
            data=json.dumps(self.phelper.dummies),
            headers={
                'Content-Type': 'application/json'
            }
        )
        self.assertEqual(response.status_code, 200)
        # manamgement will get participants upto team approved
        # search pending data from management, which now should be 10
        response = self.session_mngt.get(url)
        self.assertEqual(response.status_code, 200)
        data = response.json()['_embedded']['participants']
        self.assertEqual(len(data), 10)

    def test_filtering_by_division_district(self):
        """filter by region"""
        p_info_1 = {
            'participantDivision': 2,
            'participantDistrict': 4
        }
        p_info_2 = {
            'participantDivision': 2,
            'participantDistrict': 7
        }
        self.phelper.create_participants(self.session_entry, 5, p_info_1)
        self.phelper.create_participants(self.session_entry, 5, p_info_2)
        search_param = {
            'divisions': [
                {"value": 2},
            ]
        }
        search_str = build_search_str(search_param)
        url = PART_URL + '?page=0&size=1000&filter=%s' % search_str
        response = self.session_mngt.get(url)
        self.assertEqual(response.status_code, 200)
        self.assertIn('_embedded', response.json())
        data = response.json()['_embedded']['participants']
        self.assertIsNotNone(data)
        self.assertIs(len(data), 10)
        for parti in data:
            self.assertEqual(
                parti['divisionId'],
                search_param['divisions'][0]['value']
            )

    def test_filtering_by_organizations(self):
        """filter by organization"""
        p_info_2 = {
            'participantOrganization': 'Rebel Team',
        }
        self.phelper.create_participants(self.session_entry, 5, p_info_2)
        self.phelper.create_participants(self.session_entry, n=10)
        search_param = {
            'organizations': [
                {"value": 'Rebel Team'},
            ]
        }
        search_str = build_search_str(search_param)
        url = PART_URL + '?page=0&size=1000&filter=%s' % search_str
        response = self.session_mngt.get(url)
        self.assertEqual(response.status_code, 200)
        self.assertIn('_embedded', response.json())
        data = response.json()['_embedded']['participants']
        self.assertIsNotNone(data)
        self.assertEqual(len(data), 5)
        for parti in data:
            self.assertEqual(parti['organizationName'], search_param['organizations'][0]['value'])
            self.assertEqual(parti['approvalStatus'], 1)

    def test_filtering_mixed_queries(self):
        """filter by multiple conditions"""
        p_info_2 = {
            'participantOrganization': 'Rebel Team',
            'eventName': 'Rebel Strike',
            'eventDate': '2067-4-10',
            'participantCommittee': 'Rebel Strike Planner',
        }
        self.phelper.create_participants(self.session_entry, 5, p_info_2)
        search_param = {
            'organizations': [
                {"value": 'Rebel Team'},
            ],
            'events': [
                {"value": 'Rebel Strike'},
            ],
            'committees': [
                {"value": 'Rebel Strike Planner'},
            ]
        }
        search_str = build_search_str(search_param)
        url = PART_URL + '/?page=0&size=1000&filter=%s' % search_str
        response = self.session_mngt.get(url)
        self.assertEqual(response.status_code, 200)
        self.assertIn('_embedded', response.json())
        data = response.json()['_embedded']['participants']
        self.assertIsNotNone(data)
        self.assertEqual(len(data), 5)

    def test_filtering_by_day(self):
        """filter by month"""
        # create a participant added a long time ago
        response, _, _ = self.phelper.create_a_participant(
            self.session_entry,
            {'eventDate': '2017-1-8'}
        )
        self.session_mngt.get(PART_URL)
        self.phelper.create_participants(
            self.session_entry,
            n=10,
            data={'eventDate': '2018-3-4'}
        )
        search_param = {
            'eventDateStart': '1483866400000',
        }
        search_str = build_search_str(search_param)
        url = PART_URL + '/?page=0&size=1000&filter=%s' % search_str
        response = self.session_mngt.get(url)
        self.assertEqual(response.status_code, 200)
        self.assertIn('_embedded', response.json())
        data = response.json()['_embedded']['participants']
        self.assertIsNotNone(data)
        self.assertEqual(len(data), 1)
        # 2018-04-03T00:00:00.000+0000
        self.assertEqual(data[0]['eventDate'], '2017-01-08T00:00:00.000+0000')

    def test_filtering_by_range(self):
        """filter by month"""
        # create a participant added a long time ago
        # 'eventDateStart': '1483207200000:1485885600000',
        self.phelper.create_participants(
            self.session_entry, n=2, data={'eventDate': '2017-1-3'})
        self.phelper.create_participants(
            self.session_entry, n=4, data={'eventDate': '2017-1-2'})
        self.phelper.create_participants(
            self.session_entry, n=4, data={'eventDate': '2017-1-1'})
        self.phelper.create_participants(
            self.session_entry, n=4, data={'eventDate': '2017-1-8'})
        search_param = {
            'eventDateStart': '1483207200000',
            'eventDateEnd': '1483466400000',
        }
        search_str = build_search_str(search_param)
        url = PART_URL + '/?page=0&size=1000&filter=%s' % search_str
        response = self.session_mngt.get(url)
        self.assertEqual(response.status_code, 200)
        self.assertIn('_embedded', response.json())
        data = response.json()['_embedded']['participants']
        self.assertEqual(len(data), 10)

