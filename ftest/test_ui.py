from time import sleep

from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.common.keys import Keys
from selenium.webdriver.support import expected_conditions as EC
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.firefox.options import Options


try:
    from ftest.common import BASE_URL, UI_PENDING_PARTICIPANTS, UI_ALL_PARTICIPANTS, UI_CREATE_PARTICIPANT
    from ftest.base_test_class import BaseTestClass
    from ftest.participants import NewParticipantDistrictCommittee
except ModuleNotFoundError:
    from common import BASE_URL, UI_CREATE_PARTICIPANT
    from base_test_class import BaseTestClass
    from participants import NewParticipantDistrictCommittee

PARTIES = {1201: "AL", 1251: "BNP", 1301: "JP", 1351: "NonParty", 1352: "WPB", 1353: "JASAD", 1354: "CPB", }
EVENTS = ['A Test Event']
ROLES = {
    "ROLE_TEAM_NJSJ": "Narir Joy",
    "ROLE_TEAM_PARTY_TRAINING": "Political",
    "ROLE_TEAM_FELLOWSHIP": "Fellowship",
    "ROLE_TEAM_MNE": "Research",
}

ENTRY_KEYS = ['event', 'participantName', 'participantEmail', 'participantPartyId', 'participantPhone',
              'participantGender', 'participantAge', 'participantOrganization', 'participantDesignation',
              'participantCommittee', 'participantWhichCommittee', 'participantDivision', 'participantDistrict',
              'participantUpazila', 'whichAdministration', 'participantMunicipality', 'participantCityCorporation',
              'participantUnion', 'participantThana', 'participantWard']


