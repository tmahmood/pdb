import csv

import requests
import sys

import urllib3

urllib3.disable_warnings(urllib3.exceptions.InsecureRequestWarning)

BASE_URL = 'https://localhost:8094/'
URL_PCAT = f'{BASE_URL}api/participantCategories'
URL_SRCH = f'{BASE_URL}api/participantCategories/search/findByPhone?phone='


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
        all_data = {}
        reader = csv.DictReader(fptr)
        for line in reader:
            p = dict(line)
            if not p['Phone'].startswith('+'):
                if p['Phone'].startswith('88'):
                    p['Phone'] = f"+{p['Phone']}"
                elif p['Phone'].startswith('0'):
                    p['Phone'] = f"+88{p['Phone']}"
                else:
                    p['Phone'] = f"+880{p['Phone']}"
            data = {"name": p['Name'], "phone": p['Phone'], 'masterTrainer': p['masterTrainer'] == 'Yes',
                    'fellow': p['fellow'] == 'Yes', 'category': ''}
            if data['phone'] not in all_data:
                all_data[data['phone']] = data
            else:
                set_field('masterTrainer', all_data, data)
                set_field('fellow', all_data, data)
        for ky in all_data:
            data = all_data[ky]
            resp = session.post(URL_PCAT, json=data)
            print(resp.content)


def set_field(field_name, all_data, p):
    p_phone = p['phone']
    if p[field_name] and not all_data[p_phone][field_name]:
        all_data[p_phone][field_name] = True

def main():
    """Entry point"""
    import_data()


if __name__ == '__main__':
    main()
