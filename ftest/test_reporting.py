import json

from ftest import PART_URL

try:
    from ftest.base_test_class import BaseTestClass
except ImportError:
    from base_test_class import BaseTestClass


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
        jsn, result_str = compare_results(url, self.session_mngt, count)
        self.assertEqual(jsn, result_str)

    def create_event_data_for_reporting(self):
        pt_1 = {'participantRoleName': 'ROLE_TEAM_NJSJ', 'eventName': 'Event 01', 'participantGender': 'Male',
                'participantPartyId': 1201, 'eventDate': '2017-1-4'}
        self.phelper.create_participants(self.session_entry, 7, data=pt_1)
        pt_1['participantGender'] = 'Female'
        self.phelper.create_participants(self.session_entry, 5, data=pt_1)

        pt_2 = {'participantRoleName': 'ROLE_TEAM_NJSJ', 'eventName': 'Event 02', 'participantGender': 'Male',
                'participantPartyId': 1251, 'eventDate': '2017-1-4'}
        self.phelper.create_participants(self.session_entry, 2, data=pt_2)
        pt_2['participantGender'] = 'Female'
        self.phelper.create_participants(self.session_entry, 6, data=pt_2)

        pt_3 = {'participantRoleName': 'ROLE_TEAM_NJSJ', 'eventName': 'Event 03', 'participantGender': 'Male',
                'participantPartyId': 1201, 'eventDate': '2017-1-4'}
        self.phelper.create_participants(self.session_entry, 4, data=pt_3)
        pt_3['participantGender'] = 'Female'
        self.phelper.create_participants(self.session_entry, 3, data=pt_3)

        pt_4 = {'participantRoleName': 'ROLE_TEAM_NJSJ', 'eventName': 'Event 04', 'participantGender': 'Male',
                'participantPartyId': 1251, 'eventDate': '2017-1-4'}
        self.phelper.create_participants(self.session_entry, 4, data=pt_4)
        pt_4['participantGender'] = 'Female'
        self.phelper.create_participants(self.session_entry, 1, data=pt_4)

    def test_reporting_by_event_monthly_for_team(self):
        # find result
        self.maxDiff = None
        expected_result = [
            {"count": 5, "eventName": "Event 01", "gender": "Female", "party.name": "AL",  "roleName": "ROLE_TEAM_NJSJ"},
            {"count": 7, "eventName": "Event 01", "gender": "Male", "party.name": "AL",    "roleName": "ROLE_TEAM_NJSJ"},
            {"count": 6, "eventName": "Event 02", "gender": "Female", "party.name": "BNP", "roleName": "ROLE_TEAM_NJSJ"},
            {"count": 2, "eventName": "Event 02", "gender": "Male", "party.name": "BNP",   "roleName": "ROLE_TEAM_NJSJ"},
            {"count": 3, "eventName": "Event 03", "gender": "Female", "party.name": "AL",  "roleName": "ROLE_TEAM_NJSJ"},
            {"count": 4, "eventName": "Event 03", "gender": "Male", "party.name": "AL",    "roleName": "ROLE_TEAM_NJSJ"},
            {"count": 1, "eventName": "Event 04", "gender": "Female", "party.name": "BNP", "roleName": "ROLE_TEAM_NJSJ"},
            {"count": 4, "eventName": "Event 04", "gender": "Male", "party.name": "BNP",   "roleName": "ROLE_TEAM_NJSJ"},
        ]
        self.create_event_data_for_reporting()
        url = PART_URL + 'report?month=1483207200000'
        result = self.session_mngt.get(url).json()
        print(result)

        url = PART_URL + 'teamReport?month=1483207200000'
        result = self.session_mngt.get(url).json()
        self.assertListEqual(result, expected_result)




    def test_reporting_by_month_for_entry(self):
        url = PART_URL + 'report?month=1483207200000'
        count_se = {}
        pt_1 = {'participantRoleName': 'ROLE_TEAM_MNE', 'eventDate': '2017-1-4'}
        pt_2 = {'participantRoleName': 'ROLE_TEAM_NJSJ', 'eventDate': '2017-1-15'}
        pt_3 = {'participantRoleName': 'ROLE_TEAM_FELLOWSHIP', 'eventDate': '2017-1-08'}
        pt_4 = {'participantRoleName': 'ROLE_TEAM_PARTY_TRAINING', 'eventDate': '2017-1-20'}
        self.__create_and_count(pt_1, count_se, by_whom=self.session_entry)
        self.__create_and_count(pt_2, count_se, by_whom=self.session_entry)
        self.__create_and_count(pt_3, count_se, by_whom=self.session_entry)
        self.__create_and_count(pt_4, count_se, by_whom=self.session_entry)
        count_rb = {}
        self.__create_and_count(pt_1, count_rb, by_whom=self.session_bari)
        self.__create_and_count(pt_2, count_rb, by_whom=self.session_bari)
        self.__create_and_count(pt_3, count_rb, by_whom=self.session_bari)
        self.__create_and_count(pt_4, count_rb, by_whom=self.session_bari)
        jsn, result_str = compare_results(url, self.session_entry, count_se)
        self.assertEqual(jsn, result_str)
        jsn, result_str = compare_results(url, self.session_bari, count_rb)
        self.assertEqual(jsn, result_str)


