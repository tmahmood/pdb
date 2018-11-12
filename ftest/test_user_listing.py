
try:
    from ftest.base_test_class import BaseTestClass, compare_results
    from ftest.common import BASE_URL
except ImportError:
    from base_test_class import BaseTestClass, compare_results
    from common import BASE_URL


class TestUserListing(BaseTestClass):
    """do some testing now"""

    def test_user_listing(self):
        user_url = f'{BASE_URL}api/users'
        resp = self.session_admin.get(user_url)
        jdata = resp.json()
        self.assertIn('_embedded', jdata, resp.content)



