from collections import defaultdict, OrderedDict
import faker
import json
import os
import requests
import unittest
import urllib3
import base64
from __tests__.create_dummy_users import ParticipantCreateHelper
from __tests__.participants import EditingParticipant

BASE_URL = 'https://localhost:8094/'
PART_URL = BASE_URL + 'api/participants/'
PEND_URL = BASE_URL + 'api/participants/pending'
APRV_URL = BASE_URL + 'api/approvals/'
EVNT_URL = BASE_URL + 'api/events/'


def build_search_str(search_param):
    """build filter"""
    return base64.b64encode(
        bytes(
            json.dumps(search_param), 'utf-8')
    ).decode('utf-8')


class BaseTestClass(unittest.TestCase):
    """
    base test class
    """

    def setUp(self):
        urllib3.disable_warnings(urllib3.exceptions.InsecureRequestWarning)
        self.session_entry = requests.Session()
        self.phelper = ParticipantCreateHelper(BASE_URL)
        self.session_entry.post(
            BASE_URL + 'login',
            data={"username": "entry_raj", "password": "entry"},
            verify=False
        )
        self.session_team = requests.Session()
        self.session_team.post(
            BASE_URL + 'login',
            data={"username": "lipika", "password": "TUqd6Nxz82Ja"},
            verify=False
        )
        self.session_mngt = requests.Session()
        self.session_mngt.post(
            BASE_URL + 'login',
            data={"username": "manager", "password": "F4R2uunztGLGikY8iDb"},
            verify=False
        )
        self.session_bari = requests.Session()
        self.session_bari.post(
            BASE_URL + 'login',
            data={"username": "region_bari", "password": "irab_entry"},
            verify=False
        )

    def tearDown(self):
        """close stuffs"""
        self.session_entry.close()
        self.session_team.close()
        self.session_mngt.close()
        self.session_bari.close()
        os.system('__tests__/clean_test_data > /dev/null')

    def test_logged_in_user(self):
        """check if we have logged in correctly"""
        response = self.session_entry.get(
            BASE_URL + 'user',
            verify=False
        )
        json_data = response.json()
        self.assertEqual(json_data['name'], 'entry_raj')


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
        # manamgement will get participants upto team approved
        # search pending data from management, which now should be 10
        pat = response.json()['_embedded']['participants']
        assert len(pat) == 30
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
        assert response.status_code == 200
        jsn = response.json()
        assert '_embedded' in jsn
        data = jsn['_embedded']['participants']
        assert len(data) == 10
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
        assert response.status_code == 200
        # after aproval, pending page should not return any data
        response = self.session_team.get(url)
        assert response.status_code == 200
        # no data here
        assert '_embedded' not in response.json()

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
        assert response.status_code == 200
        assert '_embedded' not in response.json()
        # Now approve
        approve_url = PART_URL + 'approveAll'
        response = self.session_team.post(
            approve_url,
            data=json.dumps(self.phelper.dummies),
            headers={
                'Content-Type': 'application/json'
            }
        )
        assert response.status_code == 200
        # manamgement will get participants upto team approved
        # search pending data from management, which now should be 10
        response = self.session_mngt.get(url)
        assert response.status_code == 200
        data = response.json()['_embedded']['participants']
        assert len(data) == 10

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
                parti['districtId'],
                search_param['districts'][0]['value']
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
        assert response.status_code == 200
        assert '_embedded' in response.json()
        data = response.json()['_embedded']['participants']
        assert data
        assert len(data) == 5
        for parti in data:
            assert parti['organizationName'] ==\
                search_param['organizations'][0]['value']
            assert parti['approvalStatus'] == 1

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
        assert response.status_code == 200
        assert '_embedded' in response.json()
        data = response.json()['_embedded']['participants']
        assert data
        assert len(data) == 5

    def test_filtering_by_day(self):
        """filter by month"""
        # create a participant added a long time ago
        response, _, _ = self.phelper.create_a_participant(
            self.session_entry,
            {'eventDate': '2017-1-8'}
        )
        response = self.session_mngt.get(PART_URL)
        response = self.phelper.create_participants(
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
        assert response.status_code == 200
        assert '_embedded' in response.json()
        data = response.json()['_embedded']['participants']
        assert data
        assert len(data) == 1
        # 2018-04-03T00:00:00.000+0000
        assert data[0]['eventDate'] == '2017-01-08T00:00:00.000+0000'

    def test_filtering_by_range(self):
        """filter by month"""
        # create a participant added a long time ago
        # 'eventDateStart': '1483207200000:1485885600000',
        response = self.phelper.create_participants(
            self.session_entry, n=2, data={'eventDate': '2017-1-3'})
        response = self.phelper.create_participants(
            self.session_entry, n=4, data={'eventDate': '2017-1-2'})
        response = self.phelper.create_participants(
            self.session_entry, n=4, data={'eventDate': '2017-1-1'})
        response = self.phelper.create_participants(
            self.session_entry, n=4, data={'eventDate': '2017-1-8'})
        search_param = {
            'eventDateStart': '1483207200000',
            'eventDateEnd': '1483466400000',
        }
        search_str = build_search_str(search_param)
        url = PART_URL + '/?page=0&size=1000&filter=%s' % search_str
        response = self.session_mngt.get(url)
        assert response.status_code == 200
        assert '_embedded' in response.json()
        data = response.json()['_embedded']['participants']
        assert len(data) == 10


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
        assert loaded['dateCreated']

    def test_create_new_participant(self):
        """create a participant"""
        response, participant, _ = self.phelper.create_a_participant(
            self.session_entry
        )
        response = self.session_entry.get(
            BASE_URL + 'api/participants/' + response.json()["id"],
        )
        loaded = response.json()
        assert loaded["phone"] == participant.data["participantPhone"]
        assert loaded["approvalStatus"] == 1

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
        assert loaded["partyName"] == 'NonParty'
        assert loaded["phone"] == participant.data["participantPhone"]
        assert loaded["approvalStatus"] == 1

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
        assert response.status_code == 200
        response = self.session_entry.get(
            BASE_URL + 'api/participants/%s' % participant.id,
        )
        loaded = response.json()
        assert loaded["phone"] == participant.data["participantPhone"]
        assert loaded["approvalStatus"] == 2
        assert loaded['dateUpdated']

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
        assert loaded["phone"] == participant.data["participantPhone"]
        assert loaded["approvalStatus"] == 1
        assert loaded['citycorporationId'] == 7
        assert loaded['ward'] == "32"


class TestListingParticipants(BaseTestClass):
    """do some testing now"""

    def test_patching_participant(self):
        """patch a participant"""
        # create a participant added a long time ago
        response, _, pid = self.phelper.create_a_participant(
            self.session_entry,
            {'eventDate': '2017-1-4'}
        )
        url = BASE_URL + "api/participants/" + pid
        response = self.session_entry.patch(
            url, data=json.dumps({'approvalStatus': 4}),
            headers={
                'Content-Type': 'application/json'
            })
        assert response.status_code == 200
        response = self.session_entry.get(url, data={'approvalStatus': 4})
        assert response.json()["approvalStatus"] == 4

    def test_all_participants(self):
        """load entries made by the current user"""
        self.phelper.create_participants(self.session_entry, n=10)
        url = PART_URL + '?page=0&size=1000'
        response = self.session_mngt.get(url)
        assert response.status_code == 200
        assert '_embedded' in response.json()
        data = response.json()['_embedded']['participants']
        assert len(data) == 10

    def test_with_my_entries(self):
        """load entries made by the current user"""
        self.phelper.create_participants(self.session_entry, n=10)
        url = PART_URL + '?page=0&size=1000'
        response = self.session_entry.get(url)
        assert response.status_code == 200
        data = response.json()['_embedded']['participants']
        for parti in data:
            assert parti['userName'] == 'entry_raj'

    def test_all_participant_list_team_leader(self):
        """load all participants belonging to team,
        regardless approval status"""
        # create test data
        self.phelper.create_participants_for_team(
            self.session_entry,
            'ROLE_TEAM_NJSJ', n=10)
        url = BASE_URL + 'user'
        # find user role
        response = self.session_team.get(url)
        assert 'ROLE_PARTICIPANT_TEAM_APPROVAL' in response.json()['roles']
        url = PART_URL + '?page=0&size=1000'
        response = self.session_team.get(url)
        assert response.json()['_embedded']
        data = response.json()['_embedded']['participants']
        assert data
        for parti in data:
            assert parti['roleName'] == 'ROLE_TEAM_NJSJ'
            assert parti['approvalStatus'] in [0, 1, 2, 3, 4]

    def test_all_participant_list_manager(self):
        """
        load all participants belonging to multiple team, regardless
        approval status
        """
        responses = self.phelper.create_participants(self.session_entry, n=30)
        for _, _, pid in responses:
            approve = PART_URL + pid + '/good'
            self.session_team.get(approve)
        url = BASE_URL + 'user'
        response = self.session_mngt.get(url)
        assert 'ROLE_MANAGER' in response.json()['roles']
        url = PART_URL + '?page=0&size=1000'
        response = self.session_mngt.get(url)
        assert '_embedded' in response.json()
        data = response.json()['_embedded']['participants']
        assert len(data) == 30
        for parti in data:
            assert parti['roleName'] in ['ROLE_TEAM_NJSJ',
                                         'ROLE_TEAM_FELLOWSHIP',
                                         'ROLE_TEAM_PARTY_TRAINING',
                                         'ROLE_TEAM_MNE']
            assert parti['approvalStatus'] in [0, 1, 2, 3, 4]


class TestListingPendingParticipants(BaseTestClass):
    """do some testing now"""

    def test_pending_participants_by_teams(self):
        """newly/rptsed entries"""
        self.phelper.create_participants_for_team(
            self.session_entry, 'ROLE_TEAM_NJSJ', n=5)
        self.phelper.create_participants_for_team(
            self.session_entry, 'ROLE_TEAM_MNE', n=5)
        self.phelper.create_participants_for_team(
            self.session_entry, 'ROLE_TEAM_FELLOWSHIP', n=5)
        search_param = {
            'teams': [
                {"value": 'ROLE_TEAM_NJSJ'},
            ],
            'userName': [
                {"value": 'entry_raj'},
            ]
        }
        # build URLs
        search_str = build_search_str(search_param)
        url = PART_URL + '/pending?page=0&size=1000'
        all_url = PART_URL + '?page=0&size=1000'
        search_url = PART_URL + '?page=0&size=1000&filter=%s' % search_str
        # see data for team
        response = self.session_team.get(url)
        assert response.status_code == 200
        assert response.json()['_embedded']
        data = response.json()['_embedded']['participants']
        assert data
        assert len(data) == 5
        # see data for manager
        response = self.session_mngt.get(all_url)
        assert response.status_code == 200
        assert '_embedded' in response.json()
        data = response.json()['_embedded']['participants']
        assert data
        assert len(data) == 15
        response = self.session_mngt.get(search_url)
        assert response.status_code == 200
        assert response.json()['_embedded']
        data = response.json()['_embedded']['participants']
        assert data
        assert len(data) == 5
        for parti in data:
            assert parti['roleName'] == search_param['teams'][0]['value']
            assert parti['userName'] == search_param['userName'][0]['value']
            assert parti['approvalStatus'] in [1, 2]

    def test_pending_participant_for_management(self):
        """pending participants approved by teams"""
        responses = self.phelper.create_participants(self.session_entry, n=10)
        for res, p, pid in responses:
            approve = PART_URL + pid + '/good'
            self.session_team.get(approve)
        search_param = {
            'userName': [
                {"value": 'entry_raj'},
            ]
        }
        search_str = build_search_str(search_param)
        url = PART_URL + '/pending?page=0&size=1000&filter=%s' % search_str
        response = self.session_mngt.get(url)
        assert response.status_code == 200
        assert response.json()['_embedded']
        data = response.json()['_embedded']['participants']
        assert data
        assert len(data) == 10
        for parti in data:
            assert parti['approvalStatus'] == 3

    def test_pending_participant_listing(self):
        """
        load pending participants, make sure team name is same as user and
        approval status is either 1 or 2
        """
        self.phelper.create_participants_for_team(
            self.session_entry, 'ROLE_TEAM_NJSJ', n=10)
        url = BASE_URL + 'user'
        response = self.session_team.get(url)
        assert 'ROLE_PARTICIPANT_TEAM_APPROVAL' in response.json()['roles']
        url = PEND_URL + '?page=0&size=1000'
        response = self.session_team.get(url)
        assert response.status_code == 200
        assert '_embedded' in response.json()
        data = response.json()['_embedded']['participants']
        assert data
        for parti in data:
            assert parti['approvalStatus'] in [1, 2]

    def test_pending_participant_for_entry(self):
        """
        test loading pending participants for data entry user, this user can
        only see rejected, new and rptsed entries in their pending list
        """
        self.phelper.create_participants(self.session_bari, n=10)
        url = BASE_URL + 'user'
        response = self.session_bari.get(url)
        assert 'ROLE_DATA_ENTRY' in response.json()['roles']
        url = PEND_URL + '?page=0&size=1000'
        response = self.session_bari.get(url)
        assert response.status_code == 200
        assert response.json()['_embedded']
        data = response.json()['_embedded']['participants']
        assert data
        for parti in data:
            assert parti['approvalStatus'] in [0, 1, 2]


class TestApprovingParticipants(BaseTestClass):
    """do some testing now"""

    def test_approving_single_participant(self):
        """approve participants"""
        response, p, pid = self.phelper.create_a_participant(
            self.session_entry)
        approve = PART_URL + pid + '/good'
        # approve it
        response = self.session_team.get(approve)
        assert response.status_code == 202
        json_d = response.json()
        assert json_d == 'Success'  # team approved
        #
        response = self.session_mngt.get(approve)
        json_d = response.json()
        assert response.status_code == 202
        assert json_d == 'Success'  # team approved
        response = self.session_team.get(PART_URL + pid)
        assert response.json()['approvalStatus'] == 4

    def test_approving_multiple_participants(self):
        """approve multiple participants at once"""
        self.phelper.create_participants(self.session_entry, 5)
        approve_url = PART_URL + 'approveAll'
        response = self.session_team.post(
            approve_url,
            data=json.dumps(self.phelper.dummies),
            headers={
                'Content-Type': 'application/json'
            }
        )
        assert response.status_code == 200
        url = PART_URL + '/?page=0&size=1000'
        response = self.session_mngt.get(url)
        assert response.status_code == 200
        assert '_embedded' in response.json()
        data = response.json()['_embedded']['participants']
        assert data
        assert len(data) == 5

    def test_participant_rejection(self):
        """reject participant with note"""
        response, p, pid = self.phelper.create_a_participant(
            self.session_entry)
        url = APRV_URL + 'update'
        data = dict(
            zip([int(pid)], [{'rejected': {
                'ward': 'Check WRD',
                'gender': 'Check GNDR'

            }}]))
        response = self.session_team.post(
            url, json.dumps(data),
            headers={
                'Content-Type': 'application/json'
            })
        jdata = response.json()
        assert jdata
        assert pid in jdata
        for note_id in jdata:
            url = '%s%s' % (APRV_URL, jdata[note_id])
            response = self.session_mngt.get(url)
            assert response.status_code == 200
            note_data = response.json()
            assert note_data['note'] in ['Check WRD', 'Check GNDR']
            note_data['fieldName'] in ['ward', 'gender']

    def test_approval_notes(self):
        """we need better way to handle rejections (LOL)"""
        pass


class TestReporting(BaseTestClass):
    """do some testing now"""

    def __create_and_count(self, pt, count, n=5, by_whom=None):
        """create data and count"""
        if by_whom:
            resps = self.phelper.create_participants(by_whom, n, pt)
        else:
            resps = self.phelper.create_participants(self.session_entry, n, pt)
        parties = {1201: 'AL', 1251: 'BNP', 1301: 'JP', 1351: 'NonParty'}
        for resp in resps:
            t = resp[1].data['participantRoleName']
            p = parties[resp[1].data['participantPartyId']]
            g = resp[1].data['participantGender']
            try:
                count['%s %s %s' % (t, g, p)] += 1
            except KeyError:
                count['%s %s %s' % (t, g, p)] = 1

    def test_reporting_by_month_for_manager(self):
        url = PART_URL + 'report?month=1483207200000'
        pt_1 = {'participantRoleName': 'ROLE_TEAM_MNE',
                'eventDate': '2017-1-4'}
        pt_2 = {'participantRoleName': 'ROLE_TEAM_NJSJ',
                'eventDate': '2017-1-15'}
        pt_3 = {'participantRoleName': 'ROLE_TEAM_FELLOWSHIP',
                'eventDate': '2017-1-08'}
        pt_4 = {'participantRoleName': 'ROLE_TEAM_PARTY_TRAINING',
                'eventDate': '2017-1-20'}
        count = {}
        self.__create_and_count(pt_1, count)
        self.__create_and_count(pt_2, count)
        self.__create_and_count(pt_3, count)
        self.__create_and_count(pt_4, count)
        pt_5 = {'participantRoleName': 'ROLE_TEAM_PARTY_TRAINING',
                'eventDate': '2018-2-20'}
        self.phelper.create_participants(self.session_entry, 5, pt_5)
        jsn, result_str = self.__compare_results(url, self.session_mngt, count)
        self.assertEqual(jsn, result_str)

    def test_reporting_by_month_for_entry(self):
        url = PART_URL + 'report?month=1483207200000'
        count_se = {}
        pt_1 = {'participantRoleName': 'ROLE_TEAM_MNE',
                'eventDate': '2017-1-4'}
        pt_2 = {'participantRoleName': 'ROLE_TEAM_NJSJ',
                'eventDate': '2017-1-15'}
        pt_3 = {'participantRoleName': 'ROLE_TEAM_FELLOWSHIP',
                'eventDate': '2017-1-08'}
        pt_4 = {'participantRoleName': 'ROLE_TEAM_PARTY_TRAINING',
                'eventDate': '2017-1-20'}
        self.__create_and_count(pt_1, count_se, by_whom=self.session_entry)
        self.__create_and_count(pt_2, count_se, by_whom=self.session_entry)
        self.__create_and_count(pt_3, count_se, by_whom=self.session_entry)
        self.__create_and_count(pt_4, count_se, by_whom=self.session_entry)
        count_rb = {}
        self.__create_and_count(pt_1, count_rb, by_whom=self.session_bari)
        self.__create_and_count(pt_2, count_rb, by_whom=self.session_bari)
        self.__create_and_count(pt_3, count_rb, by_whom=self.session_bari)
        self.__create_and_count(pt_4, count_rb, by_whom=self.session_bari)
        jsn, result_str = self.__compare_results(
            url, self.session_entry, count_se)
        self.assertEqual(jsn, result_str)
        jsn, result_str = self.__compare_results(
            url, self.session_bari, count_rb)
        self.assertEqual(jsn, result_str)

    def __compare_results(self, url, forwhom, count):
        result = []
        for entry in count:
            k = entry.split(' ')
            k.append(count[entry])
            result.append(
                dict(
                    zip(['roleName', 'gender', 'party.name', 'count'], k)
                )
            )
        resp = forwhom.get(url)
        result.sort(key=lambda x: x['party.name'])
        result.sort(key=lambda x: x['roleName'])
        result.sort(key=lambda x: x['gender'])
        result_str = json.dumps(result, sort_keys=True)
        jsn = resp.json()
        jsn.sort(key=lambda x: x['party.name'])
        jsn.sort(key=lambda x: x['roleName'])
        jsn.sort(key=lambda x: x['gender'])
        jsn = json.dumps(jsn, sort_keys=True)
        return jsn, result_str


class TestEventListing(BaseTestClass):

    def test_filtering_by_date_range(self):
        """filter event by date range"""
        # create participants for 2 events in same month
        self.phelper.create_participants(
            self.session_entry,
            n=2,
            data={'eventName': 'Event032', 'eventDate': '2018-3-4'}
        )
        self.phelper.create_participants(
            self.session_entry,
            n=2,
            data={'eventName': 'Event043', 'eventDate': '2018-3-10'}
        )
        self.phelper.create_participants(
            self.session_entry,
            n=2,
            data={'eventName': 'Event049', 'eventDate': '2018-5-10'}
        )
        response = self.session_mngt.get(EVNT_URL)
        url = EVNT_URL + 'search/forDateRange?startDate=2018-3-4&endDate=2018-3-10'
        response = self.session_mngt.get(url)
        self.assertEqual(response.status_code, 200)
        self.assertIn('_embedded', response.json())
        data = response.json()['_embedded']['events']
        self.assertIsNotNone(data)
        self.assertEqual(len(data), 2)


if __name__ == "__main__":
    unittest.main()
