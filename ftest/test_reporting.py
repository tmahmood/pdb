import json


try:
    from ftest.base_test_class import BaseTestClass, compare_results
    from ftest.common import PART_URL
except ImportError:
    from base_test_class import BaseTestClass, compare_results
    from common import PART_URL


class TestReporting(BaseTestClass):
    """do some testing now"""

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
        self.create_and_count(pt_1, count)
        self.create_and_count(pt_2, count)
        self.create_and_count(pt_3, count)
        self.create_and_count(pt_4, count)
        pt_5 = {'participantRoleName': 'ROLE_TEAM_PARTY_TRAINING',
                'eventDate': '2018-2-20'}
        self.phelper.create_participants(self.session_bari, 5, pt_5)
        jsn, result_str = compare_results(url, self.session_dhak, count)
        self.assertEqual(jsn, result_str)

    def test_reporting_by_event_monthly_for_team(self):
        # find result
        self.maxDiff = None
        expected_result = [
            {"roleName": "ROLE_TEAM_NJSJ", "count": 3, "eventName": "Event 01", "gender": "Female",
             "party.name": "AL", },
            {"roleName": "ROLE_TEAM_NJSJ", "count": 4, "eventName": "Event 01", "gender": "Male", "party.name": "AL", },

            {"roleName": "ROLE_TEAM_NJSJ", "count": 4, "eventName": "Event 02", "gender": "Female",
             "party.name": "BNP", },
            {"roleName": "ROLE_TEAM_NJSJ", "count": 2, "eventName": "Event 02", "gender": "Male",
             "party.name": "BNP", },

            {"roleName": "ROLE_TEAM_NJSJ", "count": 3, "eventName": "Event 03", "gender": "Female",
             "party.name": "JP", },
            {"roleName": "ROLE_TEAM_NJSJ", "count": 3, "eventName": "Event 03", "gender": "Male", "party.name": "JP", },

            {"roleName": "ROLE_TEAM_NJSJ", "count": 1, "eventName": "Event 04", "gender": "Female",
             "party.name": "NonParty", },
            {"roleName": "ROLE_TEAM_NJSJ", "count": 3, "eventName": "Event 04", "gender": "Male",
             "party.name": "NonParty", },

            {"roleName": "ROLE_TEAM_NJSJ", "count": 1, "eventName": "Event 05", "gender": "Female",
             "party.name": "WPB", },
            {"roleName": "ROLE_TEAM_NJSJ", "count": 3, "eventName": "Event 05", "gender": "Male",
             "party.name": "WPB", },

            {"roleName": "ROLE_TEAM_NJSJ", "count": 2, "eventName": "Event 06", "gender": "Female",
             "party.name": "JASAD", },
            {"roleName": "ROLE_TEAM_NJSJ", "count": 3, "eventName": "Event 06", "gender": "Male",
             "party.name": "JASAD", },
        ]
        self.create_event_data_for_reporting()
        url = f'{PART_URL}teamReport?month=1483207200000'
        result = self.session_dhak.get(url).json()
        self.assertListEqual(result, expected_result)

    def test_reporting_by_month_for_entry(self):
        url = PART_URL + 'report?month=1483207200000'
        count_se = {}
        pt_1 = {'participantRoleName': 'ROLE_TEAM_MNE', 'eventDate': '2017-1-4'}
        pt_2 = {'participantRoleName': 'ROLE_TEAM_NJSJ', 'eventDate': '2017-1-15'}
        pt_3 = {'participantRoleName': 'ROLE_TEAM_FELLOWSHIP', 'eventDate': '2017-1-08'}
        pt_4 = {'participantRoleName': 'ROLE_TEAM_PARTY_TRAINING', 'eventDate': '2017-1-20'}
        self.create_and_count(pt_1, count_se, by_whom=self.session_dhak)
        self.create_and_count(pt_2, count_se, by_whom=self.session_dhak)
        self.create_and_count(pt_3, count_se, by_whom=self.session_dhak)
        self.create_and_count(pt_4, count_se, by_whom=self.session_dhak)
        count_rb = {}
        self.create_and_count(pt_1, count_rb, by_whom=self.session_bari)
        self.create_and_count(pt_2, count_rb, by_whom=self.session_bari)
        self.create_and_count(pt_3, count_rb, by_whom=self.session_bari)
        self.create_and_count(pt_4, count_rb, by_whom=self.session_bari)
        jsn, result_str = compare_results(url, self.session_dhak, count_se)
        self.assertEqual(jsn, result_str)
        jsn, result_str = compare_results(url, self.session_bari, count_rb)
        self.assertEqual(jsn, result_str)


