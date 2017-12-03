import json
import requests


def main():
    """Entry point"""
    persons = json.load(open('test_data.json'))
    for person in persons:
        r = requests.post('http://localhost:8090/api/participants/save',
                          json=person)
        print(r.text)


if __name__ == '__main__':
    main()
