import json
import base64


def build_search_str(search_param):
    """build filter"""
    return base64.b64encode(
        bytes(
            json.dumps(search_param), 'utf-8')
    ).decode('utf-8')


