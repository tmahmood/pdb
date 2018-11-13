try:
    from ftest.base_test_class import BaseTestClass
    from ftest.participants import EditingParticipant
    from ftest.common import BASE_URL
except ModuleNotFoundError:
    from base_test_class import BaseTestClass
    from participants import EditingParticipant
    from common import BASE_URL


class TestDesignationCleaningUp(BaseTestClass):
    """do some testing now"""

    def test_cleaning_up_designation(self):
        """Cleaning up designation so that extra space and upper case lower case does not cause trouble"""
        response, participant, _ = self.phelper.create_a_participant(
            self.session_dhak, extra_data={
                'participantDesignation': 'Blah  Blah'
            }
        )
        response = self.session_dhak.get(
            f'{BASE_URL}api/participants/{response.json()["id"]}',
        )
        jsn = response.json()
        self.assertEqual(jsn['designationName'], 'Blah Blah')

    def test_use_existing_event(self):
        """Are we reusing designations"""
        self.phelper.create_a_participant(
            self.session_dhak, extra_data={
                'participantDesignation': 'Blah  Blah'
            }
        )
        self.phelper.create_a_participant(
            self.session_dhak, extra_data={
                'participantDesignation': 'blah blah'
            }
        )
        self.phelper.create_a_participant(
            self.session_dhak, extra_data={
                'participantDesignation': ' blAh Blah '
            }
        )
        response = self.session_dhak.get(f'{BASE_URL}api/designations')
        jsn = response.json()
        self.assertEqual(len(jsn['_embedded']['designations']), 1, jsn)
