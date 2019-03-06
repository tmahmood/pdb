import faker

try:
    from ftest.base_test_class import BaseTestClass
    from ftest.common import BASE_URL, PART_URL
    from ftest.participants import NewParticipantDistrictCommittee, EditingParticipant
except ModuleNotFoundError:
    from base_test_class import BaseTestClass
    from common import BASE_URL, PART_URL
    from participants import NewParticipantDistrictCommittee, EditingParticipant


class TestSkipApprovalByCondition(BaseTestClass):
    """We want to skip approval process for users with certain roles to specific approval stage"""

    def setUp(self):
        super(TestSkipApprovalByCondition, self).setUp()
        data = {"skipLevel": 1, "forRole": "ROLE_ENTRY_DHAK", "toLevel": 3}
        url = f'{BASE_URL}api/skipConditions'
        self.condition = self.session_dhak.post(url, json=data).json()

    def test_jump_condition(self):
        """jump conditions"""
        # get all skipping conditions
        url = f'{BASE_URL}api/skipConditions'
        conditions = self.session_dhak.get(url).json()
        self.assertEqual(conditions['_embedded']['skipConditions'][0], self.condition)

    def test_jump_condition_not_matching(self):
        """jump conditions"""
        # get all skipping conditions
        r, _, _ = self.phelper.create_a_participant(self.session_bari)
        participant = r.json()
        self.assertEqual(participant['approvalStatus'], 1)

    def test_approval_condition_follow(self):
        r, _, _ = self.phelper.create_a_participant(self.session_dhak)
        participant = r.json()
        self.assertEqual(participant['approvalStatus'], 3)

    def test_approval_no_condition_no_follow(self):
        r, _, _ = self.phelper.create_a_participant(self.session_bari)
        participant = r.json()
        self.assertEqual(participant['approvalStatus'], 1)

    def test_approval_condition_on_edit(self):
        r, _, pid = self.phelper.create_a_participant(self.session_dhak)
        participant = r.json()
        participant = EditingParticipant(participant, participant['event']['id'])
        participant.data['participantAge'] = 53
        participant = self.session_dhak.post(
            f'{BASE_URL}api/participants/save?participantId={participant.id}',
            json=participant.data
        ).json()
        self.assertEqual(participant['approvalStatus'], 3)
