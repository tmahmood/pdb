import * as React from 'react';
import {Col, FormGroup, Label, Input, FormFeedback } from 'reactstrap';
import {Row, Card, CardBody, CardHeader, FormText} from 'reactstrap';

class TeamSelection extends React.Component<any, any> {
    constructor(props: any) {
        super(props);
        this.onInputChange = this.onInputChange.bind(this);
        this.state = {
            teams: null
        }
    }
    onInputChange(event: any) {
        this.props.updateCurrentFieldWithValue(event.target.name, event.target.value);
    }

    componentDidMount() {
        fetch(this.props.apiLinks.teams, { credentials: 'include' })
          .then(response => response.json())
          .then(json => { 
              this.setState({ teams: json})
          });
    }

    render() {
        return <div>
            <Label for="participantRoleName">Team</Label>
                <Input type="select" name="participantRoleName" id="participantRoleName" 
                value={this.props.current.participantRoleName || undefined}
            onChange={this.onInputChange}>
                <option>-- Select --</option>
                {this.state.teams === null ? '' : this.state.teams.map(function(e:any, i:any) {
                        return <option value={e.roleName}>{e.teamName + " - " + e.teamLeader}</option>
                        })}
            </Input>
        </div>
    }
}

export default TeamSelection;

