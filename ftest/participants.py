import datetime
import random

import faker
from dateutil import parser


def set_event_date(date_str):
    return datetime.datetime.strftime(
        parser.parse(date_str),
        "%Y-%m-%d")


class EditingParticipant(object):
    """docstring for EditingParticipant"""
    def __init__(self, json):
        super(EditingParticipant, self).__init__()
        self.json = json
        self.id = json["participantId"]
        self.event_data = {'eventName': json['eventName'], 'eventDate': set_event_date(json['eventDate']),
                           'eventEndDate': set_event_date(json['eventEndDate']),}
        self.data = {'participantName': json['name'], 'participantDesignation': json['designationName'],
                     'participantEmail': json['email'], 'participantPhone': json['phone'],
                     'participantGender': json['gender'], 'participantAge': json['age'],
                     'participantPartyId': json['partyId'], 'participantOrganization': json['organizationName'],
                     'participantCommittee': json['committeeName'], 'participantWhichCommittee': None,
                     'participantDivision': json['divisionId'], 'participantDistrict': json['districtId'],
                     'participantUpazila': json['upazilaId'], 'whichAdministration': None,
                     'participantMunicipality': json['municipalityId'],
                     'participantCityCorporation': json['citycorporationId'], 'participantUnion': json['unionId'],
                     'participantRoleName': json['roleName'], 'participantThana': json['thanaId'],
                     'participantWard': json['ward'], 'userName': json['userName']}


class NewParticipantDistrictCommittee:
    def __init__(self):
        super(NewParticipantDistrictCommittee, self).__init__()
        self.event_data = {}
        self.data = {}
        fake = faker.Faker()
        self.event_data['eventName'] = ' '.join(fake.words())
        self.event_data['eventDate'] = datetime.datetime.strftime(
            fake.past_datetime(start_date="-190d", tzinfo=None),
            "%Y-%m-%d"
        )
        self.event_data['eventEndDate'] = datetime.datetime.strftime(
            fake.past_datetime(start_date="-160d", tzinfo=None),
            "%Y-%m-%d"
        )
        self.data['participantName'] = fake.first_name()
        self.data['participantDesignation'] = fake.job()
        self.data['participantEmail'] = None
        self.data['participantPhone'] = fake.numerify('###########')
        self.data['participantGender'] = fake.word(["Male", "Female"])
        self.data['participantAge'] = random.randint(18, 75)
        self.data['participantPartyId'] = fake.random_element([1201, 1251, 1301, 1352, 1352, 1353])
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

