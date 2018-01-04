import json
import requests

URL = 'http://localhost:8094/pdb/api/participants/save'


def main():
    """Entry point"""
    persons = json.load(open('test_data.json'))
    for ii in persons:
        entries = persons[ii]
        session = requests.Session()
        r = session.post('http://localhost:8094/user',
                         auth=(ii, 'entry'))
        print(r.text)
        for entry in entries:
            r = session.post(URL, json=entry)
            print(r.text)


if __name__ == '__main__':
    main()
