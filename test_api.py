import requests
import sys

BASE_URL = 'http://localhost:8094/%s/api/%s'


def main():
    """Entry point"""
    node = sys.argv[2]
    path = sys.argv[3]
    username, password = sys.argv[1].split(':')
    print(username, password)
    url = BASE_URL % (node, path)
    print(url)
    session = requests.Session()
    r = session.post('http://localhost:8094/user',
                     auth=(username, password))
    r = session.get(url)
    print(r.text)


if __name__ == '__main__':
    main()
