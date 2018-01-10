import json
import requests

URL = 'http://localhost:8094/pdb/api/participants/save'
DIST_URL = "http://localhost:8094/location/api/divisions/all"
DIV_URL = "http://localhost:8094/location/api/citycorporations/withdivision"


def main():
    """Entry point"""
    session = requests.Session()
    r = session.post('http://localhost:8094/user',
                     auth=('admin', 'admin'))
    all_dist = session.get(DIST_URL).json()
    all_ccrp = session.get(DIV_URL).json()
    persons = json.load(open('test_data.json'))
    for ii in persons:
        entries = persons[ii]
        session = requests.Session()
        username, division = ii.split(":")
        r = session.post('http://localhost:8094/user',
                         auth=(username, 'entry'))
        print(r.text)
        curdist = None
        for curdist in all_dist:
            if curdist['name'] == division:
                break
        for entry in entries:
            entry['participantDivision'] = curdist['id']
            cdl = curdist['locations'][0]
            entry['participantDistrict'] = cdl['id']
            entry['participantUpazila'] = cdl['locations'][0]['id']
            cc = all_ccrp[division]['citycorporations'][0]
            entry['participantCityCorporation'] = cc['id']
            r = session.post(URL, json=entry)
            print(r.text)


if __name__ == '__main__':
    main()
