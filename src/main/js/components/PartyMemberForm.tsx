import * as React from 'react';
import {FormGroup, Label, Input} from 'reactstrap';

class PartyMemberForm extends React.Component<any, any> {

    constructor(props: any) {
        super(props);
        this.handleFieldChanges = this.handleFieldChanges.bind(this);
        this.handleCommitteeChange = this.handleCommitteeChange.bind(this);
        this.state = {
            committee: [],
            whichOnes: null,
            showWhichInstitute: false
        }
    }

    componentDidMount() {
        fetch(this.props.apiLinks.committee, { credentials: 'include' })
          .then(response => response.json())
          .then(json => {
                var whichOnes = [];
                for (var ii in json._embedded.committees) {
                  var elm = json._embedded.committees[ii]
                  if (elm.extraDetails) {
                      whichOnes.push(elm.name);
                  }
                }
                this.setState({
                  committee: json._embedded.committees,
                  whichOnes: whichOnes
                });
          });
    }

    handleCommitteeChange(event: any) {
        this.handleFieldChanges(event);
        if (this.state.whichOnes.includes(event.target.value)) {
            this.setState({ showWhichInstitute: true });
        }
    }

    handleFieldChanges(event: any) {
        this.props.onUpdateInput(event);
    }

    checkWhichCommittee() {
        return (
            <FormGroup>
                <Label for="participantWhichCommittee">Which Committee</Label>
                <Input type="text" name="participantWhichCommittee" id="participantWhichCommittee" onChange={this.handleFieldChanges} />
            </FormGroup>
        );

    }

    render() {
        return (
        <span>
            <FormGroup>
                <Label for="participantCommittee">Party Committee</Label>
                <Input type="text" name="participantCommittee" id="participantCommittee" list="committee" 
                        onChange={this.handleCommitteeChange} />
                <datalist id="committee">
                    {this.state.committee.map(function(e: any, i: number) {
                        return (<option key={'com_' + e.id + i} value={e.name}>{e.name}</option>);
                    })}
                </datalist>
            </FormGroup>
            {this.state.showWhichInstitute && this.checkWhichCommittee()}
        </span>);
    }
}

export default PartyMemberForm;
