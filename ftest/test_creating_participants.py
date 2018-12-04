import faker

try:
    from ftest.base_test_class import BaseTestClass
    from ftest.participants import EditingParticipant
    from ftest.common import BASE_URL
except ModuleNotFoundError:
    from base_test_class import BaseTestClass
    from participants import EditingParticipant
    from common import BASE_URL


class TestCreatingParticipants(BaseTestClass):
    """do some testing now"""

    def test_problem_with_date_created(self):
        """create a participant check date issue"""
        response, _, _ = self.phelper.create_a_participant(
            self.session_dhak
        )
        response = self.session_dhak.get(
            f'{BASE_URL}api/participants/{response.json()["id"]}',
            )
        loaded = response.json()
        self.assertIsNotNone(loaded['dateCreated'])

    def test_create_new_participant(self):
        """create a participant"""
        response, participant, _ = self.phelper.create_a_participant(
            self.session_dhak
        )
        response = self.session_dhak.get(
            f'{BASE_URL}api/participants/{response.json()["id"]}',
            )
        loaded = response.json()
        self.assertEqual(loaded["phone"], participant.data["participantPhone"])
        self.assertEqual(loaded["approvalStatus"], 1)
        self.assertEqual(loaded['region'], "ROLE_ENTRY_DHAK")

    def test_create_new_non_party_participant(self):
        """create a non-party participant"""
        response, participant, _ = self.phelper.create_a_participant(
            self.session_dhak, {
                'participantPartyId': 1351,
                'participantCommittee': ''
            }
        )
        response = self.session_dhak.get(
            f"{BASE_URL}api/participants/{response.json()['id']}",
            )
        loaded = response.json()
        self.assertEqual(loaded["partyName"], 'NonParty')
        self.assertEqual(loaded["phone"], participant.data["participantPhone"])
        self.assertEqual(loaded["approvalStatus"], 1)

    def test_editing(self):
        """Load from pending/rejected/revised entries, edit and check status
        """
        _, _, pid = self.phelper.create_a_participant(self.session_dhak)
        response = self.session_dhak.get(
            f'{BASE_URL}api/participants/{pid}',
            verify=False
        )
        jsn = response.json()
        event = self.session_dhak.get(jsn['_links']['event']['href']).json()
        event_id = event['_links']['self']['href'].split('/').pop()
        participant = EditingParticipant(jsn, event_id)
        assert participant.data["userName"] == 'region_dhak'
        assert participant.id == participant.json["participantId"]
        response = self.session_dhak.post(
            f'{BASE_URL}api/participants/save?participantId={participant.id}',
            json=participant.data
        )
        self.assertEqual(response.status_code, 200)
        response = self.session_dhak.get(f'{BASE_URL}api/participants/{participant.id}')
        loaded = response.json()
        self.assertEqual(loaded["phone"], participant.data["participantPhone"])
        self.assertEqual(loaded["approvalStatus"], 2)
        self.assertIsNotNone(loaded['dateUpdated'])

    def test_with_city_corporation(self):
        """data entry with extra information
        """
        _faker = faker.Faker()
        edata = {'participantCommittee': "City", 'participantDesignation': "Organizing Secretary",
                 'participantDistrict': 1, 'participantDivision': 1, 'participantCityCorporation': 7,
                 'participantOrganization': _faker.company(), 'participantWard': "32",
                 'whichAdministration': "CityCorp"}
        response, participant, pid = self.phelper.create_a_participant(
            self.session_dhak, edata
        )
        response = self.session_dhak.get(
            f'{BASE_URL}api/participants/{response.json()["id"]}'
        )
        loaded = response.json()
        self.assertEqual(loaded["phone"], participant.data["participantPhone"])
        self.assertEqual(loaded["approvalStatus"], 1)
        self.assertEqual(loaded['citycorporationId'], 7)
        self.assertEqual(loaded['ward'], "32")

    def test_event_names_with_extra_spacing(self):
        """create a participant with events name with different space and case"""
        response, participant, _ = self.phelper.create_a_participant(
            self.session_dhak, extra_data={
                'eventName': 'Something  Something',
                'eventDate': '2018-3-4'
            }
        )
        self.session_dhak.get(
            f'{BASE_URL}api/participants/{response.json()["id"]}',
        )

        response = self.session_dhak.get(f'{BASE_URL}api/events')
        list_of_events = response.json()['_embedded']['events']
        self.assertEqual(list_of_events[0]['eventName'], 'Something Something')
        self.phelper.create_a_participant(
            self.session_dhak, extra_data={
                'eventName': ' Something  something ',
                'eventDate': '2018-3-4'
            }
        )
        response = self.session_dhak.get(f'{BASE_URL}api/events')
        list_of_events = response.json()['_embedded']['events']
        self.assertTrue(len(list_of_events), 1)
        self.assertEqual(list_of_events[0]['eventName'], 'Something Something')

    def test_create_with_same_phone_without_replacing(self):
        """Create multiple participants with same number"""
        response, participant, _ = self.phelper.create_participants(
            self.session_dhak, n=3, data={
                'eventName': 'Something Something',
                'eventDate': '2018-3-4',
                'participantPhone': '01763526263'
            }
        )
        response = self.session_dhak.get(f'{BASE_URL}api/participants')
        participants = response.json()['_embedded']['participants']
        self.assertEqual(len(participants), 3)
