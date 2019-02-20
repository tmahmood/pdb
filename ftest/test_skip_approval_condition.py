import faker

try:
    from ftest.base_test_class import BaseTestClass
    from ftest.common import BASE_URL, PART_URL
    from ftest.participants import NewParticipantDistrictCommittee
except ModuleNotFoundError:
    from base_test_class import BaseTestClass
    from common import BASE_URL, PART_URL
    from participants import NewParticipantDistrictCommittee


class TestSkipApprovalByCondition(BaseTestClass):
    """We want to skip approval process for users with certain roles to specific approval stage"""

    def test_jump_condition(self):
        """jump conditions"""
        # get all skipping conditions
        data = {"skipLevel": 1, "forRole": "ROLE_ENTRY_DHAK", "toLevel": 3}
        url = f'{BASE_URL}api/skipConditions'
        condition = self.session_dhak.post(url, json=data).json()
        url = f'{BASE_URL}api/skipConditions'
        conditions = self.session_dhak.get(url).json()
        self.assertEqual(conditions['_embedded']['skipConditions'][0], condition)

    def test_approval_condition_follow(self):
        data = {"skipLevel": 1, "forRole": "ROLE_ENTRY_DHAK", "toLevel": 3}
        url = f'{BASE_URL}api/skipConditions'
        _ = self.session_mngt.post(url, json=data).json()
        # condition is created now lets try it
        r, participant, pid = self.phelper.create_a_participant(self.session_dhak)
        self.assertEqual(participant['approvalStatus'], 3)
        participant = self.session_dhak.get(f'{PART_URL}1').json()
        self.assertEqual(participant['approvalStatus'], 3)
