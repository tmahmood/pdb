import json
import base64
from collections import namedtuple

from selenium.webdriver.common.keys import Keys

BASE_URL = 'https://localhost:8094/'
PART_URL = f'{BASE_URL}api/participants/'
PEND_URL = f'{BASE_URL}api/participants/pending'
APRV_URL = f'{BASE_URL}api/approvals/'
EVNT_URL = f'{BASE_URL}api/events/'
TRSH_URL = f'{BASE_URL}api/participants/trash'

UI_CREATE_PARTICIPANT = f'{BASE_URL}participants-create'
UI_ALL_PARTICIPANTS = f'{BASE_URL}participants-all'
UI_PENDING_PARTICIPANTS = f'{BASE_URL}participants-pending'
UI_TRASHED_PARTICIPANTS = f'{BASE_URL}participants-trash'
UI_REPORT_PARTICIPANTS = f'{BASE_URL}participants-report'
UI_CREATE_EVENT_FORM = f'{BASE_URL}events-create'
UI_EVENTS_LIST = f'{BASE_URL}events-all'

ResponseEnt = namedtuple("ResponseEnt", ["response", "participant", "participant_id"])


def build_search_str(search_param):
    """build filter"""
    return base64.b64encode(
        bytes(
            json.dumps(search_param), 'utf-8')
    ).decode('utf-8')


def select_in_field(elm, chars):
    elm.click()
    txt = elm.find_elements_by_tag_name('input')[0]
    for char in chars:
        txt.send_keys(char)
    txt.send_keys(Keys.ENTER)
