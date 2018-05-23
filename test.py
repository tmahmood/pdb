import unittest
import urllib3
import requests
from __tests__.participants import NewParticipantDistrictCommittee
from __tests__.participants import EditingParticipant


BASE_URL = 'https://localhost:8094/'
_BASE_URL = 'https://106.187.49.19:8094/'


class TestParticipantDatabaseSystems(unittest.TestCase):
    """do some testing now"""
    def setUp(self):
        urllib3.disable_warnings(urllib3.exceptions.InsecureRequestWarning)
        self.session = requests.Session()
        self.dummies = []
        self.session.post(
            BASE_URL + 'login',
            data={"username": "entry_raj", "password": "entry"},
            verify=False
            )

    def tearDown(self):
        """close stuffs"""
        for dummy in self.dummies:
            self.session.get(
                BASE_URL + 'pdb/api/participants/delete/%s' % dummy)
        self.session.close()

    def test_logged_in_user(self):
        """check if we have logged in correctly"""
        response = self.session.get(
            BASE_URL + 'pdb/user',
            verify=False
        )
        json = response.json()
        assert json['name'] == 'entry_raj'

    def test_create_new_participant(self):
        """create a participant"""
        participant = NewParticipantDistrictCommittee()
        json = participant.data
        response = self.session.post(
            BASE_URL + 'pdb/api/participants/save',
            json=json
        )
        assert response.status_code == 200
        self.dummies.append(response.json()["id"])
        response = self.session.get(
            BASE_URL + 'pdb/api/participants/' + response.json()["id"],
        )
        loaded = response.json()
        assert loaded["phone"] == json["participantPhone"]
        assert loaded["approvalStatus"] == 1

    def test_editing(self):
        """Load from pending/rejected/revised entries, edit and check status
        """
        participant = NewParticipantDistrictCommittee()
        json = participant.data
        response = self.session.post(
            BASE_URL + 'pdb/api/participants/save',
            json=json
        )
        response = self.session.get(
            BASE_URL + 'pdb/api/participants/%s' % response.json()["id"],
            verify=False
        )
        participant = EditingParticipant(response.json())
        assert participant.data["userName"] == 'entry_raj'
        assert participant.id == participant.json["participantId"]
        response = self.session.post(
            BASE_URL + 'pdb/api/participants/save?participantId=%s'
            % participant.id,
            json=participant.data
        )
        assert response.status_code == 200
        response = self.session.get(
            BASE_URL + 'pdb/api/participants/%s' % participant.id,
        )
        loaded = response.json()
        assert loaded["phone"] == participant.data["participantPhone"]
        assert loaded["approvalStatus"] == 2

    def test_with_city_corporation(self):
        """data entry with extra information
        """
        participant = NewParticipantDistrictCommittee()
        participant.data['participantCommittee'] = "City"
        participant.data['participantDesignation'] = "Organizing Secretary"
        participant.data['participantDistrict'] = 1
        participant.data['participantDivision'] = 1
        participant.data['participantCityCorporation'] = 7
        participant.data['participantOrganization'] = participant.faker.company()
        participant.data['participantWard'] = "32"
        participant.data['whichAdministration'] = "CityCorp"
        json = participant.data
        response = self.session.post(
            BASE_URL + 'pdb/api/participants/save',
            json=json
        )
        assert response.status_code == 200
        response = self.session.get(
            BASE_URL + 'pdb/api/participants/' + response.json()["id"],
        )
        loaded = response.json()
        assert loaded["phone"] == json["participantPhone"]
        assert loaded["approvalStatus"] == 1
        assert loaded['citycorporationId'] == 7
        assert loaded['ward'] == "32"

    # def test_save_entry_log(self):
    #     """test if we are saving log in requests
    #     :returns: @todo
    #     """
    #     participant = NewParticipantDistrictCommittee()
    #     json = participant.data
    #     self.session.post(
    #         BASE_URL + 'pdb/api/participants/save',
    #         json=json
    #     )
    #     response = self.session.get(
    #         BASE_URL +
    #         'pdb/api/participantlogs/search/findByParticipantDataLike?search' +
    #         json['participantPhone'])
    #     print(response)
    #     assert response.status_code == 200
    #     loaded = response.json()
    #     phone = loaded["_embedded"][0]["participantData"]["participantPhone"]
    #     assert phone == json["participantPhone"]

unittest.main()