class TestUserInterface(BaseTestClass):
    """do some testing now"""

    def setUp(self):
        super(TestUserInterface, self).setUp()
        # login using selenium
        options = Options()
        # options.add_argument("-headless")
        self.driver = webdriver.Firefox(options=options)

    def tearDown(self):
        """ends"""
        super(TestUserInterface, self).tearDown()
        self.driver.close()

    def _login(self, username='manager', password="F4R2uunztGLGikY8iDb"):
        # login using selenium
        self.driver.get(f"{BASE_URL}login")
        elem = self.driver.find_element_by_name("username")
        elem.clear()
        elem.send_keys(username)
        elem = self.driver.find_element_by_name("password")
        elem.send_keys(password)
        elem.send_keys(Keys.RETURN)
        WebDriverWait(self.driver, 10).until(
            EC.url_changes(f'{BASE_URL}login')
        )

    def _create_dummy_data(self):
        self.phelper.create_a_participant(self.session_bari, extra_data={
            "participantName": "Dr. Strange",
            'participantRoleTeam': "ROLE_TEAM_NJSJ"
        })
        self.phelper.create_a_participant(self.session_bari, extra_data={
            "participantName": "T. Stark",
            'participantRoleTeam': "ROLE_TEAM_NJSJ"
        })
        self.phelper.create_a_participant(self.session_bari, extra_data={
            "eventName": "Snap!",
            'participantRoleTeam': "ROLE_TEAM_NJSJ"
        })
        self.phelper.create_a_participant(self.session_bari, extra_data={
            "eventName": "Thanos Snapped!",
            'participantRoleTeam': "ROLE_TEAM_NJSJ"
        })
        self.phelper.create_a_participant(self.session_bari, extra_data={
            "participantName": "P. Parker",
            'participantRoleTeam': "ROLE_TEAM_NJSJ"
        })
        self.phelper.create_a_participant(self.session_bari, extra_data={
            "participantName": "Banner",
            'participantRoleTeam': "ROLE_TEAM_NJSJ"
        })
        self.phelper.create_a_participant(self.session_bari, extra_data={
            "participantName": "Thor",
            'participantRoleTeam': "ROLE_TEAM_NJSJ"
        })
        self.phelper.create_a_participant(self.session_bari, extra_data={
            "participantName": "Thanos",
            'participantRoleTeam': "ROLE_TEAM_NJSJ"
        })
        _, _, pid = self.phelper.create_a_participant(self.session_bari, extra_data={
            "participantName": "CaptainUnderpant",
            'participantRoleTeam': "ROLE_TEAM_NJSJ"
        })
        # approved, so should not be visible in pending for region officer
        _, _, pid = self.phelper.create_a_participant(self.session_bari, extra_data={
            "participantName": "Captain",
            'participantRoleTeam': "ROLE_TEAM_NJSJ"
        })
        resp = self.session_mngt.patch(
            f'{BASE_URL}api/participants/{pid}',
            json={"approvalStatus": 3})
        _, _, pid = self.phelper.create_a_participant(self.session_bari, extra_data={
            "participantName": "AntMan",
            'participantRoleTeam': "ROLE_TEAM_NJSJ"
        })
        resp = self.session_mngt.patch(
            f'{BASE_URL}api/participants/{pid}',
            json={"approvalStatus": 3})
        # from other team
        self.phelper.create_a_participant(self.session_bari, extra_data={
            "participantName": "Dr. Strange",
            "participantRoleName": "ROLE_TEAM_PARTY_TRAINING"
        })
        self.phelper.create_a_participant(self.session_bari, extra_data={
            "participantName": "T. Stark",
            "participantRoleName": "ROLE_TEAM_PARTY_TRAINING"
        })
        self.phelper.create_a_participant(self.session_bari, extra_data={
            "participantName": "P. Parker",
            "participantRoleName": "ROLE_TEAM_PARTY_TRAINING"
        })
        self.phelper.create_a_participant(self.session_bari, extra_data={
            "participantName": "Banner",
            "participantRoleName": "ROLE_TEAM_PARTY_TRAINING"
        })
        self.phelper.create_a_participant(self.session_bari, extra_data={
            "participantName": "Thor",
            "participantRoleName": "ROLE_TEAM_PARTY_TRAINING"
        })

    def click_select_box(self, elm_id, inp):
        elm = self.driver.find_element_by_id(elm_id)
        elm.click()
        txt = elm.find_element_by_tag_name('input')
        txt.send_keys(inp)
        txt.send_keys(Keys.ENTER)

    def do_entry_things(self, extra_data=None, skip_event=False, event_selected=True, req=None, should_add=True):
        if not req:
            req = self.session_bari
            if extra_data is None:
                extra_data = {'eventRegion': 'ROLE_ENTRY_BARI'}
        if extra_data is None:
            extra_data = {}
        participant = NewParticipantDistrictCommittee()
        org_data = {
            'name': participant.data['participantOrganization'],
            'party': f"{BASE_URL}api/parties/{participant.data['participantPartyId']}"
        }
        response = self.session_mngt.post(f"{BASE_URL}api/organizations", json=org_data)
        self.assertEqual(response.status_code, 201, response.content)
        response = self.session_mngt.get(f"{BASE_URL}api/divisions/{participant.data['participantDivision']}")
        division = response.json()['name']
        response = self.session_mngt.get(f"{BASE_URL}api/districts/{participant.data['participantDistrict']}")
        district = response.json()['name']
        if extra_data != {}:
            participant.data = {**participant.data, **extra_data}
        data = participant.data
        if not skip_event:
            if should_add:
                event = self.phelper.create_event(participant, extra_data, req)
                data['event'] = event['eventName']
        self.driver.get(UI_CREATE_PARTICIPANT)
        WebDriverWait(self.driver, 3).until(
            EC.presence_of_element_located(
                (By.CLASS_NAME, "form-control")
            )
        )
        save_btn = self.driver.find_element(By.XPATH, '//button[@class="btn btn-success btn-lg"]')
        self.assertIsNotNone(save_btn)
        self.assertEqual(save_btn.text, 'Save Participant')
        for key in ENTRY_KEYS:
            try:
                if data[key] is None:
                    continue
            except KeyError:
                continue
            elm = self.driver.find_element_by_id(key)
            if key in ['event', 'participantDesignation', 'participantCommittee', 'participantGender',
                       'participantUpazila', 'participantUnion', 'participantThana', 'participantDivision',
                       'participantDistrict', 'participantPartyId', 'participantOrganization']:
                if key == 'event' and skip_event:
                    if event_selected:
                        continue
                elm.click()
                txt = elm.find_elements_by_tag_name('input')[0]
                if key == 'participantPartyId':
                    chars = PARTIES[data[key]]
                elif key == 'participantDivision':
                    chars = division
                elif key == 'participantDistrict':
                    chars = district
                else:
                    chars = data[key]
                for char in chars:
                    txt.send_keys(char)
                txt.send_keys(Keys.ENTER)
            else:
                elm.clear()
                elm.send_keys(data[key])
        save_btn.click()
        sleep(3)
