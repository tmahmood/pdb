import requests
import urllib3
try:
    from ftest.participants import NewParticipantDistrictCommittee, set_event_date
except ModuleNotFoundError:
    from participants import NewParticipantDistrictCommittee, set_event_date


class ParticipantCreateHelper(object):
    """helps create participant objects"""
    def __init__(self, base_url):
        super(ParticipantCreateHelper, self).__init__()
        self.dummies = []
        self.base_url = base_url

    def create_event(self, participant, extra_data, req):
        event_data = participant.event_data
        if extra_data:
            if 'eventName' in extra_data:
                event_data['eventName'] = extra_data['eventName']
            if 'eventDate' in extra_data:
                event_data['eventDate'] = set_event_date(extra_data['eventDate'])
            if 'eventEndDate' in extra_data:
                event_data['eventEndDate'] = set_event_date(extra_data['eventEndDate'])
            if 'eventRegion' in extra_data:
                event_data['region'] = extra_data['eventRegion']
            if 'participantRoleName' in extra_data:
                event_data['roleName'] = extra_data['participantRoleName']
            else:
                event_data['region'] = 'ROLE_ENTRY_DHAK'
        response = req.post(
            f'{self.base_url}api/events/findOrCreate',
            json=event_data, verify=False
        )
        return response.json()

    def create_a_participant(self, req, extra_data=None):
        """creating participant
        """
        participant = NewParticipantDistrictCommittee()
        try:
            participant.data = {**participant.data, **extra_data}
        except TypeError:
            pass
        participant_data = participant.data
        event = self.create_event(participant, extra_data, req)
        participant_data['event'] = {'id': event['_links']['self']['href'].split('/').pop()}
        response = req.post(
            f'{self.base_url}api/participants/save',
            json=participant_data, verify=False
        )
        assert response.status_code == 200
        pid = response.json()["id"]
        self.dummies.append(pid)
        return response, participant, pid

    def create_participants(self, req, n=1, data=None):
        """create multiple participants """
        responses = []
        for i in range(n):
            responses.append(self.create_a_participant(req, data))
        return responses

    def create_participants_for_team(self, req, team, n=1):
        """create n number of participants"""
        team_role = {'participantRoleName': team}
        return self.create_participants(req, n, team_role)


def main():
    """Entry point"""
    urllib3.disable_warnings(urllib3.exceptions.InsecureRequestWarning)
    session_entry = requests.Session()
    base_url = 'https://localhost:8094/'
    session_entry.post(
        base_url + 'login',
        data={"username": "entry_raj", "password": "entry"},
        verify=False
    )
    import sys
    try:
        n = sys.argv[2]
    except IndexError:
        n = 100
    helper = ParticipantCreateHelper(base_url)
    helper.create_participants(session_entry, n=n)


if __name__ == '__main__':
    main()
