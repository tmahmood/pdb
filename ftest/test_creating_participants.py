import faker

from ftest.base_test_class import BaseTestClass
from ftest.participants import EditingParticipant
from ftest.test import BASE_URL


class TestCreatingParticipants(BaseTestClass):
    """do some testing now"""

    def test_problem_with_date_created(self):
        """create a participant"""
        response, _, _ = self.phelper.create_a_participant(
            self.session_entry
        )
        response = self.session_entry.get(
            BASE_URL + 'api/participants/' + response.json()["id"],
            )
        loaded = response.json()
        self.assertIsNotNone(loaded['dateCreated'])

    def test_create_new_participant(self):
        """create a participant"""
        response, participant, _ = self.phelper.create_a_participant(
            self.session_entry
        )
        response = self.session_entry.get(
            BASE_URL + 'api/participants/' + response.json()["id"],
            )
        loaded = response.json()
        self.assertEqual(loaded["phone"], participant.data["participantPhone"])
        self.assertEqual(loaded["approvalStatus"], 1)

    def test_create_new_non_party_participant(self):
        """create a participant"""
        response, participant, _ = self.phelper.create_a_participant(
            self.session_entry, {
                'participantPartyId': 1351,
                'participantCommittee': ''
            }
        )
        response = self.session_entry.get(
            BASE_URL + 'api/participants/' + response.json()["id"],
            )
        loaded = response.json()
        self.assertEqual(loaded["partyName"], 'NonParty')
        self.assertEqual(loaded["phone"], participant.data["participantPhone"])
        self.assertEqual(loaded["approvalStatus"], 1)

    def test_editing(self):
        """Load from pending/rejected/rptsed entries, edit and check status
        """
        _, _, pid = self.phelper.create_a_participant(self.session_entry)
        response = self.session_entry.get(
            BASE_URL + 'api/participants/%s' % pid,
            verify=False
        )
        participant = EditingParticipant(response.json())
        assert participant.data["userName"] == 'entry_raj'
        assert participant.id == participant.json["participantId"]
        response = self.session_entry.post(
            BASE_URL + 'api/participants/save?participantId=%s'
            % participant.id,
            json=participant.data
        )
        self.assertEqual(response.status_code, 200)
        response = self.session_entry.get(
            BASE_URL + 'api/participants/%s' % participant.id,
            )
        loaded = response.json()
        self.assertEqual(loaded["phone"], participant.data["participantPhone"])
        self.assertEqual(loaded["approvalStatus"], 2)
        self.assertIsNotNone(loaded['dateUpdated'])

    def test_with_city_corporation(self):
        """data entry with extra information
        """
        _faker = faker.Faker()
        edata = {}
        edata['participantCommittee'] = "City"
        edata['participantDesignation'] = "Organizing Secretary"
        edata['participantDistrict'] = 1
        edata['participantDivision'] = 1
        edata['participantCityCorporation'] = 7
        edata['participantOrganization'] = _faker.company()
        edata['participantWard'] = "32"
        edata['whichAdministration'] = "CityCorp"
        response, participant, pid = self.phelper.create_a_participant(
            self.session_entry, edata
        )
        response = self.session_entry.get(
            BASE_URL + 'api/participants/' + response.json()["id"],
            )
        loaded = response.json()
        self.assertEqual(loaded["phone"], participant.data["participantPhone"])
        self.assertEqual(loaded["approvalStatus"], 1)
        self.assertEqual(loaded['citycorporationId'], 7)
        self.assertEqual(loaded['ward'], "32")


