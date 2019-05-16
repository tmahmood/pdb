import csv
import requests
import sys
import urllib3
import unittest

urllib3.disable_warnings(urllib3.exceptions.InsecureRequestWarning)

BASE_URL = 'https://106.187.49.19:8094/'
URL_PCAT = f'{BASE_URL}api/participantCategories'
URL_SRCH = f'{BASE_URL}api/participantCategories/search/findByPhone?phone='


class TestCase(unittest.TestCase):

    def test_single_phone_number_fix(self):
        self.assertEqual(fix_phone('8801711981336'), '+8801711981336')
        self.assertEqual(fix_phone('01713-951425'), '+8801713951425')

    def test_multi_phone_number_fix(self):
        self.assertEqual(fix_phone("+8801721698327,+88 01819628733"), '+8801721698327,+8801819628733')
        self.assertEqual(fix_phone("01711164171, 01818689030"), '+8801711164171,+8801818689030')

    def test_phone_number_fix_without_leading_zero(self):
        self.assertEqual(fix_phone("1721698327,+88 01819628733"), '+8801721698327,+8801819628733')


def connect():
    """connect to server"""
    session_mngt = requests.Session()
    session_mngt.post(
        BASE_URL + 'login',
        data={"username": "manager", "password": "F4R2uunztGLGikY8iDb"},
        verify=False
    )
    return session_mngt


def fix_phone(p):
    phone = p.replace(' ', '').replace('-', '')
    phones = phone.split(',')
    phones_ar = []
    for ph in phones:
        if not ph.startswith('+'):
            if ph.startswith('88'):
                ph = f"+{ph}"
            elif ph.startswith('0'):
                ph = f"+88{ph}"
            else:
                ph = f"+880{ph}"
        phones_ar.append(ph)
    return ','.join(phones_ar)


def import_data():
    session = connect()
    with open(sys.argv[1]) as fptr:
        all_data = {}
        reader = csv.DictReader(fptr)
        for line in reader:
            p = dict(line)
            phone = fix_phone(p['Phone']).replace('+88', '')
            data = {"name": p['Name'], "phone": phone, 'masterTrainer': p['masterTrainer'] == 'Yes',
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
