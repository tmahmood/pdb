import json
import base64
from collections import namedtuple

BASE_URL = 'https://localhost:8094/'
PART_URL = BASE_URL + 'api/participants/'
PEND_URL = BASE_URL + 'api/participants/pending'
APRV_URL = BASE_URL + 'api/approvals/'
EVNT_URL = BASE_URL + 'api/events/'

ResponseEnt = namedtuple("ResponseEnt", ["response", "participant", "participant_id"])


def build_search_str(search_param):
    """build filter"""
    return base64.b64encode(
        bytes(
            json.dumps(search_param), 'utf-8')
    ).decode('utf-8')

