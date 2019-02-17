import os
import json
from os.path import dirname

import requests
import unittest
import urllib3
try:
    from ftest.create_dummy_users import ParticipantCreateHelper
    from ftest.common import BASE_URL
except ModuleNotFoundError:
    from create_dummy_users import ParticipantCreateHelper
    from common import BASE_URL


def compare_results(url, for_whom, count):
    result = []
    for entry in count:
        k = entry.split(' ')
        k.append(count[entry])
        result.append(
            dict(
                zip(['roleName', 'gender', 'party.name', 'count'], k)
            )
        )
    resp = for_whom.get(url)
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


class UserRelevantParticipant(object):

    def __init__(self, user, password, team, region):
        self.session = requests.Session()
        self.user = user
        self.password = password
        self.team = team
        self.region = region

    def login(self):
        self.session.post(
            BASE_URL + 'login',
            data={"username": self.user, "password": self.password},
            verify=False
        )

    def __del__(self):
        self.session.close()


class BaseTestClass(unittest.TestCase):
    """
    base test class
    """

    phelper: ParticipantCreateHelper

    def create_and_count(self, pt, count, n=5, by_whom=None):
        """create data and count"""
        if by_whom:
            resps = self.phelper.create_participants(by_whom, n, pt)
        else:
            resps = self.phelper.create_participants(self.session_dhak, n, pt)
        parties = {1201: 'AL', 1251: 'BNP', 1301: 'JP', 1351: 'NonParty',
                   1352: 'WPB', 1353: 'JASAD', 1354: 'CPB'}
        for resp in resps:
            t = resp[1].data['participantRoleName']
            p = parties[resp[1].data['participantPartyId']]
            g = resp[1].data['participantGender']
            try:
                count['%s %s %s' % (t, g, p)] += 1
            except KeyError:
                count['%s %s %s' % (t, g, p)] = 1

    def setUp(self):
        urllib3.disable_warnings(urllib3.exceptions.InsecureRequestWarning)
        self.session_dhak = requests.Session()
        self.phelper = ParticipantCreateHelper(BASE_URL)
        self.session_dhak.post(
            BASE_URL + 'login',
            data={"username": "region_dhak", "password": "khad_entry"},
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
        self.session_admin = requests.Session()
        self.session_admin.post(
            BASE_URL + 'login',
            data={"username": "admin", "password": "WmQKRL64fqfqmN2uCfC"},
            verify=False
        )
        self.session_wyc_bari = requests.Session()
        self.session_wyc_bari.post(
            BASE_URL + 'login',
            data={"username": "rc_bari", "password": "irab_wyc"},
            verify=False
        )
        self.session_wyc_dhak = requests.Session()
        self.session_wyc_dhak.post(
            BASE_URL + 'login',
            data={"username": "rc_dhak", "password": "kahd_wyc"},
            verify=False
        )

    def tearDown(self):
        """close stuffs"""
        self.session_dhak.close()
        self.session_team.close()
        self.session_mngt.close()
        self.session_bari.close()
        path = dirname(__file__)
        os.system(f'{path}/clean_test_data > /dev/null')

    def create_event_data_for_reporting(self):
        pt_1 = {'participantRoleName': 'ROLE_TEAM_NJSJ', 'eventName': 'Event 01', 'participantGender': 'Male',
                'participantPartyId': 1201, 'eventDate': '2017-1-4'}
        self.phelper.create_participants(self.session_dhak, 4, data=pt_1)
        pt_1['participantGender'] = 'Female'
        self.phelper.create_participants(self.session_dhak, 3, data=pt_1)
        pt_2 = {'participantRoleName': 'ROLE_TEAM_NJSJ', 'eventName': 'Event 02', 'participantGender': 'Male',
                'participantPartyId': 1251, 'eventDate': '2017-1-4'}
        self.phelper.create_participants(self.session_dhak, 2, data=pt_2)
        pt_2['participantGender'] = 'Female'
        self.phelper.create_participants(self.session_dhak, 4, data=pt_2)
        pt_3 = {'participantRoleName': 'ROLE_TEAM_NJSJ', 'eventName': 'Event 03', 'participantGender': 'Male',
                'participantPartyId': 1301, 'eventDate': '2017-1-4'}
        self.phelper.create_participants(self.session_dhak, 3, data=pt_3)
        pt_3['participantGender'] = 'Female'
        self.phelper.create_participants(self.session_dhak, 3, data=pt_3)
        pt_4 = {'participantRoleName': 'ROLE_TEAM_NJSJ', 'eventName': 'Event 04', 'participantGender': 'Male',
                'participantPartyId': 1351, 'eventDate': '2017-1-4'}
        self.phelper.create_participants(self.session_dhak, 3, data=pt_4)
        pt_4['participantGender'] = 'Female'
        self.phelper.create_participants(self.session_dhak, 1, data=pt_4)
        pt_5 = {'participantRoleName': 'ROLE_TEAM_NJSJ', 'eventName': 'Event 05', 'participantGender': 'Male',
                'participantPartyId': 1352, 'eventDate': '2017-1-4'}
        self.phelper.create_participants(self.session_dhak, 3, data=pt_5)
        pt_5['participantGender'] = 'Female'
        self.phelper.create_participants(self.session_dhak, 1, data=pt_5)
        pt_6 = {'participantRoleName': 'ROLE_TEAM_NJSJ', 'eventName': 'Event 06', 'participantGender': 'Male',
                'participantPartyId': 1353, 'eventDate': '2017-1-4'}
        self.phelper.create_participants(self.session_dhak, 3, data=pt_6)
        pt_6['participantGender'] = 'Female'
        self.phelper.create_participants(self.session_dhak, 2, data=pt_6)
