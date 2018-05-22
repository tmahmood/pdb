import requests
import urllib3

import unittest
import faker
import datetime
from dateutil import parser


BASE_URL = 'https://localhost:8094/'
_BASE_URL = 'https://106.187.49.19:8094/'


class EditingParticipant(object):
    """docstring for EditingParticipant"""
    def __init__(self, json):
        super(EditingParticipant, self).__init__()
        self.json = json
        self.id = json["participantId"]
        self.data = {}
        self.data['eventName'] = json['eventName']
        self.data['eventDate'] = datetime.datetime.strftime(
            parser.parse(json['eventDate']),
            "%Y-%m-%d")
        self.data['participantName'] = json['name']
        self.data['participantDesignation'] = json['designationName']
        self.data['participantEmail'] = json['email']
        self.data['participantPhone'] = json['phone']
        self.data['participantGender'] = json['gender']
        self.data['participantAge'] = json['age']
        self.data['participantPartyId'] = json['partyId']
        self.data['participantOrganization'] = json['organizationName']
        self.data['participantCommittee'] = json['committeeName']
        self.data['participantWhichCommittee'] = None
        self.data['participantDivision'] = json['divisionId']
        self.data['participantDistrict'] = json['districtId']
        self.data['participantUpazila'] = json['upazilaId']
        self.data['whichAdministration'] = None
        self.data['participantMunicipality'] = json['municipalityId']
        self.data['participantCityCorporation'] = json['citycorporationId']
        self.data['participantUnion'] = json['unionId']
        self.data['participantRoleName'] = json['roleName']
        self.data['participantThana'] = json['thanaId']
        self.data['participantWard'] = json['ward']
        self.data['userName'] = json['userName']
        

class NewParticipantDistrictCommittee:
    def __init__(self):
        super(NewParticipantDistrictCommittee, self).__init__()
        self.data = {}
        fake = faker.Faker()
        self.data['eventName'] = ' '.join(fake.words())
        self.data['eventDate'] = datetime.datetime.strftime(
                            fake.past_datetime(start_date="-190d", tzinfo=None),
                            "%Y-%m-%d")
        self.data['participantName'] = fake.first_name()
        self.data['participantDesignation'] = fake.job()
        self.data['participantEmail'] = None
        self.data['participantPhone'] = fake.numerify('##########')
        self.data['participantGender'] = fake.word(["Male", "Female"])
        self.data['participantAge'] = fake.random_number(2, fix_len=True)
        self.data['participantPartyId'] = fake.random_element([1201, 1251, 1301])
        self.data['participantOrganization'] = fake.company()
        self.data['participantCommittee'] = 'District'
        self.data['participantWhichCommittee'] = None
        self.data['participantDivision'] = 1
        self.data['participantDistrict'] = 1
        self.data['participantUpazila'] = None
        self.data['whichAdministration'] = None
        self.data['participantMunicipality'] = None
        self.data['participantCityCorporation'] = None
        self.data['participantUnion'] = None
        self.data['participantRoleName'] = 'ROLE_TEAM_NJSJ'
        self.data['participantThana'] = None
        self.data['participantWard'] = None
        self.faker = fake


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
