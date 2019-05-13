import json
import csv
from collections import OrderedDict
from typing import Any

import requests
import sys


BASE_URL = 'https://localhost:8094/'
URL = f"{BASE_URL}api/participantlogs"


def connect():
    """connect to server"""
    session_mngt = requests.Session()
    session_mngt.post(
        BASE_URL + 'login',
        data={"username": "manager", "password": "F4R2uunztGLGikY8iDb"},
        verify=False
    )
    return session_mngt


def import_data():
    session = connect()
    with open(sys.argv[1]) as fptr:
        reader = csv.DictReader(fptr)
        line: OrderedDict[str, str]
        for line in reader:
            p = dict(line)
            if not p['Phone'].startswith('+'):
                if p['Phone'].startswith('88'):
                    p['Phone'] = f"+{p['Phone']}"
                elif p['Phone'].startswith('0'):
                    p['Phone'] = f"+88{p['Phone']}"
                else:
                    p['Phone'] = f"+880{p['Phone']}"
            data = {
                "name": p['Name'],
                "phone": p['Phone'],
                "categoryName": sys.argv[2]
            }
            session.post(f"{BASE_URL}api/participantCategories", json=data)


def main():
    """Entry point"""
    import_data()


if __name__ == '__main__':
    main()
