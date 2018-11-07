import faker
import json

try:
    from ftest.base_test_class import BaseTestClass
    from ftest.participants import EditingParticipant
    from ftest.test import BASE_URL
except ModuleNotFoundError:
    from base_test_class import BaseTestClass
    from participants import EditingParticipant
    import BASE_URL


class TestBug(BaseTestClass):
    """do some testing now"""

    def test_editing_rejected_participant_bug(self):
        """returns large chunk of data bug.
        """
        _faker = faker.Faker()
        edata = {'participantCommittee': "City", 'participantDesignation': "Organizing Secretary",
                 'participantDistrict': 1, 'participantDivision': 1, 'participantCityCorporation': 7,
                 'participantOrganization': _faker.company(), 'participantWard': "32",
                 'whichAdministration': "CityCorp"}
        _, saved_participant, pid = self.phelper.create_a_participant(self.session_dhak, edata)
        # reject it
        self.session_mngt.patch(
            f'{BASE_URL}api/participants/{pid}',
            json={"approvalStatus": 0})
        response = self.session_dhak.get(f'{BASE_URL}api/participants/{pid}')
        participant = response.json()
        print(participant)
        saved_participant.data['participantAge'] = 32
        saved_participant.data['participantId'] = participant['participantId']
        print(saved_participant.data)
        response = self.session_dhak.post(
            f'{BASE_URL}api/participants/save?participantId={pid}',
            json=saved_participant.data)
        print(json.dumps(response.json(), indent=2))
        participant = response.json()
        self.assertEqual(participant['participantId'], pid, response.json)
        self.assertNotIn('districts', participant['division'])

