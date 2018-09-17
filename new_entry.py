# this script is used to create new data, allows to match participant
# log entry with actual entry
import requests
import urllib3
import sys
import json
import os
from pprint import pprint

USERS = {
    'region_dhak': 'khad_entry',
    'region_bari': 'irab_entry'
}


def do_main():
    user_name = sys.argv[1]
    urllib3.disable_warnings(urllib3.exceptions.InsecureRequestWarning)
    session_entry = requests.Session()
    if 'PROD' in os.environ and os.environ['PROD'] == '1':
        base_url = 'https://106.187.49.19:8094/'
    else:
        base_url = 'https://localhost:8094/'
    print(f"Using {base_url}")
    session_entry.post(
        base_url + 'login',
        data={"username": f"{user_name}", "password": f"{USERS[user_name]}"},
        verify=False
    )
    with open(sys.argv[2]) as fp:
        jdata = json.load(fp)
        url = f'{base_url}api/participants/save'
        for e in jdata:
            resp = session_entry.post(url, json=e, verify=False)
            print(resp.content)


if __name__ == '__main__':
    do_main()
