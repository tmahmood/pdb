import faker
import json
import os
import requests
import unittest
import urllib3
import base64


BASE_URL = 'https://localhost:8094/'
PART_URL = BASE_URL + 'api/participants/'
PEND_URL = BASE_URL + 'api/participants/pending'
APRV_URL = BASE_URL + 'api/approvals/'
EVNT_URL = BASE_URL + 'api/events/'


if __name__ == "__main__":
    unittest.main()
