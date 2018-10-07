
try:
    from ftest import build_search_str
    from ftest.base_test_class import BaseTestClass
    from ftest.test import PART_URL, BASE_URL, PEND_URL
except ModuleNotFoundError:
    import build_search_str
    from base_test_class import BaseTestClass
    import PART_URL, BASE_URL, PEND_URL



class TestListingPendingParticipants(BaseTestClass):
    """do some testing now"""

    def _insert_team_data(self, entry, n=5):
        self.phelper.create_participants_for_team(entry, 'ROLE_TEAM_NJSJ', n=n)
        self.phelper.create_participants_for_team(entry, 'ROLE_TEAM_MNE', n=n)
        self.phelper.create_participants_for_team(entry, 'ROLE_TEAM_FELLOWSHIP', n=n)

    def test_pending_participants_by_wyc(self):
        """see what WYC user see, region specific"""
        self._insert_team_data(self.session_bari)
        self._insert_team_data(self.session_dhak)
        # build URLs
        url = f'{PART_URL}pending'
        # see data for team
        response = self.session_wyc_bari.get(url)
        self.assertEqual(response.status_code, 200)
        self.assertIsNotNone(response.json()['_embedded'], response.content)
        data = response.json()['_embedded']['participants']
        self.assertIsNotNone(data)
        self.assertEqual(len(data), 15, data)

    def test_pending_participants_with_no_data_as_team(self):
        """team managers will not be able to see, unapproved data"""
        # newly entered data should not be visible in pending list
        self._insert_team_data(self.session_bari)
        # build URLs
        url = PART_URL + '/pending'
        # see data for team
        response = self.session_team.get(url)
        self.assertEqual(response.status_code, 200)
        self.assertNotIn('_embedded', response.json())

    def test_approved_entry_for_team(self):
        ret_data = self.phelper.create_participants_for_team(
            self.session_bari, 'ROLE_TEAM_NJSJ', n=1)
        pid = ret_data[0][2]
        purl = f'{PART_URL}{pid}/good'
        self.session_wyc_bari.get(purl)
        url = PART_URL + '/pending'
        # see data for team
        response = self.session_team.get(url)
        self.assertEqual(response.status_code, 200)
        jsn = response.json()
        self.assertIn('_embedded', jsn)
        self.assertEqual(len(jsn['_embedded']['participants']), 1)


if __name__ == "__main__":
    unittest.main()
