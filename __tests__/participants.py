import faker
import datetime
from dateutil import parser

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

