import requests
import sys

BASE_URL = 'http://localhost:8094/pdb/api/'


def main():
    """Entry point"""
    node = sys.argv[2]
    username, password = sys.argv[1].split(':')
    print(username, password)
    url = '%s%s' % (BASE_URL, node)
    print(url)
    session = requests.Session()
    r = session.post('http://localhost:8094/user',
                     auth=(username, password))
    r = session.get(url)
    print(r.text)


if __name__ == '__main__':
    main()
