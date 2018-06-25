from pprint import pprint
import json
import requests
import sys
import unittest
import urllib3
from __tests__.participants import NewParticipantDistrictCommittee
from __tests__.participants import EditingParticipant

BASE_URL = 'https://localhost:8094/'
PART_URL = BASE_URL + 'pdb/api/participants/'
PEND_URL = BASE_URL + 'pdb/api/participants/pending'


class TestParticipantDatabaseSystems(unittest.TestCase):
    """do some testing now"""

    def setUp(self):
        urllib3.disable_warnings(urllib3.exceptions.InsecureRequestWarning)
        self.session_entry = requests.Session()
        self.dummies = []
        self.session_entry.post(
            BASE_URL + 'login',
            data={"username": "entry_raj", "password": "entry"},
            verify=False
        )
        self.session_team = requests.Session()
        self.session_team.post(
            BASE_URL + 'login',
            data={"username": "lipika", "password": "lbpw"},
            verify=False
        )
        self.session_mngt = requests.Session()
        self.session_mngt.post(
            BASE_URL + 'login',
            data={"username": "manager", "password": "manager"},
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
        for dummy in self.dummies:
            url = BASE_URL + 'pdb/api/participants/%s' % dummy
            self.session_entry.delete(url)
        self.session_entry.close()
        self.session_team.close()
        self.session_mngt.close()
        self.session_bari.close()

    def test_logged_in_user(self):
        """check if we have logged in correctly"""
        response = self.session_entry.get(
            BASE_URL + 'pdb/user',
            verify=False
        )
        json = response.json()
        assert json['name'] == 'entry_raj'

    def test_create_new_participant(self):
        """create a participant"""
        participant = NewParticipantDistrictCommittee()
        json = participant.data
        response = self.session_entry.post(
            BASE_URL + 'pdb/api/participants/save',
            json=json
        )
        assert response.status_code == 200
        self.dummies.append(response.json()["id"])
        response = self.session_entry.get(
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
        response = self.session_entry.post(
            BASE_URL + 'pdb/api/participants/save',
            json=json
        )
        response = self.session_entry.get(
            BASE_URL + 'pdb/api/participants/%s' % response.json()["id"],
            verify=False
        )
        participant = EditingParticipant(response.json())
        assert participant.data["userName"] == 'entry_raj'
        assert participant.id == participant.json["participantId"]
        response = self.session_entry.post(
            BASE_URL + 'pdb/api/participants/save?participantId=%s'
            % participant.id,
            json=participant.data
        )
        assert response.status_code == 200
        response = self.session_entry.get(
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
        response = self.session_entry.post(
            BASE_URL + 'pdb/api/participants/save',
            json=json
        )
        assert response.status_code == 200
        response = self.session_entry.get(
            BASE_URL + 'pdb/api/participants/' + response.json()["id"],
        )
        loaded = response.json()
        assert loaded["phone"] == json["participantPhone"]
        assert loaded["approvalStatus"] == 1
        assert loaded['citycorporationId'] == 7
        assert loaded['ward'] == "32"

    def test_with_my_entries(self):
        """load entries made by the current user"""
        url = PART_URL + '?page=0&size=1000'
        response = self.session_entry.get(url)
        assert response.status_code == 200
        data = response.json()['_embedded']['participants']
        for parti in data:
            assert parti['userName'] == 'entry_raj'

    def test_all_participant_list_team_leader(self):
        """
        load all participants belonging to team, regardless approval status
        """
        url = BASE_URL + 'user'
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
        load all participants belonging to multiple team, regardless approval status
        """
        url = BASE_URL + 'user'
        response = self.session_mngt.get(url)
        assert 'ROLE_MANAGER' in response.json()['roles']
        url = PART_URL + '?page=0&size=1000'
        response = self.session_mngt.get(url)
        assert response.json()['_embedded']
        data = response.json()['_embedded']['participants']
        assert data
        for parti in data:
            assert parti['roleName'] in ['ROLE_TEAM_NJSJ',
                                         'ROLE_TEAM_FELLOWSHIP',
                                         'ROLE_TEAM_PARTY_TRAINING',
                                         'ROLE_TEAM_MNE']
            assert parti['approvalStatus'] in [0, 1, 2, 3, 4]

    def test_pending_participant_leader(self):
        """
        load pending participants, make sure team name is same as user and
        approval status is either 1 or 2
        """
        url = BASE_URL + 'user'
        response = self.session_team.get(url)
        assert 'ROLE_PARTICIPANT_TEAM_APPROVAL' in response.json()['roles']
        url = PEND_URL + '?page=0&size=1000'
        response = self.session_team.get(url)
        assert response.status_code == 200
        assert response.json()['_embedded']
        data = response.json()['_embedded']['participants']
        assert data
        for parti in data:
            assert parti['approvalStatus'] in [1, 2]

    def test_pending_participant_for_entry(self):
        """
        test loading pending participants for data entry user, this user can
        only see rejected, new and revised entries in their pending list
        """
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

    def test_filtering_by_event(self):
        """filter by organization"""
        import base64
        import json
        search_param = {
            'events': [
                {"value": 'RTM on Women Issue_Barishal_AL'},
                {"value": 'Women & Youth Conference_Barishal_AL'}
            ]
        }
        search_str = base64.b64encode(
            bytes(
                json.dumps(search_param), 'utf-8')
        ).decode('utf-8')
        url = PART_URL + '?page=0&size=1000&filter=%s' % search_str
        response = self.session_mngt.get(url)
        assert response.status_code == 200
        assert response.json()['_embedded']
        data = response.json()['_embedded']['participants']
        assert data
        for parti in data:
            a1 = parti['eventName'] == search_param['events'][0]['value']
            a2 = parti['eventName'] == search_param['events'][1]['value']
            assert a1 or a2

    def test_filtering_by_event_and_pending(self):
        """filter by organization"""
        import base64
        import json
        search_param = {
            'events': [
                {"value": 'RTM on Women Issue_Barishal_AL'},
                {"value": 'Women & Youth Conference_Barishal_AL'}
            ]
        }
        search_str = base64.b64encode(
            bytes(
                json.dumps(search_param), 'utf-8')
        ).decode('utf-8')
        url = PART_URL + '/pending?page=0&size=1000&filter=%s' % search_str
        response = self.session_mngt.get(url)
        assert response.status_code == 200
        assert response.json()['_embedded']
        data = response.json()['_embedded']['participants']
        assert data
        for parti in data:
            a1 = parti['eventName'] == search_param['events'][0]['value']
            a2 = parti['eventName'] == search_param['events'][1]['value']
            assert a1 or a2
            # manamgement will get participants upto team approved
            assert parti['approvalStatus'] in [0, 1, 2, 3]

    def test_filtering_by_committee(self):
        """filter by committee"""
        import base64
        import json
        search_param = {
            'committees': [
                {"value": 'Ward'},
            ]
        }
        search_str = base64.b64encode(
            bytes(
                json.dumps(search_param), 'utf-8')
        ).decode('utf-8')
        url = PART_URL + '?page=0&size=1000&filter=%s' % search_str
        response = self.session_mngt.get(url)
        assert response.status_code == 200
        assert response.json()['_embedded']
        data = response.json()['_embedded']['participants']
        assert data
        for parti in data:
            assert parti['committeeName'] ==\
                search_param['committees'][0]['value']

    def test_filtering_by_teams_and_pending(self):
        """filter by teams"""
        import base64
        import json
        search_param = {
            'teams': [
                {"value": 'ROLE_TEAM_NJSJ'},
            ]
        }
        search_str = base64.b64encode(
            bytes(
                json.dumps(search_param), 'utf-8')
        ).decode('utf-8')
        url = PART_URL + '/pending?page=0&size=1000&filter=%s' % search_str
        response = self.session_mngt.get(url)
        assert response.status_code == 200
        assert response.json()['_embedded']
        data = response.json()['_embedded']['participants']
        assert data
        for parti in data:
            assert parti['roleName'] == search_param['teams'][0]['value']
            assert parti['approvalStatus'] in [0, 1, 2, 3]

    def test_filtering_by_organizations(self):
        """filter by organization"""
        import base64
        import json
        search_param = {
            'organizations': [
                {"value": 'Bangladesh Awami League'},
            ]
        }
        search_str = base64.b64encode(
            bytes(
                json.dumps(search_param), 'utf-8')
        ).decode('utf-8')
        url = PART_URL + '/pending?page=0&size=1000&filter=%s' % search_str
        response = self.session_mngt.get(url)
        assert response.status_code == 200
        assert response.json()['_embedded']
        data = response.json()['_embedded']['participants']
        assert data
        for parti in data:
            assert parti['organizationName'] ==\
                search_param['organizations'][0]['value']
            assert parti['approvalStatus'] in [0, 1, 2]

    def test_filtering_mixed_queries(self):
        """filter by multiple conditions"""
        import base64
        import json
        search_param = {
            'organizations': [
                {"value": 'Bangladesh Awami League'},
            ],
            'events': [
                {"value": 'Women & Youth Conference_Barishal_AL'},
            ],
            'committees': [
                {"value": 'District'},
            ]
        }
        search_str = base64.b64encode(
            bytes(
                json.dumps(search_param), 'utf-8')
        ).decode('utf-8')
        url = PART_URL + '/?page=0&size=1000&filter=%s' % search_str
        response = self.session_mngt.get(url)
        assert response.status_code == 200
        assert response.json()['_embedded']
        data = response.json()['_embedded']['participants']
        assert data
        assert len(data) == 1
        assert data[0]['organizationName'] == \
            search_param['organizations'][0]['value']

    def test_filtering_month(self):
        """filter by month"""
        # create a participant added a long time ago
        participant = NewParticipantDistrictCommittee()
        participant.data['eventDate'] = '2017-1-4'
        json = participant.data
        response = self.session_entry.post(
            BASE_URL + 'pdb/api/participants/save',
            json=json
        )
        assert response.status_code == 200
        self.dummies.append(response.json()["id"])
        import base64
        import json
        search_param = {
            'eventDate': [
                {"value": '1483207200000:1485885600000'},
            ],
        }
        search_str = base64.b64encode(
            bytes(
                json.dumps(search_param), 'utf-8')
        ).decode('utf-8')
        url = PART_URL + '/?page=0&size=1000&filter=%s' % search_str
        response = self.session_mngt.get(url)
        assert response.status_code == 200
        assert response.json()['_embedded']
        data = response.json()['_embedded']['participants']
        assert data
        assert len(data) == 1
        # 2018-04-03T00:00:00.000+0000
        assert data[0]['eventDate'] == '2017-01-04T00:00:00.000+0000'

    def test_patching_participant(self):
        """patch a participant"""
        # create a participant added a long time ago
        participant = NewParticipantDistrictCommittee()
        participant.data['eventDate'] = '2017-1-4'
        pdata = participant.data
        response = self.session_entry.post(
            BASE_URL + 'pdb/api/participants/save',
            json=pdata,
        )
        assert response.status_code == 200
        pid = response.json()["id"]
        self.dummies.append(pid)
        url = "https://localhost:8094/pdb/api/participants/" + pid
        response = self.session_entry.patch(
            url, data=json.dumps({'approvalStatus': 4}),
            headers={
                'Content-Type': 'application/json'
            })
        assert response.status_code == 200
        response = self.session_entry.get(url, data={'approvalStatus': 4})
        assert response.json()["approvalStatus"] == 4


unittest.main()
