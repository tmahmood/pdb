import json
import requests
from requests.auth import HTTPBasicAuth


def main():
    """Entry point"""
    persons = json.load(open('test_data.json'))
    for person in persons:
        r = requests.post('http://localhost:8094/pdb/api/participants/save',
                            auth=('admin', 'your admin password'), json=person)
        print(r.text)


if __name__ == '__main__':
    main()
